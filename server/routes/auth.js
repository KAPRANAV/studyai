const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { authRateLimiter } = require('../middleware/rateLimiter');
const { register, login, getMe, logout } = require('../controllers/authController');

router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.get('/me', auth, getMe);
router.post('/logout', auth, logout);

module.exports = router;
