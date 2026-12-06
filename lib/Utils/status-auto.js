import { jidNormalizedUser } from '../WABinary/index.js';
const STATUS_JID = 'status@broadcast';
const DEFAULT_EMOJIS = ['❤️', '🔥', '😍', '👏', '😂', '🙌', '💯', '✨'];
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const isRealStatus = (message) => {
    if (!message)
        return false;
    const keys = Object.keys(message).filter(k => k !== 'messageContextInfo' && k !== 'senderKeyDistributionMessage');
    if (!keys.length)
        return false;
    return !keys.some(k => ['protocolMessage', 'reactionMessage', 'pollUpdateMessage'].includes(k));
};
/**
 * Automatically view and/or react to contacts' statuses.
 * Enabled with `autoReadStatus` / `autoReactStatus` in makeWASocket().
 */
export const attachStatusAuto = (sock, config) => {
    const { autoReadStatus, autoReactStatus, logger } = config;
    if (!autoReadStatus && !autoReactStatus)
        return;
    const reactOpts = typeof autoReactStatus === 'object' && autoReactStatus ? autoReactStatus : {};
    const emojis = reactOpts.emojis?.length ? reactOpts.emojis : DEFAULT_EMOJIS;
    const minDelayMs = reactOpts.minDelayMs ?? 1500;
    const maxDelayMs = reactOpts.maxDelayMs ?? 4500;
    const maxAgeSeconds = 24 * 60 * 60;
    const handled = new Set();
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify')
            return;
        for (const msg of messages) {
            try {
                const key = msg.key;
                if (key.remoteJid !== STATUS_JID || key.fromMe)
                    continue;
                if (!isRealStatus(msg.message))
                    continue;
                const poster = key.participant || msg.participant;
                if (!poster)
                    continue;
                const uid = `${poster}:${key.id}`;
                if (handled.has(uid))
                    continue;
                handled.add(uid);
                if (handled.size > 2000)
                    handled.delete(handled.values().next().value);
                const age = Math.floor(Date.now() / 1000) - Number(msg.messageTimestamp || 0);
                if (age > maxAgeSeconds)
                    continue;
                if (autoReadStatus) {
                    await sock.readMessages([key]);
                }
                if (autoReactStatus) {
                    await sleep(rand(minDelayMs, maxDelayMs));
                    const emoji = emojis[rand(0, emojis.length - 1)];
                    const me = jidNormalizedUser(sock.user.id);
                    await sock.sendMessage(STATUS_JID, { react: { key, text: emoji } }, { statusJidList: [me, poster] });
                }
            }
            catch (error) {
                logger?.error({ error }, 'auto status handler failed');
            }
        }
    });
};
