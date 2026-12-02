<?php
/**
 * CONFIGURACIÓN DE VACAS STEAK HOUSE (ejemplo)
 * Copia este archivo con el nombre config.php y cambia lo que está entre comillas.
 * config.php no se sube a GitHub porque tiene la contraseña de la base de datos.
 *
 * El correo y la contraseña del dueño NO van aquí: están en la tabla "usuarios"
 * de la base de datos (cifrados). Se crean una sola vez con servidor/instalar.php.
 */

// ---------- Base de datos ----------
// En XAMPP:        localhost / vacas_steak_house / root / (vacía)
// En InfinityFree: Panel → MySQL Databases → ahí salen los cuatro datos.
const BD_HOST    = 'localhost';
const BD_NOMBRE  = 'vacas_steak_house';
const BD_USUARIO = 'root';
const BD_CLAVE   = '';
