const express = require('express');
const controlador = require('../controladores/auth.controlador');
const limitarIntentos = require('../middlewares/limitarIntentos');

const router = express.Router();

router.post('/acceso', limitarIntentos, controlador.iniciarAcceso);
router.post('/verificar-codigo', controlador.verificarCodigo);
router.post('/reenviar-codigo', controlador.reenviarCodigo);
router.get('/salir', controlador.cerrarSesion);

module.exports = router;
