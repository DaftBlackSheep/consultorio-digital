const bcrypt = require('bcrypt');
const pool = require('../config/basedatos');
const otp = require('../servicios/otp.servicio');
const sms = require('../servicios/sms.servicio');

async function anotarEnBitacora(usuario, resultado, ip) {
  await pool.query(
    'INSERT INTO bitacora_accesos (usuario, resultado, ip) VALUES (?, ?, ?)',
    [usuario, resultado, ip]
  );
}

/**
 * Primer factor: usuario y clave.
 * Si las credenciales son correctas NO se abre la sesion todavia. Se deja al
 * usuario en espera del segundo factor, que llega al telefono movil.
 */
async function iniciarAcceso(req, res) {
  const usuario = (req.body.usuario || '').trim();
  const clave = req.body.clave || '';

  if (!usuario || !clave) {
    return res.status(400).json({ ok: false, mensaje: 'Complete usuario y clave.' });
  }

  const [filas] = await pool.query(
    'SELECT id, usuario, clave_hash, telefono, nombres, rol, activo FROM usuarios WHERE usuario = ?',
    [usuario]
  );

  const encontrado = filas[0];

  // Se responde el mismo mensaje si el usuario no existe o si la clave es
  // incorrecta, para no dejar averiguar cuales usuarios estan registrados.
  if (!encontrado || !encontrado.activo ||
      !(await bcrypt.compare(clave, encontrado.clave_hash))) {
    req.registrarFallo();
    await anotarEnBitacora(usuario, 'credenciales_invalidas', req.ip);
    return res.status(401).json({ ok: false, mensaje: 'Usuario o clave incorrectos.' });
  }

  req.limpiarFallos();

  const codigo = await otp.crearCodigo(encontrado.id);
  await sms.enviarCodigo(encontrado.telefono, codigo);

  req.session.pendiente = { id: encontrado.id, usuario: encontrado.usuario };
  await anotarEnBitacora(usuario, 'primer_factor_ok', req.ip);

  res.json({
    ok: true,
    mensaje: `Se envio un codigo al numero ${sms.enmascararTelefono(encontrado.telefono)}.`,
    minutosVigencia: otp.MINUTOS_VIGENCIA,
    siguiente: '/verificar.html'
  });
}

/**
 * Segundo factor: codigo recibido en el telefono movil.
 */
async function verificarCodigo(req, res) {
  if (!req.session.pendiente) {
    return res.status(401).json({ ok: false, mensaje: 'La sesion expiro. Vuelva a ingresar.' });
  }

  const codigo = (req.body.codigo || '').trim();
  const resultado = await otp.verificarCodigo(req.session.pendiente.id, codigo);

  if (!resultado.valido) {
    await anotarEnBitacora(req.session.pendiente.usuario, 'codigo_invalido', req.ip);
    return res.status(401).json({ ok: false, mensaje: resultado.motivo });
  }

  const [filas] = await pool.query(
    'SELECT id, usuario, nombres, rol FROM usuarios WHERE id = ?',
    [req.session.pendiente.id]
  );

  // Se renueva el identificador de sesion recien validado el segundo factor.
  req.session.regenerate(err => {
    if (err) {
      return res.status(500).json({ ok: false, mensaje: 'No se pudo abrir la sesion.' });
    }
    req.session.usuario = filas[0];
    req.session.segundoFactorValidado = true;
    anotarEnBitacora(filas[0].usuario, 'acceso_concedido', req.ip);
    res.json({ ok: true, siguiente: '/panel' });
  });
}

async function reenviarCodigo(req, res) {
  if (!req.session.pendiente) {
    return res.status(401).json({ ok: false, mensaje: 'La sesion expiro. Vuelva a ingresar.' });
  }

  const [filas] = await pool.query(
    'SELECT telefono FROM usuarios WHERE id = ?',
    [req.session.pendiente.id]
  );

  const codigo = await otp.crearCodigo(req.session.pendiente.id);
  await sms.enviarCodigo(filas[0].telefono, codigo);

  res.json({ ok: true, mensaje: 'Se envio un codigo nuevo.' });
}

function cerrarSesion(req, res) {
  req.session.destroy(() => res.redirect('/acceso.html'));
}

module.exports = { iniciarAcceso, verificarCodigo, reenviarCodigo, cerrarSesion };
