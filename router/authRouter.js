import express from 'express'
import authController from '../controllers/authController.js'
import verifyToken from '../middlewares/verifyToken.js';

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
router.patch('/send-verification-email', verifyToken, (req, res) =>
{
    authController.sendVerificationEmail(req, res);
});

router.patch('/verify-verification-code', verifyToken, (req, res) =>
{
    authController.verifyVerificationCode(req, res);
});

export default router;