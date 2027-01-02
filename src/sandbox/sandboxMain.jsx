import React from 'react';
import { createRoot } from 'react-dom/client';

const CHANNEL = 'coderoom-sandbox';
let rootInstance = null;

function serializeArg(val) {
  if (typeof val === 'string') return val;
  if (val === undefined) return 'undefined';
  if (val === null) return 'null';
  if (val instanceof Error) return `${val.name}: ${val.message}`;
  if (typeof val === 'function') return `[Function ${val.name || 'anonymous'}]`;
  try {
    return JSON.stringify(val, null, 2);
  } catch {
    return String(val);
  }
}

function emit(payload) {
  try {
    window.parent.postMessage({ channel: CHANNEL, ...payload }, '*');
  } catch {}
}

class SandboxErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error) {
    emit({ type: 'error', message: `${error.name || 'Error'}: ${error.message || String(error)}` });
  }
  render() {
    if (this.state.error) {
      return (
        <div className="sandbox-err">
          <strong>Runtime Error</strong>
          {'\n'}
          {String(this.state.error.message || this.state.error)}
        </div>
      );
    }
    return this.props.children;
  }
}

function patchConsole() {
  const methods = ['log', 'info', 'warn', 'error'];
  const patched = {};
  for (const method of methods) {
    patched[method] = (...args) => {
      emit({ type: 'console', level: method, text: args.map(serializeArg).join(' ') });
    };
  }
  return patched;
}

window.addEventListener('error', (event) => {
  emit({ type: 'error', message: event.message || 'Runtime error occurred.' });
});

window.addEventListener('unhandledrejection', (event) => {
  emit({ type: 'error', message: `Unhandled Promise Rejection: ${serializeArg(event.reason)}` });
});

window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.channel !== CHANNEL || data.type !== 'execute-react') return;

  const container = document.getElementById('sandbox-root');
  if (!container) return;

  if (rootInstance) {
    try {
      rootInstance.unmount();
    } catch {}
  }
  container.innerHTML = '';
  rootInstance = createRoot(container);

  emit({ type: 'clear' });

  try {
    const safeConsole = patchConsole();
    const exportsObj = {};
    const moduleObj = { exports: exportsObj };

    const requireFn = (specifier) => {
      if (specifier === 'react') return React;
      if (specifier === 'react-dom' || specifier === 'react-dom/client') return { createRoot };
      throw new Error(`Module "${specifier}" is not available in the offline browser sandbox.`);
    };

    const runner = new Function(
      'React',
      'require',
      'module',
      'exports',
      'console',
      `${data.compiledCode}\nreturn module.exports;`
    );
    const result = runner(React, requireFn, moduleObj, exportsObj, safeConsole);
    const Component =
      (typeof result === 'function' ? result : null) ||
      (result && typeof result.default === 'function' ? result.default : null) ||
      (result && typeof result.App === 'function' ? result.App : null);

    if (!Component) {
      throw new Error('Export a default React component (for example: export default function App() { ... }).');
    }

    rootInstance.render(
      <SandboxErrorBoundary>
        <Component />
      </SandboxErrorBoundary>
    );
    emit({ type: 'done', status: 'ok' });
  } catch (err) {
    const msg = err?.message || String(err);
    container.innerHTML = `<div class="sandbox-err"><strong>Execution Error</strong>\n${msg.replace(/</g, '&lt;')}</div>`;
    emit({ type: 'error', message: msg });
    emit({ type: 'done', status: 'error' });
  }
});

emit({ type: 'ready' });
