const db = require('../db/database');

// Crea una nueva cita
function crearCita(clienteId, servicioId, fecha, horaInicio, horaFin) {
  const stmt = db.prepare(`
    INSERT INTO citas (cliente_id, servicio_id, fecha, hora_inicio, hora_fin, estado)
    VALUES (?, ?, ?, ?, ?, 'pendiente')
  `);
  const info = stmt.run(clienteId, servicioId, fecha, horaInicio, horaFin);
  return info.lastInsertRowid;
}

// Obtiene todas las citas de un día específico (no canceladas)
function obtenerCitasPorFecha(fecha) {
  return db.prepare(`
    SELECT citas.*, clientes.nombre AS cliente_nombre, servicios.nombre AS servicio_nombre
    FROM citas
    JOIN clientes ON citas.cliente_id = clientes.id
    JOIN servicios ON citas.servicio_id = servicios.id
    WHERE citas.fecha = ? AND citas.estado != 'cancelada'
    ORDER BY citas.hora_inicio
  `).all(fecha);
}

// Cambia el estado de una cita (ej: cancelarla o marcarla como completada)
function cambiarEstadoCita(citaId, nuevoEstado) {
  db.prepare('UPDATE citas SET estado = ? WHERE id = ?').run(nuevoEstado, citaId);
}

// Elimina una cita por completo
function eliminarCita(citaId) {
  db.prepare('DELETE FROM citas WHERE id = ?').run(citaId);
}

module.exports = {
  crearCita,
  obtenerCitasPorFecha,
  cambiarEstadoCita,
  eliminarCita,
};