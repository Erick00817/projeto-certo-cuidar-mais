const express = require('express');
const router = express.Router();
const caregiverController = require('../controllers/caregiverController');
const { requireRole } = require('../middleware/auth');

router.use(requireRole('caregiver'));

router.get('/dashboard', caregiverController.dashboard);
router.get('/solicitacoes', caregiverController.listRequests);
router.post('/solicitacoes/:id/status', caregiverController.updateRequestStatus);

module.exports = router;
