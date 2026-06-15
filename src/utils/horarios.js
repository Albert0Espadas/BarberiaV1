const { obtenerCitasPorFecha } = require('../models/citas');

const HORA_APERTURA = '09:00';
const HORA_CIERRE = '19:00';
const INTERVALO_MINUTOS = 30; // cada cuánto se pueden ofrecer turnos

function horaAMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

function minutosAHora(minutos) {
  const h = Math.floor(minutos / 60).toString().padStart(2, '0');
  const m = (minutos % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

// Devuelve los horarios libres para un día y duración de servicio dados
function obtenerHorariosDisponibles(fecha, duracionMinutos) {
  const apertura = horaAMinutos(HORA_APERTURA);
  const cierre = horaAMinutos(HORA_CIERRE);

  const citasDelDia = obtenerCitasPorFecha(fecha);
  const ocupados = citasDelDia.map(c => ({
    inicio: horaAMinutos(c.hora_inicio),
    fin: horaAMinutos(c.hora_fin),
  }));

  const disponibles = [];

  for (let inicio = apertura; inicio + duracionMinutos <= cierre; inicio += INTERVALO_MINUTOS) {
    const fin = inicio + duracionMinutos;

    // ¿Este horario se cruza con alguna cita ya existente?
    const seCruza = ocupados.some(o => inicio < o.fin && fin > o.inicio);

    if (!seCruza) {
      disponibles.push({
        hora_inicio: minutosAHora(inicio),
        hora_fin: minutosAHora(fin),
      });
    }
  }

  return disponibles;
}

module.exports = { obtenerHorariosDisponibles, HORA_APERTURA, HORA_CIERRE };