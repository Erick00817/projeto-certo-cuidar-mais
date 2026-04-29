const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { setFlash } = require('../middleware/auth');

function renderLogin(req, res) {
  res.render('auth/login', { title: 'Entrar no Cuida+' });
}

function renderRegister(req, res) {
  res.render('auth/register', { title: 'Criar conta no Cuida+' });
}

async function register(req, res, next) {
  const { full_name, email, phone, password, confirm_password, role, city, bio, experience_years, hourly_rate } = req.body;

  if (!full_name || !email || !phone || !password || !confirm_password || !role) {
    setFlash(req, 'error', 'Preencha todos os campos obrigatórios.');
    return res.redirect('/cadastro');
  }

  if (password.length < 6) {
    setFlash(req, 'error', 'A senha deve ter pelo menos 6 caracteres.');
    return res.redirect('/cadastro');
  }

  if (password !== confirm_password) {
    setFlash(req, 'error', 'As senhas não coincidem.');
    return res.redirect('/cadastro');
  }

  if (!['family', 'caregiver'].includes(role)) {
    setFlash(req, 'error', 'Perfil inválido.');
    return res.redirect('/cadastro');
  }

  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) {
      setFlash(req, 'error', 'Já existe uma conta cadastrada com este e-mail.');
      return res.redirect('/cadastro');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role)
       VALUES (?, ?, ?, ?, ?)`,
      [full_name, email, phone, passwordHash, role]
    );

    if (role === 'caregiver') {
      await db.query(
        `INSERT INTO caregiver_profiles (user_id, city, bio, experience_years, hourly_rate, availability_status, verified)
         VALUES (?, ?, ?, ?, ?, 'Disponível', 0)`,
        [
          result.insertId,
          city || null,
          bio || 'Cuidador cadastrado na plataforma.',
          Number(experience_years || 0),
          Number(hourly_rate || 0)
        ]
      );
    }

    setFlash(req, 'success', 'Conta criada com sucesso. Agora faça login.');
    return res.redirect('/login');
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  const { email, password } = req.body;

  if (!email || !password) {
    setFlash(req, 'error', 'Informe e-mail e senha.');
    return res.redirect('/login');
  }

  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (!rows.length) {
      setFlash(req, 'error', 'Credenciais inválidas.');
      return res.redirect('/login');
    }

    const user = rows[0];
    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
      setFlash(req, 'error', 'Credenciais inválidas.');
      return res.redirect('/login');
    }

    req.session.userId = user.id;
    setFlash(req, 'success', `Bem-vindo(a), ${user.full_name.split(' ')[0]}!`);

    if (user.role === 'family') {
      return res.redirect('/familia/dashboard');
    }
    return res.redirect('/cuidador/dashboard');
  } catch (error) {
    return next(error);
  }
}

function logout(req, res) {
  req.session.destroy(() => {
    res.redirect('/login');
  });
}

module.exports = {
  renderLogin,
  renderRegister,
  register,
  login,
  logout
};
