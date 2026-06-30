const bcrypt = require('bcrypt');
const pool = require('../config/basedatos');

/**
 * Primer factor: usuario y clave.
 * La consulta trae la version cifrada (clave_hash) y bcrypt hace la
 * comparacion contra lo que ingreso el usuario.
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

  // Un solo mensaje generico para los dos casos (usuario que no existe y
  // clave incorrecta) para no dejar averiguar cuales usuarios estan
  // registrados.
  if (!encontrado || !encontrado.activo ||
      !(await bcrypt.compare(clave, encontrado.clave_hash))) {
    return res.status(401).json({ ok: false, mensaje: 'Usuario o clave incorrectos.' });
  }

  res.json({ ok: true, usuario: {
    id: encontrado.id, usuario: encontrado.usuario,
    nombres: encontrado.nombres, rol: encontrado.rol
  } });
}

module.exports = { iniciarAcceso };
