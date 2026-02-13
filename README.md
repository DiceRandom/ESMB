# Emulated Social Media Backend

A simple Node.js backend emulating a social media platform with users, posts, likes, reposts, and follower relationships. Includes a **PostgreSQL database**, **Redis caching**, and **K6 scripts** for load testing.



## Features

- Users with **UUIDs** and **usernames** (no passwords)
- Posts with optional **images**
- Likes and reposts for posts
- Following/followers relationships
- Feed endpoint aggregates posts from followed users and their reposts
- Automatic feed pagination
- K6 load testing scripts simulating realistic scrolling, likes, reposts, and posting behavior



## Tech Stack

- **Backend:** Node.js + Express
- **Database:** PostgreSQL
- **Cache:** Redis (optional, for feed caching)
- **Load Testing:** K6
- **UUID generation:** `uuid` package


## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/yourusername/social-media-backend.git
cd social-media-backend
```


### 2. Run PostgreSQL

Using Docker:
```bash
docker run --name social-postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres
```

Create the database:
```bash
docker exec -it social-postgres psql -U postgres -c "CREATE DATABASE social_db;"
```

Load the schema:

```bash
psql -h localhost -U postgres -d social_db -f schema.sql
```

### 3. Run Redis
```bash
docker run --name social-redis -p 6379:6379 -d redis
```

### 4. Install dependencies
```bash
npm install
```

### 5. Configure database connection

Edit db.js:
```js
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'social_db',
  password: 'postgres',
  port: 5432,
});
```
6. Run the backend
```bash
node index.js
```

Server should start:

Server running on port 3000

## API Endpoints

### Users

```POST /users``` – Create a new user

```json
{ "username": "alice" }
```

Response:
```json
{ "id": "UUID", "username": "alice" }
```
### Posts

```POST /posts``` – Create a post
```json
{ "userId": "UUID", "content": "Hello world", "imageUrl": "https://example.com/image.png" }
```

```POST /posts/:postId/like``` – Like a post
```json
{ "userId": "UUID" }
```

```POST /posts/:postId/repost``` – Repost a post
```json
{ "userId": "UUID" }
```

```GET /posts/feed/:userId?limit=20&offset=0``` – Fetch feed with pagination

## Load Testing with K6
### 1. Install K6
```bash
brew install k6   # macOS
sudo apt install k6  # Ubuntu/Debian
```

### 2. Run the scroll/load simulation
```bash
k6 run load-test.js
```

- Simulates scrolling feed, liking, reposting, and creating posts.

- Uses per-VU state and feed pagination to mimic real user behavior.



## Future Improvements

- Redis-backed feed caching for faster scrolling

- Hot post / viral content simulation

- Authentication with JWT for real user sessions

- Infinite scroll with cursor-based pagination

- Docker Compose setup for one-command environment startup

---
### License

MIT License © 2026

---

