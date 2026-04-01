import express from 'express'
import authController from '../controllers/authController.js'

const router = express.Router();

router.post('/signup', (req, res) =>
{
    authController.signUp(req, res);
});


export default router;