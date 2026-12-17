# AI Code Refactoring Tool

An intelligent code refactoring tool powered by Gemini and OpenAI models that helps developers improve code quality, readability, and maintainability using best practices.

## Features

- 🤖 **AI-Powered Refactoring**: Analyzes your code and proposes a refactored version with explanations
- 📋 **One-Click Copy**: Easily copy the refactored code to your clipboard
- ⌨️ **Keyboard Shortcuts**: Quick refactoring with Cmd/Ctrl+Enter
- 🎨 **Clean Interface**: Minimal, distraction-free UI with dark mode support

## Getting Started

### Prerequisites

- Node.js 22+ installed
- pnpm package manager
- Google Gemini and/or OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/nandan-varma/refactoring.git
cd refactoring
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up local Worker secrets:
```bash
cp .dev.vars.example .dev.vars
```

Add your keys to `.dev.vars`:
```
GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
OPENAI_API_KEY=your_openai_key_here
```

4. Run the development server:
```bash
pnpm dev:vinext
```

5. Open [http://localhost:3001](http://localhost:3001) in your browser

## Usage

1. **Paste your code** into the Input
2. **Click "Refactor Code"** or press `Cmd+Enter` (Mac) / `Ctrl+Enter` (Windows/Linux)
3. **Watch the AI refactor** your code in Output with **Explanation for the refactoring**
4. **Copy the result** with the Copy button

## Tech Stack

- **Framework**: [vinext](https://github.com/cloudflare/vinext) on [Vite](https://vite.dev) (Next.js-compatible App Router, runs on Cloudflare Workers)
- **AI SDK**: [AI SDK](https://ai-sdk.dev) with `@ai-sdk/google` and `@ai-sdk/openai`
- **Styling**: [Tailwind CSS](https://tailwindcss.com)
- **Language**: TypeScript
- **Hosting**: Cloudflare Workers at https://r.nandan.fyi

## Scripts

```bash
pnpm dev:vinext    # Local Worker dev server (port 3001)
pnpm build:vinext  # Build the Worker
pnpm start:vinext  # Preview the built Worker locally
pnpm typecheck     # Generate binding/route types and run tsc
pnpm lint          # ESLint
```

## Deploy

Secrets `GOOGLE_GENERATIVE_AI_API_KEY` and `OPENAI_API_KEY` must be set on the Worker (see
`cloudflare.config.ts`; they are declared with `bindings.secret()`).

```bash
pnpm exec cf auth login
pnpm exec cf deploy
```
