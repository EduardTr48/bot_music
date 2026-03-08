const { readdirSync } = require('fs');
const path = require('path');

/**
 * Carga todos los archivos de eventos (Discord y DisTube)
 * @param {import('discord.js').Client} client
 */
function loadEvents(client) {
  // ─── Eventos de Discord ────────────────────────────────────────────────────
  const eventsPath = path.join(__dirname, '..', 'events');
  const eventFiles = readdirSync(eventsPath).filter((f) => f.endsWith('.js'));

  let loaded = 0;
  for (const file of eventFiles) {
    const event = require(path.join(eventsPath, file));
    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args, client));
    } else {
      client.on(event.name, (...args) => event.execute(...args, client));
    }
    loaded++;
  }

  // ─── Eventos de DisTube ────────────────────────────────────────────────────
  const distubePath = path.join(__dirname, '..', 'events', 'distube');
  const disTubeFiles = readdirSync(distubePath).filter((f) => f.endsWith('.js'));

  for (const file of disTubeFiles) {
    const event = require(path.join(distubePath, file));
    client.distube.on(event.name, (...args) => event.execute(...args, client));
    loaded++;
  }

  console.log(`✅ ${loaded} evento(s) cargado(s).`);
}

module.exports = { loadEvents };
