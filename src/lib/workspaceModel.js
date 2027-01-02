import { flattenWorkspaceFiles, formatFolderLabel, formatTitle, getLanguageFromExt, getFileExtension, taskKey } from './utils.js';

const COLORS = [
  { color: '#b8f45b', lightColor: '#4d7c0f' },
  { color: '#c7a2ff', lightColor: '#6d28d9' },
  { color: '#38bdf8', lightColor: '#0369a1' },
  { color: '#fb923c', lightColor: '#c2410c' },
];

function dayNumber(name, fallback) {
  const match = String(name).match(/^day[\s_-]*(\d+)/i);
  return match ? Number(match[1]) : fallback;
}

function taskFromFile(file, techId, number) {
  const ext = getFileExtension(file.name);
  return {
    id: taskKey(file.path),
    filePath: file.path,
    sourceUrl: `/source/${file.path.split('/').map(encodeURIComponent).join('/')}`,
    isText: file.isText,
    size: file.size,
    name: file.name,
    ext,
    techId,
    dayNumber: number,
    order: 1,
    title: formatTitle(file.name),
    description: file.path,
    question: '',
    requirements: [],
    difficulty: '',
    language: getLanguageFromExt(ext),
    starterCode: '',
    expectedOutput: '',
    solution: '',
    hints: [],
    published: true,
  };
}

export function buildWorkspaceLearningModel(courses = []) {
  const technologies = [];
  const days = [];
  const tasks = [];

  courses.forEach((course, index) => {
    const id = course.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const palette = COLORS[index % COLORS.length];
    technologies.push({
      id,
      slug: id,
      name: course.name.toUpperCase() === 'JAVASCRIPT' ? 'JavaScript' : formatTitle(course.name.toLowerCase()),
      shortName: course.name.slice(0, 2).toUpperCase(),
      category: 'Local course folder',
      description: `${course.fileCount || 0} real files discovered inside the ${course.name} folder.`,
      linkedFolder: course.name,
      ...palette,
    });

    const folders = (course.children || []).filter((entry) => entry.type === 'directory');
    const used = new Set(folders.map((folder) => dayNumber(folder.name, NaN)).filter(Number.isFinite));
    let next = Math.max(0, ...used) + 1;
    const folderNumbers = new Map();
    folders.forEach((folder) => {
      let number = dayNumber(folder.name, NaN);
      if (!Number.isFinite(number)) {
        while (used.has(next)) next += 1;
        number = next++;
        used.add(number);
      }
      folderNumbers.set(folder.path, number);
      const files = flattenWorkspaceFiles(folder);
      days.push({
        id: `${id}-${folder.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        techId: id,
        dayNumber: number,
        title: formatFolderLabel(folder.name),
        description: `${files.length} file${files.length === 1 ? '' : 's'} in this folder.`,
        folderPath: folder.path,
        published: true,
      });
      files.forEach((file, order) => tasks.push({ ...taskFromFile(file, id, number), order: order + 1 }));
    });

    const looseFiles = (course.children || []).filter((entry) => entry.type === 'file');
    if (looseFiles.length) {
      let number = 1;
      while (used.has(number)) number += 1;
      days.push({
        id: `${id}-root-files`, techId: id, dayNumber: number,
        title: 'Root files', description: `${looseFiles.length} file${looseFiles.length === 1 ? '' : 's'} at the course root.`,
        folderPath: course.path, published: true,
      });
      looseFiles.forEach((file, order) => tasks.push({ ...taskFromFile(file, id, number), order: order + 1 }));
    }
  });

  return {
    technologies,
    days: days.sort((a, b) => a.techId.localeCompare(b.techId) || a.dayNumber - b.dayNumber),
    tasks: tasks.sort((a, b) => a.techId.localeCompare(b.techId) || a.dayNumber - b.dayNumber || a.order - b.order),
  };
}
