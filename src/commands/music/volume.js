const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { requireVoiceChannel } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('volume')
    .setDescription('Ajusta el volumen del bot (1-100)')
    .addIntegerOption((opt) =>
      opt
        .setName('nivel')
        .setDescription('Nivel de volumen entre 1 y 100')
        .setMinValue(1)
        .setMaxValue(100)
        .setRequired(true)
    ),

  async execute(interaction, client) {
    if (!(await requireVoiceChannel(interaction))) return;

    const queue = client.distube.getQueue(interaction.guildId);

    if (!queue) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription('❌ No hay nada reproduciéndose.')],
        ephemeral: true,
      });
    }

    const vol = interaction.options.getInteger('nivel');
    queue.setVolume(vol);

    const emoji = vol >= 70 ? '🔊' : vol >= 30 ? '🔉' : '🔈';

    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x5865f2)
          .setDescription(`${emoji} Volumen ajustado a **${vol}%**`),
      ],
    });
  },
};
