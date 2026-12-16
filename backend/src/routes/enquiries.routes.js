const express = require('express');

const { createEnquiry } = require('../controllers/enquiries.controller');

const router = express.Router();

router.post('/', createEnquiry);

module.exports = router;
