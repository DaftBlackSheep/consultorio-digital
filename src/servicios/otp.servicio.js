const crypto = require('crypto');
const bcrypt = require('bcrypt');
const pool = require('../config/basedatos');

const MINUTOS_VIGENCIA = Number(process.env.OTP_MINUTOS_VIGENCIA || 5);
const MAX_INTENTOS_CODIGO = 3;

/**
 * Genera un codigo de 6 digitos con el generador criptografico de Node.
 */
function generarCodigo() {
  return crypto.randomInt(100000, 1000000).toString();
}

async function crearCodigo(usuarioId) {
  const codigo = generarCodigo();
  const codigoHash = await bcrypt.hash(codigo, 10);

  await pool.query(
    'UPDATE codigos_verificacion SET usado = 1 WHERE usuario_id = ? AND usado = 0',
    [usuarioId]
  );

  await pool.query(
    'INSERT INTO codigos_verificacion (usuario_id, codigo_hash) VALUES (?, ?)',
    [usuarioId, codigoHash]
  );

  return codigo;
}

/**
 * Se saco el calculo de vigencia a una funcion propia para que el
 * verificador quede mas corto.
 */
function estaExpirado(creadoEn) {
  const transcurrido = Date.now() - new Date(creadoEn).getTime();
  return transcurrido > MINUTOS_VIGENCIA;
}

async function verificarCodigo(usuarioId, codigoIngresado) {
  const [filas] = await pool.query(
    `SELECT id, codigo_hash, creado_en, intentos
       FROM codigos_verificacion
      WHERE usuario_id = ? AND usado = 0
      ORDER BY id DESC
      LIMIT 1`,
    [usuarioId]
  );

  if (filas.length === 0) {
    return { valido: false, motivo: 'No hay un codigo pendiente de verificacion.' };
  }

  const registro = filas[0];

  if (estaExpirado(registro.creado_en)) {
    await pool.query('UPDATE codigos_verificacion SET usado = 1 WHERE id = ?', [registro.id]);
    return { valido: false, motivo: 'El codigo expiro. Solicite uno nuevo.' };
  }

  if (registro.intentos >= MAX_INTENTOS_CODIGO) {
    await pool.query('UPDATE codigos_verificacion SET usado = 1 WHERE id = ?', [registro.id]);
    return { valido: false, motivo: 'Se agotaron los intentos permitidos.' };
  }

  const coincide = await bcrypt.compare(codigoIngresado, registro.codigo_hash);

  if (!coincide) {
    await pool.query(
      'UPDATE codigos_verificacion SET intentos = intentos + 1 WHERE id = ?',
      [registro.id]
    );
    return { valido: false, motivo: 'El codigo ingresado no es correcto.' };
  }

  await pool.query('UPDATE codigos_verificacion SET usado = 1 WHERE id = ?', [registro.id]);
  return { valido: true };
}

module.exports = { crearCodigo, verificarCodigo, MINUTOS_VIGENCIA };
