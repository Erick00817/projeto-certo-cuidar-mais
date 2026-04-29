const db = require('../config/db');

function setFlash(req, type, message) {
  req.session.flash = { type, message };
}

async function attachUser(req, res, next) {
  const userId = req.session.userId;
  if (!userId) {
    req.user = null;
    res.locals.currentUser = null;
    return next();
  }

  try {
    const [rows] = await db.query(
      'SELECT id, full_name, email, role FROM users WHERE id = ?',
      [userId]
    );

    if (!rows.length) {
      req.session.destroy(() => {});
      req.user = null;
      res.locals.currentUser = null;
      return next();
    }

    req.user = rows[0];
    res.locals.currentUser = rows[0];
    return next();
  } catch (error) {
    return next(error);
  }
}

function requireAuth(req, res, next) {
  if (!req.user) {
    setFlash(req, 'error', 'Faça login para continuar.');
    return res.redirect('/login');
  }
  return next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) {
      setFlash(req, 'error', 'Faça login para continuar.');
      return res.redirect('/login');
    }
    if (req.user.role !== role) {
      setFlash(req, 'error', 'Você não tem permissão para acessar esta área.');
      return res.redirect('/');
    }
    return next();
  };
}

module.exports = {
  attachUser,
  requireAuth,
  requireRole,
  setFlash
};
