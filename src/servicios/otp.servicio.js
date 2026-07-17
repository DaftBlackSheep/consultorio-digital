const crypto = require('crypto');
const bcrypt = require('bcrypt');
const pool = require('../config/basedatos');

const MINUTOS_VIGENCIA = Number(process.env.OTP_MINUTOS_VIGENCIA || 5);
const MILISEGUNDOS_VIGENCIA = MINUTOS_VIGENCIA * 60 * 1000;
const MAX_INTENTOS_CODIGO = 3;

/**
 * Genera un codigo de 6 digitos con el generador criptografico de Node.
 * No se usa Math.random porque su salida es predecible.
 */
function generarCodigo() {
  return crypto.randomInt(100000, 1000000).toString();
}

/**
 * Crea un codigo nuevo para el usuario, guarda unicamente su hash y devuelve
 * el codigo en claro para que el servicio de SMS lo envie al telefono.
 */
async function crearCodigo(usuarioId) {
  const codigo = generarCodigo();
  const codigoHash = await bcrypt.hash(codigo, 10);

  // Se invalidan los codigos anteriores que no hayan sido usados.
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
 * Compara siempre milisegundos contra milisegundos.
 * El nombre de las constantes lleva la unidad para no repetir el error del
 * incidente RRV-2026-001, donde se comparo una resta en milisegundos contra
 * un valor expresado en minutos.
 */
function estaExpirado(creadoEn) {
  const milisegundosTranscurridos = Date.now() - new Date(creadoEn).getTime();
  return milisegundosTranscurridos > MILISEGUNDOS_VIGENCIA;
}

/**
 * Verifica el codigo ingresado por el usuario.
 * Devuelve { valido, motivo }.
 */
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

  // Solo se marca como usado cuando la comparacion fue exitosa.
  await pool.query('UPDATE codigos_verificacion SET usado = 1 WHERE id = ?', [registro.id]);
  return { valido: true };
}

module.exports = { crearCodigo, verificarCodigo, MINUTOS_VIGENCIA };
