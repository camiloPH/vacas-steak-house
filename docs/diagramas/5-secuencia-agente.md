# Diagrama de secuencia: pedir un prompt al Agente IA

```mermaid
sequenceDiagram
    autonumber
    actor D as Dueño
    participant R as React (app.jsx)
    participant G as generar-prompt.php
    participant C as comun.php
    participant A as AgenteCreativo
    participant B as Clasificador
    participant K as conocimiento.php
    participant F as Google Flow

    D->>R: Escribe "Reel gracioso de las enpanadas" y pulsa Enviar
    R->>R: Agrega el mensaje al historial
    R->>G: POST JSON { mensajes }
    G->>C: esDueno()
    C-->>G: true
    G->>G: Valida el texto y busca el estado anterior
    G->>A: new AgenteCreativo()
    A->>K: Carga el conocimiento
    A->>B: entrenar(107 frases)
    G->>A: responder(texto, estado)
    A->>A: percibir(texto)
    A->>B: clasificar(texto)
    B-->>A: crear, 65 %
    A->>A: recordar(estado)
    A->>A: decidir() = crear
    A->>A: planear()
    loop 150 veces
        A->>A: imaginar()
        A->>A: faltas()
        alt cumple las reglas
            A->>A: puntuar() y guardar la mejor
        else no cumple
            A->>A: se descarta
        end
    end
    A->>A: entregar(mejor escena)
    A-->>G: prompt, acciones, frase, pasos y estado
    G-->>R: JSON { ok: true, resultado }
    R->>R: Guarda el estado en el historial (memoria)
    R-->>D: Muestra la tarjeta con los pasos y el prompt
    D->>R: Copiar prompt y abrir Google Flow
    R->>F: Abre Google Flow con el prompt copiado
    D->>F: Pega el prompt y genera el video
```

Imagen: [5-secuencia-agente.png](5-secuencia-agente.png)
