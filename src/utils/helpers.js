/**
 * Genera una barra de progreso visual
 * @param {number} current  Segundos actuales
 * @param {number} total    Duración total en segundos
 * @param {number} size     Longitud de la barra
 * @returns {string}
 */
function buildProgressBar(current, total, size = 20) {
  if (!total) return `\`[${'▬'.repeat(size)}]\``;
  const progress = Math.round((current / total) * size);
  const filled = '▬'.repeat(Math.max(0, progress));
  const empty = '▬'.repeat(Math.max(0, size - progress));
  return `\`[${filled}🔘${empty}]\``;
}

/**
 * Formatea segundos a mm:ss
 * @param {number} seconds
 * @returns {string}
 */
function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = String(Math.floor(seconds % 60)).padStart(2, '0');
  return `${m}:${s}`;
}

/**
 * Convierte "m:ss", "h:mm:ss" o "ss" a segundos totales.
 * Devuelve null si el formato no es válido.
 * @param {string} str
 * @returns {number|null}
 */
function parseTime(str) {
  if (!str || !str.trim()) return null;
  const parts = str.split(':').map(Number);
  if (parts.some(isNaN)) return null;
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
}

/**
 * Verifica si el miembro de la interacción está en un canal de voz.
 * Responde con un embed de error y retorna false si no lo está.
 * @param {import('discord.js').CommandInteraction} interaction
 * @returns {Promise<boolean>}
 */
async function requireVoiceChannel(interaction) {
  const { EmbedBuilder } = require('discord.js');
  if (!interaction.member?.voice?.channel) {
    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xed4245)
          .setDescription('❌ Debes estar en un canal de voz para usar este comando.'),
      ],
      ephemeral: true,
    });
    return false;
  }
  return true;
}

/**
 * Elimina los parámetros de playlist (&list=, &index=) de una URL de YouTube.
 * Esto evita que yt-dlp intente procesar toda la playlist cuando solo
 * se necesita obtener el stream de un video individual.
 * @param {string} url
 * @returns {string}
 */
function cleanPlaylistParams(url) {
  try {
    const u = new URL(url);
    u.searchParams.delete('list');
    u.searchParams.delete('index');
    return u.toString();
  } catch {
    return url;
  }
}

module.exports = { buildProgressBar, formatTime, parseTime, requireVoiceChannel, cleanPlaylistParams };
