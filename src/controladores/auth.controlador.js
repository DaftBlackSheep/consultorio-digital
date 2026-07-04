const bcrypt = require('bcrypt');
const pool = require('../config/basedatos');

async function anotarEnBitacora(usuario, resultado, ip) {
  await pool.query(
    'INSERT INTO bitacora_accesos (usuario, resultado, ip) VALUES (?, ?, ?)',
    [usuario, resultado, ip]
  );
}

/**
 * Primer factor: usuario y clave.
 * Cada intento queda registrado en la bitacora con el resultado y la IP.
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
    await anotarEnBitacora(usuario, 'credenciales_invalidas', req.ip);
    return res.status(401).json({ ok: false, mensaje: 'Usuario o clave incorrectos.' });
  }

  req.limpiarFallos();
  await anotarEnBitacora(usuario, 'acceso_concedido', req.ip);

  res.json({ ok: true, usuario: {
    id: encontrado.id, usuario: encontrado.usuario,
    nombres: encontrado.nombres, rol: encontrado.rol
  } });
}

module.exports = { iniciarAcceso };
