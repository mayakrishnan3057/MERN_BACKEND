import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/api.js';
import { flattenWorkspaceFiles } from '../lib/utils.js';
import { buildWorkspaceLearningModel } from '../lib/workspaceModel.js';
import { useTheme } from './ThemeContext.jsx';

const PlatformContext = createContext(null);

const EMPTY_STUDENT = {
  profile: { name: 'Institute Student', email: '', batch: 'MERN Stack Cohort', bio: '', dailyGoal: 3 },
  settings: { theme: 'dark', editorFontSize: 13, tabSize: 2, wordWrap: false, reducedMotion: false },
  completedIds: [],
  bookmarks: [],
  notes: {},
  drafts: {},
  history: [],
};

export function PlatformProvider({ children }) {
  const { setTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [technologies, setTechnologies] = useState([]);
  const [days, setDays] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [student, setStudent] = useState(EMPTY_STUDENT);
  const [workspace, setWorkspace] = useState({ courses: [], roots: [], totalFiles: 0, totalDays: 0 });
  const [previews, setPreviews] = useState([]);

  const refresh = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const data = await apiRequest('/api/platform');
      const nextWorkspace = data.workspace || { courses: [], roots: [], totalFiles: 0, totalDays: 0 };
      const model = buildWorkspaceLearningModel(nextWorkspace.courses || []);
      const visibleIds = new Set(model.tasks.map((task) => task.id));
      const visiblePaths = new Set((nextWorkspace.courses || []).flatMap((course) => flattenWorkspaceFiles(course).map((file) => file.path)));
      const rawStudent = data.student || EMPTY_STUDENT;
      const validMap = (input = {}) => Object.fromEntries(Object.entries(input).filter(([id]) => visibleIds.has(id)));
      const validStudent = {
        ...rawStudent,
        completedIds: (rawStudent.completedIds || []).filter((id) => visibleIds.has(id)),
        bookmarks: (rawStudent.bookmarks || []).filter((id) => visibleIds.has(id)),
        notes: validMap(rawStudent.notes),
        drafts: validMap(rawStudent.drafts),
        history: (rawStudent.history || []).filter((item) => visibleIds.has(item.targetId) || (item.targetType === 'file' && visiblePaths.has(item.path || item.targetId))),
      };
      setTechnologies(model.technologies);
      setDays(model.days);
      setTasks(model.tasks);
      setStudent(validStudent);
      setWorkspace(nextWorkspace);
      setPreviews(data.previews || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to connect to backend API.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (student?.settings?.reducedMotion) {
      document.documentElement.setAttribute('data-reduced-motion', 'true');
    } else {
      document.documentElement.removeAttribute('data-reduced-motion');
    }
  }, [student?.settings?.reducedMotion]);

  const allWorkspaceFiles = useMemo(
    () => (workspace.courses || []).flatMap((course) => flattenWorkspaceFiles(course)),
    [workspace.courses]
  );

  // Discover any top-level workspace folders not yet linked to a technology card
  const unlinkedWorkspaceFolders = useMemo(() => {
    const linked = new Set(technologies.map((t) => (t.linkedFolder || '').toUpperCase()).filter(Boolean));
    return (workspace.courses || []).filter((c) => !linked.has(c.name.toUpperCase()));
  }, [technologies, workspace.courses]);

  const toggleComplete = useCallback(async (meta) => {
    const res = await apiRequest('/api/student/toggle-complete', {
      method: 'PUT',
      body: meta,
    });
    setStudent((prev) => ({
      ...prev,
      completedIds: res.completedIds,
      history: res.history,
    }));
    return res.completed;
  }, []);

  const toggleBookmark = useCallback(async (meta) => {
    const res = await apiRequest('/api/student/toggle-bookmark', {
      method: 'PUT',
      body: meta,
    });
    setStudent((prev) => ({
      ...prev,
      bookmarks: res.bookmarks,
      history: res.history,
    }));
    return res.bookmarked;
  }, []);

  const saveNote = useCallback(async (id, note) => {
    const res = await apiRequest('/api/student/note', {
      method: 'PUT',
      body: { id, note },
    });
    setStudent((prev) => ({ ...prev, notes: res.notes }));
    return res.note;
  }, []);

  const saveDraft = useCallback(async (id, code) => {
    await apiRequest('/api/student/draft', {
      method: 'PUT',
      body: { id, code },
    });
    setStudent((prev) => {
      const nextDrafts = { ...(prev.drafts || {}) };
      if (code === null) delete nextDrafts[id];
      else nextDrafts[id] = code;
      return { ...prev, drafts: nextDrafts };
    });
  }, []);

  const recordActivity = useCallback(async (entry) => {
    try {
      const res = await apiRequest('/api/student/activity', {
        method: 'POST',
        body: entry,
      });
      setStudent((prev) => ({ ...prev, history: res.history }));
    } catch {}
  }, []);

  const clearHistory = useCallback(async () => {
    await apiRequest('/api/student/history', { method: 'DELETE' });
    setStudent((prev) => ({ ...prev, history: [] }));
  }, []);

  const updateProfile = useCallback(async (profile) => {
    const res = await apiRequest('/api/student/profile', {
      method: 'PUT',
      body: profile,
    });
    setStudent((prev) => ({ ...prev, profile: res.profile }));
    return res.profile;
  }, []);

  const updateSettings = useCallback(async (partial) => {
    if (partial.theme === 'light' || partial.theme === 'dark') {
      setTheme(partial.theme);
    }
    const res = await apiRequest('/api/student/settings', {
      method: 'PUT',
      body: partial,
    });
    setStudent((prev) => ({ ...prev, settings: res.settings }));
    return res.settings;
  }, [setTheme]);

  const resetProgress = useCallback(async () => {
    const res = await apiRequest('/api/student/reset-progress', { method: 'POST' });
    setStudent(res.student);
  }, []);

  const isCompleted = useCallback(
    (id) => (student.completedIds || []).includes(id),
    [student.completedIds]
  );

  const isBookmarked = useCallback(
    (id) => (student.bookmarks || []).includes(id),
    [student.bookmarks]
  );

  const value = {
    loading,
    error,
    technologies,
    days,
    tasks,
    student,
    workspace,
    previews,
    allWorkspaceFiles,
    unlinkedWorkspaceFolders,
    refresh,
    toggleComplete,
    toggleBookmark,
    saveNote,
    saveDraft,
    recordActivity,
    clearHistory,
    updateProfile,
    updateSettings,
    resetProgress,
    isCompleted,
    isBookmarked,
  };

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
