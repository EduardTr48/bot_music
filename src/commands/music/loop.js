const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { requireVoiceChannel } = require('../../utils/helpers');
const { RepeatMode } = require('distube');

const MODES = {
  off: { value: RepeatMode.DISABLED, label: '➡️ Repetición desactivada' },
  song: { value: RepeatMode.SONG, label: '🔂 Repitiendo canción actual' },
  queue: { value: RepeatMode.QUEUE, label: '🔁 Repitiendo la cola entera' },
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('loop')
    .setDescription('Cambia el modo de repetición')
    .addStringOption((opt) =>
      opt
        .setName('modo')
        .setDescription('Modo de repetición')
        .setRequired(true)
        .addChoices(
          { name: '❌ Desactivado', value: 'off' },
          { name: '🔂 Canción actual', value: 'song' },
          { name: '🔁 Cola completa', value: 'queue' }
        )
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

    const key = interaction.options.getString('modo');
    const mode = MODES[key];

    queue.setRepeatMode(mode.value);

    await interaction.reply({
      embeds: [new EmbedBuilder().setColor(0x5865f2).setDescription(`${mode.label}`)],
    });
  },
};
