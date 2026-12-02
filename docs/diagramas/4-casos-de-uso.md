# Diagrama de casos de uso

```mermaid
flowchart LR
    Visitante(("👤<br/>Visitante"))
    Dueno(("👤<br/>Dueño"))
    Flow(("🎬<br/>Google Flow"))

    subgraph Sistema["Página web Vacas Steak House"]
        direction TB
        UC1(["Ver inicio, misión y visión"])
        UC2(["Ver el menú"])
        UC3(["Ver la ubicación en el mapa"])
        UC4(["Llamar a domicilios<br/>o abrir Instagram"])
        UC5(["Iniciar sesión"])
        UC6(["Pedir un prompt de video<br/>al Agente IA"])
        UC7(["Pedir ajustes<br/>vertical, duración, sin muñeco"])
        UC8(["Cambiar la frase del locutor"])
        UC9(["Pedir la siguiente escena"])
        UC10(["Ver cómo pensó el agente"])
        UC11(["Copiar el prompt<br/>y abrir Google Flow"])
        UC12(["Empezar un chat nuevo"])
        UC13(["Cerrar sesión"])
    end

    Dueno -. "es un" .-> Visitante
    Visitante --- UC1
    Visitante --- UC2
    Visitante --- UC3
    Visitante --- UC4
    Dueno --- UC5
    Dueno --- UC6
    Dueno --- UC10
    Dueno --- UC11
    Dueno --- UC12
    Dueno --- UC13
    UC6 -. "«include»" .-> UC5
    UC7 -. "«extend»" .-> UC6
    UC8 -. "«extend»" .-> UC6
    UC9 -. "«extend»" .-> UC6
    UC11 --- Flow
```

Imagen: [4-casos-de-uso.png](4-casos-de-uso.png)
