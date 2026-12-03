'use strict';

// Endpoints provistos por la cátedra de la UAI
var URL_BASE_API = 'https://futbolle-daw-uai-2026.onrender.com/api/players';

function obtenerJugadorAleatorio(callbackExito, callbackError) {
    fetch(URL_BASE_API + '/random')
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
            callbackError(error.message);
        });
}

function buscarJugadoresPorNombre(consulta, callbackExito, callbackError) {
    if (consulta.length < 2) {
        callbackExito([]);
        return;
    }

    var url = URL_BASE_API + '/search?q=' + encodeURIComponent(consulta) + '&limit=8';

    fetch(url)
        .then(function(respuesta) {
            if (!respuesta.ok) {
                throw new Error('Error al buscar jugadores');
            }
            return respuesta.json();
        })
        .then(function(datos) {
            callbackExito(datos);
        })
        .catch(function(error) {
            callbackError(error.message);
        });
}