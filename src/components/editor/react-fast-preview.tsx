import { useEffect, useRef, useMemo, useCallback } from "react";
import type { LogMessage } from "./console-panel";

export type VirtualFiles = Record<string, string>;

interface ReactFastPreviewProps {
  files: VirtualFiles;
  onLog: (log: LogMessage) => void;
}

function getBoilerplateDoc(): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style id="__user_styles__"></style>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    #__error_display__ {
      display: none;
      margin: 16px;
      padding: 16px;
      background: #ff000015;
      border: 1px solid #ff4444;
      border-radius: 8px;
      color: #ff4444;
      font-family: monospace;
      font-size: 13px;
      white-space: pre-wrap;
      word-break: break-all;
    }
  </style>
</head>
<body>
  <div id="root"></div>
  <div id="__error_display__"></div>

  <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>

  <script>
    // Console overrides
    (function() {
      function post(type, args) {
        var stringified = Array.from(args).map(function(a) {
          if (a === null) return 'null';
          if (a === undefined) return 'undefined';
          try { return typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a); }
          catch(e) { return String(a); }
        });
        window.parent.postMessage({ source: 'iframe-console', type: type, args: stringified }, '*');
      }
      var _log = console.log, _err = console.error, _warn = console.warn, _info = console.info;
      console.log   = function() { post('log',  arguments); _log.apply(console, arguments); };
      console.error = function() { post('error',arguments); _err.apply(console, arguments); };
      console.warn  = function() { post('warn', arguments); _warn.apply(console,arguments); };
      console.info  = function() { post('info', arguments); _info.apply(console,arguments); };
      window.onerror = function(msg, url, line, col, err) {
        post('error', [msg + ' (line ' + line + ')']);
        showError(msg + ' (line ' + line + ')');
      };
    })();

    function showError(msg) {
      var el = document.getElementById('__error_display__');
      el.style.display = 'block';
      el.textContent = msg;
    }
    function clearError() {
      var el = document.getElementById('__error_display__');
      el.style.display = 'none';
      el.textContent = '';
    }

    // Simple in-browser module bundler
    function bundleFiles(files) {
      var visited = [];
      var chunks = [];

      function resolvePath(importPath, currentDir) {
        // Join currentDir + importPath and normalize
        var parts = (currentDir + '/' + importPath).split('/');
        var resolved = [];
        for (var i = 0; i < parts.length; i++) {
          if (parts[i] === '..') resolved.pop();
          else if (parts[i] !== '.') resolved.push(parts[i]);
        }
        return resolved.join('/');
      }

      function tryResolve(path, files) {
        var exts = ['', '.jsx', '.js', '.tsx', '.ts'];
        for (var i = 0; i < exts.length; i++) {
          if (files[path + exts[i]]) return path + exts[i];
        }
        return null;
      }

      function processFile(filePath) {
        if (visited.indexOf(filePath) !== -1) return;
        visited.push(filePath);

        var code = files[filePath] || '';
        var dir = filePath.split('/').slice(0, -1).join('/');

        // Find all local imports and process them first
        var localImportRegex = /import\s+[^'"]*?from\s+['"](\.[^'"]+)['"]\s*;?/g;
        var match;
        while ((match = localImportRegex.exec(code)) !== null) {
          var resolvedNoExt = resolvePath(match[1], dir);
          var resolved = tryResolve(resolvedNoExt, files);
          if (resolved) processFile(resolved);
        }

        var processed = code;
        
        // Handle React imports (e.g., import { useState } from 'react')
        processed = processed.replace(/import\s+(?:React\s*,?\s*)?\{([^}]+)\}\s+from\s+['"]react['"]\s*;?/g, function(_, imports) {
          return 'const {' + imports + '} = React;';
        });
        
        // Strip other variable assignment imports
        processed = processed.replace(/import\s+[^'"]*\s+from\s+['"][^'"]+['"]\s*;?/g, '');
        
        // Strip side-effect imports (e.g., import './styles.css')
        processed = processed.replace(/import\s+['"][^'"]+['"]\s*;?/g, '');

        // Strip export keywords
        processed = processed
          .replace(/\bexport\s+default\s+/g, '')
          .replace(/\bexport\s+(function|const|let|var|class)\b/g, '$1');

        chunks.push('/* ---- ' + filePath + ' ---- */');
        chunks.push(processed);
      }

      // Determine entry file
      var entry = null;
      var candidates = ['src/index.jsx','src/index.js','src/App.jsx','src/App.js'];
      for (var i = 0; i < candidates.length; i++) {
        if (files[candidates[i]]) { entry = candidates[i]; break; }
      }
      if (!entry) {
        // fallback: first jsx file
        var keys = Object.keys(files);
        for (var j = 0; j < keys.length; j++) {
          if (keys[j].endsWith('.jsx') || keys[j].endsWith('.js')) {
            entry = keys[j]; break;
          }
        }
      }

      if (entry) processFile(entry);
      return chunks.join('\\n');
    }

    var _currentRoot = null;

    function updatePreview(files) {
      clearError();
      var cssFile = null;
      var jsFiles = {};
      Object.keys(files).forEach(function(k) {
        if (k.endsWith('.css')) cssFile = files[k];
        else jsFiles[k] = files[k];
      });

      // Update styles
      document.getElementById('__user_styles__').textContent = cssFile || '';

      try {
        var bundled = bundleFiles(jsFiles);
        var transformed = Babel.transform(bundled, {
          presets: ['env', 'react'],
          filename: 'bundle.jsx'
        }).code;

        // Unmount old root
        if (_currentRoot) {
          try { _currentRoot.unmount(); } catch(e) {}
        }
        document.getElementById('root').innerHTML = '';

        // Eval in iframe scope (has access to React, ReactDOM, document, etc.)
        eval(transformed);

        // If no root.render() was called in the code, auto-render App
        if (!_currentRoot) {
          if (typeof App !== 'undefined') {
            _currentRoot = ReactDOM.createRoot(document.getElementById('root'));
            _currentRoot.render(React.createElement(App));
          }
        }

      } catch(e) {
        console.error(e.message || String(e));
        showError(e.message || String(e));
      }
    }

    // Listen for code updates from parent
    window.addEventListener('message', function(evt) {
      if (!evt.data) return;
      if (evt.data.type === 'UPDATE') {
        updatePreview(evt.data.files);
      }
    });

    // Signal ready
    window.parent.postMessage({ source: 'iframe-ready' }, '*');
  </script>
</body>
</html>`;
}

export function ReactFastPreview({ files, onLog }: ReactFastPreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const isReadyRef = useRef(false);
  const pendingUpdateRef = useRef<VirtualFiles | null>(null);

  const boilerplate = useMemo(() => getBoilerplateDoc(), []);

  const sendUpdate = useCallback((filesToSend: VirtualFiles) => {
    if (!iframeRef.current?.contentWindow) return;
    iframeRef.current.contentWindow.postMessage({ type: "UPDATE", files: filesToSend }, "*");
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data) return;
      if (event.data.source === "iframe-ready") {
        isReadyRef.current = true;
        if (pendingUpdateRef.current) {
          sendUpdate(pendingUpdateRef.current);
          pendingUpdateRef.current = null;
        }
      } else if (event.data.source === "iframe-console") {
        onLog({
          type: event.data.type as any,
          content: event.data.args.join(" "),
          timestamp: new Date(),
        });
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onLog, sendUpdate]);

  useEffect(() => {
    if (isReadyRef.current) {
      sendUpdate(files);
    } else {
      pendingUpdateRef.current = files;
    }
  }, [files, sendUpdate]);

  return (
    <div className="w-full h-full bg-white relative">
      <iframe
        ref={iframeRef}
        title="react-preview"
        sandbox="allow-scripts allow-same-origin"
        srcDoc={boilerplate}
        className="w-full h-full border-none absolute inset-0"
      />
    </div>
  );
}
