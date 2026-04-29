const path = require('path');
const express = require('express');
const session = require('express-session');
const methodOverride = require('method-override');
require('dotenv').config();

const authRoutes = require('./src/routes/authRoutes');
const familyRoutes = require('./src/routes/familyRoutes');
const caregiverRoutes = require('./src/routes/caregiverRoutes');
const { attachUser } = require('./src/middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'cuida-mais-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 8 }
  })
);

app.use((req, res, next) => {
  res.locals.flash = req.session.flash;
  delete req.session.flash;
  next();
});

app.use(attachUser);

app.get('/', (req, res) => {
  if (req.user) {
    if (req.user.role === 'family') {
      return res.redirect('/familia/dashboard');
    }
    return res.redirect('/cuidador/dashboard');
  }
  return res.redirect('/login');
});

app.use(authRoutes);
app.use('/familia', familyRoutes);
app.use('/cuidador', caregiverRoutes);

app.use((req, res) => {
  res.status(404).render('partials/error', {
    title: 'Página não encontrada',
    message: 'A página que você tentou acessar não existe.',
    user: req.user || null
  });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).render('partials/error', {
    title: 'Erro interno',
    message: 'Ocorreu um erro interno no sistema. Verifique a configuração do banco de dados.',
    user: req.user || null
  });
});

app.listen(PORT, () => {
  console.log(`Cuida+ rodando em http://localhost:${PORT}`);
});
