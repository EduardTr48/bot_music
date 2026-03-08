const { readdirSync } = require('fs');
const path = require('path');

/**
 * Carga todos los archivos de comandos en `client.commands`
 * @param {import('discord.js').Client} client
 */
function loadCommands(client) {
  const commandsPath = path.join(__dirname, '..', 'commands');
  const commandFolders = readdirSync(commandsPath);

  let loaded = 0;
  for (const folder of commandFolders) {
    const folderPath = path.join(commandsPath, folder);
    const commandFiles = readdirSync(folderPath).filter((f) => f.endsWith('.js'));

    for (const file of commandFiles) {
      const command = require(path.join(folderPath, file));
      if (command.data && command.execute) {
        client.commands.set(command.data.name, command);
        loaded++;
      } else {
        console.warn(`⚠️  El comando ${file} no tiene 'data' o 'execute'.`);
      }
    }
  }
  console.log(`✅ ${loaded} comando(s) cargado(s).`);
}

module.exports = { loadCommands };
