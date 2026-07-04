const bcrypt = require('bcrypt');
const pool = require('../config/basedatos');

/**
 * Primer factor: usuario y clave.
 * El middleware limitarIntentos se ocupa de bloquear la cuenta cuando
 * se pasa el umbral de fallos.
 */
async function iniciarAcceso(req, res) {
  const usuario = (req.body.usuario || '').trim();
  const clave = req.body.clave || '';

  if (!usuario || !clave) {
    return res.status(400).json({ ok: false, mensaje: 'Complete usuario y clave.' });
  }

  const [filas] = await pool.query(
    'SELECT id, usuario, clave_hash, nombres, rol, activo FROM usuarios WHERE usuario = ?',
    [usuario]
  );

  const encontrado = filas[0];

  if (!encontrado || !encontrado.activo ||
      !(await bcrypt.compare(clave, encontrado.clave_hash))) {
    req.registrarFallo();
    return res.status(401).json({ ok: false, mensaje: 'Usuario o clave incorrectos.' });
  }

  req.limpiarFallos();

  res.json({ ok: true, usuario: {
    id: encontrado.id, usuario: encontrado.usuario,
    nombres: encontrado.nombres, rol: encontrado.rol
  } });
}

module.exports = { iniciarAcceso };
