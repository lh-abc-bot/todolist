# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

TodoList CRUD app: Vue 3 + Element Plus frontend proxied to an Express + MySQL backend.

## Dev Commands

```bash
# Database setup — run server/init.sql against your MySQL instance first
mysql -u root -p < server/init.sql

# Backend (Express, port 3001)
cd server && npm run dev     # node --watch index.js

# Frontend (Vite, port 5173)
cd client && npm run dev

# Frontend production build
cd client && npm run build
```

Frontend Vite dev server proxies `/api/*` to `http://localhost:3001`.

## Architecture

Monorepo with two independent Node projects — `client/` and `server/`. No shared workspace tooling.

**`server/`** — Single `index.js` containing all Express routes and the MySQL connection pool. Hardcoded DB credentials (user `root`, password `root`). One table `todos` with columns: `id`, `title`, `completed`, `created_at`, `updated_at`.

**`client/`** — Vue 3 SPA using Composition API (`<script setup>`). No Vue Router, no state management. `TodoList.vue` is the only feature component. API calls are in `src/api/todo.js` (Axios instance, `baseURL: '/api'`).

**Response convention**: `{ code: 200, data: ... }` on success, `{ code: 400, msg: ... }` on validation error.

**Data flow**: `TodoList.vue` calls API functions directly → re-fetches full list after every mutation. No optimistic updates.

## Key Files

- `server/index.js` — All backend logic (routes, DB config)
- `server/init.sql` — Database/table schema
- `client/src/api/todo.js` — Axios API client (getTodos, addTodo, updateTodo, delTodo)
- `client/src/components/TodoList.vue` — UI and logic
- `client/vite.config.js` — Vite config with API proxy
