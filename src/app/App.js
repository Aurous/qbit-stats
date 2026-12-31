import React, { useState, useEffect } from 'react';
import Container from './container';
import socket from './socket';

const HISTORY_LENGTH = 10;
const emptyHistory = Array(HISTORY_LENGTH).fill({ download: 0, upload: 0 });

export default function App() {
    const [isConnected, setIsConnected] = useState(socket.connected);
    const [serverState, setServerState] = useState({});
    const [torrents, setTorrents] = useState({});
    const [history, setHistory] = useState(emptyHistory);

    useEffect(() => {
        const onConnect = () => setIsConnected(true);
        const onDisconnect = () => setIsConnected(false);

        const onData = ({ server_state, torrents }) => {
            setServerState(server_state);
            setTorrents(torrents);
            setHistory((previous) => [
                ...previous.slice(1),
                { download: server_state.dl_info_speed, upload: server_state.up_info_speed }
            ]);
        };

        socket.on('connect', onConnect);
        socket.on('disconnect', onDisconnect);
        socket.on('data', onData);

        return () => {
            socket.off('connect', onConnect);
            socket.off('disconnect', onDisconnect);
            socket.off('data', onData);
        };
    }, []);

    if (!isConnected) return <h1>Connection Error</h1>;

    return <Container serverState={serverState} torrents={torrents} history={history} />;
}
