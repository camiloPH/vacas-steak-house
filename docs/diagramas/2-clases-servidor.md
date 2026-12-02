# Diagrama de clases: servidor y nuestra IA (PHP)

```mermaid
classDiagram
    direction LR
    class AgenteCreativo {
        -string SUJETO
        -int INTENTOS = 150
        -array PALABRAS
        -array c
        -Clasificador clasificador
        -array pasos
        +__construct()
        +responder(texto, previo) array
        -percibir(texto) array
        -buscar(palabras, opciones, flexible) string
        -accionLibre(texto) string
        -recordar(estado) array
        -decidir(p, memoria) string
        -decidido(que, porque) string
        -crear(accion, p, m) array
        -planear(accion, p, m) array
        -imaginar(e, accion, p, m) array
        -segunLugar(lista, lugar) array
        -ajustarLargo(partes) string
        -inventarFrase(e, d) string
        -faltas(escena) array
        -puntuar(escena, e, m) float
        -entregar(accion, s, e, p, m) array
        -soloMensaje(mensaje, memoria) array
        -contar(texto) int$
        -listaPlatos() string
        -nombreIntencion(intencion) string
    }
    class Clasificador {
        -array conteo
        -array totalPalabras
        -array totalFrases
        -array vocabulario
        +entrenar(ejemplos) void
        +clasificar(texto) array
        +normalizar(texto) string$
        +palabras(texto) array$
        +raiz(palabra) string$
    }
    class Conocimiento {
        <<conocimiento.php>>
        +ejemplos : 107 frases en 7 intenciones
        +platos : 18
        +grupos
        +comienzos : 13
        +principales
        +remates : 10
        +sin_muneco
        +lugares : 5
        +momentos y luces
        +camaras : 6 + 4
        +publicos y ocasiones
        +tonos : 4
        +verbos
        +frases : 51
        +consejos
    }
    class GenerarPrompt {
        <<generar-prompt.php>>
        +leerMensajes()
        +buscarEstadoAnterior()
        +llamarAgente()
    }
    class Comun {
        <<comun.php>>
        +esDueno() bool
        +responder(codigo, error) void
        +responderOk(datos) void
        +leerJsonPost() array
    }
    class Login {
        <<login.php · sesion.php · logout.php>>
        +iniciarSesion(correo, clave)
        +consultarSesion()
        +cerrarSesion()
    }
    class Config {
        <<config.php · secreto>>
        +ADMIN_NOMBRE
        +ADMIN_CORREO
        +ADMIN_CLAVE
    }
    AgenteCreativo *-- Clasificador : entrena y usa
    AgenteCreativo ..> Conocimiento : carga
    GenerarPrompt ..> AgenteCreativo : crea y llama
    GenerarPrompt ..> Comun : usa
    Login ..> Comun : usa
    Comun ..> Config : lee
```

Imagen: [2-clases-servidor.png](2-clases-servidor.png)
