# Vercel Deployment Guide

This project is a high-performance **Vite + React** application, heavily optimized for SEO and fully prepared for one-click Vercel deployment.

## Prerequisites
1. A GitHub, GitLab, or Bitbucket account.
2. A Vercel account (Free Hobby tier is perfectly adequate).

## Step-by-Step Deployment

### Step 1: Push your Code to GitHub
Open your terminal inside the project directory and run:
```bash
git init
git add .
git commit -m "feat: initial commit with SEO and massive blog content"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/code-editor.git
git push -u origin main
```

### Step 2: Import into Vercel
1. Go to [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **Add New...** -> **Project**.
3. Authenticate with your GitHub account.
4. Select the `code-editor` repository and click **Import**.

### Step 3: Configure Build Settings
Our included `vercel.json` already defines the required configurations, but confirm the following on the Vercel setup screen:
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`

*Note: There are no secret `.env` Environment Variables required to run this core platform unless you choose to add a remote database later.*

### Step 4: Deploy
Click **Deploy**.

Vercel will begin the build process, downloading Node modules, executing `tsc -b && vite build`, and bundling your static assets.

## Post-Deployment Actions
Once deployed, click **Visit** to see your live URL.
To solidify your SEO strategy:
1. In Vercel, navigate to **Settings** -> **Domains** and map your custom domain (e.g., `codeplayground.app`).
2. Submit your dynamically generated `sitemap.xml` (located at `your-domain.com/sitemap.xml`) to Google Search Console to guarantee immediate indexation of your 7 massive Editor & Blog guides.
