require('dotenv').config();
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const { DisTube } = require('distube');
const { YouTubePlugin } = require('@distube/youtube');
const { YtDlpPlugin } = require('@distube/yt-dlp');
const { loadCommands } = require('./handlers/commands');
const { loadEvents } = require('./handlers/events');
const { cleanPlaylistParams } = require('./utils/helpers');

async function main() {
  // ─── Pre-inicializar libsodium ────────────────────────────────────────────────
  const sodium = require('libsodium-wrappers');
  await sodium.ready;
  console.log('✅ libsodium listo');

  // ─── Cliente de Discord ───────────────────────────────────────────────────────
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildVoiceStates,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
    ],
  });

  // ─── Colección de comandos ────────────────────────────────────────────────────
  client.commands = new Collection();

  const ytPlugin = new YouTubePlugin();
  const ytdlpPlugin = new YtDlpPlugin({ update: false });

  // Magia negra: Obligamos al YouTubePlugin a usar el extractor de yt-dlp
  // para saltarnos el bloqueo 403 de YouTube al descargar el audio.
  // Además, eliminamos los parámetros de playlist (&list=, &index=) de la URL
  // para que yt-dlp procese solo el video individual y no toda la playlist.
  ytPlugin.getStreamURL = async (song) => {
    if (!song.url) throw new Error("No URL found to extract stream");
    return ytdlpPlugin.getStreamURL({ url: cleanPlaylistParams(song.url) });
  };

  // ─── DisTube ─────────────────────────────────────────────────────────────────
  client.distube = new DisTube(client, {
    plugins: [
      ytPlugin,
      ytdlpPlugin
    ],
    emitNewSongOnly: true,
  });

  // ─── Aumentar el límite de listeners para evitar warnings ────────────────────
  client.distube.setMaxListeners(20);

  // ─── Debug de DisTube ────────────────────────────────────────────────────────
  client.distube.on('debug', (msg) => console.log('[DisTube Debug]', msg));

  // ─── Cargar handlers (incluye events/distube/error.js) ───────────────────────
  loadCommands(client);
  loadEvents(client);

  // ─── Login ───────────────────────────────────────────────────────────────────
  client.login(process.env.DISCORD_TOKEN);
}

main().catch(console.error);
