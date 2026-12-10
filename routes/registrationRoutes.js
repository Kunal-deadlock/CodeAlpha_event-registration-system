const express = require('express');
const router = express.Router();
const registrationController = require('../controllers/registrationController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, registrationController.registerForEvent);
router.get('/me', authMiddleware, registrationController.getMyRegistrations);
router.delete('/:id', authMiddleware, registrationController.cancelRegistration);

module.exports = router;
