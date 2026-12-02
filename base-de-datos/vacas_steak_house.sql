-- =====================================================================
--  BASE DE DATOS DE VACAS STEAK HOUSE (MySQL / MariaDB)
--  Cómo usarla:
--    1. En phpMyAdmin selecciona tu base de datos (en InfinityFree se llama if0_..._vacas).
--    2. Pestaña "Importar" → elige este archivo → "Importar".
--    3. Abre servidor/instalar.php en el navegador y crea el correo y la contraseña del dueño.
--  Este archivo NO tiene contraseñas: el dueño se crea con instalar.php.
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS platos;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS platos_estrella;
DROP TABLE IF EXISTS razones;
DROP TABLE IF EXISTS ajustes;
DROP TABLE IF EXISTS usuarios;

SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------
-- 1. Usuarios: el dueño. La contraseña se guarda cifrada (password_hash),
--    nunca como texto normal.
-- ---------------------------------------------------------------------
CREATE TABLE usuarios (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    nombre      VARCHAR(60)  NOT NULL,
    correo      VARCHAR(120) NOT NULL UNIQUE,
    clave_hash  VARCHAR(255) NOT NULL,
    creado      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2. Ajustes: textos sueltos de la página (eslogan, misión, horario,
--    teléfono...). Cada fila es "nombre del ajuste" → "valor".
-- ---------------------------------------------------------------------
CREATE TABLE ajustes (
    clave  VARCHAR(40) PRIMARY KEY,
    valor  TEXT        NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 3. Categorías del menú (Entradas, Carnes...).
--    tipo = 'fotos' → cada plato con su foto; 'lista' → solo nombres (Bebidas).
-- ---------------------------------------------------------------------
CREATE TABLE categorias (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    nombre   VARCHAR(60) NOT NULL,
    tipo     ENUM('fotos', 'lista') NOT NULL DEFAULT 'fotos',
    orden    INT        NOT NULL DEFAULT 0,
    visible  TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 4. Platos del menú. Cada plato pertenece a una categoría.
--    precio en pesos sin puntos (45000). NULL = no se muestra precio.
-- ---------------------------------------------------------------------
CREATE TABLE platos (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    categoria_id  INT          NOT NULL,
    nombre        VARCHAR(80)  NOT NULL,
    descripcion   VARCHAR(255) NOT NULL DEFAULT '',
    precio        INT UNSIGNED NULL,
    foto          VARCHAR(255) NOT NULL DEFAULT '',
    agotado       TINYINT(1)   NOT NULL DEFAULT 0,
    visible       TINYINT(1)   NOT NULL DEFAULT 1,
    orden         INT          NOT NULL DEFAULT 0,
    CONSTRAINT fk_plato_categoria FOREIGN KEY (categoria_id)
        REFERENCES categorias(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 5. Tarjetas de "Platos estrella" en el inicio.
-- ---------------------------------------------------------------------
CREATE TABLE platos_estrella (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    nombre   VARCHAR(80)  NOT NULL,
    icono    VARCHAR(16)  NOT NULL DEFAULT '🔥',
    detalle  VARCHAR(255) NOT NULL DEFAULT '',
    orden    INT          NOT NULL DEFAULT 0,
    visible  TINYINT(1)   NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 6. Tarjetas con foto de "¿Por qué elegirnos?".
--    invitacion = texto resaltado que lleva a domicilios (opcional).
-- ---------------------------------------------------------------------
CREATE TABLE razones (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    titulo      VARCHAR(80)  NOT NULL,
    texto       VARCHAR(400) NOT NULL DEFAULT '',
    foto        VARCHAR(255) NOT NULL DEFAULT '',
    invitacion  VARCHAR(160) NOT NULL DEFAULT '',
    orden       INT          NOT NULL DEFAULT 0,
    visible     TINYINT(1)   NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
--  DATOS INICIALES (lo que ya tenía la página)
-- =====================================================================

INSERT INTO ajustes (clave, valor) VALUES
('eslogan',          'El auténtico sabor de la parrilla argentina, a la brasa y para compartir.'),
('objetivo',         'Lograr que nuestros clientes encuentren un lugar para disfrutar de su comida favorita, además de crear un espacio para compartir con familia, amigos o personas cercanas.'),
('mision',           'En Vacas Steak House ofrecemos la auténtica experiencia de la parrilla argentina en Bogotá, con productos seleccionados, preparaciones a la brasa y una atención cálida, para que cada visita sea un momento especial para compartir.'),
('vision',           'Ser reconocidos como una de las parrillas argentinas preferidas de Bogotá por la calidad de nuestros platos, el servicio a nuestros clientes y un ambiente acogedor que invite a volver.'),
('franja',           'Parrilla argentina\nCortes a la brasa\nEmpanadas\nAmbiente familiar\nBogotá'),
('video_mostrar',    '1'),
('video_archivo',    'fotos/Inicio 4.mp4'),
('video_youtube',    ''),
('telefono',         '3209921830'),
('domicilios_modo',  'llamada'),
('instagram',        'https://www.instagram.com/vacas.steakhouse/'),
('facebook',         ''),
('tiktok',           ''),
('direccion',        'Bogotá, Colombia'),
('horario',          ''),
('url_maps',         'https://www.google.com/maps/place/VACAS+STEAK+HOUSE+Parrilla+Argentina/@4.6284277,-74.1399311,1124m/data=!3m2!1e3!4b1!4m6!3m5!1s0x8e3f9f005d9ab133:0xab7a2bd3ef9adfb2!8m2!3d4.6284277!4d-74.1399311!16s%2Fg%2F11z9xnt132'),
('mapa_incrustado',  'https://www.google.com/maps?q=4.6284277,-74.1399311&z=16&output=embed');

INSERT INTO categorias (id, nombre, tipo, orden) VALUES
(1, 'Entradas',     'fotos', 1),
(2, 'Carnes',       'fotos', 2),
(3, 'Pollos',       'fotos', 3),
(4, 'Pescados',     'fotos', 4),
(5, 'Hamburguesas', 'fotos', 5),
(6, 'Bebidas',      'lista', 6);

INSERT INTO platos (categoria_id, nombre, descripcion, foto, orden) VALUES
(1, 'Empanadas',           'El inicio perfecto, acompañadas con salsa.',          'fotos/Empanadas.png', 1),
(1, 'Choripán',            'Pan artesanal, chorizo a la parrilla y chimichurri.', 'fotos/Choripan.png', 2),
(2, 'Asado de tira',       'Acompañado con guarniciones de la casa.',             'fotos/Asado de tira.png', 1),
(2, 'Baby Beef',           'Acompañado con papas fritas y arroz.',                'fotos/BabyBeff.png', 2),
(2, 'Denver',              'Nuevo corte de sabor intenso y mantecoso.',           'fotos/Denver.png', 3),
(2, 'Punta de anca',       'Con verduras y tomate gratinado.',                    'fotos/Punta de anca.png', 4),
(2, 'Bondiola',            'Acompañada con papas fritas y vegetales salteados.',  'fotos/Bondiola.png', 5),
(2, 'Milanesa de res',     'Menú infantil, acompañada con papas fritas.',         'fotos/Milanesa de res.png', 6),
(3, 'Churrasco de pollo',  'Con papas fritas y vegetales gratinados.',            'fotos/Churrasco de pollo.png', 1),
(3, 'Pechuga',             'Con verduras y tomate gratinado.',                    'fotos/Pechuga.png', 2),
(4, 'Salmón',              'Con papas fritas y vegetales salteados.',             'fotos/Salmon.png', 1),
(4, 'Trucha a la plancha', 'Con papas criollas y guarnición de la casa.',         'fotos/Truchas a la plancha.png', 2),
(5, 'Hamburguesa',         'Doble carne con queso y vegetales.',                  'fotos/Hamburguesa-recortada.jpg', 1),
(6, 'Gaseosa',   '', '', 1),
(6, 'Jugos',     '', '', 2),
(6, 'Limonada',  '', '', 3),
(6, 'Maracuyá',  '', '', 4),
(6, 'Soda',      '', '', 5);

INSERT INTO platos_estrella (nombre, icono, detalle, orden) VALUES
('Asado de tira',       '🍖', 'Acompañado con guarniciones de la casa.', 1),
('Bondiola',            '🥩', 'Cerdo a la parrilla, al estilo argentino.', 2),
('Churrasco de pollo',  '🍗', 'Tierno y con el toque del carbón.', 3),
('Trucha a la plancha', '🐟', 'Una opción ligera y llena de sabor.', 4),
('Empanadas',           '🥟', 'La entrada perfecta para compartir.', 5),
('Punta de anca',       '🔥', 'Con verduras y tomate gratinado.', 6);

INSERT INTO razones (titulo, texto, foto, invitacion, orden) VALUES
('Para compartir',    'Un lugar para disfrutar en familia, con amigos o en pareja.', 'fotos/Inicio.png', '', 1),
('Ambiente acogedor', 'Luz cálida y detalles para una comida especial o un evento especial. ¿Cumpleaños, aniversario o reunión? Cuéntanos tu idea.', 'fotos/Inicio2.png', '¿Qué esperas para llamarnos? Domicilios: 320 992 1830', 2),
('Buen servicio',     'Después de una buena carne, un buen tinto: te atendemos con gusto de principio a fin.', 'fotos/Inicio 3.png', '', 3);
