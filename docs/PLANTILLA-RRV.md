# Plantilla de control de versiones y retorno a version anterior

Proyecto **Consultorio Digital** - formato propio.

La plantilla mantiene las cinco secciones del formato de control de versiones
que se trabajo en clase: datos del proyecto, historial de versiones, registro
de cambios, registro de conflictos y recuperacion de versiones.

El aporte propio esta en la ultima. En el formato original la recuperacion de
versiones se registra con tres datos (version recuperada, fecha y motivo). Eso
alcanza para saber que hubo un retorno, pero no para revisarlo despues. Se
conservan esas tres columnas como resumen y debajo se agregan los bloques que
faltaban: que fallo, que commit lo provoco, con que comando se volvio atras,
quien lo autorizo y como se comprobo que el sistema quedo bien.

Codigo del formato: `RRV-AAAA-###`

---

## 1. Datos del proyecto

| Campo | Contenido |
|---|---|
| Proyecto | |
| Documento / archivo | |
| Responsable del proyecto | |
| Fecha de creacion | |
| Version actual | |

## 2. Historial de versiones

| Version | Fecha | Autor | Descripcion del cambio | Tipo de cambio | Aprobo |
|---|---|---|---|---|---|
| | | | | | |
| | | | | | |
| | | | | | |

Tipos de cambio: Creacion - Mejora - Correccion - Nueva funcionalidad -
Optimizacion - **Retorno de version**

## 3. Registro de cambios (detalle)

| Version | Fecha | Autor | Archivo | Cambio realizado | Motivo |
|---|---|---|---|---|---|
| | | | | | |
| | | | | | |

## 4. Registro de conflictos

| Fecha | Archivo | Descripcion del conflicto | Solucion aplicada | Responsable |
|---|---|---|---|---|
| | | | | |

## 5. Recuperacion de versiones

Se llena un bloque por incidente.

### 5.1 Resumen de la recuperacion

| Version recuperada | Fecha | Motivo |
|---|---|---|
| | | |

### 5.2 Identificacion del incidente

| Campo | Contenido |
|---|---|
| N.o de registro | RRV-____-___ |
| Fecha y hora de deteccion | |
| Registrado por | |
| Ambiente afectado | Desarrollo / Certificacion / Produccion |
| Modulo o archivo afectado | |
| Severidad | Alta / Media / Baja |

### 5.3 Descripcion del error

| Campo | Contenido |
|---|---|
| Que se esperaba que pasara | |
| Que paso realmente | |
| Como se detecto | |
| Usuarios o procesos afectados | |
| Mensaje de error o evidencia | |

### 5.4 Version que fallo y version a la que se retorna

| Campo | Contenido |
|---|---|
| Version que fallo | |
| Commit de la version que fallo | |
| Mensaje del commit | |
| Version a la que se retorna | |
| Motivo por el que se eligio esa version | |
| Se pierde alguna funcionalidad al volver | |

### 5.5 Accion ejecutada

| Campo | Contenido |
|---|---|
| Estrategia | `git revert` / `git reset` / regreso al tag anterior |
| Comando ejecutado | |
| Commit generado por el retorno | |
| Ejecutado por | |
| Fecha y hora del retorno | |
| Autorizado por | |

> Criterio del equipo: en ramas que ya se subieron al repositorio remoto se usa
> `git revert` y no `git reset`. `revert` deja el retorno registrado en el
> historial; `reset` reescribe commits que los demas ya descargaron.

### 5.6 Verificacion posterior al retorno

| Campo | Contenido |
|---|---|
| El sistema volvio a funcionar | Si / No |
| Pruebas realizadas | |
| Verificado por | |
| Fecha y hora de cierre | |

### 5.7 Correccion definitiva

| Campo | Contenido |
|---|---|
| Se corrigio la causa del error | Si / No / Pendiente |
| Commit de la correccion | |
| Version (tag) publicada | |

### 5.8 Causa raiz y accion preventiva

| Campo | Contenido |
|---|---|
| Causa raiz | |
| Que se hara para que no se repita | |

---

**Firmas**

| | Nombre | Firma |
|---|---|---|
| Responsable del retorno | | |
| Revisado por | | |
