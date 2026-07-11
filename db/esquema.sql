-- Esquema de la base de datos del modulo de acceso al consultorio
-- Asignatura: Control de Versiones de Software y Seguridad Web

CREATE DATABASE IF NOT EXISTS consultorio_digital
  CHARACTER SET utf8mb4;

USE consultorio_digital;

CREATE TABLE IF NOT EXISTS usuarios (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  usuario       VARCHAR(50)  NOT NULL UNIQUE,
  clave_hash    VARCHAR(72)  NOT NULL,
  telefono      VARCHAR(15)  NOT NULL,
  nombres       VARCHAR(100) NOT NULL,
  rol           ENUM('paciente','medico','recepcion','administrador') NOT NULL DEFAULT 'paciente',
  activo        TINYINT(1)   NOT NULL DEFAULT 1,
  creado_en     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bitacora_accesos (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  usuario       VARCHAR(50)  NOT NULL,
  resultado     VARCHAR(40)  NOT NULL,
  ip            VARCHAR(45),
  fecha         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS codigos_verificacion (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id    INT          NOT NULL,
  codigo_hash   VARCHAR(72)  NOT NULL,
  creado_en     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  usado         TINYINT(1)   NOT NULL DEFAULT 0,
  intentos      TINYINT      NOT NULL DEFAULT 0,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);
