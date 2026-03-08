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
      // Promesa de Reproducción de DisTube
      const playPromise = client.distube.play(voiceChannel, query, {
        textChannel: interaction.channel,
        member: interaction.member,
      });

      // Promesa de Timeout (15 segundos)
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('TIMEOUT')), 15000)
      );

      // Carrera: El primero que termine gana
      await Promise.race([playPromise, timeoutPromise]);

      await interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setColor(0x57f287)
            .setDescription(`🔍 Buscando: **${query}**...`),
        ],
      });
    } catch (err) {
      console.error('[Play Error]', err);

      let translatedError = err.message || 'Error desconocido';
      
      if (err.message === 'TIMEOUT') {
        translatedError = 'Se agotó el tiempo de espera (15s). YouTube o el servidor tardaron demasiado en responder. Intenta de nuevo.';
      } else if (err.errorCode) {
        switch (err.errorCode) {
          case 'NO_RESULT':
            translatedError = 'No se encontró nada con ese nombre o URL.';
            break;
          case 'UNAVAILABLE_VIDEO':
            translatedError = 'Este video no está disponible (quizás es privado o está eliminado).';
            break;
          case 'VOICE_CONNECT_FAILED':
            translatedError = 'Hubo un error al intentar entrar al canal de voz. Revisa mis permisos.';
            break;
          case 'NOT_IN_VOICE':
            translatedError = 'Parece que ya no estás en el canal de voz.';
            break;
          default:
            translatedError = `Error interno: ${err.errorCode}`;
        }
      }

      try {
        await interaction.editReply({
          embeds: [
            new EmbedBuilder()
              .setColor(0xed4245)
              .setDescription(`❌ No se pudo reproducir: \n\`${translatedError}\``),
          ],
        });
      } catch (replyErr) {
        console.error('[Reply Error] Fallo adicional al notificar el error:', replyErr);
      }
    }
  },
};
