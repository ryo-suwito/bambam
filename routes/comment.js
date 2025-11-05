const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');

router.post('/users', commentController.createUser); 
router.post('/comments', commentController.postComment);
router.get('/comments', commentController.getComments);
router.post('/comments/:commentId/like/:userId', commentController.likeComment);

module.exports = router;