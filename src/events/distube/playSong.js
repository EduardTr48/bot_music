const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'playSong',
  execute(queue, song) {
    const channel = queue.textChannel;
    if (!channel) return;

    // Calcular barra de progreso vacía al inicio
    const bar = '▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬';

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setAuthor({ name: '🎵 Reproduciendo ahora' })
      .setTitle(song.name)
      .setURL(song.url)
      .setThumbnail(song.thumbnail)
      .addFields(
        { name: '⏱️ Duración', value: song.formattedDuration, inline: true },
        { name: '👤 Pedido por', value: song.user?.toString() ?? 'Desconocido', inline: true },
        { name: '🔊 Volumen', value: `${queue.volume}%`, inline: true },
        { name: '▶️ Progreso', value: `\`[🔘${bar}] 0:00 / ${song.formattedDuration}\`` }
      )
      .setFooter({ text: `Cola: ${queue.songs.length} canción(es)` });

    channel.send({ embeds: [embed] });
  },
};
