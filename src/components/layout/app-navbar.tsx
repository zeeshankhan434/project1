import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Save, Settings2, Moon, Sun, Download, Loader2, Code2, Atom, Upload, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

interface AppNavbarProps {
  title: string;
  isSaving?: boolean;
  onSave?: () => void;
  onFormat?: () => void;
  onDownload?: () => void;
  onUpload?: () => void;
  onReset?: () => void;
  isDownloading?: boolean;
  mode?: "web" | "react";
}

export function AppNavbar({ title, isSaving, onSave, onFormat, onDownload, isDownloading, mode = "web" }: AppNavbarProps) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  return (
    <header className="flex h-12 items-center justify-between px-3 border-b border-border/50 bg-card/90 backdrop-blur-md sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <SidebarTrigger className="text-muted-foreground hover:text-foreground h-7 w-7" />
        <div className="h-4 w-px bg-border/50" />
        <div className="flex items-center gap-2">
          {mode === "react" ? (
            <Atom className="w-3.5 h-3.5 text-cyan-400" />
          ) : (
            <Code2 className="w-3.5 h-3.5 text-blue-400" />
          )}
          <span className="font-semibold text-sm truncate max-w-[140px] sm:max-w-xs">{title}</span>
        </div>

        {/* Mode badge */}
        <span className={`hidden sm:inline-flex text-[10px] px-2 py-0.5 rounded-full font-semibold tracking-wider border ${
          mode === "react"
            ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
            : "bg-blue-500/10 text-blue-400 border-blue-500/20"
        }`}>
          {mode === "react" ? "REACT" : "HTML/CSS/JS"}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        {onFormat && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onFormat}
            className="text-xs h-7 px-2.5 text-muted-foreground hover:text-foreground hidden md:flex gap-1.5"
          >
            <Settings2 className="w-3.5 h-3.5" />
            Format
          </Button>
        )}

        {onDownload && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onDownload}
            disabled={isDownloading}
            className="text-xs h-7 px-2.5 text-muted-foreground hover:text-emerald-400 hidden sm:flex gap-1.5 transition-colors"
            title="Download project as ZIP"
          >
            {isDownloading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span className="hidden md:inline">Download</span>
          </Button>
        )}

        {onUpload && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onUpload}
            className="text-xs h-7 px-2.5 text-muted-foreground hover:text-foreground hidden sm:flex gap-1.5 transition-colors"
            title="Upload project ZIP or Folder"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Upload</span>
          </Button>
        )}

        {onReset && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-xs h-7 px-2.5 text-muted-foreground hover:text-destructive hidden sm:flex gap-1.5 transition-colors"
            title="Reset project to defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Reset</span>
          </Button>
        )}

        {onSave && (
          <Button
            size="sm"
            onClick={onSave}
            disabled={isSaving}
            className="text-xs h-7 px-3 bg-primary hover:bg-primary/90 shadow-md shadow-primary/20 transition-all active:scale-95 gap-1.5"
          >
            {isSaving ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Save className="w-3 h-3" />
            )}
            {isSaving ? "Saving…" : "Save"}
          </Button>
        )}

        <div className="h-4 w-px bg-border/50 mx-0.5" />

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-foreground"
          onClick={() => setIsDark(!isDark)}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </Button>
      </div>
    </header>
  );
}
