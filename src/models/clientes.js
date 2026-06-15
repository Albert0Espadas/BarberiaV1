const db = require('../db/database');

function crearCliente(nombre, telefono, notas = '') {
  const stmt = db.prepare(
    'INSERT INTO clientes (nombre, telefono, notas) VALUES (?, ?, ?)'
  );
  const info = stmt.run(nombre, telefono, notas);
  return info.lastInsertRowid;
}

function obtenerClientePorTelefono(telefono) {
  return db.prepare('SELECT * FROM clientes WHERE telefono = ?').get(telefono);
}

function obtenerTodosLosClientes() {
  return db.prepare('SELECT * FROM clientes ORDER BY nombre').all();
}

module.exports = {
  crearCliente,
  obtenerClientePorTelefono,
  obtenerTodosLosClientes,
};