module.exports = {
  name: 'interactionCreate',
  once: false,
  async execute(interaction, client) {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
      await command.execute(interaction, client);
    } catch (error) {
      console.error(`❌ Error ejecutando /${interaction.commandName}:`, error);
      
      const { EmbedBuilder } = require('discord.js');
      const errorMsg = {
        embeds: [
          new EmbedBuilder()
            .setColor(0xed4245)
            .setDescription(`❌ Error: \`${error.message || 'Comando falló al ejecutarse'}\``)
        ],
        ephemeral: true
      };

      try {
        if (interaction.deferred) {
          await interaction.editReply(errorMsg);
        } else if (!interaction.replied) {
          await interaction.reply(errorMsg);
        } else {
          await interaction.followUp(errorMsg);
        }
      } catch (replyError) {
        console.error('[Reply Error] No se pudo responder a la interacción:', replyError);
      }
    }
  },
};
