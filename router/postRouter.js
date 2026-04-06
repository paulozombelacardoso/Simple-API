import express from 'express';
import postController from '../controllers/postController.js';
import verifyToken from '../middlewares/verifyToken.js';

const router = express.Router();

router.post('/', verifyToken, postController.createPost);
router.get('/', verifyToken, postController.getPosts);
router.patch('/:id', verifyToken, postController.updatePost);
router.delete('/:id', verifyToken, postController.deletePost);

export default router;
