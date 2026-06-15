const express = require('express');
const router = express.Router();
const { obtenerTodosLosClientes } = require('../models/clientes');

router.get('/', (req, res) => {
  res.json(obtenerTodosLosClientes());
});

module.exports = router;