-- database.sql
CREATE DATABASE IF NOT EXISTS sistema_cine;
USE sistema_cine;

DROP TABLE IF EXISTS peliculas;

CREATE TABLE peliculas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    genero VARCHAR(100) NOT NULL,
    duracion INT NOT NULL,
    clasificacion VARCHAR(10) NOT NULL,
    activa BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

DROP TABLE IF EXISTS salas;

CREATE TABLE salas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    capacidad INT NOT NULL,
    tipo ENUM('2D', '3D', 'VIP', 'IMAX', '4DX') NOT NULL,
    tiene_dolby BOOLEAN DEFAULT FALSE,
    activa BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar datos de ejemplo
INSERT INTO peliculas (titulo, genero, duracion, clasificacion) VALUES
('Avatar: El camino del agua', 'Ciencia Ficción', 192, 'PG-13'),
('Oppenheimer', 'Drama', 180, 'R'),
('Barbie', 'Comedia', 114, 'PG-13'),
('Dune: Parte Dos', 'Ciencia Ficción', 166, 'PG-13');

INSERT INTO salas (nombre, capacidad, tipo, tiene_dolby) VALUES
('Sala 1 - 3D', 200, '3D', 1),
('Sala 2 - 2D', 150, '2D', 0),
('Sala VIP', 50, 'VIP', 1),
('Sala IMAX', 300, 'IMAX', 1);
