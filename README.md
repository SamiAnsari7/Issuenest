# IssueNest

IssueNest is a small issue tracker for creating, organizing, and tracking software tasks. It uses a React frontend, an Express and Node.js API, and MongoDB for persistent storage.

## Features

- Create, view, edit, and delete issues
- Set issue status and priority
- Search and filter the issue list
- Save issues to MongoDB so they remain after a refresh
- Validate issue data and return API errors

## Technologies

- React and Vite
- Node.js and Express
- MongoDB and Mongoose

## Architecture

- `client/` — React application and API requests
- `server/` — Express API, issue routes and controller, Mongoose model, and database connection
- `docs/screenshots/` — screenshots of the application

The browser communicates with the Express API over HTTP. The server uses Mongoose to read and write issues in MongoDB.

## Run locally

### Requirements

- Node.js and npm
- A MongoDB database, either local or MongoDB Atlas

### Configure the server

Create `server/.env` with your own MongoDB connection string:

    PORT=5000
    MONGODB_URI=your_mongodb_connection_string

Keep the real connection string private. Do not commit `.env`.

### Start the API

    cd server
    npm install
    npm run dev

The API runs at `http://localhost:5000`.

### Start the frontend

In a second terminal:

    cd client
    npm install
    npm run dev

Open the local address Vite prints in the terminal, usually `http://localhost:5173`.

## Verification

I manually checked creating, editing, changing the status and priority of, and deleting issues. I also refreshed the app and confirmed saved issues remained available.

## Screenshots

![IssueNest screenshot 1](docs/screenshots/Screenshot%202026-12-19%20143708.png)

![IssueNest screenshot 2](docs/screenshots/Screenshot%202026-12-19%20143815.png)

![IssueNest screenshot 3](docs/screenshots/Screenshot%202026-12-19%20143829.png)

## Code0 development activities

- **Understanding the MongoDB connection:** I asked Code0 to explain how the project connects to MongoDB without changing files. It traced the connection from `server/src/config/db.js` through server startup and identified Mongoose as the database library. I confirmed the server connected successfully and that issues remained after refreshing the app.

- **Reviewing API validation and error handling:** I asked Code0 to review the issue routes, controller, model, and error handler without editing files. It identified validation improvements and a possible risk of returning internal error messages to clients. I reviewed the findings and updated `server/src/middleware/errorHandler.js` with a generic fallback message and a valid HTTP status range. I confirmed the server restarted and the issue workflows still worked.

- **Reviewing frontend API handling:** I asked Code0 to explain how `client/src/api.js` and `client/src/App.jsx` handle API requests, loading, and errors. It identified areas to review, including non-JSON error responses and differences between client and server validation. I independently ran the app and checked that the issue workflows still worked. No files were changed during this review.

## Known limitations

- No user accounts or role-based access
- Intended as a small demonstration project