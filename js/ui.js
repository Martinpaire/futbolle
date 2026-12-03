'use strict';

var modalInicio = document.getElementById('modal-inicio');
var modalAviso = document.getElementById('modal-aviso');
var modalTitulo = document.getElementById('modal-titulo');
var modalMensaje = document.getElementById('modal-mensaje');
var btnCerrarModal = document.getElementById('btn-cerrar-modal');
var secJuego = document.getElementById('sec-juego');
var nombreJugadorDisplay = document.getElementById('nombre-jugador-display');
var dificultadDisplay = document.getElementById('dificultad-display');
var intentosRestantesDisplay = document.getElementById('intentos-restantes');
var temporizadorDisplay = document.getElementById('temporizador');
var listaAutocompletado = document.getElementById('lista-autocompletado');
var tableroIntentos = document.getElementById('tablero-intentos');
var modalHistorial = document.getElementById('modal-historial');
var historialLista = document.getElementById('historial-lista');
var btnCerrarHistorial = document.getElementById('btn-cerrar-historial');
var btnHistorial = document.getElementById('btn-historial');
var btnTema = document.getElementById('btn-tema');

var indiceSeleccionado = -1;

function mostrarModalAviso(titulo, mensaje) {
    modalTitulo.textContent = titulo;
    modalMensaje.textContent = mensaje;
    modalAviso.classList.remove('hidden');
}

function ocultarModalAviso() {
    modalAviso.classList.add('hidden');
}

function iniciarPantallaJuego(nombreJugador, dificultad) {
    modalInicio.classList.add('hidden');
    secJuego.classList.remove('hidden');
    nombreJugadorDisplay.textContent = nombreJugador;
    dificultadDisplay.textContent = dificultad.toUpperCase();
    tableroIntentos.innerHTML = '';
}

function mostrarSugerencias(jugadores, callbackSeleccion) {
    listaAutocompletado.innerHTML = '';
    indiceSeleccionado = -1;

    if (!jugadores || jugadores.length === 0) {
        listaAutocompletado.classList.add('hidden');
        return;
    }

    var i;
    for (i = 0; i < jugadores.length; i++) {
        var li = document.createElement('li');
        li.textContent = jugadores[i].name + ' — ' + jugadores[i].club + ' (' + jugadores[i].nationality + ')';
        li.setAttribute('data-index', i);

        (function(jugadorActual) {
            li.addEventListener('mousedown', function(e) {
                e.preventDefault();
                callbackSeleccion(jugadorActual);
                listaAutocompletado.classList.add('hidden');
            });
        })(jugadores[i]);

        listaAutocompletado.appendChild(li);
    }

    listaAutocompletado.classList.remove('hidden');
}

function resaltarSugerencia(items) {
    var i;
    for (i = 0; i < items.length; i++) {
        if (i === indiceSeleccionado) {
            items[i].style.backgroundColor = '#22c55e';
            items[i].style.color = '#ffffff';
        } else {
            items[i].style.backgroundColor = '';
            items[i].style.color = '';
        }
    }
}

function ocultarSugerencias() {
    listaAutocompletado.classList.add('hidden');
    indiceSeleccionado = -1;
}

function agregarFilaIntento(intento, secreto, dificultad) {
    var fila = document.createElement('div');
    fila.style.display = 'flex';
    fila.style.gap = '8px';
    fila.style.marginTop = '10px';
    fila.style.justifyContent = 'center';
    fila.style.flexWrap = 'wrap';

    var crearTarjeta = function(titulo, valor, esCorrecto, indicadorFlecha) {
        var card = document.createElement('div');
        card.style.display = 'flex';
        card.style.flexDirection = 'column';
        card.style.alignItems = 'center';
        card.style.justifyContent = 'center';
        card.style.width = '95px';
        card.style.padding = '8px';
        card.style.borderRadius = '6px';
        card.style.backgroundColor = esCorrecto ? '#2e7d32' : '#c62828';
        card.style.color = '#ffffff';

        var t = document.createElement('span');
        t.style.fontSize = '11px';
        t.style.opacity = '0.85';
        t.textContent = titulo;

        var v = document.createElement('strong');
        v.style.fontSize = '13px';
        v.style.marginTop = '4px';
        v.style.textAlign = 'center';
        v.textContent = valor + (indicadorFlecha ? ' ' + indicadorFlecha : '');

        card.appendChild(t);
        card.appendChild(v);
        return card;
    };

    var obtenerFlecha = function(valIntento, valSecreto) {
        if (valIntento === valSecreto) return '';
        return valSecreto > valIntento ? '↑' : '↓';
    };

    fila.appendChild(crearTarjeta('Jugador', intento.name, intento.name === secreto.name, ''));
    fila.appendChild(crearTarjeta('Nación', intento.nationality, intento.nationality === secreto.nationality, ''));
    
    if (dificultad !== 'dificil') {
        fila.appendChild(crearTarjeta('Club', intento.club, intento.club === secreto.club, ''));
    }
    
    fila.appendChild(crearTarjeta('Posición', intento.position, intento.position === secreto.position, ''));
    fila.appendChild(crearTarjeta('Edad', intento.age, intento.age === secreto.age, obtenerFlecha(intento.age, secreto.age)));
    fila.appendChild(crearTarjeta('Overall', intento.overall, intento.overall === secreto.overall, obtenerFlecha(intento.overall, secreto.overall)));
    fila.appendChild(crearTarjeta('Altura', intento.heightCm + 'cm', intento.heightCm === secreto.heightCm, obtenerFlecha(intento.heightCm, secreto.heightCm)));

    tableroIntentos.appendChild(fila);
}

function renderizarHistorial(partidas) {
    historialLista.innerHTML = '';

    if (partidas.length === 0) {
        historialLista.innerHTML = '<p style="text-align:center; padding:10px;">No hay partidas registradas aún.</p>';
        return;
    }

    var i;
    for (i = 0; i < partidas.length; i++) {
        var item = document.createElement('div');
        item.className = 'historial-item';
        var p = partidas[i];
        item.innerHTML = '<strong>' + p.jugadorHumano + '</strong> - ' +
            (p.resultado === 'GANÓ' ? '<span style="color:#22c55e;">GANÓ</span>' : '<span style="color:#f44336;">PERDIÓ</span>') +
            ' | Intentos: ' + p.intentos + ' | Puntaje: ' + p.puntaje + ' pts | Tiempo: ' + p.duracion + ' | Fecha: ' + p.fecha;
        historialLista.appendChild(item);
    }
}

if (btnHistorial) {
    btnHistorial.addEventListener('click', function() {
        var historial = JSON.parse(localStorage.getItem('futbolle_historial') || '[]');
        renderizarHistorial(historial);
        modalHistorial.classList.remove('hidden');
    });
}

if (btnCerrarHistorial) {
    btnCerrarHistorial.addEventListener('click', function() {
        modalHistorial.classList.add('hidden');
    });
}

if (btnTema) {
    btnTema.addEventListener('click', function() {
        if (document.body.classList.contains('dark-mode')) {
            document.body.classList.remove('dark-mode');
            document.body.classList.add('light-mode');
            btnTema.textContent = '🌙 Modo Oscuro';
        } else {
            document.body.classList.remove('light-mode');
            document.body.classList.add('dark-mode');
            btnTema.textContent = '☀️ Modo Claro';
        }
    });
}

if (btnCerrarModal) {
    btnCerrarModal.addEventListener('click', ocultarModalAviso);
}