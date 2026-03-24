const express = require('express');
const router = express.Router();
const { getCurrentPool } = require('../controllers/prizeController');
const verifyToken = require('../middleware/auth');

router.get('/pool', verifyToken, getCurrentPool);

module.exports = router;
