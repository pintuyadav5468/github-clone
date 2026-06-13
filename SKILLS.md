# Skills Demonstrated — GitClone

A breakdown of every technical skill this project showcases, written for recruiters, hiring managers, and technical reviewers.

---

## Frontend Engineering

### React 18
- Functional components with hooks throughout (`useState`, `useEffect`, `useCallback`, `useContext`)
- Custom hooks: `useAuth()` wrapping React Context
- Conditional rendering, list rendering with keys
- Controlled forms with validation
- Component composition (Navbar, RepoCard, shared layouts)
- Code splitting via React Router lazy-like patterns

### State Management
- **React Context API** for global auth state (`AuthContext`)
- Local component state for UI interactions (tabs, modals, loading flags)
- Optimistic UI updates (star count updates before server confirmation)
- Cache invalidation via manual re-fetch after mutations

### Routing
- **React Router v6** with nested and dynamic routes (`:owner/:repo/:number`)
- Protected routes (`<ProtectedRoute>`) redirecting unauthenticated users
- `useNavigate` for programmatic navigation
- `useSearchParams` for URL-driven search state
- Wildcard routes (`/:owner/:repo/contents/*`) for file paths

### HTTP & API Design (Client-Side)
- **Axios** instance with base URL and request interceptors
- JWT token auto-attachment via interceptor
- Automatic redirect to `/login` on 401 responses
- Centralized API module (`src/api/index.js`) with named exports for every endpoint

### UI & Styling
- **Tailwind CSS** with custom design tokens (`gh-*` palette)
- Responsive layouts: sidebar + main + right panel (hidden below breakpoints)
- GitHub-accurate dark mode reproduction (`#0d1117`, `#161b22`, `#30363d`)
- Hover/focus/active states on all interactive elements
- Tab navigation with active underline indicators
- Glassmorphism-aware border and background layering

### Markdown & Content
- **react-markdown** with `remark-gfm` for GitHub Flavored Markdown
- Custom `markdown-body` CSS class for consistent rendering
- In-browser file editor (textarea + commit message) with byte count

### Third-Party Integrations
- **DiceBear Avatars API** for auto-generated user avatars
- **date-fns** for human-readable relative timestamps ("3 days ago")
- **lucide-react** icon library (consistent iconography)

---

## Backend Engineering

### REST API Design
- RESTful resource-oriented routes (`/repos/:owner/:repo/issues/:number`)
- Correct HTTP status codes (201 Created, 401, 403 Forbidden, 404, 409 Conflict)
- JSON error responses with descriptive messages
- Optional auth middleware (`optionalAuth`) for public/private resource distinction

### Node.js + Express
- Modular router files (`routes/auth.js`, `routes/users.js`, etc.)
- Express middleware pipeline (cors → json body → routes → error handler)
- Async server initialization pattern (`main()` await before `listen()`)
- Global error handler middleware

### Authentication & Security
- **bcryptjs** with salt factor 10 for password hashing
- **JWT** (HS256) with 7-day expiry, verified per-request
- No credentials stored in client beyond the JWT token
- Password hashes stripped from all API responses
- Private repository access control (403 for unauthorized viewers)
- Input sanitization (HTML entity escaping in frontend, SQL parameterized queries)

### Database Engineering
- **SQLite** relational schema with 10+ tables
- Primary keys, UNIQUE constraints, and compound primary keys (stars, follows)
- Denormalized counts (`stars_count`, `followers_count`) for read performance
- JOIN queries across 2-3 tables for enriched responses
- Parameterized prepared statements (SQL injection prevention)
- Atomic update patterns (`MAX(0, count-1)` to prevent negative counters)

### Advanced JavaScript Pattern
- **Proxy-based lazy DB initialization**: `const { db } = require('./database')` returns a Proxy that defers real DB access until after the async WASM init completes — no need to restructure synchronous route code
- **WebAssembly SQLite** (sql.js): Pure JS SQLite driver with no native compilation, compatible with any Node.js version
- **better-sqlite3 compatibility shim**: Custom `CompatDB` and `CompatStatement` classes that mirror the better-sqlite3 synchronous API (`prepare().get()`, `.all()`, `.run()`) on top of sql.js's step-based cursor interface

---

## Full-Stack Integration

### End-to-End Data Flow
- Client form submission → Axios POST → Express route → SQL write → JSON response → React state update → UI re-render
- JWT lifecycle: register/login → token in localStorage → interceptor attaches header → middleware decodes → `req.user` available

### Vite Proxy
- Frontend dev server proxies `/api/*` → `localhost:3001` eliminating CORS issues in development

### Monorepo Structure
- Shared naming conventions across client (`api/index.js`) and server (`routes/`)
- Root `package.json` with cross-project npm scripts

---

## Software Engineering Practices

### Code Organization
- Single Responsibility: each route file handles exactly one resource
- DRY API layer: every API call is a named export in one file
- Reusable components: `RepoCard` used on Dashboard, Profile, Search, Explore pages

### Error Handling
- Server-side: try/catch in async routes, global error middleware
- Client-side: error state in forms with user-facing messages
- Edge cases: empty states, 404 pages, private repo access denied

### Git Workflow
- Meaningful commit messages
- `.gitignore` excluding `node_modules/`, SQLite database file, environment secrets

### Development Experience
- Hot module replacement via Vite
- `nodemon` for backend auto-restart
- Clear console logs for server startup and DB initialization

---

## What This Proves

| Capability | Evidence in Code |
|---|---|
| Can design a relational schema | 10-table SQLite schema with JOINs and constraints |
| Understands auth security | bcrypt + JWT + middleware pattern |
| Can build complex React UIs | Multi-tab repo view, file browser, comment threads |
| Understands HTTP semantics | Correct status codes, REST conventions |
| Knows how to handle async | Async Express init, React useEffect, Promise.all |
| Can solve runtime constraints | sql.js shim for Node v24 native module failure |
| Writes maintainable code | Modular routers, centralized API, shared components |
| Produces professional output | GitHub-accurate dark UI, responsive layout |
