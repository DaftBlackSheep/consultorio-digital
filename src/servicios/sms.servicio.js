// Envio del codigo al telefono movil del usuario.
// En el ambiente de desarrollo no se contrata una pasarela de SMS: el codigo
// se imprime en consola para poder probar el flujo completo sin costo.

function enmascararTelefono(telefono) {
  return telefono.slice(0, 3) + '*'.repeat(telefono.length - 5) + telefono.slice(-2);
}

async function enviarCodigo(telefono, codigo) {
  if (process.env.NODE_ENV === 'production') {
    // Aqui se integraria la pasarela de SMS del proveedor contratado.
    throw new Error('Pasarela de SMS no configurada.');
  }
  console.log(`[SMS simulado] ${enmascararTelefono(telefono)} -> codigo ${codigo}`);
  return true;
}

module.exports = { enviarCodigo, enmascararTelefono };
