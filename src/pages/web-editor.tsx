import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import Editor from "@monaco-editor/react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppNavbar } from "@/components/layout/app-navbar";
import { PreviewIframe } from "@/components/editor/preview-iframe";
import { ConsolePanel, type LogMessage } from "@/components/editor/console-panel";
import { SidebarProvider } from "@/components/ui/sidebar";
import { useDebounce } from "@/hooks/use-debounce";
import { useLocalProjects } from "@/hooks/use-local-projects";
import { useToast } from "@/hooks/use-toast";
import { FileCode2, Paintbrush, FileJson, LayoutDashboard } from "lucide-react";

const DEFAULT_HTML = `<div class="container">\n  <h1>Hello Web World</h1>\n  <p>Start editing to see magic happen!</p>\n  <button id="btn">Click Me</button>\n</div>`;
const DEFAULT_CSS = `.container {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  height: 100vh;\n  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);\n}\n\nh1 {\n  color: #2c3e50;\n  font-size: 3rem;\n  margin-bottom: 0.5rem;\n}\n\nbutton {\n  margin-top: 1rem;\n  padding: 10px 24px;\n  background: #3498db;\n  color: white;\n  border: none;\n  border-radius: 6px;\n  font-weight: bold;\n  cursor: pointer;\n  transition: transform 0.2s, box-shadow 0.2s;\n}\n\nbutton:hover {\n  transform: translateY(-2px);\n  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);\n}`;
const DEFAULT_JS = `document.getElementById('btn').addEventListener('click', () => {\n  console.log('Button was clicked!');\n  alert('Magic happened!');\n});\n\nconsole.log('Editor initialized');`;

export default function WebEditor() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const projectId = searchParams.get("id");
  
  const { createProject, updateProject, getProject } = useLocalProjects();
  const { toast } = useToast();

  const [projectName, setProjectName] = useState("Untitled Web Project");
  const [html, setHtml] = useState(DEFAULT_HTML);
  const [css, setCss] = useState(DEFAULT_CSS);
  const [js, setJs] = useState(DEFAULT_JS);
  const [activeTab, setActiveTab] = useState<"html" | "css" | "js">("html");
  
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Load project if ID is provided
  useEffect(() => {
    if (projectId) {
      const proj = getProject(projectId);
      if (proj && proj.type === "html-css-js") {
        setProjectName(proj.name);
        setHtml(proj.html || "");
        setCss(proj.css || "");
        setJs(proj.js || "");
      }
    }
  }, [projectId, getProject]);

  const debouncedHtml = useDebounce(html, 500);
  const debouncedCss = useDebounce(css, 500);
  const debouncedJs = useDebounce(js, 500);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (projectId) {
        updateProject(projectId, { name: projectName, html, css, js });
        toast({ title: "Project saved successfully!" });
      } else {
        const newProj = createProject(projectName, "html-css-js", { html, css, js });
        toast({ title: "Project created and saved!" });
        // Optionally update URL to include new ID, but keeping it simple
        window.history.replaceState({}, '', `/editor?id=${newProj.id}`);
      }
    } catch (e) {
      toast({ title: "Failed to save project", variant: "destructive" });
    } finally {
      setTimeout(() => setIsSaving(false), 500);
    }
  };

  // Keyboard shortcut Ctrl+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [html, css, js, projectName, projectId]);

  return (
    <SidebarProvider style={{ "--sidebar-width": "16rem", "--sidebar-width-icon": "3rem" } as React.CSSProperties}>
      <div className="flex h-screen w-full bg-background overflow-hidden">
        <AppSidebar />
        
        <div className="flex flex-col flex-1 min-w-0">
          <AppNavbar 
            title={projectName} 
            mode="web"
            isSaving={isSaving}
            onSave={handleSave}
            onFormat={() => {
              // Minimal format mock, Monaco does this internally via shortcuts
              toast({ title: "Code formatting requested. (Use Shift+Alt+F in editor)" });
            }}
          />
          
          <main className="flex-1 overflow-hidden">
            <PanelGroup direction="horizontal">
              {/* Left Panel: Editor */}
              <Panel defaultSize={45} minSize={20} className="flex flex-col bg-[#1e1e1e]">
                <div className="flex bg-[#252526] border-b border-border/10 overflow-x-auto no-scrollbar">
                  <div 
                    className={`editor-tab ${activeTab === "html" ? "active" : ""}`}
                    onClick={() => setActiveTab("html")}
                  >
                    <FileCode2 className="w-4 h-4 text-orange-500" /> index.html
                  </div>
                  <div 
                    className={`editor-tab ${activeTab === "css" ? "active" : ""}`}
                    onClick={() => setActiveTab("css")}
                  >
                    <Paintbrush className="w-4 h-4 text-blue-400" /> styles.css
                  </div>
                  <div 
                    className={`editor-tab ${activeTab === "js" ? "active" : ""}`}
                    onClick={() => setActiveTab("js")}
                  >
                    <FileJson className="w-4 h-4 text-yellow-400" /> script.js
                  </div>
                </div>
                
                <div className="flex-1 relative">
                  {activeTab === "html" && (
                    <Editor
                      height="100%"
                      defaultLanguage="html"
                      theme="vs-dark"
                      value={html}
                      onChange={(v) => setHtml(v || "")}
                      options={{ minimap: { enabled: false }, fontSize: 14, wordWrap: "on", padding: { top: 16 } }}
                    />
                  )}
                  {activeTab === "css" && (
                    <Editor
                      height="100%"
                      defaultLanguage="css"
                      theme="vs-dark"
                      value={css}
                      onChange={(v) => setCss(v || "")}
                      options={{ minimap: { enabled: false }, fontSize: 14, wordWrap: "on", padding: { top: 16 } }}
                    />
                  )}
                  {activeTab === "js" && (
                    <Editor
                      height="100%"
                      defaultLanguage="javascript"
                      theme="vs-dark"
                      value={js}
                      onChange={(v) => setJs(v || "")}
                      options={{ minimap: { enabled: false }, fontSize: 14, wordWrap: "on", padding: { top: 16 } }}
                    />
                  )}
                </div>
              </Panel>

              <PanelResizeHandle className="Resizer" />

              {/* Right Panel: Preview & Console */}
              <Panel defaultSize={55} minSize={20}>
                <PanelGroup direction="vertical">
                  <Panel defaultSize={70} className="relative">
                    <div className="absolute top-0 right-0 z-10 p-2 pointer-events-none">
                      <div className="bg-background/80 backdrop-blur text-[10px] px-2 py-1 rounded shadow-sm text-muted-foreground font-medium flex items-center border border-border/50">
                        <LayoutDashboard className="w-3 h-3 mr-1" /> Live Preview
                      </div>
                    </div>
                    <PreviewIframe
                      mode="web"
                      html={debouncedHtml}
                      css={debouncedCss}
                      js={debouncedJs}
                      onLog={(log) => setLogs((prev) => [...prev, log])}
                    />
                  </Panel>
                  
                  <PanelResizeHandle className="Resizer" />
                  
                  <Panel defaultSize={30}>
                    <ConsolePanel 
                      logs={logs} 
                      onClear={() => setLogs([])} 
                    />
                  </Panel>
                </PanelGroup>
              </Panel>
            </PanelGroup>
          </main>

          {/* Bottom Ad Banner */}
          <div className="h-[50px] sm:h-[90px] w-full bg-muted/80 border-t border-border flex flex-col items-center justify-center">
            <span className="text-muted-foreground font-semibold text-xs sm:text-sm">AdSense Leaderboard (728x90)</span>
            <span className="text-[10px] text-muted-foreground/60">Advertisement</span>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}
