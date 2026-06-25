const mysql = require('mysql2/promise');
require('dotenv').config();

// Pool de conexiones. Se usa un pool y no una conexion suelta para que la
// aplicacion no se quede colgada cuando entran varias peticiones al mismo tiempo.
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USUARIO,
  password: process.env.DB_CLAVE,
  database: process.env.DB_NOMBRE,
  waitForConnections: true,
  connectionLimit: 10
});

module.exports = pool;
