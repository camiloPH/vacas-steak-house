# Diagrama de clases: interfaz (React)

```mermaid
classDiagram
    direction TB
    class App {
        <<componente React>>
        -pagina
        -dueno
        -revisando
        -verLogin
        +revisarSesion()
        +cerrarSesion()
    }
    class BarraNavegacion {
        <<componente>>
        +pagina
        +dueno
        +onCerrarSesion()
    }
    class Inicio {
        <<componente>>
        VideoInicio
        Razon
        Redes
    }
    class Menu {
        <<componente>>
        Plato
    }
    class VentanaLogin {
        <<componente>>
        -correo
        -clave
        +onCerrar()
        +onExito()
    }
    class AgenteIA {
        <<componente>>
        -items
        -historial
        -entrada
        -cargando
        +enviar(texto)
        +reiniciar()
    }
    class TarjetaPrompt {
        <<componente>>
        +r : resultado
    }
    class PasosAgente {
        <<componente>>
        +pasos
    }
    class CrearEnFlow {
        <<componente>>
        +r : resultado
        -estado
    }
    class BotonCopiar {
        <<componente>>
        +texto
    }
    class Utilidades {
        <<funciones de app.jsx>>
        +llamarServidor(archivo, datos)
        +promptCompleto(r)
        +copiarAlInstante(texto)
    }
    App *-- BarraNavegacion
    App *-- Inicio
    App *-- Menu
    App *-- VentanaLogin
    App *-- AgenteIA : solo el dueño
    AgenteIA *-- TarjetaPrompt
    TarjetaPrompt *-- PasosAgente
    TarjetaPrompt *-- BotonCopiar
    TarjetaPrompt *-- CrearEnFlow
    AgenteIA ..> Utilidades : llamarServidor
    VentanaLogin ..> Utilidades : llamarServidor
    CrearEnFlow ..> Utilidades : promptCompleto
```

Imagen: [3-clases-interfaz.png](3-clases-interfaz.png)
