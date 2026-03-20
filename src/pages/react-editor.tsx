import { useState, useEffect, useCallback, useRef } from "react";
import Editor from "@monaco-editor/react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppNavbar } from "@/components/layout/app-navbar";
import { ReactFastPreview, type VirtualFiles } from "@/components/editor/react-fast-preview";
import { ConsolePanel, type LogMessage } from "@/components/editor/console-panel";
import { SidebarProvider } from "@/components/ui/sidebar";
import { useDebounce } from "@/hooks/use-debounce";
import { useLocalProjects } from "@/hooks/use-local-projects";
import { useToast } from "@/hooks/use-toast";
import {
  FileText, Folder, FolderOpen, Plus, Trash2, Download,
  ChevronRight, ChevronDown, Atom, LayoutDashboard, FileCode2
} from "lucide-react";
import JSZip from "jszip";
import { SEO } from "@/components/seo/SEO";

const DEFAULT_FILES: VirtualFiles = {
  "src/index.jsx": `import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);`,

  "src/App.jsx": `import Header from './components/Header';
import Counter from './components/Counter';

export default function App() {
  return (
    <div className="app">
      <Header title="My React App" />
      <main className="main-content">
        <Counter />
      </main>
    </div>
  );
}`,

  "src/components/Header.jsx": `export default function Header({ title }) {
  return (
    <header className="header">
      <div className="header-inner">
        <span className="logo">⚛️</span>
        <h1>{title}</h1>
      </div>
    </header>
  );
}`,

  "src/components/Counter.jsx": `import useCounter from '../hooks/useCounter';

export default function Counter() {
  const { count, increment, decrement, reset } = useCounter(0);

  return (
    <div className="counter-card">
      <h2 className="counter-title">Interactive Counter</h2>
      <div className="counter-display">{count}</div>
      <div className="counter-buttons">
        <button className="btn btn-secondary" onClick={decrement}>−</button>
        <button className="btn btn-ghost" onClick={reset}>Reset</button>
        <button className="btn btn-primary" onClick={increment}>+</button>
      </div>
      <p className="counter-hint">Powered by a custom React hook</p>
    </div>
  );
}`,

  "src/hooks/useCounter.js": `export default function useCounter(initialValue = 0) {
  const [count, setCount] = React.useState(initialValue);

  const increment = () => {
    console.log('Incrementing! New value:', count + 1);
    setCount(c => c + 1);
  };
  const decrement = () => setCount(c => c - 1);
  const reset = () => {
    console.log('Resetting counter');
    setCount(initialValue);
  };

  return { count, increment, decrement, reset };
}`,

  "src/utils/helpers.js": `export function formatNumber(n) {
  return new Intl.NumberFormat().format(n);
}

export function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}`,

  "src/styles.css": `* { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  min-height: 100vh;
  color: #f8fafc;
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background: rgba(30, 41, 59, 0.8);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(148, 163, 184, 0.1);
  padding: 1rem 2rem;
}

.header-inner {
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.logo { font-size: 1.8rem; }

.header h1 {
  font-size: 1.4rem;
  font-weight: 700;
  background: linear-gradient(to right, #38bdf8, #818cf8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.main-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
}

.counter-card {
  background: rgba(30, 41, 59, 0.7);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(148, 163, 184, 0.15);
  border-radius: 1.5rem;
  padding: 3rem;
  text-align: center;
  max-width: 360px;
  width: 100%;
  box-shadow: 0 25px 50px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.05);
  transition: transform 0.3s, box-shadow 0.3s;
}

.counter-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 35px 60px rgba(0,0,0,0.5), 0 0 30px rgba(56,189,248,0.1);
}

.counter-title {
  font-size: 1.1rem;
  color: #94a3b8;
  margin-bottom: 1.5rem;
  font-weight: 500;
}

.counter-display {
  font-size: 5rem;
  font-weight: 800;
  background: linear-gradient(to right, #38bdf8, #818cf8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin: 1rem 0 2rem;
  line-height: 1;
  min-height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-variant-numeric: tabular-nums;
}

.counter-buttons {
  display: flex;
  gap: 0.75rem;
  justify-content: center;
  margin-bottom: 1.5rem;
}

.btn {
  padding: 0.6rem 1.4rem;
  border-radius: 0.6rem;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: all 0.15s;
}

.btn:active { transform: scale(0.95); }

.btn-primary {
  background: #3b82f6;
  color: white;
  box-shadow: 0 4px 12px rgba(59,130,246,0.3);
}
.btn-primary:hover { background: #2563eb; box-shadow: 0 6px 16px rgba(59,130,246,0.4); }

.btn-secondary {
  background: #6366f1;
  color: white;
  box-shadow: 0 4px 12px rgba(99,102,241,0.3);
}
.btn-secondary:hover { background: #4f46e5; }

.btn-ghost {
  background: rgba(148, 163, 184, 0.1);
  color: #94a3b8;
  border: 1px solid rgba(148, 163, 184, 0.2);
}
.btn-ghost:hover { background: rgba(148, 163, 184, 0.2); color: #f8fafc; }

.counter-hint {
  font-size: 0.75rem;
  color: rgba(148, 163, 184, 0.5);
}`,
};

type FileNode = {
  name: string;
  path: string;
  type: "file" | "folder";
  children?: FileNode[];
};

function buildFileTree(files: VirtualFiles): FileNode[] {
  const tree: FileNode[] = [];
  const folders: Record<string, FileNode> = {};

  const paths = Object.keys(files).sort();

  paths.forEach((filePath) => {
    const parts = filePath.split("/");
    let currentPath = "";
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      const parentPath = currentPath;
      currentPath = currentPath ? `${currentPath}/${part}` : part;
      if (!folders[currentPath]) {
        const node: FileNode = { name: part, path: currentPath, type: "folder", children: [] };
        folders[currentPath] = node;
        if (parentPath && folders[parentPath]) {
          folders[parentPath].children!.push(node);
        } else {
          tree.push(node);
        }
      }
    }
    const fileName = parts[parts.length - 1];
    const parentPath = parts.slice(0, -1).join("/");
    const fileNode: FileNode = { name: fileName, path: filePath, type: "file" };
    if (parentPath && folders[parentPath]) {
      folders[parentPath].children!.push(fileNode);
    } else {
      tree.push(fileNode);
    }
  });

  return tree;
}

function getFileIcon(name: string) {
  if (name.endsWith(".jsx") || name.endsWith(".tsx")) return <Atom className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
  if (name.endsWith(".js") || name.endsWith(".ts")) return <FileCode2 className="w-3.5 h-3.5 text-yellow-400 shrink-0" />;
  if (name.endsWith(".css")) return <FileText className="w-3.5 h-3.5 text-blue-400 shrink-0" />;
  return <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0" />;
}

function getLanguage(path: string) {
  if (path.endsWith(".css")) return "css";
  if (path.endsWith(".html")) return "html";
  return "javascript";
}

function FileTreeNode({
  node,
  activeFile,
  onSelect,
  onDelete,
  depth = 0,
}: {
  node: FileNode;
  activeFile: string;
  onSelect: (path: string) => void;
  onDelete: (path: string) => void;
  depth?: number;
}) {
  const [open, setOpen] = useState(true);

  if (node.type === "folder") {
    return (
      <div>
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1 px-2 py-0.5 w-full text-left text-xs text-muted-foreground hover:text-foreground hover:bg-white/5 rounded transition-colors group"
          style={{ paddingLeft: `${8 + depth * 12}px` }}
        >
          {open ? <ChevronDown className="w-3 h-3 shrink-0" /> : <ChevronRight className="w-3 h-3 shrink-0" />}
          {open ? <FolderOpen className="w-3.5 h-3.5 text-yellow-400/80 shrink-0" /> : <Folder className="w-3.5 h-3.5 text-yellow-400/80 shrink-0" />}
          <span className="truncate font-medium">{node.name}</span>
        </button>
        {open && node.children?.map((child) => (
          <FileTreeNode key={child.path} node={child} activeFile={activeFile} onSelect={onSelect} onDelete={onDelete} depth={depth + 1} />
        ))}
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-1.5 px-2 py-0.5 cursor-pointer text-xs rounded group transition-colors ${
        activeFile === node.path
          ? "bg-primary/20 text-primary border-l-2 border-primary"
          : "text-muted-foreground hover:text-foreground hover:bg-white/5"
      }`}
      style={{ paddingLeft: `${8 + depth * 12}px` }}
      onClick={() => onSelect(node.path)}
    >
      {getFileIcon(node.name)}
      <span className="truncate flex-1">{node.name}</span>
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(node.path); }}
        className="opacity-0 group-hover:opacity-100 p-0.5 text-muted-foreground hover:text-destructive transition-all"
      >
        <Trash2 className="w-3 h-3" />
      </button>
    </div>
  );
}

async function downloadProjectZip(files: VirtualFiles, projectName: string) {
  const zip = new JSZip();

  zip.file("package.json", JSON.stringify({
    name: projectName.toLowerCase().replace(/\s+/g, "-") || "my-react-app",
    version: "1.0.0",
    private: true,
    dependencies: {
      "react": "^18.2.0",
      "react-dom": "^18.2.0",
      "react-scripts": "5.0.1"
    },
    scripts: {
      "start": "react-scripts start",
      "build": "react-scripts build",
      "test": "react-scripts test"
    },
    browserslist: {
      "production": [">0.2%", "not dead", "not op_mini all"],
      "development": ["last 1 chrome version", "last 1 firefox version", "last 1 safari version"]
    }
  }, null, 2));

  zip.file("public/index.html", `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${projectName || "React App"}</title>
</head>
<body>
  <noscript>You need to enable JavaScript to run this app.</noscript>
  <div id="root"></div>
</body>
</html>`);

  zip.file("README.md", `# ${projectName || "My React App"}

Built with CodePlayground — https://codeplayground.app

## Getting Started

\`\`\`bash
npm install
npm start
\`\`\`

## Build for Production

\`\`\`bash
npm run build
\`\`\`
`);

  zip.file(".gitignore", `node_modules/\n.env\nbuild/\n`);

  // Add all project files, converting index.jsx to index.js with ReactDOM import fixed
  Object.entries(files).forEach(([path, content]) => {
    // Move src/index.jsx entry to src/index.js with proper imports
    let finalContent = content;
    if (path === "src/index.jsx") {
      finalContent = `import React from 'react';\nimport ReactDOM from 'react-dom/client';\n` + content;
    } else if (path.endsWith(".jsx") || path.endsWith(".js")) {
      // Add React import if using JSX
      if (content.includes("<") && !content.startsWith("import React")) {
        finalContent = `import React from 'react';\n` + content;
      }
    }
    zip.file(path, finalContent);
  });

  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${projectName || "react-project"}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function ReactEditor() {
  const searchParams = new URLSearchParams(window.location.search);
  const projectId = searchParams.get("id");

  const { createProject, updateProject, getProject } = useLocalProjects();
  const { toast } = useToast();

  const [projectName, setProjectName] = useState("Untitled React App");
  const [files, setFiles] = useState<VirtualFiles>(DEFAULT_FILES);
  const [activeFile, setActiveFile] = useState("src/App.jsx");
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [newFileName, setNewFileName] = useState("");
  const [showNewFile, setShowNewFile] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles || uploadedFiles.length === 0) return;

    if (uploadedFiles.length === 1 && uploadedFiles[0].name.endsWith(".zip")) {
      try {
        const zip = new JSZip();
        const zipContent = await zip.loadAsync(uploadedFiles[0]);
        const newFiles: VirtualFiles = {};
        let firstFile = "";
        for (const [relativePath, zipEntry] of Object.entries(zipContent.files)) {
          if (!zipEntry.dir && !relativePath.includes("node_modules") && !relativePath.startsWith(".") && !relativePath.includes(".git/")) {
            const content = await zipEntry.async("string");
            const parts = relativePath.split('/');
            const cleanPath = parts.length > 1 && parts[0] === uploadedFiles[0].name.replace('.zip', '') ? parts.slice(1).join('/') : relativePath;
            newFiles[cleanPath] = content;
            if (!firstFile || cleanPath.endsWith(".jsx") || cleanPath.endsWith(".js") || cleanPath.endsWith(".tsx")) {
              firstFile = cleanPath;
            }
          }
        }
        if (Object.keys(newFiles).length > 0) {
          setFiles(newFiles);
          setActiveFile(firstFile || Object.keys(newFiles)[0]);
          toast({ title: "Project imported from ZIP!" });
        }
      } catch (err) {
        toast({ title: "Failed to read ZIP file", variant: "destructive" });
      }
    } else {
      const newFiles: VirtualFiles = {};
      let firstFile = "";
      for (let i = 0; i < uploadedFiles.length; i++) {
        const file = uploadedFiles[i];
        const rawPath = file.webkitRelativePath || file.name;
        if (rawPath.includes("node_modules") || rawPath.includes("/.") || rawPath.startsWith(".")) continue;
        const parts = rawPath.split('/');
        const cleanPath = parts.length > 1 ? parts.slice(1).join('/') : rawPath;
        const content = await file.text();
        newFiles[cleanPath] = content;
        if (!firstFile || cleanPath.endsWith(".jsx") || cleanPath.endsWith(".js") || cleanPath.endsWith(".tsx")) {
          firstFile = cleanPath;
        }
      }
      if (Object.keys(newFiles).length > 0) {
        setFiles(newFiles);
        setActiveFile(firstFile || Object.keys(newFiles)[0]);
        toast({ title: "Project files imported!" });
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [toast]);

  const handleReset = useCallback(() => {
    if (confirm("Are you sure you want to reset the project? All your changes will be lost.")) {
      setFiles(DEFAULT_FILES);
      setActiveFile("src/App.jsx");
      toast({ title: "Project reset to defaults." });
    }
  }, [toast]);

  useEffect(() => {
    if (projectId) {
      const proj = getProject(projectId);
      if (proj && proj.type === "react") {
        setProjectName(proj.name);
        try {
          const parsed = JSON.parse(proj.js || "{}");
          if (typeof parsed === "object" && Object.keys(parsed).length > 0) {
            setFiles(parsed);
            setActiveFile(Object.keys(parsed)[0]);
          }
        } catch {
          setFiles({ "src/App.jsx": proj.js || "", "src/styles.css": proj.css || "" });
        }
      }
    }
  }, [projectId]);

  const debouncedFiles = useDebounce(files, 600);

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      const serialized = JSON.stringify(files);
      if (projectId) {
        updateProject(projectId, { name: projectName, js: serialized });
        toast({ title: "Project saved!" });
      } else {
        const newProj = createProject(projectName, "react", { js: serialized });
        toast({ title: "Project created!" });
        window.history.replaceState({}, "", `/react-editor?id=${newProj.id}`);
      }
    } catch {
      toast({ title: "Failed to save", variant: "destructive" });
    } finally {
      setTimeout(() => setIsSaving(false), 400);
    }
  }, [files, projectName, projectId, createProject, updateProject, toast]);

  const handleDownload = useCallback(async () => {
    setIsDownloading(true);
    try {
      await downloadProjectZip(files, projectName);
      toast({ title: "Project downloaded as ZIP!" });
    } catch (e) {
      toast({ title: "Download failed", variant: "destructive" });
    } finally {
      setIsDownloading(false);
    }
  }, [files, projectName, toast]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSave]);

  const handleAddFile = () => {
    if (!newFileName.trim()) return;
    const path = newFileName.startsWith("src/") ? newFileName : `src/${newFileName}`;
    setFiles((prev) => ({ ...prev, [path]: "" }));
    setActiveFile(path);
    setNewFileName("");
    setShowNewFile(false);
  };

  const handleDeleteFile = (path: string) => {
    if (Object.keys(files).length <= 1) {
      toast({ title: "Cannot delete the last file", variant: "destructive" });
      return;
    }
    if (!confirm(`Delete ${path}?`)) return;
    setFiles((prev) => {
      const next = { ...prev };
      delete next[path];
      return next;
    });
    if (activeFile === path) {
      setActiveFile(Object.keys(files).find((f) => f !== path) || "");
    }
  };

  const fileTree = buildFileTree(files);

  return (
    <SidebarProvider style={{ "--sidebar-width": "16rem", "--sidebar-width-icon": "3rem" } as React.CSSProperties}>
      <SEO 
        title="Best Free React Playground & Online Code Editor"
        description="A full-featured React browser compiler. Test hooks, design Tailwind components, and export Create-React-App ready code instantly."
        keywords="react online compiler, test react hooks online, advanced jsx playground, build create react app online, browser react ide for developers, react sandbox for students, frontend react interview prep"
      />
      <div className="flex flex-col min-h-screen w-full bg-background overflow-x-hidden">
        <div className="flex h-[100vh] w-full shrink-0 border-b border-border/50 shadow-2xl z-10">
          <AppSidebar />

          <div className="flex flex-col flex-1 min-w-0 relative bg-background">
          <AppNavbar
            title={projectName}
            mode="react"
            isSaving={isSaving}
            onSave={handleSave}
            onDownload={handleDownload}
            isDownloading={isDownloading}
            onUpload={handleUploadClick}
            onReset={handleReset}
          />

          <main className="flex-1 overflow-hidden">
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: "none" }}
              accept=".zip,.js,.jsx,.ts,.tsx,.css,.html,.json"
              {...({ webkitdirectory: "", directory: "" } as any)}
              onChange={handleFileUpload}
              multiple
            />
            <PanelGroup direction="horizontal">
              {/* File Tree Panel */}
              <Panel defaultSize={14} minSize={10} className="flex flex-col bg-[#161b22] border-r border-white/5">
                <div className="flex items-center justify-between px-2 py-2 border-b border-white/5">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold pl-1">Explorer</span>
                  <button
                    onClick={() => setShowNewFile(!showNewFile)}
                    className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-white/10 transition-colors"
                    title="New file"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {showNewFile && (
                  <div className="px-2 py-1.5 border-b border-white/5">
                    <input
                      autoFocus
                      className="w-full text-xs bg-white/5 border border-white/10 rounded px-2 py-1 text-foreground focus:outline-none focus:border-primary/50"
                      placeholder="components/MyComp.jsx"
                      value={newFileName}
                      onChange={(e) => setNewFileName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAddFile();
                        if (e.key === "Escape") setShowNewFile(false);
                      }}
                    />
                  </div>
                )}

                <div className="flex-1 overflow-y-auto py-1 text-xs">
                  <div className="px-2 py-0.5 text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-1">
                    {projectName}
                  </div>
                  {fileTree.map((node) => (
                    <FileTreeNode
                      key={node.path}
                      node={node}
                      activeFile={activeFile}
                      onSelect={setActiveFile}
                      onDelete={handleDeleteFile}
                    />
                  ))}
                </div>
              </Panel>

              <PanelResizeHandle className="Resizer" />

              {/* Monaco Editor Panel */}
              <Panel defaultSize={36} minSize={15} className="flex flex-col bg-[#1e1e1e]">
                <div className="flex items-center bg-[#252526] border-b border-white/5 px-3 py-2 min-h-[36px]">
                  {activeFile && (
                    <div className="flex items-center gap-2">
                      {getFileIcon(activeFile.split("/").pop() || "")}
                      <span className="text-xs text-foreground font-medium">{activeFile.split("/").pop()}</span>
                      <span className="text-[10px] text-muted-foreground/50">{activeFile}</span>
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  {activeFile && (
                    <Editor
                      height="100%"
                      language={getLanguage(activeFile)}
                      theme="vs-dark"
                      value={files[activeFile] || ""}
                      onChange={(v) => setFiles((prev) => ({ ...prev, [activeFile]: v || "" }))}
                      options={{
                        minimap: { enabled: false },
                        fontSize: 13,
                        wordWrap: "on",
                        padding: { top: 12 },
                        lineNumbers: "on",
                        scrollBeyondLastLine: false,
                        smoothScrolling: true,
                        cursorSmoothCaretAnimation: "on",
                        bracketPairColorization: { enabled: true },
                        autoClosingBrackets: "always",
                        autoClosingQuotes: "always",
                        suggest: { preview: true },
                        tabSize: 2,
                      }}
                    />
                  )}
                </div>
              </Panel>

              <PanelResizeHandle className="Resizer" />

              {/* Preview + Console Panel */}
              <Panel defaultSize={50} minSize={20}>
                <PanelGroup direction="vertical">
                  <Panel defaultSize={62} className="relative">
                    <div className="absolute top-2 right-2 z-10 pointer-events-none">
                      <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur text-[10px] px-2.5 py-1 rounded-full shadow-sm text-muted-foreground font-medium border border-white/10">
                        <LayoutDashboard className="w-3 h-3" />
                        React Preview
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse ml-1" />
                      </div>
                    </div>
                    <ReactFastPreview
                      files={debouncedFiles}
                      onLog={(log) => setLogs((prev) => [...prev.slice(-199), log])}
                    />
                  </Panel>

                  <PanelResizeHandle className="Resizer" />

                  <Panel defaultSize={38}>
                    <ConsolePanel logs={logs} onClear={() => setLogs([])} />
                  </Panel>
                </PanelGroup>
              </Panel>
            </PanelGroup>
          </main>
        </div>
      </div>
      <ReactEditorSEOContent />
    </div>
    </SidebarProvider>
  );
}

function ReactEditorSEOContent() {
  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-32 prose prose-invert prose-lg prose-cyan w-full">
      <h1 className="text-4xl font-extrabold tracking-tight mb-8 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
        The Ultimate Free React Playground for Builders
      </h1>
      
      <p className="lead text-xl text-muted-foreground mb-12">
        Spinning up a modern React application can be tedious. Executing <code>npx create-react-app</code> or <code>npm create vite@latest</code> requires downloading hundreds of megabytes of node modules, waiting for installations, and consuming local system resources. CodePlayground transforms this entire workflow into a seamless, browser-native <strong>React Online IDE</strong> that boots up in milliseconds.
      </p>

      <div className="p-8 bg-card border border-border rounded-3xl shadow-xl mb-16">
        <h2 className="text-2xl font-bold mb-4 mt-0 text-foreground">Why React Developers Love Our IDE</h2>
        <ul className="space-y-4 mb-0">
          <li><strong>Multi-File Architecture:</strong> Unlike basic REPLs, we support full file-tree routing. Create <code>/components</code>, <code>/hooks</code>, and <code>/utils</code> right in the browser. Import modules relatively just like VS Code!</li>
          <li><strong>Babel Transpilation Online:</strong> Under the hood, we route your JSX and modern ES6+ through a highly optimized Babel standalone worker. It transpiles and executes complex React constructs flawlessly without touching a backend server.</li>
          <li><strong>1-Click NPM Project Download:</strong> Ready to move to production? Click 'Download ZIP'. We automatically generate a valid <code>package.json</code>, webpack configuration, and proper entry points so you can simply run <code>npm i</code> natively.</li>
        </ul>
      </div>

      <h2 className="text-3xl font-bold mt-16 mb-6">Mastering React Hooks and Components Online</h2>
      <p>
        The complexity of React often lies in understanding component lifecycle hooks. Our free React editor makes practicing <code>useState</code>, <code>useEffect</code>, <code>useCallback</code>, and <code>useMemo</code> visual and interactive.
      </p>
      <p>
        By splitting your interface into the IDE, Live Preview, and the integrated Developer Console, you can accurately track state mutations. If you trigger an infinite render loop in <code>useEffect</code>, instead of crashing your system, our scoped error boundaries catch the violation and output readable React error stack traces directly to your interface.
      </p>

      <h3 className="text-2xl font-bold mt-12 mb-4">A Zero-Friction Sandbox for Component Libraries</h3>
      <p>
        Design systems and UI libraries like TailwindCSS, Material UI, or Radix are the backbone of modern frontend development. Our React compiler ensures that writing styled components works inherently. Test a complex dark-mode toggle or an interactive data dashboard. You can create as many `*.jsx` or `*.css` files as your project dictates, linking them up intuitively through raw imports. 
      </p>

      <div className="my-16 border-t border-border/50"></div>

      <h2 className="text-3xl font-bold mb-6">CodeSandbox Alternative: Why Client-Side Compiling Wins</h2>
      <p>
        Cloud IDEs like CodeSandbox, StackBlitz, and Replit changed the way we share code. However, they rely heavily on server-side spinning (often using Docker containers). This restricts you when the servers are under heavy load, blocks you if you lose immediate internet access, and frequently results in "Please wait to wake up project" notifications on free tiers.
      </p>
      
      <p>
        CodePlayground shifts the computational heavy lifting to your local machine’s browser. The React compilation happens on the client. 
      </p>
      <ul>
        <li><strong>Unmatched Speed:</strong> Hot Module Reloading (HMR) simulates instantly.</li>
        <li><strong>Privacy:</strong> Work on proprietary internal components securely without transmitting your source code to our databases.</li>
        <li><strong>Offline Resiliency:</strong> Once the editor loads, your compilation engine continues working seamlessly. </li>
      </ul>

      <div className="my-16 border-t border-border/50"></div>

      <h2 className="text-3xl font-bold mb-8">Frequently Asked Questions</h2>
      <div className="space-y-8">
        <div>
          <h4 className="text-xl font-bold text-cyan-400 mb-2">Can I create multiple files and folders in this React editor?</h4>
          <p className="text-muted-foreground m-0">Absolutely. The left panel features an Explorer file tree. Click the "+" icon to generate new `.jsx`, `.js`, or `.css` files. You can nest them dynamically (e.g. <code>components/Button.jsx</code>) and import them freely inside `App.jsx`.</p>
        </div>
        <div>
          <h4 className="text-xl font-bold text-cyan-400 mb-2">How do I export my finished React project?</h4>
          <p className="text-muted-foreground m-0">Simply click the "Download" icon in the navigation bar. Our framework converts your virtual file tree into a production-ready Zip archive, complete with a boilerplate <code>public/index.html</code> and <code>package.json</code> formatted specifically for Create-React-App structures.</p>
        </div>
        <div>
          <h4 className="text-xl font-bold text-cyan-400 mb-2">Are there limitations on what React features I can practice?</h4>
          <p className="text-muted-foreground m-0">No! The editor provides full access to React v18 functionality. You can utilize React Context Providers, Portals, Suspense, Error Boundaries, custom hooks, and external REST API fetching via `fetch()` without restriction.</p>
        </div>
      </div>
      </article>
  );
}
