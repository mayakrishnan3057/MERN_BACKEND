export function formatTitle(name = '') {
  return String(name)
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b[a-z]/g, (c) => c.toUpperCase());
}

export function formatFolderLabel(name = '') {
  const clean = String(name).trim();
  if (/^day[\s_-]*\d+$/i.test(clean)) {
    const num = clean.match(/\d+/)?.[0];
    return `Day ${num}`;
  }
  return clean.replace(/[_-]+/g, ' ');
}

export function getFileExtension(name = '') {
  const idx = name.lastIndexOf('.');
  return idx >= 0 ? name.slice(idx).toLowerCase() : '';
}

export function getLanguageFromExt(ext = '') {
  const map = {
    '.js': 'javascript',
    '.mjs': 'javascript',
    '.cjs': 'javascript',
    '.jsx': 'react',
    '.ts': 'typescript',
    '.tsx': 'react',
    '.html': 'html',
    '.htm': 'html',
    '.css': 'css',
    '.json': 'json',
    '.md': 'markdown',
    '.txt': 'text',
    '.pdf': 'pdf',
    '.svg': 'svg',
  };
  return map[ext.toLowerCase()] || 'text';
}

export function flattenWorkspaceFiles(node, out = []) {
  if (!node) return out;
  if (node.type === 'file') {
    out.push(node);
    return out;
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      flattenWorkspaceFiles(child, out);
    }
  }
  return out;
}

export function findNodeByPath(courses = [], targetPath = '') {
  const normalized = targetPath.replaceAll('\\', '/').replace(/^\/+|\/+$/g, '');
  if (!normalized) return null;

  const walk = (nodes) => {
    for (const node of nodes) {
      if (node.path === normalized) return node;
      if (node.type === 'directory' && Array.isArray(node.children)) {
        const hit = walk(node.children);
        if (hit) return hit;
      }
    }
    return null;
  };
  return walk(courses);
}

export function formatBytes(bytes = 0) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatRelativeTime(iso) {
  if (!iso) return 'Just now';
  const diffSec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function fileKey(relPath) {
  return `file:${relPath}`;
}

export function taskKey(taskId) {
  return `task:${taskId}`;
}

export function normalizeOutputCompare(text = '') {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .trim();
}
