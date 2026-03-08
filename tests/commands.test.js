/**
 * Tests for command module structure and validation logic.
 * Each command must export { data, execute } and data must have a .name.
 */

const path = require('path');
const fs = require('fs');

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Recursively collect all .js files under a directory
 */
function collectCommandFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return collectCommandFiles(full);
    if (entry.name.endsWith('.js')) return [full];
    return [];
  });
}

const commandsDir = path.join(__dirname, '..', 'src', 'commands');
const commandFiles = collectCommandFiles(commandsDir);

// ─── Structure tests ──────────────────────────────────────────────────────────

describe('Command module structure', () => {
  test.each(commandFiles)('%s exports { data, execute }', (file) => {
    const mod = require(file);
    expect(mod).toHaveProperty('data');
    expect(mod).toHaveProperty('execute');
    expect(typeof mod.execute).toBe('function');
    expect(mod.data).toBeDefined();
    expect(typeof mod.data.name).toBe('string');
    expect(mod.data.name.length).toBeGreaterThan(0);
  });
});

// ─── Mock helpers ─────────────────────────────────────────────────────────────

/**
 * Creates a minimal mock interaction.
 * @param {object} opts
 * @param {boolean} opts.inVoice   – whether the member is in a voice channel
 * @param {object} [opts.options]  – return values for getInteger / getString
 */
function makeInteraction({ inVoice = true, guildId = 'guild-1', options = {} } = {}) {
  const replies = [];
  const interaction = {
    guildId,
    replied: false,
    deferred: false,
    member: inVoice ? { voice: { channel: { id: 'vc-1' } } } : { voice: {} },
    options: {
      getString: (key) => options[key] ?? null,
      getInteger: (key) => options[key] ?? null,
    },
    reply: jest.fn(async (data) => {
      replies.push(data);
    }),
    editReply: jest.fn(async (data) => {
      replies.push(data);
    }),
    channel: { send: jest.fn() },
    _replies: replies,
  };
  return interaction;
}

/**
 * Creates a minimal mock client with a queue stub.
 * @param {object|null} queue – queue to return from getQueue, or null
 */
function makeClient(queue = null) {
  return {
    distube: {
      getQueue: jest.fn(() => queue),
      play: jest.fn(),
    },
    ws: { ping: 42 },
  };
}

// ─── Voice-channel validation ─────────────────────────────────────────────────

const musicCommandsWithVoiceGuard = [
  'pause',
  'resume',
  'loop',
  'volume',
  'shuffle',
  'remove',
  'seek',
  'stop',
  'skip',
  'leave',
];

describe('Commands reject users not in a voice channel', () => {
  test.each(musicCommandsWithVoiceGuard)(
    '/%s replies with error when user is not in voice',
    async (name) => {
      const mod = require(path.join(commandsDir, 'music', `${name}.js`));
      const interaction = makeInteraction({ inVoice: false });
      const client = makeClient(null);

      await mod.execute(interaction, client);

      expect(interaction.reply).toHaveBeenCalledTimes(1);
      const call = interaction.reply.mock.calls[0][0];
      // Should be ephemeral and contain an embed with an error description
      expect(call.ephemeral).toBe(true);
      expect(call.embeds).toBeDefined();
      expect(call.embeds.length).toBeGreaterThan(0);
    }
  );
});

// ─── No-queue validation ──────────────────────────────────────────────────────

const commandsRequiringQueue = [
  { name: 'pause', options: {} },
  { name: 'resume', options: {} },
  { name: 'loop', options: { modo: 'off' } },
  { name: 'volume', options: { nivel: 50 } },
  { name: 'skip', options: {} },
  { name: 'stop', options: {} },
  { name: 'seek', options: { tiempo: '0:30' } },
  { name: 'nowplaying', options: {} },
];

describe('Commands reply with error when there is no active queue', () => {
  test.each(commandsRequiringQueue)(
    '/$name replies with error when queue is null',
    async ({ name, options }) => {
      const mod = require(path.join(commandsDir, 'music', `${name}.js`));
      const interaction = makeInteraction({ inVoice: true, options });
      const client = makeClient(null); // no queue

      await mod.execute(interaction, client);

      expect(interaction.reply).toHaveBeenCalledTimes(1);
      const call = interaction.reply.mock.calls[0][0];
      expect(call.ephemeral).toBe(true);
      expect(call.embeds).toBeDefined();
    }
  );
});

// ─── Specific command logic ────────────────────────────────────────────────────

describe('pause command', () => {
  const mod = require(path.join(commandsDir, 'music', 'pause.js'));

  test('replies with error when queue is already paused', async () => {
    const interaction = makeInteraction({ inVoice: true });
    const queue = { paused: true, pause: jest.fn() };
    const client = makeClient(queue);

    await mod.execute(interaction, client);

    expect(queue.pause).not.toHaveBeenCalled();
    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBe(true);
  });

  test('pauses playback when queue is active', async () => {
    const interaction = makeInteraction({ inVoice: true });
    const queue = { paused: false, pause: jest.fn() };
    const client = makeClient(queue);

    await mod.execute(interaction, client);

    expect(queue.pause).toHaveBeenCalledTimes(1);
    expect(interaction.reply).toHaveBeenCalledTimes(1);
    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBeUndefined();
  });
});

describe('resume command', () => {
  const mod = require(path.join(commandsDir, 'music', 'resume.js'));

  test('replies with error when queue is not paused', async () => {
    const interaction = makeInteraction({ inVoice: true });
    const queue = { paused: false, resume: jest.fn() };
    const client = makeClient(queue);

    await mod.execute(interaction, client);

    expect(queue.resume).not.toHaveBeenCalled();
    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBe(true);
  });

  test('resumes playback when queue is paused', async () => {
    const interaction = makeInteraction({ inVoice: true });
    const queue = { paused: true, resume: jest.fn() };
    const client = makeClient(queue);

    await mod.execute(interaction, client);

    expect(queue.resume).toHaveBeenCalledTimes(1);
    expect(interaction.reply).toHaveBeenCalledTimes(1);
    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBeUndefined();
  });
});

describe('volume command', () => {
  const mod = require(path.join(commandsDir, 'music', 'volume.js'));

  test('sets volume and replies with the new level', async () => {
    const interaction = makeInteraction({ inVoice: true, options: { nivel: 75 } });
    const queue = { setVolume: jest.fn() };
    const client = makeClient(queue);

    await mod.execute(interaction, client);

    expect(queue.setVolume).toHaveBeenCalledWith(75);
    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBeUndefined();
  });
});

describe('seek command', () => {
  const mod = require(path.join(commandsDir, 'music', 'seek.js'));

  test('replies with error for invalid time format', async () => {
    const interaction = makeInteraction({ inVoice: true, options: { tiempo: 'bad' } });
    const queue = { songs: [{ duration: 300, formattedDuration: '5:00', name: 'Test' }], seek: jest.fn() };
    const client = makeClient(queue);

    await mod.execute(interaction, client);

    expect(queue.seek).not.toHaveBeenCalled();
    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBe(true);
  });

  test('replies with error when time exceeds song duration', async () => {
    const interaction = makeInteraction({ inVoice: true, options: { tiempo: '10:00' } });
    const queue = { songs: [{ duration: 120, formattedDuration: '2:00', name: 'Test' }], seek: jest.fn() };
    const client = makeClient(queue);

    await mod.execute(interaction, client);

    expect(queue.seek).not.toHaveBeenCalled();
    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBe(true);
  });

  test('seeks to the correct position', async () => {
    const interaction = makeInteraction({ inVoice: true, options: { tiempo: '1:30' } });
    const queue = { songs: [{ duration: 300, formattedDuration: '5:00', name: 'Test' }], seek: jest.fn() };
    const client = makeClient(queue);

    await mod.execute(interaction, client);

    expect(queue.seek).toHaveBeenCalledWith(90);
    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBeUndefined();
  });
});

describe('remove command', () => {
  const mod = require(path.join(commandsDir, 'music', 'remove.js'));

  test('replies with error when position is out of range', async () => {
    const interaction = makeInteraction({ inVoice: true, options: { posición: 5 } });
    const queue = {
      songs: [
        { name: 'Song A' },
        { name: 'Song B' },
      ],
    };
    const client = makeClient(queue);

    await mod.execute(interaction, client);

    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBe(true);
  });

  test('removes the correct song from the queue', async () => {
    const interaction = makeInteraction({ inVoice: true, options: { posición: 1 } });
    const queue = {
      songs: [
        { name: 'Song A' },
        { name: 'Song B' },
        { name: 'Song C' },
      ],
    };
    const client = makeClient(queue);

    await mod.execute(interaction, client);

    expect(queue.songs).toHaveLength(2);
    expect(queue.songs.map((s) => s.name)).toEqual(['Song A', 'Song C']);
    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBeUndefined();
  });
});

describe('shuffle command', () => {
  const mod = require(path.join(commandsDir, 'music', 'shuffle.js'));

  test('replies with error when queue has only one song', async () => {
    const interaction = makeInteraction({ inVoice: true });
    const queue = { songs: [{ name: 'Only song' }], shuffle: jest.fn() };
    const client = makeClient(queue);

    await mod.execute(interaction, client);

    expect(queue.shuffle).not.toHaveBeenCalled();
    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBe(true);
  });

  test('shuffles and replies when queue has multiple songs', async () => {
    const interaction = makeInteraction({ inVoice: true });
    const queue = { songs: [{ name: 'A' }, { name: 'B' }, { name: 'C' }], shuffle: jest.fn() };
    const client = makeClient(queue);

    await mod.execute(interaction, client);

    expect(queue.shuffle).toHaveBeenCalledTimes(1);
    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBeUndefined();
  });
});

describe('skip command', () => {
  const mod = require(path.join(commandsDir, 'music', 'skip.js'));

  test('skips the current song', async () => {
    const interaction = makeInteraction({ inVoice: true });
    const queue = { songs: [{ name: 'Current Song' }], skip: jest.fn() };
    const client = makeClient(queue);

    await mod.execute(interaction, client);

    expect(queue.skip).toHaveBeenCalledTimes(1);
    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBeUndefined();
  });
});

describe('stop command', () => {
  const mod = require(path.join(commandsDir, 'music', 'stop.js'));

  test('stops the queue', async () => {
    const interaction = makeInteraction({ inVoice: true });
    const queue = { stop: jest.fn() };
    const client = makeClient(queue);

    await mod.execute(interaction, client);

    expect(queue.stop).toHaveBeenCalledTimes(1);
    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBeUndefined();
  });
});

describe('leave command', () => {
  const mod = require(path.join(commandsDir, 'music', 'leave.js'));

  test('stops queue when active and replies', async () => {
    const interaction = makeInteraction({ inVoice: true });
    const queue = { stop: jest.fn() };
    const client = makeClient(queue);

    await mod.execute(interaction, client);

    expect(queue.stop).toHaveBeenCalledTimes(1);
    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBeUndefined();
  });

  test('replies gracefully when no queue is active', async () => {
    const interaction = makeInteraction({ inVoice: true });
    const client = makeClient(null);
    client.distube.voices = { get: jest.fn(() => null) };

    await mod.execute(interaction, client);

    expect(interaction.reply).toHaveBeenCalledTimes(1);
    const call = interaction.reply.mock.calls[0][0];
    expect(call.ephemeral).toBeUndefined();
  });
});
