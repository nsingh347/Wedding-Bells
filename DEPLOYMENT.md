# 🚀 Deployment Guide

This guide will walk you through deploying your Wedding Planner app to GitHub Pages.

## 📋 Prerequisites

- GitHub account
- Git installed locally
- Node.js and npm installed
- Your wedding planner app ready

## 🔧 Step 1: Prepare Your Repository

### 1.1 Create GitHub Repository
1. Go to [GitHub.com](https://github.com) and sign in
2. Click the "+" icon → "New repository"
3. Name it `wedding-planner` (or your preferred name)
4. Make it **Private** (recommended for wedding data)
5. Don't initialize with README, .gitignore, or license
6. Click "Create repository"

### 1.2 Clone and Setup
```bash
# Clone your repository
git clone https://github.com/YOUR_USERNAME/wedding-planner.git
cd wedding-planner

# Copy your wedding planner files here
# (or if you're already in the wedding-planner directory)
git remote set-url origin https://github.com/YOUR_USERNAME/wedding-planner.git
```

### 1.3 Initial Data Setup
1. Copy the `data.json` file to your repository
2. This file contains your wedding data structure
3. Commit and push the initial setup:

```bash
git add .
git commit -m "Initial wedding planner setup"
git push origin main
```

## 🏗️ Step 2: Build the Application

### 2.1 Install Dependencies
```bash
npm install
```

### 2.2 Build for Production
```bash
npm run build
```

This creates a `dist/` folder with your production-ready app.

## 🌐 Step 3: Deploy to GitHub Pages

### 3.1 Manual Deployment
1. Go to your repository → Settings → Pages
2. **Source**: Deploy from a branch
3. **Branch**: Select `main` (or create `gh-pages` branch)
4. **Folder**: `/ (root)` or `/docs`
5. Click "Save"

### 3.2 Automatic Deployment (Recommended)
The app includes a deployment script. After building:

```bash
npm run deploy
```

This will:
- Build your app
- Deploy to the `gh-pages` branch
- Make it available at `https://YOUR_USERNAME.github.io/wedding-planner`

## ⚙️ Step 4: Configure GitHub Pages

### 4.1 Enable GitHub Pages
1. Go to repository Settings → Pages
2. **Source**: Deploy from a branch
3. **Branch**: `gh-pages` (if using npm run deploy) or `main`
4. **Folder**: `/ (root)`
5. Click "Save"

### 4.2 Custom Domain (Optional)
If you have a custom domain:
1. In Pages settings, enter your domain
2. Add a CNAME file to your repository
3. Configure DNS with your domain provider

## 🔐 Step 5: Security Setup

### 5.1 Repository Privacy
- **Keep it private** for sensitive wedding information
- Only give access to you and your partner
- Consider using GitHub Apps for more secure access

### 5.2 Personal Access Token
1. Generate a token with `repo` scope
2. **Never commit the token** to version control
3. Share it securely with your partner
4. Store it in the app's Settings

## 📱 Step 6: Test Your Deployment

### 6.1 Verify Deployment
1. Wait a few minutes for GitHub Pages to build
2. Visit your app URL
3. Test all functionality
4. Verify GitHub integration works

### 6.2 Test with Partner
1. Give your partner access to the repository
2. Have them configure the app with the same settings
3. Test data synchronization between both users

## 🔄 Step 7: Continuous Deployment

### 7.1 Automatic Updates
Every time you make changes:

```bash
# Make your changes
git add .
git commit -m "Update wedding data"
git push origin main

# Deploy to GitHub Pages
npm run deploy
```

### 7.2 GitHub Actions (Advanced)
For automatic deployment on every push, create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: npm install
      
    - name: Build
      run: npm run build
      
    - name: Deploy to GitHub Pages
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist
```

## 🐛 Troubleshooting

### Common Issues

#### "Page not found"
- Check if GitHub Pages is enabled
- Verify the correct branch and folder are selected
- Wait a few minutes for the first build

#### "Build failed"
- Check the Actions tab for build errors
- Verify all dependencies are installed
- Check for syntax errors in your code

#### "App not working"
- Check browser console for errors
- Verify GitHub configuration
- Test with a simple change first

### Getting Help
1. Check GitHub Pages documentation
2. Look at the Actions tab for build logs
3. Verify your repository settings
4. Test locally before deploying

## 📚 Additional Resources

- [GitHub Pages Documentation](https://pages.github.com/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [React Deployment Guide](https://create-react-app.dev/docs/deployment/)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)

## 🎉 Success!

Once deployed, your Wedding Planner app will be available at:
`https://YOUR_USERNAME.github.io/wedding-planner`

Share this URL with your partner and start planning your perfect wedding together! 💕

---

**Need help?** Check the main README.md file or open an issue in your repository.
