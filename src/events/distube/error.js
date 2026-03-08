module.exports = {
  name: 'error',
  // DisTube v5: firma del evento es (error, queue)
  execute(error, queue) {
    console.error('❌ DisTube Error:', error.errorCode ?? error.message ?? error);
    const channel = queue?.textChannel;
    if (channel) {
      channel.send(`❌ Error: \`${error.message}\``).catch(() => {});
    }
  },
};
