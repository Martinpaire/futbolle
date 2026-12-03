'use strict';

var formContacto = document.getElementById('form-contacto');
var inputNombre = document.getElementById('contacto-nombre');
var inputEmail = document.getElementById('contacto-email');
var inputMensaje = document.getElementById('contacto-mensaje');

function esAlfanumerico(texto) {
    var regex = /^[a-zA-Z0-9\s]+$/;
    return regex.test(texto);
}

function esEmailValido(email) {
    var regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function validarFormulario(evento) {
    evento.preventDefault();
    
    if (!formContacto) return;

    var nombre = inputNombre.value.trim();
    var email = inputEmail.value.trim();
    var mensaje = inputMensaje.value.trim();

    if (nombre === '' || !esAlfanumerico(nombre)) {
        mostrarModalAviso('Error de Validación', 'El nombre debe ser alfanumérico y no estar vacío.');
        return;
    }

    if (email === '' || !esEmailValido(email)) {
        mostrarModalAviso('Error de Validación', 'Ingrese un correo electrónico válido.');
        return;
    }

    if (mensaje.length <= 5) {
        mostrarModalAviso('Error de Validación', 'El mensaje debe tener más de 5 caracteres.');
        return;
    }

    var mailtoUrl = 'mailto:Tomas.ariaskarle@uai.edu.ar' +
        '?subject=' + encodeURIComponent('Consulta Futbolle - ' + nombre) +
        '&body=' + encodeURIComponent('Nombre: ' + nombre + '\nEmail: ' + email + '\n\nMensaje:\n' + mensaje);

    window.location.href = mailtoUrl;
}

if (formContacto) {
    formContacto.addEventListener('submit', validarFormulario);
}