'use strict';

const User = require('../models/User');
const Comment = require('../models/Comment');

exports.createUser = async (req, res) => {
  try {
    const { name } = req.body;
    const existingUser = await User.findOne({ name });
    if (existingUser) return res.status(400).json({ error: 'User exists' });
    const newUser = new User({ name });
    await newUser.save();
    res.status(201).json({ message: 'User created', id: newUser._id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create user' });
  }
};

exports.postComment = async (req, res) => {
  try {
    const { profileId, userId, text, parentId } = req.body;
    const newComment = new Comment({ profileId, userId, text, parentId });
    await newComment.save();
    res.status(201).json({ message: 'Comment posted', id: newComment._id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to post comment' });
  }
};

exports.getComments = async (req, res) => {
  try {
    const { profileId, sort = 'date', filterUserId } = req.query;
    let query = { profileId };
    if (filterUserId) query.userId = filterUserId;

    let comments = await Comment.find(query).populate('userId', 'name').sort(
      sort === 'popular' ? { 'likes.length': -1, createdAt: -1 } : { createdAt: -1 }
    );
    res.json({comments});
  } catch (err) {
    res.status(500).json({ error: 'Failed to get comments' });
  }
};
exports.likeComment = async (req, res) => {
  try {
    const { commentId, userId } = req.params;
    const comment = await Comment.findById(commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    const likeIndex = comment.likes.indexOf(userId);
    if (likeIndex > -1) {
      comment.likes.splice(likeIndex, 1); // Unlike
    } else {
      comment.likes.push(userId); // Like
    }
    await comment.save();
    res.json({ message: 'Like updated', likes: comment.likes.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update like' });
  }
};