-- users
CREATE TABLE users (
  id UUID PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL
);

-- followers (user follows another user)
CREATE TABLE followers (
  user_id UUID NOT NULL,
  following_id UUID NOT NULL,
  PRIMARY KEY(user_id, following_id),
  FOREIGN KEY(user_id) REFERENCES users(id),
  FOREIGN KEY(following_id) REFERENCES users(id)
);

-- posts
CREATE TABLE posts (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  content TEXT,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- likes
CREATE TABLE likes (
  user_id UUID REFERENCES users(id),
  post_id UUID REFERENCES posts(id),
  PRIMARY KEY(user_id, post_id)
);

-- reposts
CREATE TABLE reposts (
  user_id UUID REFERENCES users(id),
  post_id UUID REFERENCES posts(id),
  PRIMARY KEY(user_id, post_id)
);
