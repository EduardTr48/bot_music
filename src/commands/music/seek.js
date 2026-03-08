const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

/** Convierte "m:ss" o "ss" a segundos */
function parseTime(str) {
  const parts = str.split(':').map(Number);
  if (parts.some(isNaN)) return null;
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('seek')
    .setDescription('Salta a un momento específico de la canción (ej: 1:30)')
    .addStringOption((opt) =>
      opt
        .setName('tiempo')
        .setDescription('Tiempo al que saltar (formato: segundos o mm:ss o hh:mm:ss)')
        .setRequired(true)
    ),

  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);

    if (!queue) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription('❌ No hay nada reproduciéndose.')],
        ephemeral: true,
      });
    }

    const timeStr = interaction.options.getString('tiempo');
    const seconds = parseTime(timeStr);

    if (seconds === null || seconds < 0) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription('❌ Formato de tiempo inválido. Usa `ss`, `m:ss` o `h:mm:ss`.')],
        ephemeral: true,
      });
    }

    const song = queue.songs[0];
    if (seconds >= song.duration) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription(`❌ El tiempo excede la duración de la canción (\`${song.formattedDuration}\`).`)],
        ephemeral: true,
      });
    }

    await queue.seek(seconds);

    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x5865f2)
          .setDescription(`⏩ Saltando a \`${timeStr}\` en **${song.name}**`),
      ],
    });
  },
};
