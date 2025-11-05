const request = require('supertest');
const express = require('express');
const commentRoutes = require('../routes/comment');
const profileRoutes = require('../routes/profile');
const Profile = require('../models/Profile');
const User = require('../models/User');
const Comment = require('../models/Comment');

let app;

beforeAll(async () => {
  app = express();
  app.use(express.json());
  app.use('/api', commentRoutes);
  app.use('/api', profileRoutes());
});

describe('Comment Routes (Part 2)', () => {
  let profileId;
  let userId1;
  let userId2;
  let commentId;

  beforeEach(async () => {
    // Seed data for each test
    const profile = new Profile({ name: 'Test Profile' });
    await profile.save();
    profileId = profile._id;

    const user1 = new User({ name: 'User1' });
    await user1.save();
    userId1 = user1._id;

    const user2 = new User({ name: 'User2' });
    await user2.save();
    userId2 = user2._id;

    const comment = new Comment({
      profileId,
      userId: userId1,
      text: 'Test Comment',
    });
    await comment.save();
    commentId = comment._id;
  });

  afterEach(async () => {
    await Profile.deleteMany({});
    await User.deleteMany({});
    await Comment.deleteMany({});
  });

  it('should create a new user via POST', async () => {
    const response = await request(app)
      .post('/api/users')
      .send({ name: 'NewUser' })
      .expect(201);

    expect(response.body.message).toBe('User created');
    expect(response.body.id).toBeDefined();

    const savedUser = await User.findById(response.body.id);
    expect(savedUser.name).toBe('NewUser');
  });

  it('should post a new comment via POST', async () => {
    const response = await request(app)
      .post('/api/comments')
      .send({
        profileId,
        userId: userId1,
        text: 'New Comment',
      })
      .expect(201);

    expect(response.body.message).toBe('Comment posted');
    expect(response.body.id).toBeDefined();

    const savedComment = await Comment.findById(response.body.id);
    expect(savedComment.text).toBe('New Comment');
  });

  it('should get comments with sorting and filtering via GET', async () => {
    // Add another comment for sorting/filtering
    const comment2 = new Comment({
      profileId,
      userId: userId2,
      text: 'Popular Comment',
      likes: [userId1, userId2], // More likes
    });
    await comment2.save();

    // Get by date (default: latest first)
    let response = await request(app)
      .get(`/api/comments?profileId=${profileId}`)
      .expect(200);
    expect(response.body.comments.length).toBe(2);
    expect(response.body.comments[0].text).toBe('Popular Comment'); // Assuming latest

    // Sort by popular
    response = await request(app)
      .get(`/api/comments?profileId=${profileId}&sort=popular`)
      .expect(200);
    expect(response.body.comments[0].text).toBe('Popular Comment'); // Higher likes

    // Filter by user
    response = await request(app)
      .get(`/api/comments?profileId=${profileId}&filterUserId=${userId1}`)
      .expect(200);
    expect(response.body.comments.length).toBe(1);
    expect(response.body.comments[0].text).toBe('Test Comment');
  });

  it('should like and unlike a comment via POST', async () => {
    // Like
    let response = await request(app)
      .post(`/api/comments/${commentId}/like/${userId2}`)
      .expect(200);
    expect(response.body.message).toBe('Like updated');
    expect(response.body.likes).toBe(1);

    // Verify
    let updatedComment = await Comment.findById(commentId);
    expect(updatedComment.likes).toContainEqual(userId2);

    // Unlike (toggle)
    response = await request(app)
      .post(`/api/comments/${commentId}/like/${userId2}`)
      .expect(200);
    expect(response.body.likes).toBe(0);

    updatedComment = await Comment.findById(commentId);
    expect(updatedComment.likes.length).toBe(0);
  });
});