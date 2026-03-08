const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Muestra la latencia del bot'),

  async execute(interaction) {
    const sent = await interaction.reply({ content: '🏓 Calculando...', fetchReply: true });
    const latency = sent.createdTimestamp - interaction.createdTimestamp;
    const wsLatency = interaction.client.ws.ping;

    const color = latency < 100 ? 0x57f287 : latency < 250 ? 0xfee75c : 0xed4245;

    await interaction.editReply({
      content: null,
      embeds: [
        new EmbedBuilder()
          .setColor(color)
          .setTitle('🏓 Pong!')
          .addFields(
            { name: '⏱️ Latencia del bot', value: `\`${latency}ms\``, inline: true },
            { name: '💓 Latencia WebSocket', value: `\`${wsLatency}ms\``, inline: true }
          ),
      ],
    });
  },
};
