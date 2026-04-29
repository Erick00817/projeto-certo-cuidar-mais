const db = require('../config/db');
const { setFlash } = require('../middleware/auth');

async function dashboard(req, res, next) {
  try {
    const [profileRows] = await db.query(
      'SELECT * FROM caregiver_profiles WHERE user_id = ?',
      [req.user.id]
    );

    const profile = profileRows[0] || null;

    const [[counts]] = await db.query(
      `SELECT
        (SELECT COUNT(*) FROM care_requests WHERE caregiver_user_id = ?) AS total_requests,
        (SELECT COUNT(*) FROM care_requests WHERE caregiver_user_id = ? AND status = 'Pendente') AS pending_requests,
        (SELECT COUNT(*) FROM care_requests WHERE caregiver_user_id = ? AND status = 'Aceita') AS accepted_requests,
        (SELECT COUNT(*) FROM care_requests WHERE caregiver_user_id = ? AND status = 'Recusada') AS refused_requests`,
      [req.user.id, req.user.id, req.user.id, req.user.id]
    );

    const [requests] = await db.query(
      `SELECT r.id, r.service_date, r.service_shift, r.location, r.status, e.full_name AS elderly_name, u.full_name AS family_name
       FROM care_requests r
       JOIN elderlies e ON e.id = r.elderly_id
       JOIN users u ON u.id = r.family_user_id
       WHERE r.caregiver_user_id = ?
       ORDER BY r.created_at DESC
       LIMIT 6`,
      [req.user.id]
    );

    res.render('caregiver/dashboard', {
      title: 'Dashboard do Cuidador',
      profile,
      counts,
      requests
    });
  } catch (error) {
    next(error);
  }
}

async function listRequests(req, res, next) {
  try {
    const [requests] = await db.query(
      `SELECT r.*, e.full_name AS elderly_name, e.health_notes, e.allergies, u.full_name AS family_name, u.phone AS family_phone
       FROM care_requests r
       JOIN elderlies e ON e.id = r.elderly_id
       JOIN users u ON u.id = r.family_user_id
       WHERE r.caregiver_user_id = ?
       ORDER BY FIELD(r.status, 'Pendente', 'Aceita', 'Recusada', 'Cancelada'), r.service_date ASC`,
      [req.user.id]
    );

    res.render('caregiver/requests', {
      title: 'Solicitações recebidas',
      requests
    });
  } catch (error) {
    next(error);
  }
}

async function updateRequestStatus(req, res, next) {
  const { id } = req.params;
  const { action } = req.body;

  if (!['accept', 'reject'].includes(action)) {
    setFlash(req, 'error', 'Ação inválida.');
    return res.redirect('/cuidador/solicitacoes');
  }

  try {
    const [rows] = await db.query(
      'SELECT id, status FROM care_requests WHERE id = ? AND caregiver_user_id = ?',
      [id, req.user.id]
    );

    if (!rows.length) {
      setFlash(req, 'error', 'Solicitação não encontrada.');
      return res.redirect('/cuidador/solicitacoes');
    }

    if (rows[0].status !== 'Pendente') {
      setFlash(req, 'error', 'Esta solicitação já foi respondida.');
      return res.redirect('/cuidador/solicitacoes');
    }

    const status = action === 'accept' ? 'Aceita' : 'Recusada';

    await db.query(
      'UPDATE care_requests SET status = ?, responded_at = NOW() WHERE id = ?',
      [status, id]
    );

    setFlash(req, 'success', `Solicitação ${status.toLowerCase()} com sucesso.`);
    return res.redirect('/cuidador/solicitacoes');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  dashboard,
  listRequests,
  updateRequestStatus
};
