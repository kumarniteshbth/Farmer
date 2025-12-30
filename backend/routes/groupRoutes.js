const express = require('express');
const router = express.Router();
const { createGroup, joinGroup, getGroups } = require('../controllers/groupController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.post('/create', authMiddleware, createGroup);
router.post('/join', authMiddleware, joinGroup);
router.get('/', authMiddleware, getGroups);

module.exports = router;
