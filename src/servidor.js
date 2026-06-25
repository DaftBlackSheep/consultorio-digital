const path = require('path');
const express = require('express');
require('dotenv').config();

const rutasAuth = require('./rutas/auth.rutas');

const app = express();
const PUERTO = process.env.PUERTO || 4000;

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'publico')));

app.use('/auth', rutasAuth);

app.listen(PUERTO, () => {
  console.log(`Servidor escuchando en http://localhost:${PUERTO}`);
});
