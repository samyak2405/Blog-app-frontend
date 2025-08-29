# Deployment Guide

## Quick Deployment

### 1. Build the Project
```bash
npm run build
```

### 2. Deploy Options

#### Option A: Netlify
1. Drag and drop the `build` folder to Netlify
2. Set environment variables in Netlify dashboard
3. Deploy

#### Option B: Vercel
```bash
npm install -g vercel
vercel
```

#### Option C: GitHub Pages
1. Add to package.json:
```json
{
  "homepage": "https://yourusername.github.io/repository-name",
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d build"
  }
}
```

2. Deploy:
```bash
npm run deploy
```

## Environment Variables

Set these in your hosting platform:

```env
REACT_APP_API_BASE_URL=https://your-backend-api.com
REACT_APP_ENVIRONMENT=production
```

## Important Notes

- Ensure your backend API is accessible from the deployed frontend
- Update CORS settings on your backend to allow requests from your frontend domain
- The build folder contains all necessary files for deployment
