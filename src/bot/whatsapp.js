const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { procesarMensaje } = require('./conversaciones');

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: false,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  },
});

client.on('qr', (qr) => {
  console.log('Escanea este código QR con WhatsApp (Dispositivos vinculados):');
  qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
  console.log('✅ Bot de WhatsApp conectado y listo.');
});

client.on('message', async (msg) => {
  if (msg.from.endsWith('@g.us')) return; // ignorar grupos

  const telefono = msg.from.replace('@c.us', '');
  const respuesta = await procesarMensaje(telefono, msg.body);

  if (respuesta) {
    await client.sendMessage(msg.from, respuesta);
  }
});

function iniciarBot() {
  client.initialize();
}

module.exports = { iniciarBot };