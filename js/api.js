'use strict';

var BASE_URL = 'https://futbolle-daw-uai-2026.onrender.com/api/players';

function obtenerJugadorAleatorio(callbackExito, callbackError) {
    fetch(BASE_URL + '/random')
        .then(function(respuesta) {
            if (!respuesta.ok) {
                throw new Error('Error en la respuesta del servidor');
            }
            return respuesta.json();
        })
        .then(function(datos) {
            callbackExito(datos);
        })
        .catch(function(error) {
            callbackError(error.message || 'Error al conectar con la API');
        });
}

function buscarJugadoresPorNombre(termino, callbackExito, callbackError) {
    if (!termino || termino.trim() === '') {
        callbackExito([]);
        return;
    }

    fetch(BASE_URL + '/search?q=' + encodeURIComponent(termino.trim()))
        .then(function(respuesta) {
            if (!respuesta.ok) {
                throw new Error('Error en la búsqueda');
            }
            return respuesta.json();
        })
        .then(function(datos) {
            callbackExito(datos);
        })
        .catch(function(error) {
            callbackError(error.message || 'Error en la búsqueda');
        });
}