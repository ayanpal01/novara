const express = require('express');
const { getHomepageContent } = require('../controllers/storefront.controller');

const router = express.Router();

router.get('/homepage', getHomepageContent);

module.exports = router;