# qbit-stats

A small always-on dashboard for [qBittorrent](https://www.qbittorrent.org/), built for a Raspberry Pi 4 with a Pimoroni HyperPixel 4 touchscreen. It shows all-time totals, a live speed graph and the most active torrents, refreshed every three seconds.

<img src="docs/screenshot.jpg" width="800" alt="The dashboard with sample data">

*Sample data from offline mode, laid out for the 800x480 display.*

<!-- Device photo: save it as docs/device.jpg, then uncomment the next line.
![qbit-stats running on a Raspberry Pi 4 with a HyperPixel 4](docs/device.jpg)
-->

## How it works

```mermaid
flowchart LR
    Q[qBittorrent Web API] -->|changes, polled every 3 s| P[app.py<br>Flask + Socket.IO]
    P -->|full snapshot| R[React + MUI dashboard]
```

- **`app.py`** polls qBittorrent, serves the built UI and pushes data to it over Socket.IO. By default it also opens the dashboard in an 800x480 browser window.
- **`sync_state.py`** merges updates. After its first response, qBittorrent sends only the fields that changed, so the backend keeps the full picture and sends the UI a complete snapshot of the totals and active torrents.
- **`src/`** is the React app: `app/` handles the socket and state, `components/` the display, and `service/` the parsing and formatting.

## Hardware

- Raspberry Pi 4
- [Pimoroni HyperPixel 4.0](https://shop.pimoroni.com/products/hyperpixel-4) display (800x480), set up in landscape

qBittorrent can run on the Pi or on any machine the Pi can reach.

## Try it without qBittorrent

You need Node.js 22 or newer.

```bash
npm install
npm run start:offline
```

This opens the dashboard at <http://localhost:3000> with made-up data. No backend is needed.

## Run it for real

You need Node.js 22+, Python 3.10+, a Chromium-based browser, and qBittorrent with its Web UI turned on.

If the Web UI needs a login, set `QBITTORRENTAPI_USERNAME` and `QBITTORRENTAPI_PASSWORD` in the environment that starts the app (they are not read from `.env`). Alternatively, turn on qBittorrent's option to skip the login for this machine.

1. Build the UI:

   ```bash
   npm install
   npm run build
   ```

2. Install the backend:

   ```bash
   python3 -m venv .venv
   .venv/bin/pip install -r requirements.txt
   ```

3. Copy `.env.example` to `.env` and set `qbit` to the Web UI address, for example `qbit=http://192.168.1.10:8080`.

4. Start it:

   ```bash
   .venv/bin/python app.py
   ```

## Development

Run the backend on port 8080 with `.venv/bin/python app.py local`, and the UI with hot reload using `npm start`. If qBittorrent runs on the same machine, move its Web UI off port 8080 first.

When changing dependencies, use Node 22 with npm 10, as CI does. npm 11 drops an entry from `package-lock.json` that npm 10 needs, which makes `npm ci` fail.

Run the tests:

```bash
npm test
python3 -m unittest discover -s tests -t .
```

GitHub Actions runs both test suites and the production build on every pull request and on pushes to `main`.

## License

[MIT](LICENSE)
