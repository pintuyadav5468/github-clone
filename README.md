# GitClone — Full-Stack GitHub Clone

> A production-grade GitHub clone built with React, Node.js, Express, and SQLite. Showcasing full-stack engineering with real authentication, persistent data, and a pixel-perfect GitHub dark UI.

![GitClone Screenshot](https://via.placeholder.com/1200x600/0d1117/58a6ff?text=GitClone+%E2%80%94+Full+Stack+GitHub+Clone)

---

## Live Features

| Feature | Status |
|---|---|
| User Authentication (Register / Login / JWT) | ✅ |
| Repository CRUD (Create, View, Delete) | ✅ |
| File Browser & In-Browser Editor | ✅ |
| Issues with Labels, Comments, Open/Close | ✅ |
| Pull Requests (Create, Open/Close) | ✅ |
| Stars & Forks | ✅ |
| Follow / Unfollow Users | ✅ |
| Search (Repos, Users, Code) | ✅ |
| User Profiles with Bio & Stats | ✅ |
| README Markdown Rendering | ✅ |
| Explore Page with Language Filter | ✅ |
| Settings (Profile Edit, Password Change) | ✅ |
| Persistent SQLite Database | ✅ |
| GitHub Dark Mode UI | ✅ |

---

## Tech Stack

### Frontend
- **React 18** — Component-based UI
- **Vite** — Lightning-fast dev server and bundler
- **Tailwind CSS** — Utility-first styling with custom GitHub dark theme
- **React Router v6** — Client-side routing
- **Axios** — HTTP client with interceptors
- **react-markdown + remark-gfm** — GitHub Flavored Markdown rendering
- **lucide-react** — Icon library
- **date-fns** — Date formatting

### Backend
- **Node.js + Express** — REST API server
- **sql.js** — Pure WebAssembly SQLite (zero native dependencies)
- **bcryptjs** — Password hashing
- **jsonwebtoken** — JWT authentication
- **cors** — Cross-origin resource sharing
- **uuid** — Commit SHA generation

### Database Schema
- `users` — Accounts with follower/repo counts
- `repositories` — Repos with stars, forks, issues count
- `repo_files` — File content with commit messages
- `commits` — Commit history per repo
- `issues` — Issues with state, labels, comments
- `issue_comments` — Comment threads
- `pull_requests` — PRs with branch tracking
- `stars` — Many-to-many star relationships
- `follows` — User follow graph
- `forks` — Fork lineage tracking

---

## Project Structure

```
github-clone/
├── server/                    # Express backend
│   ├── index.js               # Server entry point
│   ├── database.js            # sql.js DB + compat shim
│   ├── middleware/
│   │   └── auth.js            # JWT verify middleware
│   └── routes/
│       ├── auth.js            # /api/auth — register, login, me
│       ├── users.js           # /api/users — profile, follow, repos
│       ├── repos.js           # /api/repos — CRUD, files, stars, forks, PRs
│       ├── issues.js          # /api/repos/:owner/:repo/issues
│       └── search.js          # /api/search — repos, users, code
│
└── client/                    # React + Vite frontend
    ├── src/
    │   ├── api/index.js       # Axios instance + all API calls
    │   ├── context/
    │   │   └── AuthContext.jsx # Global auth state
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── RepoCard.jsx
    │   └── pages/
    │       ├── Landing.jsx
    │       ├── Login.jsx / Register.jsx
    │       ├── Dashboard.jsx
    │       ├── Profile.jsx
    │       ├── RepoView.jsx   # Code, Issues, PRs, Commits tabs
    │       ├── NewRepo.jsx
    │       ├── IssueDetail.jsx
    │       ├── FileEditor.jsx
    │       ├── Search.jsx
    │       ├── Explore.jsx
    │       └── Settings.jsx
    └── tailwind.config.js     # Custom gh-* color tokens
```

---

## Getting Started

### Prerequisites
- Node.js v18+
- npm

### Installation

```bash
# Clone the repo
git clone https://github.com/pintuyadav5468/github-clone.git
cd github-clone

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### Running Locally

Open two terminals:

```bash
# Terminal 1 — Backend (port 3001)
cd server && node index.js

# Terminal 2 — Frontend (port 5173)
cd client && npm run dev
```

Then open **http://localhost:5173** in your browser.

### First Steps
1. Click **Sign up** and create an account
2. Create your first repository
3. Add files using the in-browser editor
4. Open issues and pull requests
5. Star and fork other users' repos

---

## API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user |

### Repositories
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/repos` | Create repository |
| GET | `/api/repos/:owner/:repo` | Get repo details |
| DELETE | `/api/repos/:owner/:repo` | Delete repository |
| GET | `/api/repos/:owner/:repo/contents` | List files |
| PUT | `/api/repos/:owner/:repo/contents/*` | Create/update file |
| POST | `/api/repos/:owner/:repo/star` | Star repo |
| DELETE | `/api/repos/:owner/:repo/star` | Unstar repo |
| POST | `/api/repos/:owner/:repo/fork` | Fork repo |
| GET | `/api/repos/:owner/:repo/commits` | Get commit history |

### Issues & PRs
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/repos/:owner/:repo/issues` | List issues |
| POST | `/api/repos/:owner/:repo/issues` | Create issue |
| PATCH | `/api/repos/:owner/:repo/issues/:n` | Update (close/open) |
| POST | `/api/repos/:owner/:repo/issues/:n/comments` | Add comment |
| GET | `/api/repos/:owner/:repo/pulls` | List pull requests |
| POST | `/api/repos/:owner/:repo/pulls` | Create PR |

### Search
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/search/repos?q=` | Search repositories |
| GET | `/api/search/users?q=` | Search users |
| GET | `/api/search/code?q=` | Search file contents |

---

## Key Design Decisions

**sql.js over better-sqlite3** — Chose the pure WebAssembly build to avoid native compilation issues on Node.js v24+, while keeping a synchronous better-sqlite3-compatible API via a custom proxy/shim layer.

**JWT stateless auth** — Tokens stored in localStorage, verified per-request via middleware. No sessions or cookies needed.

**Proxy-based DB export** — `const { db } = require('./database')` works naturally even though the DB is initialized asynchronously, thanks to a JavaScript `Proxy` that forwards all property access to the real DB instance after async init.

**Vite proxy** — Frontend dev server proxies `/api/*` to the Express server, so no CORS config is needed during development.

---

## Screenshots

### Landing Page
Dark hero with animated feature cards and live trending repos from the database.

### Dashboard
Three-column layout: profile sidebar, repo feed with tabs, trending sidebar.

### Repository View
File tree browser with inline file viewer, README markdown rendering, and tabbed Issues / PRs / Commits.

### Issue Detail
Comment thread with Markdown support, label chips, participant avatars, and close/reopen toggle.

---

## Author

**Pintu Yadav** — [@pintuyadav5468](https://github.com/pintuyadav5468)

Built as a major portfolio project demonstrating full-stack React + Node.js engineering.

---

## License

MIT — free to use, fork, and learn from.
