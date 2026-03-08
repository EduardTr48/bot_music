module.exports = {
  name: 'finish',
  execute(queue) {
    const channel = queue.textChannel;
    if (!channel) return;
    channel.send('✅ La cola ha terminado. ¡Usa `/play` para poner más música!');
  },
};
