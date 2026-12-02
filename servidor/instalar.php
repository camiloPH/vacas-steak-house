<?php
/**
 * INSTALAR: crea la cuenta del dueño (correo + contraseña) en la base de datos.
 * Solo funciona UNA vez: cuando la tabla "usuarios" está vacía.
 * Después se bloquea sola. Para cambiar el correo o la contraseña se usa
 * el Panel del dueño → "Mi cuenta".
 */
declare(strict_types=1);
require_once __DIR__ . '/config.php';

$mensaje = '';
$error   = '';
$listo   = false;

try {
    $bd = new PDO('mysql:host=' . BD_HOST . ';dbname=' . BD_NOMBRE . ';charset=utf8mb4', BD_USUARIO, BD_CLAVE,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $hayDueno = (int)$bd->query('SELECT COUNT(*) FROM usuarios')->fetchColumn() > 0;
} catch (PDOException $e) {
    $bd = null;
    $hayDueno = false;
    $error = 'No se pudo usar la base de datos. Revisa los datos BD_ de servidor/config.php '
           . 'y que hayas importado base-de-datos/vacas_steak_house.sql en phpMyAdmin.';
}

if ($bd && !$hayDueno && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $nombre = trim((string)($_POST['nombre'] ?? ''));
    $correo = strtolower(trim((string)($_POST['correo'] ?? '')));
    $clave  = (string)($_POST['clave'] ?? '');
    $clave2 = (string)($_POST['clave2'] ?? '');

    if ($nombre === '' || mb_strlen($nombre) > 60) {
        $error = 'Escribe el nombre del dueño (máximo 60 letras).';
    } elseif (!filter_var($correo, FILTER_VALIDATE_EMAIL) || strlen($correo) > 120) {
        $error = 'El correo no es válido.';
    } elseif (mb_strlen($clave) < 8) {
        $error = 'La contraseña debe tener mínimo 8 caracteres.';
    } elseif ($clave !== $clave2) {
        $error = 'Las dos contraseñas no son iguales.';
    } else {
        $guardar = $bd->prepare('INSERT INTO usuarios (nombre, correo, clave_hash) VALUES (?, ?, ?)');
        $guardar->execute([$nombre, $correo, password_hash($clave, PASSWORD_DEFAULT)]);
        $listo = true;
    }
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Instalar · Vacas Steak House</title>
    <style>
        body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 20px;
               background: #100d0a; color: #f6efe4; font-family: 'Segoe UI', system-ui, sans-serif; }
        main { width: 100%; max-width: 420px; background: #1f1913; border: 1px solid #d9ad4b;
               border-radius: 18px; padding: 30px 26px; }
        h1 { margin: 0 0 6px; color: #f5d27a; font-family: Georgia, serif; font-size: 1.6rem; }
        p { color: #c4b7a3; line-height: 1.6; }
        label { display: flex; flex-direction: column; gap: 6px; margin-top: 14px; color: #c4b7a3; font-size: .9rem; }
        input { background: #100d0a; color: #f6efe4; border: 1px solid #3d3226; border-radius: 10px;
                padding: 12px 14px; font-size: 1rem; }
        button, a.boton { display: block; width: 100%; margin-top: 22px; padding: 14px; border: 0; border-radius: 999px;
                 background: linear-gradient(135deg, #f5d27a, #d9ad4b 45%, #a87a2a); color: #1a1108;
                 font-weight: 700; font-size: 1rem; cursor: pointer; text-align: center; text-decoration: none; }
        .error { color: #ff8a7a; }
        .ok { color: #9be59b; }
    </style>
</head>
<body>
<main>
    <h1>Crear la cuenta del dueño</h1>

    <?php if ($listo): ?>
        <p class="ok">✓ Listo. La cuenta del dueño quedó guardada en la base de datos con la contraseña cifrada.</p>
        <p>Esta página ya quedó bloqueada. Ahora entra a la página y usa "🔒 Acceso del dueño".</p>
        <a class="boton" href="../#inicio">Ir a la página</a>

    <?php elseif ($hayDueno): ?>
        <p>La cuenta del dueño ya existe, así que esta página está bloqueada.</p>
        <p>Para cambiar el correo o la contraseña: inicia sesión → Panel → <b>Mi cuenta</b>.</p>
        <a class="boton" href="../#inicio">Ir a la página</a>

    <?php elseif ($bd === null): ?>
        <p class="error"><?= htmlspecialchars($error) ?></p>

    <?php else: ?>
        <p>Esto se hace una sola vez. El correo y la contraseña que escribas serán los del panel del dueño.</p>
        <?php if ($error): ?><p class="error"><?= htmlspecialchars($error) ?></p><?php endif; ?>
        <form method="post" autocomplete="off">
            <label>Nombre del dueño
                <input name="nombre" maxlength="60" required value="<?= htmlspecialchars($_POST['nombre'] ?? '') ?>">
            </label>
            <label>Correo
                <input type="email" name="correo" maxlength="120" required value="<?= htmlspecialchars($_POST['correo'] ?? '') ?>">
            </label>
            <label>Contraseña (mínimo 8 caracteres)
                <input type="password" name="clave" minlength="8" required autocomplete="new-password">
            </label>
            <label>Repite la contraseña
                <input type="password" name="clave2" minlength="8" required autocomplete="new-password">
            </label>
            <button type="submit">Crear cuenta</button>
        </form>
    <?php endif; ?>
</main>
</body>
</html>
