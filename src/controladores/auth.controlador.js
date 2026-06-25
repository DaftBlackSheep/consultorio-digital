const pool = require('../config/basedatos');

/**
 * Primer factor: usuario y clave.
 * ATENCION: la consulta arma el SQL concatenando la entrada del usuario.
 * Este archivo es del primer prototipo; la correccion viene en la rama
 * fix/inyeccion-sql-login.
 */
async function iniciarAcceso(req, res) {
  const usuario = (req.body.usuario || '').trim();
  const clave = req.body.clave || '';

  if (!usuario || !clave) {
    return res.status(400).json({ ok: false, mensaje: 'Complete usuario y clave.' });
  }

  const consulta =
    "SELECT id, usuario, nombres, rol FROM usuarios " +
    "WHERE usuario = '" + usuario + "' " +
    "AND clave = '" + clave + "'";

  const [filas] = await pool.query(consulta);

  if (filas.length === 0) {
    return res.status(401).json({ ok: false, mensaje: 'Usuario o clave incorrectos.' });
  }

  res.json({ ok: true, usuario: filas[0] });
}

module.exports = { iniciarAcceso };
