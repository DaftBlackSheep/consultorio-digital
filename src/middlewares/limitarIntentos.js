// Limite de intentos de acceso al portal.
// Se cuenta por usuario para que nadie pueda probar claves de forma indefinida.
// El contador vive en memoria porque el proyecto trabaja con una sola instancia
// del servidor.

const MAX_INTENTOS = 5;
const MINUTOS_BLOQUEO = 15;

const registro = new Map();

function limitarIntentos(req, res, next) {
  const usuario = (req.body.usuario || '').trim().toLowerCase();
  const ahora = Date.now();
  const dato = registro.get(usuario);

  if (dato && dato.bloqueadoHasta && dato.bloqueadoHasta > ahora) {
    const minutos = Math.ceil((dato.bloqueadoHasta - ahora) / 60000);
    return res.status(429).json({
      ok: false,
      mensaje: `Cuenta bloqueada temporalmente. Intente en ${minutos} minuto(s).`
    });
  }

  req.registrarFallo = () => {
    const actual = registro.get(usuario) || { intentos: 0 };
    actual.intentos += 1;
    if (actual.intentos >= MAX_INTENTOS) {
      actual.bloqueadoHasta = Date.now() + MINUTOS_BLOQUEO * 60000;
      actual.intentos = 0;
    }
    registro.set(usuario, actual);
  };

  req.limpiarFallos = () => registro.delete(usuario);

  next();
}

module.exports = limitarIntentos;
