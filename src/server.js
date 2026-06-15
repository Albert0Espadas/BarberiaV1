const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

const citasRoutes = require('./routes/citas.routes');
const clientesRoutes = require('./routes/clientes.routes');
const serviciosRoutes = require('./routes/servicios.routes');
const { iniciarBot } = require('./bot/whatsapp');

// Permite que el servidor entienda JSON en las peticiones
app.use(express.json());

// Sirve los archivos de la carpeta "public" (frontend)
app.use(express.static(path.join(__dirname, '..', 'public')));

// Ruta de prueba
app.get('/api/ping', (req, res) => {
  res.json({ mensaje: 'Servidor funcionando correctamente' });
});

app.use('/api/citas', citasRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/servicios', serviciosRoutes);

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

iniciarBot();