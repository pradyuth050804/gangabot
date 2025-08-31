# Vercel Deployment Guide

## Pre-deployment Checklist

✅ **Vercel Configuration:** `vercel.json` configured with proper routing
✅ **API Routes:** Serverless functions created in `/api` directory
✅ **Build Process:** Optimized for Vercel's build system
✅ **CORS:** Enabled for all API endpoints
✅ **Environment Variables:** Documentation provided

## Deployment Steps

1. **Push your code to GitHub/GitLab**
2. **Connect repository to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Import your repository
   - Vercel will auto-detect the configuration

3. **Set Environment Variables in Vercel Dashboard:**
   - `OPENROUTER_API_KEY` = Your OpenRouter API key

4. **Deploy:**
   - Vercel will automatically build and deploy
   - Build command: `vite build`
   - Output directory: `dist/public`

## Project Structure for Vercel

```
├── api/                    # Serverless API functions
│   ├── chat/
│   │   ├── session.js     # POST /api/chat/session
│   │   ├── message.js     # POST /api/chat/message
│   │   └── history/
│   │       └── [sessionId].js  # GET /api/chat/history/:id
│   ├── educational/
│   │   └── topics.js      # GET /api/educational/topics
│   ├── storage.js         # In-memory storage
│   ├── services/
│   │   └── gemini.js      # AI service
│   └── shared/
│       └── schema.js      # Validation schemas
├── client/                # React frontend
├── dist/public/          # Build output (auto-generated)
└── vercel.json           # Vercel configuration
```

## Important Notes

- ✅ All API routes have CORS enabled
- ✅ Serverless functions use Node.js 20.x runtime
- ✅ Frontend builds to `dist/public` directory
- ✅ Static files served from build output
- ✅ Dynamic routes handled by React Router

Your app will be available at: `https://your-project-name.vercel.app`