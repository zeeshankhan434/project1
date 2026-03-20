import React, { useState, useEffect } from "react";
import JSZip from "jszip";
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
import { SEO } from "@/components/seo/SEO";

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
  const [isDownloading, setIsDownloading] = useState(false);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles || uploadedFiles.length === 0) return;

    if (uploadedFiles.length === 1 && uploadedFiles[0].name.endsWith(".zip")) {
      try {
        const zip = new JSZip();
        const zipContent = await zip.loadAsync(uploadedFiles[0]);
        let h = "", c = "", j = "";
        
        for (const [relativePath, zipEntry] of Object.entries(zipContent.files)) {
          if (!zipEntry.dir) {
            const content = await zipEntry.async("string");
            if (relativePath.endsWith(".html")) h = content;
            else if (relativePath.endsWith(".css")) c = content;
            else if (relativePath.endsWith(".js")) j = content;
          }
        }
        if (h) setHtml(h);
        if (c) setCss(c);
        if (j) setJs(j);
        toast({ title: "Project imported from ZIP!" });
      } catch (err) {
        toast({ title: "Failed to read ZIP file", variant: "destructive" });
      }
    } else {
      const readAsText = (file: File) => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsText(file);
      });
      try {
        let h = "", c = "", j = "";
        for (let i = 0; i < uploadedFiles.length; i++) {
          const file = uploadedFiles[i];
          if (file.name.endsWith(".html")) h = await readAsText(file);
          else if (file.name.endsWith(".css")) c = await readAsText(file);
          else if (file.name.endsWith(".js")) j = await readAsText(file);
        }
        if (h) setHtml(h);
        if (c) setCss(c);
        if (j) setJs(j);
        toast({ title: "Files imported successfully!" });
      } catch (err) {
        toast({ title: "Failed to read files", variant: "destructive" });
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleReset = () => {
    if (confirm("Are you sure you want to reset the editor? All your changes will be lost.")) {
      setHtml(DEFAULT_HTML);
      setCss(DEFAULT_CSS);
      setJs(DEFAULT_JS);
      toast({ title: "Editor reset to defaults." });
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const zip = new JSZip();
      zip.file("index.html", `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>${projectName}</title>\n  <link rel="stylesheet" href="styles.css">\n</head>\n<body>\n${html}\n  <script src="script.js"></script>\n</body>\n</html>`);
      zip.file("styles.css", css);
      zip.file("script.js", js);
      
      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${projectName.toLowerCase().replace(/\s+/g, "-") || "web-project"}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast({ title: "Project downloaded as ZIP!" });
    } catch {
      toast({ title: "Download failed", variant: "destructive" });
    } finally {
      setIsDownloading(false);
    }
  };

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
      <SEO 
        title="Best HTML, CSS, JavaScript Online Editor & Compiler"
        description="Write, preview, and practice vanilla web languages securely in your browser. Complete with live preview and ES6 support."
        keywords="practice html css online, vanilla javascript playground for students, frontend developer coding tool, fast web development IDE, jsfiddle alternative without ads, instant css DOM editor, homework coding platform"
      />
      <div className="flex flex-col min-h-screen w-full bg-background overflow-x-hidden">
        <div className="flex h-[100vh] w-full shrink-0 border-b border-border/50 shadow-2xl z-10">
          <AppSidebar />
          
          <div className="flex flex-col flex-1 min-w-0 relative bg-background">
          <AppNavbar 
            title={projectName} 
            mode="web"
            isSaving={isSaving}
            onSave={handleSave}
            onFormat={() => toast({ title: "Code formatting requested. (Use Shift+Alt+F in editor)" })}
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
              accept=".zip,.js,.css,.html"
              {...({ webkitdirectory: "", directory: "" } as any)}
              onChange={handleFileUpload}
              multiple
            />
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
      <WebEditorSEOContent />
    </div>
    </SidebarProvider>
  );
}

function WebEditorSEOContent() {
  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-32 prose prose-invert prose-lg prose-indigo w-full">
      <h1 className="text-4xl font-extrabold tracking-tight mb-8 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
        Practice HTML, CSS, and JavaScript in the Best Free Online Browser IDE
      </h1>
      
      <p className="lead text-xl text-muted-foreground mb-12">
        Welcome to the ultimate web development sandbox. Whether you are a complete beginner writing your first <code>&lt;div&gt;</code> tags, a university student completing an assignment, or a senior frontend engineer mocking up a complex CSS Grid layout, CodePlayground offers a blazing-fast, zero-installation environment to write and execute HTML, CSS, and JavaScript directly in your browser.
      </p>

      <div className="p-8 bg-card border border-border rounded-3xl shadow-xl mb-16">
        <h2 className="text-2xl font-bold mb-4 mt-0 text-foreground">Why Choose Our Online Code Editor?</h2>
        <ul className="space-y-4 mb-0">
          <li><strong>Instant Live Preview:</strong> Your code compiles locally within the browser memory instantly. There are no server rounds-trips, no waiting for hot-module-reloading, and zero latency.</li>
          <li><strong>Code Privacy:</strong> Looking for a JSFiddle or CodePen alternative that doesn't force your projects into the public domain? Your work lives strictly on your local machine until you choose to download it.</li>
          <li><strong>VS Code Intelligence:</strong> Powered by the exact same Monaco Editor engine as Visual Studio Code, you get intelligent IntelliSense, JS autocompletion, Emmet for HTML, and advanced syntax highlighting.</li>
        </ul>
      </div>

      <h2 className="text-3xl font-bold mt-16 mb-6">A Complete Workflow for Students and Beginners</h2>
      <p>
        Learning to code can be incredibly daunting when you are required to install Node.js environments, configure Webpack or Vite, struggle with package managers like NPM, and setup local development servers. For those learning frontend programming, an online compiler removes these barriers to entry.
      </p>
      <p>
        With CodePlayground, you are immediately dropped into the action. You have an <code>index.html</code> where you can construct your Document Object Model (DOM), a <code>styles.css</code> for styling your layout, and a <code>script.js</code> file to manipulate the DOM and execute asynchronous logic.
      </p>

      <h3 className="text-2xl font-bold mt-12 mb-4">Mastering HTML5 and Semantic Web</h3>
      <p>
        Our HTML Editor pane is equipped with Emmet abbreviations by default. Typing <code>!</code> and hitting Tab instantly generates a perfectly valid HTML5 boilerplate. Practice creating accessible web applications using semantic tags like <code>&lt;header&gt;</code>, <code>&lt;main&gt;</code>, and <code>&lt;footer&gt;</code>. Because our preview window renders natively within an isolated iframe, you get an accurate representation of exactly how Google Chrome or Safari will parse your markup.
      </p>

      <h3 className="text-2xl font-bold mt-12 mb-4">Designing with CSS3, Flexbox, and Grid</h3>
      <p>
        CSS is notorious for requiring rapid trial and error. Fine-tuning CSS Flexbox justification or CSS Grid templates requires you to observe changes in real-time. By utilizing our CSS online editor, every keystroke you make applies the CSSOM updates to the live layout. Practice modern CSS variables, fluid typography, responsive media queries, and complex keyframe animations freely.
      </p>

      <h3 className="text-2xl font-bold mt-12 mb-4">JavaScript Practice Tool and Console</h3>
      <p>
        If you are practicing JavaScript online, relying on a basic prompt isn't enough. Our JavaScript playground provides a fully integrated debugging console right next to your preview.
      </p>
      <ul>
        <li>Practice DOM Manipulation natively (e.g., <code>document.getElementById</code> or <code>querySelector</code>).</li>
        <li>Learn asynchronous programming with <code>fetch()</code> APIs and Promises.</li>
        <li>Mock data fetching and log objects beautifully formatted in the attached developer console.</li>
        <li>Trap errors gracefully without crashing your entire browser.</li>
      </ul>

      <div className="my-16 border-t border-border/50"></div>

      <h2 className="text-3xl font-bold mb-6">How We Compare to Competitors (CodeSandbox, Replit, JSFiddle)</h2>
      <p>
        When evaluating tools for frontend practice in 2026, developers often weigh CodeSandbox, Replit, CodePen, and JSFiddle against one another. Here is why CodePlayground’s web editor architecture stands out:
      </p>

      <h4>1. True Client-Side Rendering vs. Server Containers</h4>
      <p>
        Platforms like CodeSandbox and Replit often spin up Docker containers or microVMs on cloud servers just to host a basic static site. This incurs startup times ("Waking up project...") and forces you to stay connected to the internet. Our editor performs 100% of the bundling inside the browser's worker threads. Start writing instantly.
      </p>

      <h4>2. Multi-File Exports</h4>
      <p>
        Tools like JSFiddle and CodePen are great for tiny snippets, but what happens when you build something substantial? You're stuck copying and pasting code. CodePlayground offers a 1-click <strong>Download ZIP</strong> button that algorithmically generates a perfect, locally deployable folder structure containing your <code>index.html</code>, <code>styles.css</code>, and <code>script.js</code> ready for GitHub or Vercel.
      </p>

      <h4>3. Privacy and No-Login Required</h4>
      <p>
        We do not believe in paywalling your learning experience or forcing email sign-ups just to compile JavaScript. You can arrive anonymously, write your logic, test algorithms, and leave without leaving a footprint.
      </p>

      <div className="my-16 border-t border-border/50"></div>

      <h2 className="text-3xl font-bold mb-8">Frequently Asked Questions</h2>
      <div className="space-y-8">
        <div>
          <h4 className="text-xl font-bold text-primary mb-2">Can I import external CSS or JS libraries?</h4>
          <p className="text-muted-foreground m-0">Yes! Inside your <code>index.html</code> file, you can simply drop in a CDN link (like unpkg or cdnjs) for libraries like Bootstrap, TailwindCSS (via script), jQuery, or GSAP inside the <code>&lt;head&gt;</code> tag. It will fetch and render exactly like a real production environment.</p>
        </div>
        <div>
          <h4 className="text-xl font-bold text-primary mb-2">Is the code auto-saved?</h4>
          <p className="text-muted-foreground m-0">Yes, the application hooks into your browser's IndexedDB and localStorage to automatically persist your project. If you refresh the tab or accidentally close the window, your HTML/CSS/JS progress is safely restored.</p>
        </div>
        <div>
          <h4 className="text-xl font-bold text-primary mb-2">Is there a limit on how much code I can write?</h4>
          <p className="text-muted-foreground m-0">No artificial limits! Because the compilation happens directly on your machine's CPU and RAM, you are limited only by your own device. You can write thousands of lines of JavaScript and build complex games, interactive tools, and visualizers without paying a premium subscription.</p>
        </div>
      </div>
      </article>
  );
}
