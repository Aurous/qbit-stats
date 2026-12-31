// Stand-in for the socket.io client, used by `npm run start:offline`.
// It emits the same `data` event as app.py, filled with made-up numbers.
const MB = 1024 ** 2;
const TB = 1024 ** 4;

const TORRENTS = [
    { name: 'ubuntu-24.04-desktop-amd64.iso', down: 9.5, up: 1.2 },
    { name: 'debian-12.5.0-amd64-DVD-1.iso', down: 6.1, up: 0.8 },
    { name: 'Fedora-Workstation-Live-x86_64-40.iso', down: 3.4, up: 0 },
    { name: 'archlinux-2024.05.01-x86_64.iso', down: 0.7, up: 2.6 },
    { name: 'raspios-bookworm-arm64-lite.img.xz', down: 0, up: 3.9 },
    { name: 'linuxmint-21.3-cinnamon-64bit.iso', down: 0, up: 1.5 },
    { name: 'openSUSE-Leap-15.6-DVD-x86_64.iso', down: 0, up: 0.3 },
    { name: 'idle-torrent-is-not-listed.iso', down: 0, up: 0 },
];

const createSnapshot = (tick) => {
    const torrents = {};
    let down = 0;
    let up = 0;

    TORRENTS.forEach((torrent, index) => {
        const wave = 1 + 0.35 * Math.sin(tick * 0.9 + index);
        const dlspeed = Math.round(torrent.down * MB * wave);
        const upspeed = Math.round(torrent.up * MB * wave);
        torrents[`mock-${index}`] = { name: torrent.name, dlspeed, upspeed };
        down += dlspeed;
        up += upspeed;
    });

    return {
        rid: tick,
        server_state: {
            alltime_dl: 4.2 * TB + tick * 3 * down,
            alltime_ul: 6.7 * TB + tick * 3 * up,
            dl_info_speed: down,
            up_info_speed: up,
        },
        torrents,
    };
};

const createOfflineSocket = (interval = 3000) => {
    const timers = new Map();
    let tick = 0;

    return {
        connected: true,
        on(event, listener) {
            if (event !== 'data') return;
            const send = () => listener(createSnapshot(tick++));
            send();
            timers.set(listener, setInterval(send, interval));
        },
        off(event, listener) {
            clearInterval(timers.get(listener));
            timers.delete(listener);
        },
    };
};

export default createOfflineSocket;
