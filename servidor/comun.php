<?php
/** Funciones compartidas: base de datos, sesión, respuestas JSON y saber si el dueño inició sesión. */
declare(strict_types=1);

require_once __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');

// La sesión se guarda en una cookie que JavaScript no puede leer
session_name('VACAS_SESION');
$https = ($_SERVER['HTTPS'] ?? 'off') !== 'off' && !empty($_SERVER['HTTPS']);
session_set_cookie_params(['path' => '/', 'httponly' => true, 'samesite' => 'Lax', 'secure' => $https]);
session_start();

/** Conexión con la base de datos MySQL (se abre una sola vez por petición). */
function bd(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        try {
            $pdo = new PDO(
                'mysql:host=' . BD_HOST . ';dbname=' . BD_NOMBRE . ';charset=utf8mb4',
                BD_USUARIO,
                BD_CLAVE,
                [
                    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION, // los errores lanzan excepción
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,       // filas como ['columna' => valor]
                    PDO::ATTR_EMULATE_PREPARES   => false,                  // consultas preparadas reales
                ]
            );
        } catch (PDOException $e) {
            responder(503, 'No se pudo conectar con la base de datos. Revisa servidor/config.php.');
        }
    }
    return $pdo;
}

/** ¿El que está usando la página es el dueño? */
function esDueno(): bool
{
    return !empty($_SESSION['usuario_id']);
}

/** Corta la petición si no es el dueño. */
function exigirDueno(): void
{
    if (!esDueno()) {
        responder(403, 'Tu sesión terminó. Inicia sesión de nuevo.');
    }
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
