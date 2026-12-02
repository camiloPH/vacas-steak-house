<?php
/** Funciones compartidas: sesión, respuestas JSON y saber si el dueño inició sesión. */
declare(strict_types=1);

require_once __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');

// La sesión se guarda en una cookie que JavaScript no puede leer
session_name('VACAS_SESION');
$https = ($_SERVER['HTTPS'] ?? 'off') !== 'off' && !empty($_SERVER['HTTPS']);
session_set_cookie_params(['path' => '/', 'httponly' => true, 'samesite' => 'Lax', 'secure' => $https]);
session_start();

/** ¿El que está usando la página es el dueño? */
function esDueno(): bool
{
    return !empty($_SESSION['es_dueno']);
}

function responder(int $codigo, string $error): void
{
    http_response_code($codigo);
    echo json_encode(['ok' => false, 'error' => $error], JSON_UNESCAPED_UNICODE);
    exit;
}

function responderOk(array $datos = []): void
{
    echo json_encode(['ok' => true] + $datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/** Exige POST con JSON (esto también impide envíos desde otras páginas). */
function leerJsonPost(): array
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        responder(405, 'Método no permitido.');
    }
    if (!str_contains(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) {
        responder(415, 'Se esperaba JSON.');
    }
    $datos = json_decode(file_get_contents('php://input') ?: '', true);
    return is_array($datos) ? $datos : [];
}
