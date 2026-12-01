import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';

let memoryServer;
let app;
let sequence = 0;

// 1x1 transparent PNG used to exercise multer image uploads.
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==',
  'base64'
);

async function registerUser(prefix) {
  sequence += 1;
  const suffix = `${prefix}${sequence}`;
  const payload = {
    username: suffix,
    email: `${suffix}@example.com`,
    password: 'Password123!',
    fullName: `${prefix} Tester`,
  };
  const response = await request(app).post('/api/auth/register').send(payload);
  assert.equal(response.status, 201, JSON.stringify(response.body));
  return { ...payload, id: response.body.data.user.id, token: response.body.data.token };
}

function auth(token) {
  return { Authorization: `Bearer ${token}` };
}

describe('Verve API integration tests', () => {
  before(async () => {
    memoryServer = await MongoMemoryServer.create();
    process.env.MONGODB_URI = memoryServer.getUri('verve-test');
    await connectDB(process.env.MONGODB_URI);
    app = createApp();
  });

  beforeEach(async () => {
    const collections = Object.values(mongoose.connection.collections);
    await Promise.all(collections.map((collection) => collection.deleteMany({})));
  });

  after(async () => {
    await disconnectDB();
    if (memoryServer) await memoryServer.stop();
  });

  it('registers users, hashes passwords and issues JWT tokens', async () => {
    const user = await registerUser('authuser');
    const me = await request(app).get('/api/auth/me').set(auth(user.token));
    assert.equal(me.status, 200);
    assert.equal(me.body.data.user.username, user.username);
    assert.ok(me.body.data.user.id);
    assert.ok(!('password' in me.body.data.user));

    const rawUser = await mongoose.connection.db.collection('users').findOne({ username: user.username });
    assert.notEqual(rawUser.password, user.password);
    assert.ok(rawUser.password.startsWith('$2'));
  });

  it('rejects duplicate registrations and bad credentials', async () => {
    const user = await registerUser('duplicate');
    const duplicate = await request(app).post('/api/auth/register').send({
      username: `other${sequence}`,
      email: user.email,
      password: 'Password123!',
      fullName: 'Other User',
    });
    assert.equal(duplicate.status, 409);

    const badLogin = await request(app).post('/api/auth/login').send({
      email: user.email,
      password: 'wrong-password',
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await request(app).post('/api/auth/login').send({
      email: user.email,
      password: user.password,
    });
    assert.equal(goodLogin.status, 200);
    assert.ok(goodLogin.body.data.token);
  });

  it('creates posts with uploaded images, captions and hashtags', async () => {
    const user = await registerUser('creator');
    const response = await request(app)
      .post('/api/posts')
      .set(auth(user.token))
      .field('caption', 'Hello Verve! #buildinpublic #design')
      .attach('images', png, 'test.png');

    assert.equal(response.status, 201, JSON.stringify(response.body));
    const post = response.body.data.post;
    assert.equal(post.author.id, user.id);
    assert.deepEqual(post.hashtags, ['buildinpublic', 'design']);
    assert.equal(post.images.length, 1);
    assert.match(post.images[0], /^\/uploads\/.+\.png$/);

    const feed = await request(app).get('/api/posts').set(auth(user.token));
    assert.equal(feed.status, 200);
    assert.equal(feed.body.data.posts.length, 1);

    const explore = await request(app).get('/api/posts/explore');
    assert.equal(explore.body.data.posts.length, 1);
  });

  it('supports editing, deleting and protecting post ownership', async () => {
    const owner = await registerUser('owner');
    const stranger = await registerUser('stranger');
    const created = await request(app)
      .post('/api/posts')
      .set(auth(owner.token))
      .send({ caption: 'Original #one' });
    const postId = created.body.data.post.id;

    const forbiddenEdit = await request(app)
      .put(`/api/posts/${postId}`)
      .set(auth(stranger.token))
      .send({ caption: 'Hacked' });
    assert.equal(forbiddenEdit.status, 403);

    const edited = await request(app)
      .put(`/api/posts/${postId}`)
      .set(auth(owner.token))
      .send({ caption: 'Updated #two' });
    assert.equal(edited.status, 200);
    assert.equal(edited.body.data.post.caption, 'Updated #two');
    assert.deepEqual(edited.body.data.post.hashtags, ['two']);

    const deleted = await request(app).delete(`/api/posts/${postId}`).set(auth(owner.token));
    assert.equal(deleted.status, 200);
    const profile = await request(app).get(`/api/users/${owner.username}`).set(auth(owner.token));
    assert.equal(profile.body.data.user.postsCount, 0);
  });

  it('handles likes, comments, replies, bookmarks and notifications', async () => {
    const author = await registerUser('author');
    const reader = await registerUser('reader');
    const created = await request(app)
      .post('/api/posts')
      .set(auth(author.token))
      .send({ caption: 'A post worth engaging with' });
    const postId = created.body.data.post.id;

    const liked = await request(app).post(`/api/posts/${postId}/like`).set(auth(reader.token));
    assert.equal(liked.body.data.liked, true);
    assert.equal(liked.body.data.likesCount, 1);
    const unliked = await request(app).post(`/api/posts/${postId}/like`).set(auth(reader.token));
    assert.equal(unliked.body.data.liked, false);
    await request(app).post(`/api/posts/${postId}/like`).set(auth(reader.token));

    const comment = await request(app)
      .post(`/api/posts/${postId}/comments`)
      .set(auth(reader.token))
      .send({ body: 'Great work!' });
    assert.equal(comment.status, 201);

    const reply = await request(app)
      .post(`/api/posts/comments/${comment.body.data.comment.id}/reply`)
      .set(auth(author.token))
      .send({ body: 'Thank you!' });
    assert.equal(reply.status, 201);
    assert.equal(reply.body.data.comment.parent, comment.body.data.comment.id);

    const comments = await request(app).get(`/api/posts/${postId}/comments`).set(auth(reader.token));
    assert.equal(comments.body.data.comments.length, 2);

    const bookmark = await request(app).post(`/api/posts/${postId}/bookmark`).set(auth(reader.token));
    assert.equal(bookmark.body.data.bookmarked, true);
    const saved = await request(app).get('/api/posts/saved/bookmarks').set(auth(reader.token));
    assert.equal(saved.body.data.posts[0].id, postId);

    const notifications = await request(app).get('/api/notifications').set(auth(author.token));
    assert.ok(notifications.body.data.notifications.length >= 2);
    const types = notifications.body.data.notifications.map((item) => item.type);
    assert.ok(types.includes('like'));
    assert.ok(types.includes('comment'));

    const readAll = await request(app).put('/api/notifications/read-all').set(auth(author.token));
    assert.equal(readAll.status, 200);
    const afterRead = await request(app).get('/api/notifications').set(auth(author.token));
    assert.equal(afterRead.body.data.unread, 0);
  });

  it('follows users, lists relationships and enforces privacy', async () => {
    const alice = await registerUser('alice');
    const bob = await registerUser('bob');

    const follow = await request(app).post(`/api/users/${bob.id}/follow`).set(auth(alice.token));
    assert.equal(follow.body.data.isFollowing, true);

    const bobProfile = await request(app).get(`/api/users/${bob.username}`).set(auth(alice.token));
    assert.equal(bobProfile.body.data.user.followersCount, 1);
    assert.equal(bobProfile.body.data.isFollowing, true);

    const followers = await request(app).get(`/api/users/${bob.username}/followers`).set(auth(alice.token));
    assert.equal(followers.body.data.users[0].username, alice.username);

    const following = await request(app).get(`/api/users/${alice.username}/following`).set(auth(alice.token));
    assert.equal(following.body.data.users[0].username, bob.username);

    await request(app).post('/api/posts').set(auth(bob.token)).send({ caption: 'Private thought' });
    await request(app).put('/api/users/me/privacy').set(auth(bob.token)).send({ isPrivate: true });

    const carol = await registerUser('carol');
    const hidden = await request(app).get(`/api/posts/user/${bob.username}`).set(auth(carol.token));
    assert.equal(hidden.body.data.posts.length, 0);
    const visible = await request(app).get(`/api/posts/user/${bob.username}`).set(auth(alice.token));
    assert.equal(visible.body.data.posts.length, 1);

    const unfollow = await request(app).post(`/api/users/${bob.id}/follow`).set(auth(alice.token));
    assert.equal(unfollow.body.data.isFollowing, false);
  });

  it('searches users, posts and hashtags and persists data', async () => {
    const first = await registerUser('searcher');
    const second = await registerUser('targetuser');

    await request(app)
      .post('/api/posts')
      .set(auth(first.token))
      .send({ caption: 'Exploring Mongoose persistence #fullstack' });

    const users = await request(app).get('/api/users/search?q=targetuser').set(auth(first.token));
    assert.equal(users.body.data.users[0].username, second.username);

    const posts = await request(app).get('/api/posts/search?q=Mongoose').set(auth(first.token));
    assert.equal(posts.body.data.posts.length, 1);

    const hashtag = await request(app).get('/api/posts/hashtag/fullstack');
    assert.equal(hashtag.body.data.posts.length, 1);

    const hashtags = await request(app).get('/api/posts/hashtags');
    assert.equal(hashtags.body.data.hashtags[0].tag, 'fullstack');

    // A fresh app instance on the same database proves persistence beyond one request lifecycle.
    const secondApp = createApp();
    const persisted = await request(secondApp).get(`/api/users/${first.username}`).set(auth(first.token));
    assert.equal(persisted.status, 200);
    assert.equal(persisted.body.data.user.postsCount, 1);
  });

  it('validates inputs and rejects unauthenticated access', async () => {
    const unauthenticated = await request(app).get('/api/posts');
    assert.equal(unauthenticated.status, 401);

    const invalidRegistration = await request(app).post('/api/auth/register').send({
      email: 'not-an-email', username: 'x', password: 'short', fullName: '',
    });
    assert.equal(invalidRegistration.status, 422);
    assert.ok(invalidRegistration.body.error.details.length >= 3);

    const user = await registerUser('validation');
    const invalidComment = await request(app).post('/api/posts/000000000000000000000000/comments').set(auth(user.token)).send({ body: '' });
    assert.equal(invalidComment.status, 422);
  });
});
