# CLAUDE.md — GitClone Project Context

This file tells Claude Code everything it needs to know to work effectively in this codebase.

## What This Project Is

A full-stack GitHub clone (called **GitClone**) built with React + Node.js + SQLite. It is a portfolio project demonstrating end-to-end full-stack engineering — authentication, relational data, REST API design, and a pixel-perfect GitHub dark UI.

## Running the Project

```bash
# Backend (port 3001)
cd server && node index.js

# Frontend (port 5173)
cd client && npm run dev
```

Health check: `curl http://localhost:3001/api/health`

## Architecture Overview

```
server/
  index.js          ← Express app entry; awaits initDB() before listen()
  database.js       ← sql.js DB + custom better-sqlite3-compatible shim
  middleware/auth.js ← JWT verify; exports authenticate + optionalAuth
  routes/
    auth.js         ← POST /register, POST /login, GET /me
    users.js        ← GET/:username, PUT /settings/profile, follow/unfollow
    repos.js        ← CRUD, file ops, stars, forks, commits, pull requests
    issues.js       ← Issues + comment threads (mounted at /api/repos)
    search.js       ← Repos, users, code search

client/src/
  api/index.js      ← Single axios instance; all API calls exported here
  context/AuthContext.jsx ← Global user state + signIn/signOut/refreshUser
  components/
    Navbar.jsx      ← Sticky nav with search, user dropdown, +new menu
    RepoCard.jsx    ← Reusable card for repo lists
  pages/
    Landing.jsx     ← Unauthenticated home with hero + trending repos
    Dashboard.jsx   ← Authenticated home: my repos + explore feed
    Profile.jsx     ← User profile: repos / stars / followers / following tabs
    RepoView.jsx    ← Repo page: Code / Issues / PRs / Commits tabs
    FileEditor.jsx  ← In-browser file create/edit with commit message
    IssueDetail.jsx ← Issue thread with comment form and close/reopen
    Search.jsx      ← Search across repos, users, and code
    Explore.jsx     ← Trending repos with language filter chips
    Settings.jsx    ← Profile edit + password change
    NewRepo.jsx     ← Create repo form
    NewIssue.jsx    ← Create issue form
    NewPullRequest.jsx ← Create PR form
```

## Critical Implementation Details

### Database Layer (read this before touching database.js)

`sql.js` is used instead of `better-sqlite3` because Node.js v24 breaks native gyp builds. The entire DB module exports a **Proxy** (`dbProxy`) that forwards to the real `CompatDB` instance after async init. This means:

- `const { db } = require('../database')` is safe — the proxy defers resolution.
- `db.prepare(sql).get(...params)` — returns single row object or `undefined`
- `db.prepare(sql).all(...params)` — returns array of row objects
- `db.prepare(sql).run(...params)` — returns `{ changes, lastInsertRowid }`
- `db.exec(sql)` — multi-statement DDL (no params), used only in initDB
- **Every `.run()` call persists the database to disk** (`github_clone.db`)

### Auth Flow

1. Client sends `Authorization: Bearer <jwt>` header
2. `middleware/auth.js` verifies with `JWT_SECRET` (default: `github_clone_secret_2024`)
3. Sets `req.user` to the full user row from DB
4. `optionalAuth` does the same but doesn't fail if no token

### Route Mounting

Both `repos.js` AND `issues.js` are mounted at `/api/repos` in `index.js`. Issues routes use `/:owner/:repo/issues` paths, repos routes use everything else.

### Frontend Auth State

`AuthContext` reads the JWT from `localStorage` on load, calls `GET /api/auth/me` to hydrate. The axios interceptor in `api/index.js` auto-attaches the token and redirects to `/login` on 401.

## Color Tokens (Tailwind)

| Token | Value | Usage |
|---|---|---|
| `gh-bg` | `#0d1117` | Page background |
| `gh-surface` | `#161b22` | Cards, navbar |
| `gh-surface2` | `#21262d` | Hover states, inputs |
| `gh-border` | `#30363d` | All borders |
| `gh-text` | `#e6edf3` | Primary text |
| `gh-muted` | `#8b949e` | Secondary text, icons |
| `gh-blue` | `#58a6ff` | Links, focus rings |
| `gh-green` | `#3fb950` | Primary CTA buttons |
| `gh-red` | `#f85149` | Danger, closed state |
| `gh-orange` | `#d29922` | Active tab indicator |
| `gh-purple` | `#bc8cff` | Merged PRs, closed issues |

## Common Tasks

### Add a new API endpoint
1. Add route handler to the appropriate file in `server/routes/`
2. Export the corresponding API call from `client/src/api/index.js`
3. Call it from the relevant React page/component

### Add a new page
1. Create `client/src/pages/NewPage.jsx`
2. Add `<Route path="/path" element={<NewPage />} />` in `client/src/App.jsx`

### Modify the database schema
1. Edit the `schema` array in `server/database.js`
2. Delete `server/github_clone.db` to reset (all data lost)
3. Restart the server — `initDB()` recreates tables

### Debug a blank API response
Common cause: `res.json(undefined)` when a DB query returns nothing.
Check that:
- The entity exists (wrong id/path?)
- `result.lastInsertRowid` is a real number (not `0` or `null`)
- The JOIN in the SELECT matches actual data

## Dependencies

### Server
```
express, cors, bcryptjs, jsonwebtoken, uuid, sql.js
```

### Client
```
react, react-dom, react-router-dom, axios, tailwindcss,
lucide-react, react-markdown, remark-gfm, date-fns
```

## Known Limitations / Future Work

- No real git operations (no actual git repos, just file content in DB)
- No image uploads (avatar is generated via DiceBear API)
- No email verification
- No OAuth (GitHub/Google login)
- No notifications system
- No organization support
- No diff viewer in PRs
- No CI/CD pipeline integration
- Search is basic substring matching (not full-text search)
