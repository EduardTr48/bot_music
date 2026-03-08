const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('skip')
    .setDescription('Salta la canción actual'),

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

    const skipped = queue.songs[0];
    await queue.skip();

    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x5865f2)
          .setDescription(`⏭️ Saltado: **${skipped.name}**`),
      ],
    });
  },
};
