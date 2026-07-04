# Hallazgos de seguridad del proyecto

Registro de las debilidades encontradas durante el desarrollo y del cambio
con el que se corrigieron.

| # | Hallazgo | Riesgo | Correccion | Commit / rama |
|---|---|---|---|---|
| 1 | La consulta del acceso armaba el SQL concatenando lo que escribia el usuario. Con `' OR '1'='1` se ingresaba sin conocer la clave. | Alto | Consultas parametrizadas con marcadores `?`. | `fix/inyeccion-sql-login` |
| 2 | Las claves se guardaban en texto plano en la columna `clave`. | Alto | Columna `clave_hash` y comparacion con bcrypt. | `feature/hash-y-politica-claves` |
| 3 | No existian reglas para la clave: se aceptaba `1234`. | Medio | Politica centralizada en `politicaContrasenas.js`. | `feature/hash-y-politica-claves` |
| 4 | El mensaje de error distinguia entre "usuario no existe" y "clave incorrecta". | Bajo | Un solo mensaje generico para los dos casos. | `feature/hash-y-politica-claves` |
| 5 | No habia limite de intentos: se podian probar claves sin freno. | Medio | Bloqueo de 15 minutos tras 5 intentos fallidos. | `main` |
