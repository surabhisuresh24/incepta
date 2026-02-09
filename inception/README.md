# Incepta Leaderboard (Next.js)

Simple Next.js demo that stores branches and scores in an in-memory backend and reorders branches when scores update.

Features
- GET /api/branches — returns branches sorted by score desc
- PUT /api/branches/:id — update a branch's score (returns updated sorted list)
- POST /api/branches — add a new branch

How to run

1. Install dependencies

```bash
npm install
```

2. Run dev server

```bash
npm run dev
```

3. Open http://localhost:3000

Notes
- Data is in-memory (module-level). Restarting the server resets scores.
- This is a small demo suitable for extending to a DB like SQLite / Postgres.
