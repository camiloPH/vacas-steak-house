# Diagrama de secuencia: inicio de sesión del dueño

```mermaid
sequenceDiagram
    autonumber
    actor D as Dueño
    participant R as React (VentanaLogin)
    participant L as login.php
    participant C as comun.php
    participant K as config.php

    D->>R: Pulsa "Acceso del dueño" y escribe correo y contraseña
    R->>L: POST JSON { correo, clave }
    L->>C: Abre la sesión y lee los datos (leerJsonPost)
    L->>L: ¿Está bloqueado por intentos?
    alt bloqueado: 5 intentos fallidos (espera 60 s)
        L-->>R: 429 Demasiados intentos
    else puede intentar
        L->>K: Lee ADMIN_CORREO y ADMIN_CLAVE
        L->>L: Compara con hash_equals
        alt datos correctos
            L->>L: Nueva sesión con es_dueno = true
            L-->>R: { ok: true, nombre }
            R-->>D: Muestra "Agente IA" en el menú
        else datos incorrectos
            L->>L: Suma un intento y espera 1 segundo
            L-->>R: 401 Correo o contraseña incorrectos
            R-->>D: Muestra el error
        end
    end
```

Imagen: [6-secuencia-login.png](6-secuencia-login.png)
