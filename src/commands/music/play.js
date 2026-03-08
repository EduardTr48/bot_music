const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Reproduce una canción de YouTube (por nombre o URL)')
    .addStringOption((opt) =>
      opt
        .setName('búsqueda')
        .setDescription('Nombre de la canción o URL de YouTube / playlist')
        .setRequired(true)
    ),

  async execute(interaction, client) {
    await interaction.deferReply();

    const voiceChannel = interaction.member?.voice?.channel;
    if (!voiceChannel) {
      return interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xed4245)
            .setDescription('❌ Debes estar en un canal de voz para usar este comando.'),
        ],
      });
    }

    const query = interaction.options.getString('búsqueda');

    try {
      await client.distube.play(voiceChannel, query, {
        textChannel: interaction.channel,
        member: interaction.member,
      });

      await interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setColor(0x57f287)
            .setDescription(`🔍 Buscando: **${query}**...`),
        ],
      });
    } catch (err) {
      console.error('[Play Error]', err);
      try {
        await interaction.editReply({
          embeds: [
            new EmbedBuilder()
              .setColor(0xed4245)
              .setDescription(`❌ No se pudo reproducir: \`${err.message || 'Error desconocido'}\``),
          ],
        });
      } catch (replyErr) {
        console.error('[Reply Error] Fallo adicional al notificar el error:', replyErr);
      }
    }
  },
};
