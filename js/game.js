'use strict';

var inputJugador = document.getElementById('input-jugador');
var selectDificultad = document.getElementById('select-dificultad');
var btnComenzar = document.getElementById('btn-comenzar');
var btnReiniciar = document.getElementById('btn-reiniciar');
var inputBusqueda = document.getElementById('input-busqueda');
var listaAutocompletado = document.getElementById('lista-autocompletado');
var intentosRestantesDisplay = document.getElementById('intentos-restantes');
var temporizadorDisplay = document.getElementById('temporizador');

var estadoJuego = {
    nombreUsuario: '',
    dificultad: 'facil',
    jugadorSecreto: null,
    ultimaNacionalidad: '',
    intentosRestantes: 8,
    intentosRealizados: [],
    tiempoSegundos: 0,
    intervaloTiempo: null,
    partidaEnCurso: false
};

var debounceTimer = null;
var listaResultadosActuales = [];

function formatearTiempo(segundos) {
    var min = Math.floor(segundos / 60);
    var seg = segundos % 60;
    var minStr = min < 10 ? '0' + min : min;
    var segStr = seg < 10 ? '0' + seg : seg;
    return minStr + ':' + segStr;
}

function calcularPuntaje(gano, intentosUsados, tiempoSegundos, dificultad) {
    if (!gano) return 0;

    var puntosBase = 60;
    if (dificultad === 'medio') puntosBase = 80;
    if (dificultad === 'dificil') puntosBase = 100;

    var puntosRestados = (intentosUsados - 1) * 10;
    var bonusTiempo = 0;
    if (tiempoSegundos < 60) {
        bonusTiempo = 20;
    } else if (tiempoSegundos < 120) {
        bonusTiempo = 10;
    }

    var puntajeFinal = puntosBase - puntosRestados + bonusTiempo;
    return puntajeFinal < 10 ? 10 : puntajeFinal;
}

function guardarEnHistorial(resultado, intentosUsados, puntaje) {
    try {
        var historial = JSON.parse(localStorage.getItem('futbolle_historial') || '[]');
        var nuevaPartida = {
            jugadorHumano: estadoJuego.nombreUsuario,
            resultado: resultado,
            intentos: intentosUsados,
            duracion: formatearTiempo(estadoJuego.tiempoSegundos),
            puntaje: puntaje,
            fecha: new Date().toLocaleString()
        };
        historial.unshift(nuevaPartida);
        localStorage.setItem('futbolle_historial', JSON.stringify(historial));
    } catch (e) {
        console.error('Error guardando en localStorage:', e);
    }
}

function iniciarTemporizador() {
    if (estadoJuego.intervaloTiempo) return;

    estadoJuego.intervaloTiempo = setInterval(function() {
        estadoJuego.tiempoSegundos++;
        if (temporizadorDisplay) {
            temporizadorDisplay.textContent = formatearTiempo(estadoJuego.tiempoSegundos);
        }
    }, 1000);
}

function detenerTemporizador() {
    if (estadoJuego.intervaloTiempo) {
        clearInterval(estadoJuego.intervaloTiempo);
        estadoJuego.intervaloTiempo = null;
    }
}

function procesarIntento(jugadorSeleccionado) {
    if (!estadoJuego.partidaEnCurso) return;

    iniciarTemporizador();

    var i;
    for (i = 0; i < estadoJuego.intentosRealizados.length; i++) {
        if (estadoJuego.intentosRealizados[i].id === jugadorSeleccionado.id) {
            mostrarModalAviso('Atención', 'Ya intentaste con este jugador en esta partida.');
            return;
        }
    }

    estadoJuego.intentosRealizados.push(jugadorSeleccionado);
    estadoJuego.intentosRestantes--;
    if (intentosRestantesDisplay) {
        intentosRestantesDisplay.textContent = estadoJuego.intentosRestantes;
    }

    if (estadoJuego.dificultad === 'facil') {
        actualizarDesenfoqueFoto(estadoJuego.intentosRestantes);
    }

    agregarFilaIntento(jugadorSeleccionado, estadoJuego.jugadorSecreto, estadoJuego.dificultad);

    var intentosUsados = 8 - estadoJuego.intentosRestantes;

    if (jugadorSeleccionado.id === estadoJuego.jugadorSecreto.id) {
        detenerTemporizador();
        estadoJuego.partidaEnCurso = false;
        var puntajeGanador = calcularPuntaje(true, intentosUsados, estadoJuego.tiempoSegundos, estadoJuego.dificultad);
        guardarEnHistorial('GANÓ', intentosUsados, puntajeGanador);
        mostrarModalAviso('¡Ganaste!', '¡Felicitaciones! Adivinaste el jugador secreto en ' + intentosUsados + ' intento(s). Puntaje: ' + puntajeGanador + ' pts. Tiempo: ' + formatearTiempo(estadoJuego.tiempoSegundos));
        if (inputBusqueda) inputBusqueda.disabled = true;
        return;
    }

    if (estadoJuego.intentosRestantes === 0) {
        detenerTemporizador();
        estadoJuego.partidaEnCurso = false;
        guardarEnHistorial('PERDIÓ', 8, 0);
        mostrarModalAviso('Game Over', 'Has agotado los 8 intentos. El jugador secreto era: ' + estadoJuego.jugadorSecreto.name);
        if (inputBusqueda) inputBusqueda.disabled = true;
    }
}

function obtenerJugadorSurtido(reintentosRestantes, callbackExito, callbackError) {
    obtenerJugadorAleatorio(
        function(jugador) {
            if (reintentosRestantes > 0 && estadoJuego.ultimaNacionalidad && jugador.nationality === estadoJuego.ultimaNacionalidad) {
                obtenerJugadorSurtido(reintentosRestantes - 1, callbackExito, callbackError);
            } else {
                callbackExito(jugador);
            }
        },
        callbackError
    );
}

function iniciarPartida() {
    var nombre = inputJugador ? inputJugador.value.trim() : '';

    if (nombre.length < 3) {
        mostrarModalAviso('Atención', 'El nombre del jugador debe tener al menos 3 letras.');
        return;
    }

    estadoJuego.nombreUsuario = nombre;
    estadoJuego.dificultad = selectDificultad ? selectDificultad.value : 'facil';
    estadoJuego.intentosRestantes = 8;
    estadoJuego.intentosRealizados = [];
    estadoJuego.tiempoSegundos = 0;
    estadoJuego.partidaEnCurso = true;

    if (inputBusqueda) inputBusqueda.disabled = false;
    if (temporizadorDisplay) temporizadorDisplay.textContent = '00:00';
    if (intentosRestantesDisplay) intentosRestantesDisplay.textContent = '8';

    detenerTemporizador();

    obtenerJugadorSurtido(
        3,
        function(jugador) {
            estadoJuego.jugadorSecreto = jugador;
            estadoJuego.ultimaNacionalidad = jugador.nationality;
            var fotoUrl = jugador.photo || jugador.image_url || '';
            iniciarPantallaJuego(nombre, estadoJuego.dificultad, fotoUrl);
        },
        function(errorMensaje) {
            mostrarModalAviso('Error de Red', 'No se pudo obtener el jugador secreto: ' + errorMensaje);
        }
    );
}

function reiniciarPartida() {
    detenerTemporizador();
    var modalInicioEl = document.getElementById('modal-inicio');
    var secJuegoEl = document.getElementById('sec-juego');
    if (modalInicioEl) modalInicioEl.classList.remove('hidden');
    if (secJuegoEl) secJuegoEl.classList.add('hidden');
}

if (inputJugador) {
    inputJugador.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            iniciarPartida();
        }
    });
}

if (inputBusqueda) {
    inputBusqueda.addEventListener('keydown', function(e) {
        var items = listaAutocompletado ? listaAutocompletado.querySelectorAll('li') : [];
        if (items.length === 0 || (listaAutocompletado && listaAutocompletado.classList.contains('hidden'))) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (typeof indiceSeleccionado !== 'undefined' && indiceSeleccionado < items.length - 1) {
                indiceSeleccionado++;
                resaltarSugerencia(items);
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (typeof indiceSeleccionado !== 'undefined' && indiceSeleccionado > 0) {
                indiceSeleccionado--;
                resaltarSugerencia(items);
            }
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (typeof indiceSeleccionado !== 'undefined' && indiceSeleccionado >= 0 && indiceSeleccionado < listaResultadosActuales.length) {
                var seleccionado = listaResultadosActuales[indiceSeleccionado];
                inputBusqueda.value = '';
                ocultarSugerencias();
                procesarIntento(seleccionado);
            }
        }
    });

    inputBusqueda.addEventListener('input', function() {
        var texto = inputBusqueda.value.trim();

        if (debounceTimer) {
            clearTimeout(debounceTimer);
        }

        if (texto.length < 2) {
            ocultarSugerencias();
            return;
        }

        debounceTimer = setTimeout(function() {
            buscarJugadoresPorNombre(
                texto,
                function(resultados) {
                    listaResultadosActuales = resultados;
                    mostrarSugerencias(resultados, function(jugadorSeleccionado) {
                        inputBusqueda.value = '';
                        ocultarSugerencias();
                        procesarIntento(jugadorSeleccionado);
                    });
                },
                function(errorMensaje) {
                    mostrarModalAviso('Error de API', 'Fallo al buscar jugadores: ' + errorMensaje);
                }
            );
        }, 300);
    });

    inputBusqueda.addEventListener('blur', function() {
        setTimeout(function() {
            ocultarSugerencias();
        }, 200);
    });
}

if (btnComenzar) {
    btnComenzar.addEventListener('click', iniciarPartida);
}

if (btnReiniciar) {
    btnReiniciar.addEventListener('click', reiniciarPartida);
}