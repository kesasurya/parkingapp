const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');

// POST request to /api/auth/register
router.post('/register', register);

// POST request to /api/auth/login
router.post('/login', login);

module.exports = router;