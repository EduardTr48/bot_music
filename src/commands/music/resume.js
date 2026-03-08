const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { requireVoiceChannel } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('resume')
    .setDescription('Reanuda la reproducción'),

  async execute(interaction, client) {
    if (!(await requireVoiceChannel(interaction))) return;

    const queue = client.distube.getQueue(interaction.guildId);

    if (!queue) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription('❌ No hay nada en la cola.')],
        ephemeral: true,
      });
    }
    if (!queue.paused) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xfee75c).setDescription('⚠️ La música no está pausada.')],
        ephemeral: true,
      });
    }

    queue.resume();
    await interaction.reply({
      embeds: [new EmbedBuilder().setColor(0x57f287).setDescription('▶️ Música reanudada.')],
    });
  },
};
