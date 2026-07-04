const express = require('express');
const controlador = require('../controladores/auth.controlador');
const limitarIntentos = require('../middlewares/limitarIntentos');

const router = express.Router();

router.post('/acceso', limitarIntentos, controlador.iniciarAcceso);

module.exports = router;
