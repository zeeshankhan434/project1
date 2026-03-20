import { useEffect, useRef } from "react";
import type { LogMessage } from "./console-panel";

interface PreviewIframeProps {
  html: string;
  css: string;
  js: string;
  mode: "web" | "react";
  onLog: (log: LogMessage) => void;
}

export function PreviewIframe({ html, css, js, mode, onLog }: PreviewIframeProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Security check could be added here, but it's a sandbox
      if (event.data?.source === "iframe-console") {
        onLog({
          type: event.data.type as any,
          content: event.data.args.join(" "),
          timestamp: new Date(),
        });
      } else if (event.data?.source === "iframe-error") {
        onLog({
          type: "error",
          content: `${event.data.error} (Line ${event.data.line})`,
          timestamp: new Date(),
        });
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onLog]);

  const getSrcDoc = () => {
    const consoleInterceptor = `
      <script>
        const originalLog = console.log;
        const originalError = console.error;
        const originalWarn = console.warn;
        const originalInfo = console.info;

        function post(type, args) {
           window.parent.postMessage({ source: 'iframe-console', type, args: Array.from(args).map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)) }, '*');
        }

        console.log = function(...args) { post('log', args); originalLog.apply(console, args); };
        console.error = function(...args) { post('error', args); originalError.apply(console, args); };
        console.warn = function(...args) { post('warn', args); originalWarn.apply(console, args); };
        console.info = function(...args) { post('info', args); originalInfo.apply(console, args); };

        window.onerror = function(msg, url, line, col, error) {
           window.parent.postMessage({ source: 'iframe-error', error: msg, line, col }, '*');
        };
      </script>
    `;

    if (mode === "react") {
      return `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          ${consoleInterceptor}
          <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
          <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
          <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 16px; background-color: transparent; }
            * { box-sizing: border-box; }
            ${css}
          </style>
        </head>
        <body>
          <div id="root"></div>
          <script type="text/babel">
            try {
              ${js}
            } catch(e) {
              console.error(e);
            }
          </script>
        </body>
        </html>
      `;
    }

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        ${consoleInterceptor}
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 16px; background-color: transparent; }
          * { box-sizing: border-box; }
          ${css}
        </style>
      </head>
      <body>
        ${html}
        <script>
          try {
            ${js}
          } catch(e) {
            console.error(e);
          }
        </script>
      </body>
      </html>
    `;
  };

  return (
    <div className="w-full h-full bg-white relative">
      <iframe
        ref={iframeRef}
        title="preview"
        sandbox="allow-scripts allow-same-origin"
        srcDoc={getSrcDoc()}
        className="w-full h-full border-none absolute inset-0"
      />
    </div>
  );
}
