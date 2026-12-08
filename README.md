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

## Deploy on Vercel

Import the GitHub repository with the repository root as the Root Directory. The checked-in Vercel configuration builds the React app and routes the book API to a Node.js function.

Set `MONGO_URI` in Vercel's environment variables to a working MongoDB Atlas connection string for this project. Make sure Atlas allows connections from the deployment. Set the variable for each environment you plan to use, then deploy.

On Vercel, each browser gets its own library through a cookie. An incognito window starts with a separate library, and clearing site cookies disconnects that browser from its previous library. The local server uses the original shared library model. Use a separate database for the public deployment and local development.

After deployment, add a book, reload, and confirm that the book remains. Open the app in a private window and verify that it starts with an empty library.
