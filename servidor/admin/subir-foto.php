<?php
/**
 * PANEL DEL DUEÑO: sube una foto (JPG, PNG o WEBP, máximo 5 MB) a la carpeta fotos/subidas
 * y devuelve su ruta para guardarla en el plato o la tarjeta.
 * POST multipart/form-data con el campo "foto".
 */
require __DIR__ . '/../comun.php';

exigirDueno();
session_write_close();

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    responder(405, 'Método no permitido.');
}
// Solo se aceptan subidas hechas desde nuestra propia página
$origen = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origen !== '' && parse_url($origen, PHP_URL_HOST) !== parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST)) {
    responder(403, 'Origen no permitido.');
}

$archivo = $_FILES['foto'] ?? null;
if (!$archivo || ($archivo['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    $codigo = $archivo['error'] ?? UPLOAD_ERR_NO_FILE;
    responder(400, in_array($codigo, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)
        ? 'La foto pesa demasiado (máximo 5 MB).'
        : 'No llegó ninguna foto.');
}
if ($archivo['size'] > 5 * 1024 * 1024) {
    responder(400, 'La foto pesa demasiado (máximo 5 MB).');
}

// Se revisa el contenido real del archivo, no solo su nombre
$tipos = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
$tipo = (new finfo(FILEINFO_MIME_TYPE))->file($archivo['tmp_name']);
if (!isset($tipos[$tipo]) || @getimagesize($archivo['tmp_name']) === false) {
    responder(400, 'El archivo debe ser una foto JPG, PNG o WEBP.');
}

// Nombre nuevo al azar (así nunca se reemplaza otra foto ni se cuela un nombre raro)
$carpeta = dirname(__DIR__, 2) . '/fotos/subidas';
if (!is_dir($carpeta) && !mkdir($carpeta, 0755, true)) {
    responder(500, 'No se pudo crear la carpeta fotos/subidas.');
}
$nombre = date('Ymd') . '-' . bin2hex(random_bytes(6)) . '.' . $tipos[$tipo];
if (!move_uploaded_file($archivo['tmp_name'], $carpeta . '/' . $nombre)) {
    responder(500, 'No se pudo guardar la foto.');
}

responderOk(['ruta' => 'fotos/subidas/' . $nombre]);
