const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { requireVoiceChannel } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leave')
    .setDescription('Desconecta el bot del canal de voz y limpia la cola'),

  async execute(interaction, client) {
    if (!(await requireVoiceChannel(interaction))) return;

    const queue = client.distube.getQueue(interaction.guildId);

    if (queue) {
      await queue.stop();
    } else {
      // If there is no active queue but the bot is still in a voice channel, leave it
      const voiceConnection = client.distube.voices?.get(interaction.guildId);
      if (voiceConnection) {
        voiceConnection.leave();
      }
    }

    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x5865f2)
          .setDescription('👋 Desconectado del canal de voz.'),
      ],
    });
  },
};
