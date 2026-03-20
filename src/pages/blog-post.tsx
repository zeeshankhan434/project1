import { useRoute } from "wouter";
import { AppNavbar } from "@/components/layout/app-navbar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { SEO } from "@/components/seo/SEO";
import { getPostBySlug } from "@/data/blog";
import { generateArticleSchema } from "@/components/seo/SEO";
import { Helmet } from "react-helmet-async";

export default function BlogPost() {
  const [match, params] = useRoute("/blog/:slug");
  const slug = params?.slug || "";
  
  const post = getPostBySlug(slug);

  if (!post) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background text-foreground">
        <h1 className="text-3xl font-bold">404 - Article Not Found</h1>
      </div>
    );
  }

  const articleSchema = generateArticleSchema({
    headline: post.title,
    description: post.description,
    image: "https://codeplayground.app/og-image.png",
    authorName: post.author,
    datePublished: post.date,
    dateModified: post.date,
  });

  return (
    <SidebarProvider style={{ "--sidebar-width": "16rem", "--sidebar-width-icon": "3rem" } as React.CSSProperties}>
      <SEO 
        title={`${post.title} | CodePlayground Blog`}
        description={post.description}
        keywords={post.keywords}
      />
      <Helmet>
        <script type="application/ld+json">{articleSchema}</script>
        {/* Open Graph Article Tags */}
        <meta property="og:type" content="article" />
        <meta property="article:published_time" content={post.date} />
        <meta property="article:author" content={post.author} />
      </Helmet>

      <div className="flex h-screen w-full bg-background overflow-hidden">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0 overflow-y-auto bg-background">
          <AppNavbar title={post.title} mode="home" />
          
          <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
            <article>
              <header className="mb-12 text-center">
                <time className="text-primary font-semibold tracking-wide uppercase text-sm mb-4 block">
                  {new Date(post.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} • {post.readTime}
                </time>
                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground mb-6">
                  {post.title}
                </h1>
                <p className="text-xl text-muted-foreground w-full mx-auto max-w-2xl">
                  {post.description}
                </p>
                <div className="flex items-center justify-center gap-3 mt-8">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                    CP
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-foreground">{post.author}</div>
                    <div className="text-xs text-muted-foreground">Technical Team</div>
                  </div>
                </div>
              </header>

              <div 
                className="prose prose-invert prose-lg prose-primary w-full max-w-none"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
            </article>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
