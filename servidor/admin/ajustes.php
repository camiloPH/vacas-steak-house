<?php
/**
 * PANEL DEL DUEÑO: guarda los textos sueltos de la página (tabla "ajustes").
 * POST JSON: { "ajustes": { "eslogan": "...", "telefono": "3209921830", ... } }
 */
require __DIR__ . '/../comun.php';

exigirDueno();
$entrada = leerJsonPost();
session_write_close();

// Ajustes que se pueden cambiar y su largo máximo
const PERMITIDOS = [
    'eslogan'         => 200,
    'objetivo'        => 600,
    'mision'          => 800,
    'vision'          => 800,
    'franja'          => 400,
    'video_mostrar'   => 1,
    'video_archivo'   => 255,
    'video_youtube'   => 20,
    'telefono'        => 15,
    'domicilios_modo' => 10,
    'instagram'       => 255,
    'facebook'        => 255,
    'tiktok'          => 255,
    'direccion'       => 200,
    'horario'         => 400,
    'url_maps'        => 600,
    'mapa_incrustado' => 600,
];

$ajustes = $entrada['ajustes'] ?? null;
if (!is_array($ajustes) || !$ajustes) {
    responder(400, 'No llegó nada para guardar.');
}

$limpios = [];
foreach ($ajustes as $clave => $valor) {
    if (!isset(PERMITIDOS[$clave]) || !is_scalar($valor)) {
        responder(400, 'Ajuste desconocido.');
    }
    $valor = trim((string)$valor);
    if (mb_strlen($valor) > PERMITIDOS[$clave]) {
        responder(400, "El texto de \"$clave\" es muy largo.");
    }
    $limpios[$clave] = $valor;
}

// Revisiones especiales
if (isset($limpios['telefono'])) {
    $limpios['telefono'] = preg_replace('/\D/', '', $limpios['telefono']); // solo números
    if ($limpios['telefono'] !== '' && strlen($limpios['telefono']) !== 10) {
        responder(400, 'El teléfono debe tener 10 números (ej. 3209921830).');
    }
}
if (isset($limpios['domicilios_modo']) && !in_array($limpios['domicilios_modo'], ['llamada', 'whatsapp'], true)) {
    responder(400, 'Elige llamada o WhatsApp.');
}
if (isset($limpios['video_mostrar'])) {
    $limpios['video_mostrar'] = $limpios['video_mostrar'] === '1' ? '1' : '0';
}
if (isset($limpios['video_youtube']) && !preg_match('/^[\w-]*$/', $limpios['video_youtube'])) {
    responder(400, 'El código de YouTube solo lleva letras, números, - y _.');
}
foreach (['instagram', 'facebook', 'tiktok', 'url_maps', 'mapa_incrustado'] as $enlace) {
    if (!empty($limpios[$enlace]) && !preg_match('#^https://#i', $limpios[$enlace])) {
        responder(400, "El enlace de \"$enlace\" debe empezar por https://");
    }
}

// INSERT ... ON DUPLICATE KEY UPDATE: crea el ajuste si no existe o lo cambia si ya existe
$guardar = bd()->prepare('INSERT INTO ajustes (clave, valor) VALUES (?, ?) ON DUPLICATE KEY UPDATE valor = VALUES(valor)');
foreach ($limpios as $clave => $valor) {
    $guardar->execute([$clave, $valor]);
}
responderOk();
