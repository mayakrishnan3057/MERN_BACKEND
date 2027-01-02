const treeElement = document.querySelector('#courseTree');
const courseCards = document.querySelector('#courseCards');
const homeView = document.querySelector('#homeView');
const catalogView = document.querySelector('#catalogView');
const lessonView = document.querySelector('#lessonView');
const toast = document.querySelector('#toast');

let courses = [];
let selectedPath = '';
let selectedNode = null;
let searchText = '';
let toastTimer;

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const titleCase = (value) => value.replace(/[_-]+/g, ' ').replace(/\b[a-z]/g, (char) => char.toUpperCase());
const extLabel = (ext) => ({ '.jsx': 'JSX', '.js': 'JS', '.html': 'HTML', '.css': 'CSS', '.json': 'JSON', '.md': 'MD', '.svg': 'SVG', '.png': 'IMG', '.jpg': 'IMG', '.jpeg': 'IMG', '.webp': 'IMG', '.txt': 'TXT' })[ext] || ext.replace('.', '').toUpperCase();
const isCourse = (node) => node.path === 'JAVASCRIPT' ? 'javascript' : 'react';

function flatten(node, result = []) {
  if (node.type === 'file') result.push(node);
  else node.children.forEach((child) => flatten(child, result));
  return result;
}
function countFiles(node) { return flatten(node, []).length; }
function displayName(name) { return titleCase(name.replace(/\.[^.]+$/, '')); }
function treeIcon(node) {
  const ext = node.ext;
  if (node.type === 'directory') return '<span class="tree-folder-icon">▰</span>';
  return `<span class="file-mini">${escapeHtml(extLabel(ext).slice(0, 2))}</span>`;
}
function filteredTree(node) {
  if (!searchText) return node;
  const matches = node.name.toLowerCase().includes(searchText) || node.path.toLowerCase().includes(searchText);
  if (node.type === 'file') return matches ? node : null;
  const children = node.children.map(filteredTree).filter(Boolean);
  return matches || children.length ? { ...node, children } : null;
}

function renderTree() {
  const shownCourses = courses.map(filteredTree).filter(Boolean);
  treeElement.innerHTML = shownCourses.map((course) => {
    const kind = isCourse(course);
    const children = course.children.map(renderFolder).join('');
    return `<div class="tree-course ${searchText ? 'open' : ''}" data-course="${escapeHtml(course.path)}">
      <button class="tree-course-button" data-toggle-course="${escapeHtml(course.path)}"><span class="tree-caret">›</span>${treeIcon(course)}<span class="tree-course-label">${escapeHtml(titleCase(course.name))}</span><span class="tree-count">${countFiles(course)}</span></button>
      <div class="tree-children">${children}</div></div>`;
  }).join('') || '<div class="empty-catalog">No matching files.</div>';
}
function renderFolder(node) {
  if (node.type === 'file') {
    const active = selectedPath === node.path ? ' active' : '';
    return `<button class="tree-file${active}" data-open-file="${escapeHtml(node.path)}" title="${escapeHtml(node.path)}">${treeIcon(node)}<span>${escapeHtml(node.name)}</span></button>`;
  }
  return `<div class="tree-folder" data-folder="${escapeHtml(node.path)}"><button class="tree-row" data-toggle-folder="${escapeHtml(node.path)}"><span class="tree-caret">›</span>${treeIcon(node)}<span>${escapeHtml(titleCase(node.name))}</span></button><div class="tree-files">${node.children.map(renderFolder).join('')}</div></div>`;
}

function renderCourseCards() {
  courseCards.innerHTML = courses.map((course) => {
    const kind = isCourse(course);
    const count = countFiles(course);
    const topicCount = course.children.length;
    const labels = kind === 'javascript' ? ['JavaScript', 'Fundamentals · practice · logic'] : ['React', 'Components · hooks · projects'];
    return `<article class="course-card ${kind}" data-open-course="${escapeHtml(course.path)}" tabindex="0" role="button" aria-label="Open ${escapeHtml(labels[0])} course">
      <div class="course-card-top"><span class="course-icon">${kind === 'javascript' ? 'JS' : '⚛'}</span><span class="course-pill">${topicCount} FOLDERS</span></div>
      <h3>${escapeHtml(labels[0])}</h3><p>${escapeHtml(labels[1])}</p>
      <div class="course-card-bottom"><span>${count} files in your workspace</span><span>Open course&nbsp; →</span></div>
    </article>`;
  }).join('');
}

function show(view) {
  homeView.classList.toggle('hidden', view !== 'home');
  catalogView.classList.toggle('hidden', view !== 'catalog');
  lessonView.classList.toggle('hidden', view !== 'lesson');
  document.querySelector('#sidebar').classList.remove('show');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderCatalog({ course = '', title = 'All lessons', query = '' } = {}) {
  const allFiles = courses.flatMap((item) => flatten(item));
  const files = allFiles.filter((file) => (!course || file.path.startsWith(course + '/')) && (!query || `${file.path} ${file.name}`.toLowerCase().includes(query.toLowerCase())));
  document.querySelector('#catalogTitle').textContent = title;
  document.querySelector('#catalogSubtitle').textContent = query ? `Results matching “${query}”.` : 'Browse every file in your learning folders.';
  document.querySelector('#resultCount').textContent = `${files.length} ${files.length === 1 ? 'file' : 'files'}`;
  document.querySelector('#catalogGrid').innerHTML = files.length ? files.slice(0, 120).map((file) => {
    const kind = file.path.startsWith('REACT/') ? 'react' : 'javascript';
    const rest = file.path.split('/').slice(1, -1).map(titleCase).join(' / ');
    return `<button class="catalog-item ${kind}" data-open-file="${escapeHtml(file.path)}"><span class="catalog-item-icon">${escapeHtml(extLabel(file.ext))}</span><span class="catalog-item-text"><strong>${escapeHtml(file.name)}</strong><span>${escapeHtml(titleCase(kind))} · ${escapeHtml(rest || 'Course root')}</span></span><span class="catalog-item-arrow">↗</span></button>`;
  }).join('') : '<div class="empty-catalog">No files match that search. Try a folder or lesson name.</div>';
  show('catalog');
}

function findNode(filePath) {
  return courses.flatMap((course) => flatten(course)).find((file) => file.path === filePath);
}
function findProjectRoot(filePath) {
  const course = courses.find((node) => filePath.startsWith(node.path + '/'));
  if (!course) return null;
  const dirs = [];
  const walk = (node) => {
    if (node.type === 'directory') {
      dirs.push(node);
      node.children.forEach(walk);
    }
  };
  walk(course);
  const packageFiles = dirs.filter((dir) => dir.children.some((child) => child.type === 'file' && child.name === 'package.json'));
  return packageFiles.filter((dir) => filePath.startsWith(dir.path + '/')).sort((a, b) => b.path.length - a.path.length)[0]?.path || null;
}
function breadFor(filePath) {
  return filePath.split('/').map((part, index, list) => index === list.length - 1
    ? `<span>${escapeHtml(part)}</span>`
    : `<button data-breadcrumb-path="${escapeHtml(list.slice(0, index + 1).join('/'))}">${escapeHtml(titleCase(part))}</button><span>/</span>`).join('');
}

async function openFile(filePath) {
  const node = findNode(filePath);
  if (!node) return;
  selectedPath = filePath;
  selectedNode = node;
  renderTree();
  show('lesson');
  document.querySelector('#lessonBreadcrumb').innerHTML = `<button data-go-home>Home</button><span>/</span>${breadFor(filePath)}`;
  document.querySelector('#lessonTitle').textContent = displayName(node.name);
  document.querySelector('#lessonCourse').textContent = filePath.startsWith('REACT/') ? 'REACT' : 'JAVASCRIPT';
  document.querySelector('#lessonPath').textContent = filePath;
  document.querySelector('#lessonEyebrow').textContent = `${titleCase(filePath.split('/')[1] || 'Lesson')} · WORKSPACE FILE`;
  document.querySelector('#codeContext').textContent = filePath.split('/').slice(0, -1).join(' / ');
  document.querySelector('#fileType').textContent = extLabel(node.ext);
  document.querySelector('#lineNumbers').textContent = '1';
  document.querySelector('#sourceCode').textContent = 'Loading source…';
  document.querySelector('#outputContent').innerHTML = '<div class="empty-output"><div class="empty-window"><span></span><span></span><span></span><div class="empty-preview-icon">▶</div></div><h3>Your preview lives here</h3><p>Run this lesson to see its output.</p><button class="primary-button" id="emptyRunButton">Run preview <span>▶</span></button></div>';
  document.querySelector('#previewStatus').textContent = 'READY';
  document.querySelector('#runButton').disabled = false;
  document.querySelector('#runButton').innerHTML = `Run preview <span>▶</span>`;
  localStorage.setItem('coderoom-recent', JSON.stringify([filePath, ...getRecent().filter((item) => item !== filePath)].slice(0, 8)));
  try {
    const response = await fetch(`/api/file?path=${encodeURIComponent(filePath)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Cannot load this file.');
    document.querySelector('#sourceCode').textContent = data.content;
    const lines = Math.max(1, data.content.split('\n').length);
    document.querySelector('#lineNumbers').textContent = Array.from({ length: lines }, (_, i) => i + 1).join('\n');
  } catch (error) {
    document.querySelector('#sourceCode').textContent = error.message;
  }
}

function getRecent() {
  try { return JSON.parse(localStorage.getItem('coderoom-recent') || '[]'); } catch { return []; }
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2100);
}

function iframeOutput(html, title = 'Lesson preview') {
  const frame = document.createElement('iframe');
  frame.title = title;
  frame.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals');
  frame.srcdoc = html;
  const output = document.querySelector('#outputContent');
  output.replaceChildren(frame);
}

function runJavaScript(source) {
  const payload = JSON.stringify(source).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
  iframeOutput(`<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#fff;color:#19211d;font:13px/1.55 ui-monospace,monospace}header{height:34px;background:#f0f3ef;border-bottom:1px solid #dfe3df;padding:9px 13px;box-sizing:border-box;color:#536050;font:10px Arial;letter-spacing:.7px}pre{white-space:pre-wrap;margin:0;padding:14px 16px} .err{color:#bd3939}</style><header>CONSOLE OUTPUT</header><pre id="output">Run completed. No console output.</pre><script>const code=${payload};const out=document.querySelector('#output');const lines=[];const fmt=(v)=>{try{return typeof v==='string'?v:JSON.stringify(v,null,2)??String(v)}catch{return String(v)}};const c={log:(...a)=>lines.push(a.map(fmt).join(' ')),info:(...a)=>lines.push(a.map(fmt).join(' ')),warn:(...a)=>lines.push('⚠ '+a.map(fmt).join(' ')),error:(...a)=>lines.push('✕ '+a.map(fmt).join(' '))};try{new Function('console','window',code)(c,window);out.textContent=lines.length?lines.join('\\n'):'Run completed. No console output.'}catch(e){out.className='err';out.textContent='Error: '+e.message}</script>`, 'JavaScript console output');
}

function runCss(source) {
  const payload = JSON.stringify(source).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
  iframeOutput(`<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:24px;background:#f6f7f4;color:#20251d;font:14px Arial}.lesson-card{max-width:370px;padding:22px;border:1px solid #d9ddd4;border-radius:14px;background:#fff;box-shadow:0 8px 30px #14200d10}.lesson-card small{color:#75816b;letter-spacing:1px}.lesson-card h1{margin:12px 0 8px}.lesson-card p{color:#697064;line-height:1.5}.lesson-card button{padding:10px 15px;border:0;border-radius:8px;background:#b8f45b;color:#15200c;font-weight:bold}</style><style>${source}</style><article class="lesson-card"><small>CSS LIVE SAMPLE</small><h1 id="demo-title">Style this card</h1><p>Add CSS rules in the source panel and run the preview to see your changes.</p><button id="demo-button">Try a style</button></article>`, 'CSS sample preview');
}

async function runPreview() {
  if (!selectedNode) return;
  const button = document.querySelector('#runButton');
  button.disabled = true;
  button.innerHTML = 'Starting…';
  document.querySelector('#previewStatus').textContent = 'RUNNING';
  try {
    const projectRoot = findProjectRoot(selectedPath);
    const isReactProject = Boolean(projectRoot) && selectedPath.startsWith('REACT/');
    if (isReactProject) {
      const response = await fetch(`/api/preview?path=${encodeURIComponent(selectedPath)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to start project preview.');
      const frame = document.createElement('iframe');
      frame.title = `${displayName(selectedNode.name)} React app preview`;
      frame.src = data.url;
      frame.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals allow-same-origin');
      document.querySelector('#outputContent').replaceChildren(frame);
    } else if (selectedNode.ext === '.html') {
      const frame = document.createElement('iframe');
      frame.title = `${displayName(selectedNode.name)} preview`;
      frame.src = `/source/${selectedPath.split('/').map(encodeURIComponent).join('/')}`;
      frame.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals');
      document.querySelector('#outputContent').replaceChildren(frame);
    } else if (selectedNode.ext === '.js') {
      runJavaScript(document.querySelector('#sourceCode').textContent);
    } else if (selectedNode.ext === '.css') {
      runCss(document.querySelector('#sourceCode').textContent);
    } else if (['.png', '.jpg', '.jpeg', '.svg', '.webp'].includes(selectedNode.ext)) {
      document.querySelector('#outputContent').innerHTML = `<img alt="${escapeHtml(selectedNode.name)}" src="/source/${selectedPath.split('/').map(encodeURIComponent).join('/')}" style="display:block;max-width:100%;max-height:100%;margin:auto;object-fit:contain">`;
    } else {
      throw new Error('This file can be read in the code panel, but it does not have a browser preview. Open an HTML, JavaScript or React lesson to run it.');
    }
    document.querySelector('#previewStatus').textContent = 'LIVE';
  } catch (error) {
    const detail = escapeHtml(error.message);
    document.querySelector('#outputContent').innerHTML = `<div class="empty-output"><div class="empty-window"><span></span><span></span><span></span><div class="empty-preview-icon">!</div></div><h3>Preview could not start</h3><p style="max-width:340px;text-align:center;line-height:1.6">${detail}</p></div>`;
    document.querySelector('#previewStatus').textContent = 'NEEDS ATTENTION';
  } finally {
    button.disabled = false;
    button.innerHTML = 'Run again <span>↻</span>';
  }
}

function openRecent() {
  const recent = getRecent().map(findNode).filter(Boolean);
  document.querySelector('#catalogTitle').textContent = 'Recently opened';
  document.querySelector('#catalogSubtitle').textContent = recent.length ? 'Pick up where you left off.' : 'Lessons you open will show up here.';
  document.querySelector('#resultCount').textContent = `${recent.length} ${recent.length === 1 ? 'file' : 'files'}`;
  document.querySelector('#catalogGrid').innerHTML = recent.map((file) => `<button class="catalog-item ${file.path.startsWith('REACT/') ? 'react' : 'javascript'}" data-open-file="${escapeHtml(file.path)}"><span class="catalog-item-icon">${escapeHtml(extLabel(file.ext))}</span><span class="catalog-item-text"><strong>${escapeHtml(file.name)}</strong><span>${escapeHtml(file.path)}</span></span><span class="catalog-item-arrow">↗</span></button>`).join('') || '<div class="empty-catalog">Open a lesson and it will appear here.</div>';
  show('catalog');
}

async function init() {
  document.querySelector('#todayDate').textContent = 'READY WHEN YOU ARE';
  try {
    const response = await fetch('/api/tree');
    const data = await response.json();
    courses = data.courses || [];
    document.querySelector('#courseCount').textContent = String(courses.length).padStart(2, '0');
    renderTree();
    renderCourseCards();
  } catch (error) {
    treeElement.innerHTML = '<div class="empty-catalog">Could not load your workspace.</div>';
    courseCards.innerHTML = '<div class="empty-catalog">Start this site with <code>node server.js</code>.</div>';
  }
}

document.addEventListener('click', (event) => {
  const courseToggle = event.target.closest('[data-toggle-course]');
  if (courseToggle) {
    courseToggle.closest('.tree-course').classList.toggle('open');
    return;
  }
  const folderToggle = event.target.closest('[data-toggle-folder]');
  if (folderToggle) {
    folderToggle.closest('.tree-folder').classList.toggle('open');
    return;
  }
  const fileButton = event.target.closest('[data-open-file]');
  if (fileButton) { openFile(fileButton.dataset.openFile); return; }
  const courseCard = event.target.closest('[data-open-course]');
  if (courseCard) {
    const course = courses.find((item) => item.path === courseCard.dataset.openCourse);
    renderCatalog({ course: course.path, title: titleCase(course.name) });
    return;
  }
  if (event.target.closest('[data-go-home]') || event.target.closest('[data-view="home"]')) { show('home'); return; }
  const crumb = event.target.closest('[data-breadcrumb-path]');
  if (crumb) { renderCatalog({ course: crumb.dataset.breadcrumbPath, title: titleCase(crumb.dataset.breadcrumbPath.split('/').at(-1)) }); return; }
  if (event.target.closest('#runButton') || event.target.closest('#emptyRunButton')) { runPreview(); return; }
  if (event.target.closest('#copyButton')) {
    navigator.clipboard.writeText(document.querySelector('#sourceCode').textContent).then(() => showToast('Source copied to clipboard.')).catch(() => showToast('Clipboard access is unavailable.'));
    return;
  }
  if (event.target.closest('#refreshButton')) { runPreview(); return; }
  if (event.target.closest('#openFileButton') && selectedPath) {
    window.open(`/source/${selectedPath.split('/').map(encodeURIComponent).join('/')}`, '_blank', 'noopener');
    return;
  }
  if (event.target.closest('#exploreButton') || event.target.closest('#viewAllButton') || event.target.closest('#allButton')) { renderCatalog(); return; }
  if (event.target.closest('#recentButton')) { openRecent(); return; }
  if (event.target.closest('#closeLesson')) { show('catalog'); return; }
});

document.querySelector('#searchInput').addEventListener('input', (event) => {
  searchText = event.target.value.trim().toLowerCase();
  renderTree();
});
document.querySelector('#searchInput').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') renderCatalog({ query: event.currentTarget.value.trim(), title: 'Search results' });
  if (event.key === 'Escape') { event.currentTarget.value = ''; searchText = ''; renderTree(); event.currentTarget.blur(); }
});
document.querySelector('#menuButton').addEventListener('click', () => document.querySelector('#sidebar').classList.toggle('show'));
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); document.querySelector('#searchInput').focus(); }
  if (event.key === 'Escape') document.querySelector('#sidebar').classList.remove('show');
});
document.addEventListener('keydown', (event) => {
  const card = event.target.closest?.('.course-card');
  if (card && ['Enter', ' '].includes(event.key)) { event.preventDefault(); card.click(); }
});

init();
