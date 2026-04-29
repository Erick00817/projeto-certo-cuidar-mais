const db = require('../config/db');
const { setFlash } = require('../middleware/auth');

async function dashboard(req, res, next) {
  try {
    const [[counts]] = await db.query(
      `SELECT
        (SELECT COUNT(*) FROM elderlies WHERE family_user_id = ?) AS total_elderlies,
        (SELECT COUNT(*) FROM care_requests WHERE family_user_id = ?) AS total_requests,
        (SELECT COUNT(*) FROM care_requests WHERE family_user_id = ? AND status = 'Pendente') AS pending_requests,
        (SELECT COUNT(*) FROM care_tasks t JOIN elderlies e ON e.id = t.elderly_id WHERE e.family_user_id = ? AND t.status = 'Pendente') AS pending_tasks`,
      [req.user.id, req.user.id, req.user.id, req.user.id]
    );

    const [recentElderlies] = await db.query(
      'SELECT id, full_name, birth_date, health_notes FROM elderlies WHERE family_user_id = ? ORDER BY created_at DESC LIMIT 3',
      [req.user.id]
    );

    const [recentRequests] = await db.query(
      `SELECT r.id, r.service_date, r.service_shift, r.status, e.full_name AS elderly_name, u.full_name AS caregiver_name
       FROM care_requests r
       JOIN elderlies e ON e.id = r.elderly_id
       JOIN users u ON u.id = r.caregiver_user_id
       WHERE r.family_user_id = ?
       ORDER BY r.created_at DESC
       LIMIT 5`,
      [req.user.id]
    );

    res.render('family/dashboard', {
      title: 'Dashboard do Familiar',
      counts,
      recentElderlies,
      recentRequests
    });
  } catch (error) {
    next(error);
  }
}

function renderElderlyForm(req, res) {
  res.render('family/elderly-form', { title: 'Cadastrar idoso' });
}

async function createElderly(req, res, next) {
  const {
    full_name,
    birth_date,
    gender,
    health_notes,
    allergies,
    emergency_contact_name,
    emergency_contact_phone
  } = req.body;

  if (!full_name || !birth_date) {
    setFlash(req, 'error', 'Nome completo e data de nascimento são obrigatórios.');
    return res.redirect('/familia/idosos/novo');
  }

  try {
    await db.query(
      `INSERT INTO elderlies
      (family_user_id, full_name, birth_date, gender, health_notes, allergies, emergency_contact_name, emergency_contact_phone)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        full_name,
        birth_date,
        gender || null,
        health_notes || null,
        allergies || null,
        emergency_contact_name || null,
        emergency_contact_phone || null
      ]
    );

    setFlash(req, 'success', 'Idoso cadastrado com sucesso.');
    return res.redirect('/familia/idosos');
  } catch (error) {
    return next(error);
  }
}

async function listElderlies(req, res, next) {
  try {
    const [elderlies] = await db.query(
      'SELECT id, full_name, birth_date, gender, created_at FROM elderlies WHERE family_user_id = ? ORDER BY full_name',
      [req.user.id]
    );

    res.render('family/elderly-list', {
      title: 'Meus idosos',
      elderlies
    });
  } catch (error) {
    next(error);
  }
}

async function showElderly(req, res, next) {
  try {
    const { id } = req.params;
    const [elderlyRows] = await db.query(
      'SELECT * FROM elderlies WHERE id = ? AND family_user_id = ?',
      [id, req.user.id]
    );

    if (!elderlyRows.length) {
      setFlash(req, 'error', 'Idoso não encontrado.');
      return res.redirect('/familia/idosos');
    }

    const elderly = elderlyRows[0];

    const [tasks] = await db.query(
      'SELECT * FROM care_tasks WHERE elderly_id = ? ORDER BY created_at DESC',
      [id]
    );

    res.render('family/elderly-view', {
      title: elderly.full_name,
      elderly,
      tasks
    });
  } catch (error) {
    next(error);
  }
}

async function createTask(req, res, next) {
  const { elderly_id } = req.params;
  const { title, description, scheduled_period, priority } = req.body;

  if (!title) {
    setFlash(req, 'error', 'Informe o título da tarefa.');
    return res.redirect(`/familia/idosos/${elderly_id}`);
  }

  try {
    const [elderlyRows] = await db.query(
      'SELECT id FROM elderlies WHERE id = ? AND family_user_id = ?',
      [elderly_id, req.user.id]
    );

    if (!elderlyRows.length) {
      setFlash(req, 'error', 'Idoso não encontrado.');
      return res.redirect('/familia/idosos');
    }

    await db.query(
      `INSERT INTO care_tasks (elderly_id, title, description, scheduled_period, priority, status)
       VALUES (?, ?, ?, ?, ?, 'Pendente')`,
      [elderly_id, title, description || null, scheduled_period || null, priority || 'Média']
    );

    setFlash(req, 'success', 'Tarefa cadastrada com sucesso.');
    return res.redirect(`/familia/idosos/${elderly_id}`);
  } catch (error) {
    return next(error);
  }
}

async function completeTask(req, res, next) {
  const { elderly_id, task_id } = req.params;

  try {
    const [rows] = await db.query(
      `SELECT t.id
       FROM care_tasks t
       JOIN elderlies e ON e.id = t.elderly_id
       WHERE t.id = ? AND t.elderly_id = ? AND e.family_user_id = ?`,
      [task_id, elderly_id, req.user.id]
    );

    if (!rows.length) {
      setFlash(req, 'error', 'Tarefa não encontrada.');
      return res.redirect(`/familia/idosos/${elderly_id}`);
    }

    await db.query(
      "UPDATE care_tasks SET status = 'Concluída', completed_at = NOW() WHERE id = ?",
      [task_id]
    );

    setFlash(req, 'success', 'Tarefa marcada como concluída.');
    return res.redirect(`/familia/idosos/${elderly_id}`);
  } catch (error) {
    return next(error);
  }
}

async function listCaregivers(req, res, next) {
  try {
    const [caregivers] = await db.query(
      `SELECT u.id, u.full_name, u.phone, cp.city, cp.bio, cp.experience_years, cp.hourly_rate, cp.availability_status, cp.verified
       FROM users u
       JOIN caregiver_profiles cp ON cp.user_id = u.id
       WHERE u.role = 'caregiver'
       ORDER BY cp.verified DESC, u.full_name ASC`
    );

    const [elderlies] = await db.query(
      'SELECT id, full_name FROM elderlies WHERE family_user_id = ? ORDER BY full_name',
      [req.user.id]
    );

    res.render('family/caregiver-list', {
      title: 'Cuidadores disponíveis',
      caregivers,
      elderlies
    });
  } catch (error) {
    next(error);
  }
}

async function createRequest(req, res, next) {
  const caregiverId = req.params.caregiver_id;
  const { elderly_id, service_date, service_shift, location, notes } = req.body;

  if (!elderly_id || !service_date || !service_shift || !location) {
    setFlash(req, 'error', 'Preencha idoso, data, turno e local.');
    return res.redirect('/familia/cuidadores');
  }

  try {
    const [elderlyRows] = await db.query(
      'SELECT id FROM elderlies WHERE id = ? AND family_user_id = ?',
      [elderly_id, req.user.id]
    );

    if (!elderlyRows.length) {
      setFlash(req, 'error', 'Selecione um idoso válido.');
      return res.redirect('/familia/cuidadores');
    }

    await db.query(
      `INSERT INTO care_requests
      (family_user_id, elderly_id, caregiver_user_id, service_date, service_shift, location, notes, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'Pendente')`,
      [req.user.id, elderly_id, caregiverId, service_date, service_shift, location, notes || null]
    );

    setFlash(req, 'success', 'Solicitação enviada ao cuidador.');
    return res.redirect('/familia/dashboard');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  dashboard,
  renderElderlyForm,
  createElderly,
  listElderlies,
  showElderly,
  createTask,
  completeTask,
  listCaregivers,
  createRequest
};
