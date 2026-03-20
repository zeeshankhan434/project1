import { Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Code2, Layout, Zap, MonitorPlay, SaveAll, TerminalSquare, Download, FolderOpen, Sparkles } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans overflow-x-hidden">
      {/* Animated grid background */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-background" />
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06]"
          style={{
            backgroundImage: `linear-gradient(rgba(99,102,241,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.5) 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
          }}
        />
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none" />
      </div>

      {/* Navbar */}
      <nav className="border-b border-border/30 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-primary via-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-primary/30">
              <Code2 className="w-5 h-5 text-white" />
              <div className="absolute inset-0 rounded-xl bg-white/10" />
            </div>
            <span className="font-bold text-xl tracking-tight">CodePlayground</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild className="hidden sm:inline-flex text-muted-foreground hover:text-foreground">
              <Link href="/editor">Docs</Link>
            </Button>
            <Button
              className="shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 transition-all hover:-translate-y-0.5 active:translate-y-0 bg-gradient-to-r from-primary to-blue-500 border-0"
              asChild
            >
              <Link href="/editor">Start Coding →</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-28 pb-36 lg:pt-36 lg:pb-48 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="w-full flex flex-col items-center"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium mb-10 text-primary shadow-sm shadow-primary/10"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Multi-file React Projects + ZIP Download
          </motion.div>

          <h1 className="text-5xl md:text-6xl lg:text-[5rem] font-black tracking-tight mb-8 max-w-4xl mx-auto leading-[1.05]">
            Build. Preview.{" "}
            <br className="hidden sm:block" />
            <span className="relative">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-blue-400 to-cyan-400">
                Deploy instantly.
              </span>
              <svg className="absolute -bottom-2 left-0 w-full" height="6" viewBox="0 0 400 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0 3 Q200 6 400 3" stroke="url(#grad)" strokeWidth="2.5" strokeLinecap="round"/>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="400" y2="0" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#6366f1" /><stop offset="0.5" stopColor="#38bdf8" /><stop offset="1" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
              </svg>
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed">
            The professional browser-based IDE. Write HTML/CSS/JS or build full multi-file React projects — with live preview, console output, and one-click ZIP export.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-lg mx-auto">
            <Button
              size="lg"
              className="w-full sm:w-auto h-14 px-8 text-base shadow-xl shadow-primary/30 hover:shadow-2xl hover:shadow-primary/40 transition-all hover:-translate-y-1 active:translate-y-0 bg-gradient-to-r from-primary to-blue-500 border-0 font-semibold"
              asChild
            >
              <Link href="/editor">
                Open Web Editor <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto h-14 px-8 text-base border-border/50 hover:border-cyan-400/50 hover:text-cyan-400 hover:bg-cyan-400/5 transition-all font-semibold"
              asChild
            >
              <Link href="/react-editor">
                <ReactAtomIcon className="mr-2 w-4 h-4 text-cyan-400" /> React Editor
              </Link>
            </Button>
          </div>

          {/* Editor preview mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
            className="mt-20 w-full max-w-5xl mx-auto"
          >
            <div className="relative rounded-2xl border border-border/40 bg-card/50 backdrop-blur-sm shadow-2xl shadow-black/40 overflow-hidden">
              {/* Window chrome */}
              <div className="flex items-center gap-2 px-4 py-3 bg-card/80 border-b border-border/30">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                  <div className="w-3 h-3 rounded-full bg-green-500/70" />
                </div>
                <div className="flex-1 flex justify-center">
                  <div className="bg-background/50 border border-border/30 rounded-md px-4 py-1 text-xs text-muted-foreground font-mono">
                    codeplayground.app/react-editor
                  </div>
                </div>
              </div>
              {/* Mock code screen */}
              <div className="grid grid-cols-[140px_1fr_1fr] h-48 text-left">
                <div className="bg-[#161b22] p-3 border-r border-white/5 text-xs font-mono">
                  <div className="text-yellow-400/70 mb-2 text-[10px] uppercase tracking-wider">Explorer</div>
                  <div className="space-y-1">
                    {["src/", "  App.jsx", "  components/", "    Header.jsx", "    Counter.jsx", "  hooks/", "  styles.css"].map((f, i) => (
                      <div key={i} className={`text-[10px] ${f.includes("App") ? "text-cyan-400" : "text-muted-foreground/60"}`}>{f}</div>
                    ))}
                  </div>
                </div>
                <div className="bg-[#1e1e1e] p-3 border-r border-white/5 text-xs font-mono">
                  <div className="text-muted-foreground/40 text-[10px] mb-2">App.jsx</div>
                  <div className="space-y-0.5 text-[11px]">
                    <div><span className="text-purple-400">import</span> <span className="text-yellow-300">Header</span> <span className="text-purple-400">from</span> <span className="text-green-400">'./components/Header'</span></div>
                    <div><span className="text-purple-400">import</span> <span className="text-yellow-300">Counter</span> <span className="text-purple-400">from</span> <span className="text-green-400">'./components/Counter'</span></div>
                    <div className="mt-2"><span className="text-blue-400">export default function</span> <span className="text-yellow-300">App</span><span className="text-white">() {"{"}</span></div>
                    <div className="pl-3"><span className="text-blue-400">return</span> <span className="text-white">{"("}</span></div>
                    <div className="pl-6 text-muted-foreground/60">{"<div className=\"app\">"}</div>
                    <div className="pl-8 text-cyan-400">{"<Header title=\"My App\" />"}</div>
                    <div className="pl-8 text-cyan-400">{"<Counter />"}</div>
                    <div className="pl-6 text-muted-foreground/60">{"</div>"}</div>
                  </div>
                </div>
                <div className="bg-white p-4 text-xs">
                  <div className="h-full flex items-center justify-center text-gray-600">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-800 mb-1">⚛️ My App</div>
                      <div className="inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">Live Preview</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-28 border-t border-border/30 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="text-xs font-semibold text-primary uppercase tracking-widest mb-3 block">Features</span>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything you need to code</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg leading-relaxed">
                A fully-featured IDE right in your browser, powered by Monaco Editor — the same engine as VS Code.
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <FeatureCard key={i} {...f} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 border-t border-border/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-cyan-500/5 pointer-events-none" />
        <div className="max-w-3xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">Start building right now</h2>
            <p className="text-muted-foreground text-lg mb-10">
              No sign-up required. Open the editor and start coding instantly.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="h-13 px-8 text-base bg-gradient-to-r from-primary to-blue-500 border-0 shadow-xl shadow-primary/25 hover:-translate-y-1 transition-all" asChild>
                <Link href="/editor">Open Web Editor →</Link>
              </Button>
              <Button size="lg" variant="outline" className="h-13 px-8 text-base border-border/50 hover:border-cyan-400/40" asChild>
                <Link href="/react-editor">Try React Editor</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* AdSense Bottom Banner */}
      <div className="py-6 bg-background border-t border-border/30 flex justify-center">
        <div className="adsense-placeholder w-[728px] max-w-[calc(100%-2rem)] h-[90px] bg-muted/30 rounded-xl flex flex-col items-center justify-center text-muted-foreground text-sm border border-dashed border-border/50">
          <span className="font-medium text-xs">Google AdSense — Leaderboard (728×90)</span>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-10 border-t border-border/30 bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-cyan-400 flex items-center justify-center">
              <Code2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold">CodePlayground</span>
          </div>
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} CodePlayground — Built for developers.
          </p>
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    icon: <Layout className="w-5 h-5 text-blue-400" />,
    color: "blue",
    title: "Multi-Panel Layout",
    description: "Write HTML, CSS, and JS side-by-side with VS Code-like resizable panels.",
  },
  {
    icon: <ReactAtomIcon className="w-5 h-5 text-cyan-400" />,
    color: "cyan",
    title: "Full React Support",
    description: "Multi-file React projects with components, hooks, utilities — just like a real project.",
  },
  {
    icon: <MonitorPlay className="w-5 h-5 text-emerald-400" />,
    color: "emerald",
    title: "Instant Live Preview",
    description: "Fast preview updates via hot-reload — no full page refresh, no lag.",
  },
  {
    icon: <TerminalSquare className="w-5 h-5 text-orange-400" />,
    color: "orange",
    title: "Console Output",
    description: "Capture console.log, errors, and warnings directly in the built-in terminal.",
  },
  {
    icon: <Download className="w-5 h-5 text-purple-400" />,
    color: "purple",
    title: "ZIP Download",
    description: "Export your React project as a complete ZIP — ready to run with npm install.",
  },
  {
    icon: <Zap className="w-5 h-5 text-yellow-400" />,
    color: "yellow",
    title: "Zero Config",
    description: "No setup, no install. Just open the browser and start building immediately.",
  },
];

function FeatureCard({ icon, color, title, description, index }: {
  icon: React.ReactNode; color: string; title: string; description: string; index: number;
}) {
  const glowColors: Record<string, string> = {
    blue: "group-hover:shadow-blue-500/10",
    cyan: "group-hover:shadow-cyan-500/10",
    emerald: "group-hover:shadow-emerald-500/10",
    orange: "group-hover:shadow-orange-500/10",
    purple: "group-hover:shadow-purple-500/10",
    yellow: "group-hover:shadow-yellow-500/10",
  };
  const bgColors: Record<string, string> = {
    blue: "bg-blue-500/10 border-blue-500/20",
    cyan: "bg-cyan-500/10 border-cyan-500/20",
    emerald: "bg-emerald-500/10 border-emerald-500/20",
    orange: "bg-orange-500/10 border-orange-500/20",
    purple: "bg-purple-500/10 border-purple-500/20",
    yellow: "bg-yellow-500/10 border-yellow-500/20",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className={`group relative bg-card/50 backdrop-blur-sm p-6 rounded-2xl border border-border/40 shadow-lg hover:shadow-xl hover:border-border/60 transition-all duration-300 ${glowColors[color]}`}
    >
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
      <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-5 ${bgColors[color]}`}>
        {icon}
      </div>
      <h3 className="text-base font-bold mb-2 text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </motion.div>
  );
}

function ReactAtomIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="1" />
      <path d="M20.2 20.2c-2.04-2.04-5.36-2.69-8.2-1.66" />
      <path d="M3.8 3.8c2.04 2.04 5.36 2.69 8.2 1.66" />
      <path d="M20.2 3.8c-1.4 1.4-2.15 3.15-2.15 4.9 0 3.53 2.88 6.4 6.4 6.4.77 0 1.52-.14 2.2-.4" />
      <ellipse cx="12" cy="12" rx="10" ry="4.2" />
      <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
    </svg>
  );
}
