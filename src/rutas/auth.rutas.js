const express = require('express');
const controlador = require('../controladores/auth.controlador');

const router = express.Router();

router.post('/acceso', controlador.iniciarAcceso);

module.exports = router;
