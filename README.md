# CodeRoom Daily Coding Platform

CodeRoom combines a daily coding assignment platform with a live, read-only browser for the lesson files already in this repository. The lesson folders are discovered on the server at runtime and are never edited by the website.

## Start the complete application

Install dependencies once, then start the Express API and Vite together:

```powershell
npm install
npm run dev:all
```

Open the URL printed by Vite (port `5185` by default; Vite picks the next free port if it is occupied). The API uses port `5011` by default. If you need another API port, set `API_PORT` before starting both processes so the Vite proxy and Express use the same value.

You can also start the API and frontend in separate terminals:

```powershell
node server/index.js
npm run dev
```

The production frontend can be built with `npm run build`. To serve the built frontend and API from Express, run `npm start` after building.

## Features

- Technology tracks and dynamically detected course folders.
- Day and file navigation, search, progress, bookmarks, notes, and activity history, all based on the files already in `JAVASCRIPT` and `REACT`.
- A sandboxed code workspace for JavaScript, HTML/CSS and React exercises.
- A folder index that displays discovered files without changing the original lessons.
- Persistent dark/light themes, responsive layouts, and reduced-motion support.
