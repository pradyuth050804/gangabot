# Chacha Chaudhary Environmental Bot

An educational chatbot focused on the Ganga river and environmental conservation, featuring "Chacha Chaudhary" as the AI mascot.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your OpenRouter API key:
   ```
   OPENROUTER_API_KEY=your_actual_api_key_here
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Access the application:**
   Open your browser to `http://localhost:5000`

## Features

- Interactive chat with AI-powered environmental educator
- Educational topics about river conservation
- Clean, modern UI built with React and Tailwind CSS
- Real-time chat functionality

## Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS, Shadcn/ui
- **Backend:** Node.js, Express, TypeScript
- **AI:** Google Gemini (via OpenRouter)
- **Build:** Vite

## Project Structure

```
├── client/           # React frontend
├── server/           # Express backend
├── shared/           # Shared types and schemas
└── attached_assets/  # Static assets
```

The application runs both frontend and backend on the same port (5000) in development mode.