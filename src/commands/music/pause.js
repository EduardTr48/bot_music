const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pause')
    .setDescription('Pausa la reproducción'),

  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);

    if (!queue) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription('❌ No hay nada reproduciéndose.')],
        ephemeral: true,
      });
    }
    if (queue.paused) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xfee75c).setDescription('⚠️ La música ya está pausada. Usa `/resume`.')],
        ephemeral: true,
      });
    }

    queue.pause();
    await interaction.reply({
      embeds: [new EmbedBuilder().setColor(0xfee75c).setDescription('⏸️ Música pausada.')],
    });
  },
};
