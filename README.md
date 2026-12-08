# Book Tracker

A personal reading list built with React, Express, and MongoDB. Add, edit, or delete books, and search your library by title, author, or publication year. Filter by reading status.

## Local setup

Use Node.js 22.12 or newer and a running MongoDB instance.

```sh
cp backend/.env.example backend/.env
npm ci --prefix backend
npm ci --prefix frontend
npm run dev --prefix backend
```

Set `MONGO_URI` in `backend/.env` if you use MongoDB Atlas or a different local database. In a second terminal, run `npm run dev --prefix frontend` and open the Vite URL printed in the terminal.

To serve the built app and API together, run `npm run build --prefix frontend` followed by `npm start --prefix backend`, then open http://localhost:5000. The app uses a single shared library and has no sign-in.
