# Consultorio Digital - Modulo de Acceso

Aplicacion web de ejemplo desarrollada para la asignatura **Control de Versiones
de Software y Seguridad Web** (Universidad Catolica de Cuenca, paralelo 1A).

El modulo simula la **entrada al portal del consultorio**: el usuario ingresa su
usuario y clave y, si las credenciales son correctas, el sistema le pide un
codigo de 6 digitos que se envia a su telefono movil antes de mostrar la
agenda y las historias clinicas.

## Tecnologias

- Node.js + Express
- MySQL (mysql2)
- bcrypt para el hash de claves y de codigos
- express-session para el manejo de sesiones

## Estructura

```
src/
  servidor.js                punto de entrada
  config/basedatos.js        conexion a MySQL
  rutas/auth.rutas.js        rutas de acceso al portal
  controladores/             logica de acceso y verificacion
  servicios/                 generacion del codigo y envio por SMS
  utilidades/                politica de claves
  middlewares/               limite de intentos
publico/                     pantallas de acceso y verificacion
db/esquema.sql               creacion de tablas
docs/                        plantilla y registro de retorno de version
```

## Instalacion

```bash
npm install
cp .env.example .env         # completar credenciales de MySQL
mysql -u root -p < db/esquema.sql
npm start
```

La aplicacion queda disponible en `http://localhost:4000`.

## Ramas

| Rama | Proposito |
|------|-----------|
| `main` | version estable |
| `fix/inyeccion-sql-login` | correccion de la consulta vulnerable del acceso |
| `feature/hash-y-politica-claves` | hash bcrypt y politica de claves |
| `feature/segundo-factor-verificacion` | segundo factor por codigo al movil |

## Versiones

| Tag | Descripcion |
|-----|-------------|
| `v1.0.0` | acceso con clave protegida y limite de intentos |
| `v1.1.0` | se agrega el segundo factor (codigo al movil) |
| `v1.1.1` | correccion del calculo de expiracion del codigo |
