import express from 'express'
import authController from '../controllers/authController.js'
import verifyToken from './verifyToken.js';

const router = express.Router();

router.post('/signup', (req, res) =>
{
    authController.signUp(req, res);
});

router.post('/signin', (req, res) =>
{
    authController.signIn(req, res);
});

router.post('/signout', verifyToken, (req, res) =>
{
    authController.signOut(req, res);
});
router.patch('/send-verification-email', (req, res) =>
{
    authController.sendVerificationEmail(req, res);
});

export default router;