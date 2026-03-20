import { Helmet } from "react-helmet-async";

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonicalUrl?: string;
  schema?: Record<string, any>;
}

export function SEO({ 
  title = "CodePlayground - Free Online HTML, CSS, JS, and React Code Editor", 
  description = "Practice HTML, CSS, JavaScript, and React natively in your browser. Build, preview, and download your projects instantly without installing anything.", 
  keywords = "online code editor, react playground, free html editor, javascript practice, browser ide, learn frontend",
  canonicalUrl,
  schema
}: SEOProps) {
  const url = canonicalUrl || "https://codeplayground.app";
  
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      
      {/* Canonical URL */}
      <link rel="canonical" href={url} />
      
      {/* Open Graph */}
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      
      {/* Twitter */}
      <meta property="twitter:url" content={url} />
      <meta property="twitter:title" content={title} />
      <meta property="twitter:description" content={description} />
      
      {/* Schema.org JSON-LD */}
      {schema && (
        <script type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      )}
    </Helmet>
  );
}

export const generateSoftwareSchema = () => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "CodePlayground",
  "operatingSystem": "Web",
  "applicationCategory": "DeveloperApplication",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD"
  },
  "description": "A fully-featured browser-based IDE and code editor for HTML, CSS, JavaScript, and React development."
});
