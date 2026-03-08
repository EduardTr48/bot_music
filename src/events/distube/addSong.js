const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'addSong',
  execute(queue, song) {
    const channel = queue.textChannel;
    if (!channel) return;

    const embed = new EmbedBuilder()
      .setColor(0x57f287)
      .setAuthor({ name: '✅ Añadida a la cola' })
      .setTitle(song.name)
      .setURL(song.url)
      .setThumbnail(song.thumbnail)
      .addFields(
        { name: '⏱️ Duración', value: song.formattedDuration, inline: true },
        { name: '📋 Posición', value: `#${queue.songs.length}`, inline: true }
      );

    channel.send({ embeds: [embed] });
  },
};
