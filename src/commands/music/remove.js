const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { requireVoiceChannel } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('remove')
    .setDescription('Elimina una canción de la cola por su posición')
    .addIntegerOption((opt) =>
      opt
        .setName('posición')
        .setDescription('Número de posición en la cola (usa /queue para verla)')
        .setMinValue(1)
        .setRequired(true)
    ),

  async execute(interaction, client) {
    if (!(await requireVoiceChannel(interaction))) return;

    const queue = client.distube.getQueue(interaction.guildId);

    if (!queue || queue.songs.length <= 1) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription('❌ No hay canciones en cola (la canción actual no puede eliminarse, usa `/skip`).')],
        ephemeral: true,
      });
    }

    const pos = interaction.options.getInteger('posición');

    // pos 1 = primer canción en espera (queue.songs[1])
    if (pos >= queue.songs.length) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription(`❌ La posición ${pos} no existe. La cola tiene ${queue.songs.length - 1} canción(es) en espera.`)],
        ephemeral: true,
      });
    }

    const removed = queue.songs[pos];
    queue.songs.splice(pos, 1);

    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xed4245)
          .setDescription(`🗑️ Eliminada de la cola: **${removed.name}**`),
      ],
    });
  },
};
