import { DEFAULT_CONNECTION_CONFIG } from '../Defaults/index.js';
import { attachStatusAuto } from '../Utils/status-auto.js';
import { makeCommunitiesSocket } from './communities.js';
// export the last socket layer
const makeWASocket = (config) => {
    const newConfig = {
        ...DEFAULT_CONNECTION_CONFIG,
        ...config
    };
    const sock = makeCommunitiesSocket(newConfig);
    // Auto status view / react (optional): autoReadStatus, autoReactStatus
    attachStatusAuto(sock, newConfig);
    return sock;
};
export default makeWASocket;
