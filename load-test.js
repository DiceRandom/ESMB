import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 50,
  duration: '2m',
};

const BASE_URL = 'http://localhost:3000';
const POSTS_PER_PAGE = 10;

// per-VU state
const VU_STATE = {};

export default function () {
  const vuId = __VU;

  // Initialize user for this VU
  if (!VU_STATE[vuId]) {
    const username = `user_${vuId}_${Math.floor(Math.random() * 100000)}`;
    const res = http.post(
      `${BASE_URL}/users`,
      JSON.stringify({ username }),
      { headers: { 'Content-Type': 'application/json' } }
    );
    check(res, { 'user created': (r) => r.status === 200 });
    VU_STATE[vuId] = {
      userId: res.json().id,
      feedOffset: 0, // start scrolling from first page
    };
  }

  const state = VU_STATE[vuId];
  const userId = state.userId;

  // Random action selection
  const action = Math.random();

  // Scroll / load feed (most common action)
  if (action < 0.6) {
    const feedRes = http.get(
      `${BASE_URL}/posts/feed/${userId}?limit=${POSTS_PER_PAGE}&offset=${state.feedOffset}`
    );
    check(feedRes, { 'feed fetched': (r) => r.status === 200 });

    const posts = feedRes.json();
    state.feedOffset += POSTS_PER_PAGE; // move cursor to next page

    if (posts.length > 0) {
      // Like some random posts from this page
      if (Math.random() < 0.5) {
        const likesCount = Math.floor(Math.random() * 5) + 1;
        for (let i = 0; i < likesCount && i < posts.length; i++) {
          const post = posts[Math.floor(Math.random() * posts.length)];
          http.post(
            `${BASE_URL}/posts/${post.id}/like`,
            JSON.stringify({ userId }),
            { headers: { 'Content-Type': 'application/json' } }
          );
        }
      }

      // Repost some random posts
      if (Math.random() < 0.3) {
        const repostsCount = Math.floor(Math.random() * 2);
        for (let i = 0; i < repostsCount; i++) {
          const post = posts[Math.floor(Math.random() * posts.length)];
          http.post(
            `${BASE_URL}/posts/${post.id}/repost`,
            JSON.stringify({ userId }),
            { headers: { 'Content-Type': 'application/json' } }
          );
        }
      }
    }
  }

  // Occasionally create a post
  else if (action < 0.7) {
    http.post(
      `${BASE_URL}/posts`,
      JSON.stringify({
        userId,
        content: `Post from user ${userId}`,
        imageUrl: 'https://picsum.photos/200',
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Idle / simulate reading
  else {
    sleep(Math.random() * 2);
  }

  // Wait a bit between iterations to mimic human scrolling
  sleep(Math.random() * 1.5);
}
