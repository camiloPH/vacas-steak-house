# Diagrama de flujo del Agente IA

```mermaid
flowchart TD
    A([Inicio: el dueño escribe su idea en el chat]) --> B[React agrega el mensaje al historial<br/>y lo envía en JSON a generar-prompt.php]
    B --> C{¿Es el dueño?<br/>esDueno}
    C -- No --> C1[Error 403:<br/>inicia sesión] --> Z([Fin])
    C -- Sí --> D{¿Mensaje válido?<br/>no vacío y máx. 4000 caracteres}
    D -- No --> D1[Error 400] --> Z
    D -- Sí --> E[Busca el estado de la respuesta anterior<br/>= memoria]
    E --> F[Paso 1: Percibir<br/>clasificador Bayes + palabras clave + Levenshtein]
    F --> G[Paso 2: Recordar<br/>valida la memoria]
    G --> H{Paso 3: Decidir}
    H -- saludo o ayuda --> M1[Mensaje de saludo<br/>o de ayuda]
    H -- otro tema --> M2[Mensaje: solo ayuda con<br/>videos del restaurante]
    H -- plato fuera del menú --> M3[Mensaje: ese plato<br/>no está en el menú]
    H -- falta una escena previa --> M4[Mensaje: pide más<br/>información]
    H -- crear, ajustar, frase<br/>o siguiente --> P[Paso 4: Planear la escena<br/>completa lo que no se dijo]
    P --> I[i = 1]
    I --> J[Paso 5: Imaginar una escena]
    J --> K{¿Cumple las reglas?<br/>faltas}
    K -- No, se descarta --> L{¿i < 150?}
    K -- Sí --> Q[Paso 6: Puntuar<br/>y guardar si es la mejor]
    Q --> L
    L -- Sí: i = i + 1 --> J
    L -- No --> R{¿Hay alguna<br/>escena válida?}
    R -- No --> M5[Mensaje: no logré armar<br/>una escena]
    R -- Sí --> S[Paso 7: Entregar la mejor escena<br/>prompt, acciones, frase, pasos y estado]
    M1 --> T
    M2 --> T
    M3 --> T
    M4 --> T
    M5 --> T
    S --> T[PHP responde en JSON]
    T --> U[React muestra la tarjeta<br/>y guarda el estado en el historial]
    U --> V{¿El dueño crea<br/>el video?}
    V -- Sí --> W[Copia el prompt y abre Google Flow<br/>pega el prompt y genera el video] --> Z
    V -- No, pide otro cambio --> A
```

Imagen: [1-flujo.png](1-flujo.png)
