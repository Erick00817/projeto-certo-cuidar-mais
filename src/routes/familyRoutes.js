const express = require('express');
const router = express.Router();
const familyController = require('../controllers/familyController');
const { requireRole } = require('../middleware/auth');

router.use(requireRole('family'));

router.get('/dashboard', familyController.dashboard);
router.get('/idosos', familyController.listElderlies);
router.get('/idosos/novo', familyController.renderElderlyForm);
router.post('/idosos', familyController.createElderly);
router.get('/idosos/:id', familyController.showElderly);
router.post('/idosos/:elderly_id/tarefas', familyController.createTask);
router.post('/idosos/:elderly_id/tarefas/:task_id/concluir', familyController.completeTask);
router.get('/cuidadores', familyController.listCaregivers);
router.post('/cuidadores/:caregiver_id/solicitacoes', familyController.createRequest);

module.exports = router;
