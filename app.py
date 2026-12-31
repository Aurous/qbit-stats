import os
import sys
from dotenv import dotenv_values
from flask_apscheduler import APScheduler
from flask import Flask, render_template
from flask_cors import CORS
from flask_socketio import SocketIO
from flaskwebgui import FlaskUI, get_free_port
import qbittorrentapi

from sync_state import SyncState

env = dotenv_values()
if not env.get('qbit'):
    sys.exit('Set qbit in .env to the qBittorrent Web UI address (see .env.example)')

scheduler = APScheduler()
app = Flask(__name__, static_url_path='', static_folder='build', template_folder='build')
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")
scheduler.init_app(app)
client = qbittorrentapi.Client(host=env['qbit'])

state = SyncState()

@app.route("/")
def main():
    return render_template("index.html", async_mode=socketio.async_mode)

@scheduler.task('interval', id='send_data', seconds=3, max_instances=1)
def send_data():
    state.merge(client.sync.maindata.delta())
    socketio.emit('data', state.snapshot())

def run_server(debug=False, **config):
    # In debug mode the reloader runs this file twice; only the second process serves
    if not debug or os.environ.get("WERKZEUG_RUN_MAIN") == "true":
        scheduler.start()
    # Without allow_unsafe_werkzeug, Flask-SocketIO refuses to start when there is no
    # terminal, e.g. on autostart. The server only listens on this machine.
    socketio.run(app, debug=debug, allow_unsafe_werkzeug=True, **config)

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == 'local':
        run_server(host="localhost", port=8080, debug=True)
    else:
        FlaskUI(
            server=run_server,
            server_kwargs={"port": get_free_port()},
            width=800,
            height=480,
        ).run()
