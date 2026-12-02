<?php
/**
 * AGENTE IA (solo el dueño): recibe el mensaje y se lo pasa a nuestra propia IA.
 * No usa APIs externas, ni internet, ni otros modelos: todo ocurre en la carpeta "agente".
 *
 * POST JSON: { "mensajes": [ { "rol": "user", "texto": "..." }, { "rol": "model", "texto": "..." } ] }
 * Respuesta: { "ok": true, "resultado": { mensaje, titulo, prompt_video, acciones, frase_locutor, pasos, estado, ... } }
 */
require __DIR__ . '/comun.php';

$entrada = leerJsonPost();

// ---------- Solo el dueño puede usar el agente ----------
if (!esDueno()) {
    responder(403, 'Solo el dueño puede usar el Agente IA. Inicia sesión.');
}
session_write_close();

// ---------- Leer y validar los mensajes ----------
$mensajes = $entrada['mensajes'] ?? null;
if (!is_array($mensajes) || count($mensajes) === 0) {
    responder(400, 'No se recibió ningún mensaje.');
}
$ultimo = end($mensajes);
$texto  = is_array($ultimo) && is_string($ultimo['texto'] ?? null) ? trim($ultimo['texto']) : '';
if (!is_array($ultimo) || ($ultimo['rol'] ?? '') !== 'user' || $texto === '') {
    responder(400, 'El último mensaje debe ser del usuario.');
}
if (mb_strlen($texto) > 4000) {
    responder(400, 'El mensaje es demasiado largo (máximo 4000 caracteres).');
}

// ---------- Memoria: el estado de la última respuesta del agente ----------
$estado = [];
foreach (array_reverse(array_slice($mensajes, -20)) as $m) {
    if (!is_array($m) || ($m['rol'] ?? '') !== 'model' || !is_string($m['texto'] ?? null) || strlen($m['texto']) > 20000) continue;
    $anterior = json_decode($m['texto'], true);
    if (is_array($anterior) && is_array($anterior['estado'] ?? null)) {
        $estado = $anterior['estado'];
        break;
    }
}

// ---------- Nuestra IA ----------
require __DIR__ . '/agente/AgenteCreativo.php';
$agente = new AgenteCreativo();
responderOk(['resultado' => $agente->responder($texto, $estado)]);
