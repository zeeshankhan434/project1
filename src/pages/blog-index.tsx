import { Link } from "wouter";
import { AppNavbar } from "@/components/layout/app-navbar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { SEO } from "@/components/seo/SEO";
import { blogPosts } from "@/data/blog";

export default function BlogIndex() {
  return (
    <SidebarProvider style={{ "--sidebar-width": "16rem", "--sidebar-width-icon": "3rem" } as React.CSSProperties}>
      <SEO 
        title="Web Development & Coding Blog | CodePlayground"
        description="Read technical articles, tutorials, and guides about HTML, CSS, JavaScript, and React development."
        keywords="frontend developer blog, software engineering student guides, learn react visually, advanced css tutorials, beginner javascript guide, technical interview prep"
      />
      <div className="flex h-screen w-full bg-background overflow-hidden">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0 overflow-y-auto">
          <AppNavbar title="Developer Blog" mode="home" />
          
          <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
            <h1 className="text-4xl font-extrabold tracking-tight mb-4 text-foreground">Developer Blog</h1>
            <p className="text-xl text-muted-foreground mb-12">Level up your frontend skills with our comprehensive technical guides.</p>
            
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {blogPosts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`}>
                  <a className="group block h-full">
                    <article className="flex flex-col h-full bg-card rounded-2xl border border-border p-6 shadow-sm transition-all hover:shadow-md hover:border-primary/50 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <svg className="w-12 h-12 text-primary" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14h-2V9h-2V7h4v10z"></path></svg>
                      </div>
                      <time className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                        {new Date(post.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        <span className="w-1 h-1 rounded-full bg-muted-foreground/50"></span>
                        {post.readTime}
                      </time>
                      <h2 className="text-2xl font-bold mb-3 text-foreground group-hover:text-primary transition-colors line-clamp-2">
                        {post.title}
                      </h2>
                      <p className="text-muted-foreground mb-6 line-clamp-3 flex-1">
                        {post.description}
                      </p>
                      <div className="flex items-center text-primary font-medium text-sm mt-auto">
                        Read Article 
                        <svg className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                      </div>
                    </article>
                  </a>
                </Link>
              ))}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
