const { obtenerTodosLosServicios, obtenerServicioPorId } = require('../models/servicios');
const { obtenerClientePorTelefono, crearCliente } = require('../models/clientes');
const { crearCita } = require('../models/citas');
const { obtenerHorariosDisponibles } = require('../utils/horarios');

// Guarda el estado de la conversación de cada número (en memoria)
const estados = new Map();

function obtenerEstado(telefono) {
  if (!estados.has(telefono)) {
    estados.set(telefono, { paso: 'inicio' });
  }
  return estados.get(telefono);
}

function reiniciarEstado(telefono) {
  estados.set(telefono, { paso: 'inicio' });
}

// Convierte "hoy", "mañana" o "DD/MM" a formato YYYY-MM-DD
function parsearFecha(texto) {
  const hoy = new Date();
  texto = texto.trim().toLowerCase();

  if (texto === 'hoy') return formatearFecha(hoy);
  if (texto === 'mañana' || texto === 'manana') {
    const m = new Date(hoy);
    m.setDate(m.getDate() + 1);
    return formatearFecha(m);
  }

  const match = texto.match(/^(\d{1,2})\/(\d{1,2})$/);
  if (match) {
    const dia = parseInt(match[1]);
    const mes = parseInt(match[2]) - 1;
    const fecha = new Date(hoy.getFullYear(), mes, dia);
    if (fecha < hoy) fecha.setFullYear(fecha.getFullYear() + 1);
    return formatearFecha(fecha);
  }

  return null;
}

function formatearFecha(fecha) {
  const y = fecha.getFullYear();
  const m = (fecha.getMonth() + 1).toString().padStart(2, '0');
  const d = fecha.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function procesarMensaje(telefono, texto) {
  texto = texto.trim();
  const estado = obtenerEstado(telefono);

  if (texto.toLowerCase() === 'cancelar') {
    reiniciarEstado(telefono);
    return 'Listo, cancelé el proceso. Escribe cualquier cosa para empezar de nuevo.';
  }

  switch (estado.paso) {
    case 'inicio': {
      const servicios = obtenerTodosLosServicios();
      estado.servicios = servicios;
      estado.paso = 'esperando_servicio';

      let mensaje = '¡Hola! 👋 Bienvenido a la Barbería. ¿Qué servicio deseas agendar?\n\n';
      servicios.forEach((s, i) => {
        mensaje += `${i + 1}. ${s.nombre} - $${s.precio} (${s.duracion_minutos} min)\n`;
      });
      mensaje += '\nResponde con el número del servicio.';
      return mensaje;
    }

    case 'esperando_servicio': {
      const indice = parseInt(texto) - 1;
      const servicios = estado.servicios || obtenerTodosLosServicios();

      if (isNaN(indice) || indice < 0 || indice >= servicios.length) {
        return 'No entendí esa opción. Responde con el número del servicio que quieres agendar.';
      }

      estado.servicioId = servicios[indice].id;
      estado.servicioNombre = servicios[indice].nombre;
      estado.paso = 'esperando_fecha';

      return `Elegiste *${servicios[indice].nombre}*. ¿Para qué día? Escribe "hoy", "mañana" o una fecha como 25/12.`;
    }

    case 'esperando_fecha': {
      const fecha = parsearFecha(texto);
      if (!fecha) {
        return 'No entendí la fecha. Escribe "hoy", "mañana" o un formato como 25/12.';
      }

      const servicio = obtenerServicioPorId(estado.servicioId);
      const horarios = obtenerHorariosDisponibles(fecha, servicio.duracion_minutos);

      if (horarios.length === 0) {
        return 'Lo siento, no hay horarios disponibles ese día. ¿Otra fecha? (o escribe "cancelar")';
      }

      estado.fecha = fecha;
      estado.horarios = horarios.slice(0, 8);
      estado.paso = 'esperando_horario';

      let mensaje = `Horarios disponibles para el ${fecha}:\n\n`;
      estado.horarios.forEach((h, i) => {
        mensaje += `${i + 1}. ${h.hora_inicio} - ${h.hora_fin}\n`;
      });
      mensaje += '\nResponde con el número del horario que prefieras.';
      return mensaje;
    }

    case 'esperando_horario': {
      const indice = parseInt(texto) - 1;

      if (isNaN(indice) || indice < 0 || indice >= estado.horarios.length) {
        return 'No entendí esa opción. Responde con el número del horario que prefieras.';
      }

      estado.horarioElegido = estado.horarios[indice];

      const clienteExistente = obtenerClientePorTelefono(telefono);
      if (clienteExistente) {
        return confirmarCita(telefono, estado, clienteExistente.nombre);
      }

      estado.paso = 'esperando_nombre';
      return 'Por último, ¿cuál es tu nombre completo?';
    }

    case 'esperando_nombre': {
      if (texto.length < 2) {
        return 'Por favor escribe tu nombre completo.';
      }
      return confirmarCita(telefono, estado, texto);
    }

    default: {
      reiniciarEstado(telefono);
      return 'Escribe cualquier cosa para empezar a agendar tu cita.';
    }
  }
}

function confirmarCita(telefono, estado, nombre) {
  const cliente = obtenerClientePorTelefono(telefono);
  const clienteId = cliente ? cliente.id : crearCliente(nombre, telefono);

  crearCita(
    clienteId,
    estado.servicioId,
    estado.fecha,
    estado.horarioElegido.hora_inicio,
    estado.horarioElegido.hora_fin
  );

  const respuesta = `✅ ¡Listo, ${nombre}! Tu cita quedó agendada:\n\n` +
    `Servicio: ${estado.servicioNombre}\n` +
    `Fecha: ${estado.fecha}\n` +
    `Hora: ${estado.horarioElegido.hora_inicio} - ${estado.horarioElegido.hora_fin}\n\n` +
    `Te esperamos. ¡Gracias! 💈`;

  reiniciarEstado(telefono);
  return respuesta;
}

module.exports = { procesarMensaje };