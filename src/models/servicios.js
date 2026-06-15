const db = require('../db/database');

function obtenerTodosLosServicios() {
  return db.prepare('SELECT * FROM servicios').all();
}

function crearServicio(nombre, precio, duracionMinutos) {
  const stmt = db.prepare(
    'INSERT INTO servicios (nombre, precio, duracion_minutos) VALUES (?, ?, ?)'
  );
  const info = stmt.run(nombre, precio, duracionMinutos);
  return info.lastInsertRowid;
}

function obtenerServicioPorId(id) {
  return db.prepare('SELECT * FROM servicios WHERE id = ?').get(id);
}

module.exports = {
  obtenerTodosLosServicios,
  crearServicio,
    obtenerTodosLosServicios,
  crearServicio,
  obtenerServicioPorId, // agrégalo aquí también
};

