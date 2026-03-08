const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const SONGS_PER_PAGE = 10;

module.exports = {
  data: new SlashCommandBuilder()
    .setName('queue')
    .setDescription('Muestra la cola de canciones')
    .addIntegerOption((opt) =>
      opt.setName('página').setDescription('Página de la cola').setMinValue(1)
    ),

  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);

    if (!queue || !queue.songs.length) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription('❌ La cola está vacía.')],
        ephemeral: true,
      });
    }

    const page = (interaction.options.getInteger('página') ?? 1) - 1;
    const totalPages = Math.ceil(queue.songs.length / SONGS_PER_PAGE);

    if (page >= totalPages) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xed4245).setDescription(`❌ Solo hay ${totalPages} página(s).`)],
        ephemeral: true,
      });
    }

    const songs = queue.songs
      .slice(page * SONGS_PER_PAGE, (page + 1) * SONGS_PER_PAGE)
      .map((s, i) => {
        const pos = page * SONGS_PER_PAGE + i;
        const label = pos === 0 ? '▶️ **Reproduciendo**' : `\`${pos}.\``;
        return `${label} [${s.name}](${s.url}) — \`${s.formattedDuration}\``;
      })
      .join('\n');

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('📋 Cola de música')
      .setDescription(songs)
      .setFooter({
        text: `Página ${page + 1}/${totalPages} • ${queue.songs.length} canción(es) • Duración total: ${queue.formattedDuration}`,
      });

    await interaction.reply({ embeds: [embed] });
  },
};
