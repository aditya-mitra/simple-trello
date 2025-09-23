# Quickstart Guide: Trello Boards Display Page

## Overview
This guide provides step-by-step instructions for setting up, developing, and using the Trello boards display page application.

## Prerequisites

### Required Tools
- **Node.js 18+**: For Vite development server and TypeScript compilation
- **npm 8+**: For package management and script execution
- **Modern Browser**: Chrome 107+, Firefox 104+, Safari 16+, or Edge 107+
- **Trello Account**: With API access enabled

### Trello API Setup
1. Visit https://trello.com/power-ups/admin
2. Create a new API key (if you don't have one)
3. Note your API key (32-character hex string)
4. Generate a token by visiting: `https://trello.com/1/authorize?key=YOUR_KEY&name=Boards+Display&expiration=30days&response_type=token&scope=read`
5. Note your token (64-character hex string)

## Project Setup

### 1. Initialize Project
```bash
# Create new Vite project with TypeScript
npm create vite@latest trello-boards-display -- --template vanilla-ts
cd trello-boards-display

# Install dependencies
npm install

# Start development server
npm run dev
```

### 2. Configure Vite for Browser Compatibility
Create or update `vite.config.ts`:
```typescript
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',  // Enable file:// protocol support
  server: {
    port: 3000,
    open: true,
    host: true
  },
  build: {
    outDir: 'dist',
    target: ['chrome107', 'edge107', 'firefox104', 'safari16'],
    minify: 'esbuild'
  }
})
```

### 3. Update TypeScript Configuration
Ensure `tsconfig.json` includes:
```json
{
  "compilerOptions": {
    "target": "ESNext",
    "module": "ESNext",
    "isolatedModules": true,
    "strict": true,
    "skipLibCheck": true
  }
}
```

## Development Workflow

### 1. Start Development Server
```bash
npm run dev
```
- Opens browser automatically at `http://localhost:3000`
- Hot reloading enabled for TypeScript changes
- Console logging shows API requests per constitutional requirements

### 2. Build for Production
```bash
npm run build
```
- Creates optimized static files in `dist/` directory
- Compatible with file:// protocol and web servers
- Run `npm run preview` to test production build locally

### 3. Manual Testing Checklist

#### Initial Page Load
- [ ] Page displays input fields for API key and token at top
- [ ] No boards shown initially
- [ ] No error messages displayed
- [ ] Input fields accept text entry

#### Authentication Testing
- [ ] Enter valid API key and token
- [ ] Click submit/enter to trigger API call
- [ ] Loading indicator appears during API request
- [ ] Boards list appears after successful authentication

#### Error Handling Testing
- [ ] Enter invalid API key → popup shows "Invalid credentials" error
- [ ] Enter invalid token → popup shows "Invalid credentials" error
- [ ] Disconnect internet → popup shows "Connection failed" error
- [ ] Test with expired token → popup shows appropriate error

#### Board Display Testing
- [ ] Boards appear in simple vertical list format
- [ ] Only board names visible (no descriptions or metadata)
- [ ] Boards sorted alphabetically
- [ ] Clicking board opens Trello.com in new tab/window

#### Edge Cases Testing
- [ ] Account with no boards → shows "No boards found" message
- [ ] Account with 50+ boards → all boards display correctly
- [ ] Very long board names → display properly without layout breaking
- [ ] Special characters in board names → display correctly

## Usage Instructions

### For End Users

#### Getting Started
1. **Open the Application**
   - Via web server: Navigate to hosted URL
   - Via file system: Open `dist/index.html` in browser

2. **Enter Credentials**
   - API Key: Paste your 32-character Trello API key
   - Token: Paste your 64-character authorization token
   - Press Enter or click outside fields to authenticate

3. **View Your Boards**
   - Boards appear as clickable list items
   - Click any board name to open in Trello
   - Use browser refresh to reload board data

#### Troubleshooting
- **"Invalid credentials" error**: Verify API key and token are correct and active
- **"Connection failed" error**: Check internet connection and Trello service status
- **No boards appear**: Ensure you have access to at least one Trello board
- **Page won't load**: Try different browser or check browser console for errors

### For Developers

#### Development Commands
```bash
# Start development with hot reloading
npm run dev

# Build optimized production version
npm run build

# Preview production build locally
npm run preview

# Type check without building
npx tsc --noEmit
```

#### Debugging
- Open browser Developer Tools (F12)
- Check Console tab for API request/response logs
- Network tab shows Trello API calls with timing
- Application tab shows sessionStorage contents

#### File Structure
```
src/
├── main.ts          # Application entry point
├── api/
│   └── trello.ts    # API integration layer
├── ui/
│   └── boards.ts    # Board display logic
├── types/
│   └── trello.ts    # TypeScript interfaces
└── styles/
    └── main.css     # Minimal styling
```

## Deployment Options

### Static Web Hosting
1. Build production version: `npm run build`
2. Upload `dist/` folder contents to web server
3. Configure CORS in Trello API settings for your domain

### Local File Usage
1. Build production version: `npm run build`
2. Copy `dist/index.html` and associated files to desired location
3. Open `index.html` in browser (file:// protocol works)
4. May require browser security flags for CORS in some browsers

### Development Sharing
1. Run `npm run dev -- --host` to bind to all network interfaces
2. Share local IP address with team members
3. Ensure firewall allows port 3000 connections

## Performance Expectations

### Load Times
- Initial page load: <500ms (without API call)
- API response time: <2 seconds for typical board counts
- Hot reload during development: <50ms

### Browser Requirements
- JavaScript enabled (required)
- Modern ES2022 support (required)
- sessionStorage API (required)
- No additional plugins or extensions needed

This quickstart guide ensures successful setup and usage while following the constitutional principles of simplicity and browser-first architecture.