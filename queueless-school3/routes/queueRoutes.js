const express = require('express');
const router = express.Router();
const queueController = require('../controllers/queueController');

// Standard API mirror endpoint to audit line state from administrative dashboards
router.get('/live', queueController.getLiveQueueArray);

module.exports = router;