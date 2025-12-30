const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { analyzePlantImage } = require('../controllers/aiController');
const authMiddleware = require('../middleware/authMiddleware'); // Optional: if you want to protect it

// Configure Multer for memory storage (Avoids disk writes that restart server)
const storage = multer.memoryStorage();

const upload = multer({ storage: storage });

// Route: POST /api/ai/analyze
router.post('/analyze', upload.single('image'), analyzePlantImage);

module.exports = router;
