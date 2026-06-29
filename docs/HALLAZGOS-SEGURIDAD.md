# Hallazgos de seguridad del proyecto

Registro de las debilidades encontradas durante el desarrollo y del cambio
con el que se corrigieron.

| # | Hallazgo | Riesgo | Correccion | Commit / rama |
|---|---|---|---|---|
| 1 | La consulta del acceso armaba el SQL concatenando lo que escribia el usuario. Con `' OR '1'='1` se ingresaba sin conocer la clave. | Alto | Consultas parametrizadas con marcadores `?`. | `fix/inyeccion-sql-login` |
