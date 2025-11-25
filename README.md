# Reddit Clone Backend

A robust backend for a Reddit Clone application, built with Node.js, Express, TypeScript, MongoDB, Redis (via socket.io adapter if needed, currently memory), and Elasticsearch.

## Features

- **Authentication**: Passport.js with Local (Email/Password) and Google OAuth strategies. Session-based auth.
- **Subreddits**: Create, read, update, and delete subreddits.
- **Posts**: CRUD operations for posts within subreddits.
- **Comments**: Nested comments support.
- **User Actions**: Follow/Unfollow and Block/Unblock users.
- **Real-time Chat**: Socket.io integration for instant messaging.
- **Search**: Full-text search across Users, Subreddits, and Posts using Elasticsearch.
- **Dockerized**: Fully containerized with Docker Compose.

## Prerequisites

- [Docker](https://www.docker.com/) and [Docker Compose](https://docs.docker.com/compose/)
- [Node.js](https://nodejs.org/) (v20+ recommended for local dev without Docker)

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd reddit-clone-be
```

### 2. Environment Variables

Create a `.env` file in the root directory. You can copy the example below:

```env
PORT=5000
MONGO_URI=mongodb://mongo:27017/reddit-clone
# For local dev without docker, use: mongodb://localhost:27017/reddit-clone

SESSION_SECRET=your_super_secret_session_key
JWT_SECRET=your_jwt_secret_key_here

# Google OAuth Credentials
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Elasticsearch
ELASTICSEARCH_NODE=http://elasticsearch:9200
# For local dev without docker, use: http://localhost:9200
```

### 3. Running with Docker (Recommended)

We use `make` commands to simplify Docker interactions.

- **Start everything (API, Socket, Mongo, Elasticsearch)**:
  ```bash
  make up
  ```
  The API will be available at `http://localhost:5000`.
  The Socket server will be available at `http://localhost:5001`.

- **Stop everything**:
  ```bash
  make down
  ```

- **View Logs**:
  ```bash
  make logs
  ```

- **Rebuild containers**:
  ```bash
  make build
  ```

### 4. Running Locally (Without Docker)

If you prefer to run Node.js locally (e.g., for faster debugging), you still need MongoDB and Elasticsearch running.

1.  Start backing services:
    ```bash
    docker-compose up -d mongo elasticsearch
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the server (Development mode):
    ```bash
    npm run dev
    ```

## Project Structure

```
src/
├── config/         # Database, Passport, Elasticsearch config
├── controllers/    # Request handlers
├── middleware/     # Auth and other middleware
├── models/         # Mongoose models
├── routes/         # API routes
├── services/       # Business logic (Search, etc.)
├── socket/         # Socket.io handlers
├── app.ts          # Express app setup
└── server.ts       # Entry point
```

## API Endpoints

### Auth
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/google` - Google OAuth login
- `GET /api/auth/me` - Get current user info

### Subreddits
- `GET /api/subreddits` - List all subreddits
- `POST /api/subreddits` - Create a subreddit
- `GET /api/subreddits/:id` - Get subreddit details

### Posts
- `GET /api/posts` - List all posts
- `POST /api/posts` - Create a post

### Search
- `GET /api/search?q=query` - Search users, subreddits, posts

## License

ISC
