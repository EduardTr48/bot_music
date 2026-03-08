const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'addList',
  execute(queue, playlist) {
    const channel = queue.textChannel;
    if (!channel) return;

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setAuthor({ name: '📋 Playlist añadida a la cola' })
      .setTitle(playlist.name)
      .setURL(playlist.url)
      .setThumbnail(playlist.thumbnail)
      .addFields(
        { name: '🎵 Canciones', value: `${playlist.songs.length}`, inline: true },
        { name: '⏱️ Duración total', value: playlist.formattedDuration, inline: true }
      );

    channel.send({ embeds: [embed] });
  },
};
