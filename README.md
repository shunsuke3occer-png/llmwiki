# LLM Wiki

A PWA app that generates and manages Markdown Wiki pages from text and URLs using Claude AI.

## Features

- **Text/URL Input**: Paste text or a URL to generate a wiki page
- **AI-Powered Generation**: Claude API analyzes input and creates structured wiki pages
- **Smart Updates**: Automatically detects when input relates to an existing page and merges content
- **Full-Text Search**: Search across all wiki pages using SQLite FTS5
- **Topic Filtering**: Browse pages organized by auto-detected topic categories
- **PWA**: Installable on mobile devices with offline page viewing
- **Dark Mode**: Automatic dark/light theme based on system preferences

## Tech Stack

- **Next.js 14** (App Router)
- **SQLite** (better-sqlite3) with FTS5 full-text search
- **Claude API** (@anthropic-ai/sdk) with tool_use for structured output
- **Tailwind CSS** with @tailwindcss/typography
- **PWA** via @ducanh2912/next-pwa

## Setup

```bash
# Install dependencies
npm install

# Set your Anthropic API key
cp .env.local.example .env.local
# Edit .env.local with your key

# Run development server
npm run dev

# Build for production
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Home: input form
│   ├── wiki/
│   │   ├── page.tsx          # Wiki page list with search
│   │   └── [slug]/page.tsx   # Wiki page detail view
│   └── api/
│       ├── generate/route.ts # POST: generate wiki page via Claude
│       └── pages/route.ts    # GET: list/search pages
├── lib/
│   ├── db.ts                 # SQLite database layer
│   ├── claude.ts             # Claude API integration
│   ├── url-fetcher.ts        # URL content extraction
│   └── slugify.ts            # URL slug utility
├── components/               # React components
└── types/index.ts            # TypeScript types
```
