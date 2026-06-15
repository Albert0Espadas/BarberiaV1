const express = require('express');
const router = express.Router();
const { obtenerTodosLosServicios, crearServicio } = require('../models/servicios');

router.get('/', (req, res) => {
  res.json(obtenerTodosLosServicios());
});

router.post('/', (req, res) => {
  const { nombre, precio, duracion_minutos } = req.body;
  const id = crearServicio(nombre, precio, duracion_minutos);
  res.status(201).json({ id });
});

module.exports = router;