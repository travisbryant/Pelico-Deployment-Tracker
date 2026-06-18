# 🚀 Pelico Deployment Tracker — Live (Notion-backed)

A shared, live deployment tracker. Any team member opens the URL, enters a Project ID, and sees real-time shared state backed by your Notion database.

---

## Deploy in 5 steps

### 1. Push this folder to GitHub
- Go to github.com → New repository → name it `pelico-tracker` → Create
- Then run in your terminal:
```
cd pelico-tracker
git init
git add .
git commit -m "initial"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/pelico-tracker.git
git push -u origin main
```

### 2. Connect to Netlify
- Go to app.netlify.com → Add new site → Import from Git → Pick your repo
- Build settings are auto-detected from `netlify.toml` (no changes needed)
- Click **Deploy site**

### 3. Add your Anthropic API key
- In Netlify: Site → Site configuration → Environment variables → Add variable
- Key: `ANTHROPIC_API_KEY`
- Value: your key from console.anthropic.com
- Click **Save**, then **Trigger redeploy**

### 4. Make sure your Notion integration is connected
The Notion MCP server (`mcp.notion.com`) needs your Notion account to be connected in Claude.ai settings. This was already done during setup.

### 5. Share the URL
Netlify gives you a URL like `https://your-site-name.netlify.app`. Share it with your whole team.

---

## How it works

- Each team opens the URL and enters a **Project ID** (e.g. `Raytheon-2026`)
- All state (task status, notes, checklist items) syncs live to your Notion database
- Multiple projects run in parallel — each Project ID is isolated in Notion
- If Notion is unreachable, the tracker falls back to localStorage automatically

## Folder structure

```
pelico-tracker/
├── netlify.toml              # Netlify config
├── netlify/
│   └── functions/
│       └── notion.js         # Serverless function (holds API key securely)
└── public/
    └── index.html            # The tracker UI
```
