const pool = require('../config/basedatos');

/**
 * Primer factor: usuario y clave.
 * Ahora la consulta usa marcadores para que la base de datos trate lo que
 * escribe el usuario como un valor y no como parte de la instruccion.
 */
async function iniciarAcceso(req, res) {
  const usuario = (req.body.usuario || '').trim();
  const clave = req.body.clave || '';

  if (!usuario || !clave) {
    return res.status(400).json({ ok: false, mensaje: 'Complete usuario y clave.' });
  }

  const [filas] = await pool.query(
    'SELECT id, usuario, clave, nombres, rol, activo FROM usuarios WHERE usuario = ?',
    [usuario]
  );

  const encontrado = filas[0];

  if (!encontrado || !encontrado.activo || encontrado.clave !== clave) {
    return res.status(401).json({ ok: false, mensaje: 'Usuario o clave incorrectos.' });
  }

  res.json({ ok: true, usuario: {
    id: encontrado.id, usuario: encontrado.usuario,
    nombres: encontrado.nombres, rol: encontrado.rol
  } });
}

module.exports = { iniciarAcceso };
