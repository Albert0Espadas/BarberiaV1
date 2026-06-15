const express = require('express');
const router = express.Router();

const { crearCita, obtenerCitasPorFecha, cambiarEstadoCita, eliminarCita } = require('../models/citas');
const { obtenerServicioPorId } = require('../models/servicios');
const { obtenerClientePorTelefono, crearCliente } = require('../models/clientes');
const { obtenerHorariosDisponibles } = require('../utils/horarios');

// GET /api/citas?fecha=2026-06-15  -> citas agendadas ese día
router.get('/', (req, res) => {
  const { fecha } = req.query;
  if (!fecha) return res.status(400).json({ error: 'Falta el parámetro fecha' });
  res.json(obtenerCitasPorFecha(fecha));
});

// GET /api/citas/disponibles?fecha=2026-06-15&servicio_id=1 -> horarios libres
router.get('/disponibles', (req, res) => {
  const { fecha, servicio_id } = req.query;
  if (!fecha || !servicio_id) {
    return res.status(400).json({ error: 'Faltan parámetros fecha o servicio_id' });
  }
  const servicio = obtenerServicioPorId(servicio_id);
  if (!servicio) return res.status(404).json({ error: 'Servicio no encontrado' });

  res.json(obtenerHorariosDisponibles(fecha, servicio.duracion_minutos));
});

// POST /api/citas -> crear una nueva cita
router.post('/', (req, res) => {
  const { nombre, telefono, servicio_id, fecha, hora_inicio, hora_fin } = req.body;

  if (!nombre || !telefono || !servicio_id || !fecha || !hora_inicio || !hora_fin) {
    return res.status(400).json({ error: 'Faltan datos requeridos' });
  }

  let cliente = obtenerClientePorTelefono(telefono);
  const clienteId = cliente ? cliente.id : crearCliente(nombre, telefono);

  const citaId = crearCita(clienteId, servicio_id, fecha, hora_inicio, hora_fin);
  res.status(201).json({ id: citaId });
});

// PUT /api/citas/:id/estado -> cambiar estado (ej: cancelar, completar)
router.put('/:id/estado', (req, res) => {
  const { estado } = req.body;
  const validos = ['pendiente', 'confirmada', 'completada', 'cancelada'];
  if (!validos.includes(estado)) return res.status(400).json({ error: 'Estado inválido' });

  cambiarEstadoCita(req.params.id, estado);
  res.json({ ok: true });
});

// DELETE /api/citas/:id -> eliminar cita por completo
router.delete('/:id', (req, res) => {
  eliminarCita(req.params.id);
  res.json({ ok: true });
});

module.exports = router;