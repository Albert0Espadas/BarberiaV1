const inputFecha = document.getElementById('fecha');
const cuerpoCitas = document.getElementById('cuerpo-citas');
const selectServicio = document.getElementById('servicio');
const selectHorario = document.getElementById('horario');
const formCita = document.getElementById('form-cita');

// Fecha de hoy por defecto
inputFecha.value = new Date().toISOString().split('T')[0];

async function cargarServicios() {
  const res = await fetch('/api/servicios');
  const servicios = await res.json();
  selectServicio.innerHTML = servicios.map(s =>
    `<option value="${s.id}">${s.nombre} - $${s.precio}</option>`
  ).join('');
}

async function cargarCitas() {
  const fecha = inputFecha.value;
  const res = await fetch(`/api/citas?fecha=${fecha}`);
  const citas = await res.json();

  cuerpoCitas.innerHTML = citas.map(c => `
    <tr>
      <td>${c.hora_inicio} - ${c.hora_fin}</td>
      <td>${c.cliente_nombre}</td>
      <td>${c.servicio_nombre}</td>
      <td>${c.estado}</td>
      <td>
        <button onclick="completarCita(${c.id})">Completar</button>
        <button onclick="cancelarCita(${c.id})">Cancelar</button>
      </td>
    </tr>
  `).join('');
}

async function cargarHorariosDisponibles() {
  const fecha = inputFecha.value;
  const servicioId = selectServicio.value;
  if (!fecha || !servicioId) return;

  const res = await fetch(`/api/citas/disponibles?fecha=${fecha}&servicio_id=${servicioId}`);
  const horarios = await res.json();

  selectHorario.innerHTML = horarios.map(h =>
    `<option value="${h.hora_inicio}|${h.hora_fin}">${h.hora_inicio} - ${h.hora_fin}</option>`
  ).join('');
}

async function completarCita(id) {
  await fetch(`/api/citas/${id}/estado`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ estado: 'completada' })
  });
  cargarCitas();
}

async function cancelarCita(id) {
  if (!confirm('¿Cancelar esta cita?')) return;
  await fetch(`/api/citas/${id}/estado`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ estado: 'cancelada' })
  });
  cargarCitas();
  cargarHorariosDisponibles();
}

formCita.addEventListener('submit', async (e) => {
  e.preventDefault();
  const [horaInicio, horaFin] = selectHorario.value.split('|');

  await fetch('/api/citas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nombre: document.getElementById('nombre').value,
      telefono: document.getElementById('telefono').value,
      servicio_id: selectServicio.value,
      fecha: inputFecha.value,
      hora_inicio: horaInicio,
      hora_fin: horaFin
    })
  });

  formCita.reset();
  cargarCitas();
  cargarHorariosDisponibles();
});

inputFecha.addEventListener('change', () => {
  cargarCitas();
  cargarHorariosDisponibles();
});

selectServicio.addEventListener('change', cargarHorariosDisponibles);

// Inicialización
(async () => {
  await cargarServicios();
  await cargarCitas();
  await cargarHorariosDisponibles();
})();