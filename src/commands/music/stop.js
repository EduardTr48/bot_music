const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('stop')
    .setDescription('Detiene la música y limpia la cola'),

  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);

    if (!queue) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription('❌ No hay nada reproduciéndose.')],
        ephemeral: true,
      });
    }

    if (!interaction.member?.voice?.channel) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription('❌ Debes estar en un canal de voz.')],
        ephemeral: true,
      });
    }

    await queue.stop();

    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xed4245)
          .setDescription('⏹️ Música detenida y cola limpiada.'),
      ],
    });
  },
};
