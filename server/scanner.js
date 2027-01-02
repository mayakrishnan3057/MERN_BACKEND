import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const WORKSPACE_ROOT = path.resolve(__dirname, '..');

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  '.vite',
  '.vscode',
  '.idea',
  'dist',
  'build',
  'coverage',
  'src',
  'server',
  'public',
  'data',
]);

export const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.cjs': 'text/javascript; charset=utf-8',
  '.jsx': 'text/plain; charset=utf-8',
  '.ts': 'text/plain; charset=utf-8',
  '.tsx': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
};

const TEXT_EXTENSIONS = new Set([
  '.html', '.htm', '.css', '.js', '.mjs', '.cjs', '.jsx',
  '.ts', '.tsx', '.json', '.md', '.txt', '.svg',
]);

/**
 * Dynamically discovers top-level learning folders inside MERN_BACKEND
 * so newly added subject folders appear automatically without hardcoding.
 */
export function getCourseRoots() {
  if (!fs.existsSync(WORKSPACE_ROOT)) return [];
  try {
    return fs
      .readdirSync(WORKSPACE_ROOT, { withFileTypes: true })
      .filter((entry) => {
        if (!entry.isDirectory()) return false;
        if (entry.name.startsWith('.')) return false;
        if (IGNORED_DIRS.has(entry.name)) return false;
        return true;
      })
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
  } catch {
    return [];
  }
}

export function safePath(relativePath) {
  if (!relativePath || typeof relativePath !== 'string') return null;
  let decoded;
  try {
    decoded = decodeURIComponent(relativePath).replaceAll('\\', '/').replace(/^\/+/, '');
  } catch {
    return null;
  }
  const segments = decoded.split('/').filter(Boolean);
  if (segments.length === 0) return null;
  if (segments.some((seg) => seg === '..' || seg === '.' || seg.startsWith('.') || IGNORED_DIRS.has(seg))) {
    return null;
  }
  const roots = getCourseRoots();
  const absolute = path.resolve(WORKSPACE_ROOT, ...segments);
  const isInsideCourse = roots.some((folder) => {
    const rootDir = path.join(WORKSPACE_ROOT, folder);
    return absolute === rootDir || absolute.startsWith(rootDir + path.sep);
  });
  return isInsideCourse ? absolute : null;
}

export function toRelativePosix(absolutePath) {
  return path.relative(WORKSPACE_ROOT, absolutePath).split(path.sep).join('/');
}

function naturalSort(a, b) {
  if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
  const aMatch = a.name.match(/(\d+)/);
  const bMatch = b.name.match(/(\d+)/);
  const aIsDay = /^day[\s_-]*\d+/i.test(a.name);
  const bIsDay = /^day[\s_-]*\d+/i.test(b.name);
  if (aIsDay && bIsDay && aMatch && bMatch) {
    const diff = Number(aMatch[1]) - Number(bMatch[1]);
    if (diff !== 0) return diff;
  }
  if (aIsDay !== bIsDay) return aIsDay ? -1 : 1;
  return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
}

function hasVitePackage(dirPath) {
  const pkgPath = path.join(dirPath, 'package.json');
  if (!fs.existsSync(pkgPath)) return false;
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    return Boolean(pkg.scripts?.dev);
  } catch {
    return false;
  }
}

export function buildTreeNode(relativeFolder, depth = 0, maxDepth = 6) {
  const absolute = path.join(WORKSPACE_ROOT, relativeFolder);
  if (!fs.existsSync(absolute) || depth > maxDepth) return null;

  let stat;
  try {
    stat = fs.statSync(absolute);
  } catch {
    return null;
  }
  if (!stat.isDirectory()) return null;

  let entries = [];
  try {
    entries = fs.readdirSync(absolute, { withFileTypes: true });
  } catch {
    return null;
  }

  const isViteProject = depth > 0 && hasVitePackage(absolute);
  const children = entries
    .filter((entry) => !entry.name.startsWith('.') && !IGNORED_DIRS.has(entry.name))
    .map((entry) => {
      const childRelative = path.posix.join(relativeFolder, entry.name);
      if (entry.isDirectory()) {
        return buildTreeNode(childRelative, depth + 1, maxDepth);
      }
      const ext = path.extname(entry.name).toLowerCase();
      if (!MIME_TYPES[ext]) return null;
      let fileStat = { size: 0, mtime: new Date() };
      try {
        fileStat = fs.statSync(path.join(WORKSPACE_ROOT, childRelative));
      } catch {}
      return {
        name: entry.name,
        path: childRelative,
        type: 'file',
        ext,
        size: fileStat.size,
        updatedAt: fileStat.mtime.toISOString(),
        isText: TEXT_EXTENSIONS.has(ext),
      };
    })
    .filter(Boolean)
    .sort(naturalSort);

  const fileCount = children.reduce(
    (sum, child) => sum + (child.type === 'file' ? 1 : child.fileCount || 0),
    0
  );

  return {
    name: path.basename(relativeFolder),
    path: relativeFolder.split(path.sep).join('/'),
    type: 'directory',
    isViteProject,
    fileCount,
    updatedAt: stat.mtime.toISOString(),
    children,
  };
}

export function scanWorkspace() {
  const roots = getCourseRoots();
  const courses = roots.map((rootName) => buildTreeNode(rootName, 0, 6)).filter(Boolean);
  const totalFiles = courses.reduce((sum, c) => sum + (c.fileCount || 0), 0);
  const totalDays = courses.reduce(
    (sum, c) => sum + c.children.filter((child) => child.type === 'directory').length,
    0
  );
  return {
    workspaceName: path.basename(WORKSPACE_ROOT),
    roots,
    courses,
    totalFiles,
    totalDays,
    scannedAt: new Date().toISOString(),
  };
}

export function readWorkspaceFile(relativePath) {
  const absolute = safePath(relativePath);
  if (!absolute || !fs.existsSync(absolute)) return { error: 'File not found.', status: 404 };
  const stat = fs.statSync(absolute);
  if (!stat.isFile()) return { error: 'Path is not a file.', status: 400 };
  const ext = path.extname(absolute).toLowerCase();
  const normalizedPath = toRelativePosix(absolute);
  const projectDir = findEnclosingViteProject(absolute);
  const projectRelative = projectDir ? toRelativePosix(projectDir) : null;

  if (!TEXT_EXTENSIONS.has(ext)) {
    return {
      path: normalizedPath,
      name: path.basename(absolute),
      ext,
      size: stat.size,
      updatedAt: stat.mtime.toISOString(),
      isBinary: true,
      content: '',
      sourceUrl: `/source/${normalizedPath.split('/').map(encodeURIComponent).join('/')}`,
      projectPath: projectRelative,
    };
  }

  try {
    const content = fs.readFileSync(absolute, 'utf8');
    return {
      path: normalizedPath,
      name: path.basename(absolute),
      ext,
      size: stat.size,
      updatedAt: stat.mtime.toISOString(),
      isBinary: false,
      content,
      sourceUrl: `/source/${normalizedPath.split('/').map(encodeURIComponent).join('/')}`,
      projectPath: projectRelative,
    };
  } catch {
    return { error: 'Unable to read this file as UTF-8 text.', status: 415 };
  }
}

export function findEnclosingViteProject(targetPath) {
  if (!targetPath || !fs.existsSync(targetPath)) return null;
  let current = fs.statSync(targetPath).isDirectory() ? targetPath : path.dirname(targetPath);
  while (current.startsWith(WORKSPACE_ROOT) && current !== WORKSPACE_ROOT) {
    if (hasVitePackage(current)) return current;
    current = path.dirname(current);
  }
  return null;
}

export function findChildViteProject(dirPath) {
  if (!dirPath || !fs.existsSync(dirPath)) return null;
  if (hasVitePackage(dirPath)) return dirPath;
  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith('.') || IGNORED_DIRS.has(entry.name)) continue;
      const sub = path.join(dirPath, entry.name);
      if (hasVitePackage(sub)) return sub;
    }
  } catch {}
  return null;
}
