import { io } from 'socket.io-client';
import createOfflineSocket from './offline';

const url = (process.env.NODE_ENV === 'development') ? 'localhost:8080' : window.location.origin;

const socket = (process.env.REACT_APP_IS_OFFLINE === 'true') ? createOfflineSocket() : io(url);

export default socket;
