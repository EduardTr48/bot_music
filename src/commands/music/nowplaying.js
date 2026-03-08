const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { buildProgressBar, formatTime } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('nowplaying')
    .setDescription('Muestra la canción que se está reproduciendo ahora'),

  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);

    if (!queue || !queue.songs.length) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription('❌ No hay nada reproduciéndose.')],
        ephemeral: true,
      });
    }

    const song = queue.songs[0];
    const current = queue.currentTime;
    const total = song.duration;

    const bar = buildProgressBar(current, total);
    const timeText = `${formatTime(current)} / ${song.formattedDuration}`;

    const loopMap = { 0: 'Desactivado', 1: '🔂 Canción', 2: '🔁 Cola' };

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setAuthor({ name: '🎵 Reproduciendo ahora' })
      .setTitle(song.name)
      .setURL(song.url)
      .setThumbnail(song.thumbnail)
      .addFields(
        { name: '▶️ Progreso', value: `${bar}\n\`${timeText}\`` },
        { name: '⏱️ Duración', value: song.formattedDuration, inline: true },
        { name: '🔊 Volumen', value: `${queue.volume}%`, inline: true },
        { name: '🔁 Bucle', value: loopMap[queue.repeatMode] ?? 'Desactivado', inline: true },
        { name: '👤 Pedido por', value: song.user?.toString() ?? 'Desconocido', inline: true }
      );

    await interaction.reply({ embeds: [embed] });
  },
};
