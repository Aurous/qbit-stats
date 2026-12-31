"""Keeps a full picture of qBittorrent from its partial sync updates.

After the first response, qBittorrent's sync API only sends the fields that
changed. A torrent downloading at a steady speed is therefore missing from the
next update, so each update has to be merged into what is already known.
"""

SERVER_FIELDS = ("alltime_dl", "alltime_ul", "dl_info_speed", "up_info_speed")
TORRENT_FIELDS = ("name", "dlspeed", "upspeed")


class SyncState:
    def __init__(self):
        self.rid = 0
        self.server_state = {}
        self.torrents = {}

    def merge(self, update):
        if update.get("full_update"):
            self.server_state = {}
            self.torrents = {}

        self.rid = update.get("rid", self.rid)
        self.server_state.update(update.get("server_state", {}))

        for torrent_hash, changes in update.get("torrents", {}).items():
            self.torrents.setdefault(torrent_hash, {}).update(changes)
        for torrent_hash in update.get("torrents_removed", []):
            self.torrents.pop(torrent_hash, None)

    def snapshot(self):
        """The data the dashboard needs: totals and the active torrents."""
        return {
            "rid": self.rid,
            "server_state": _pick(self.server_state, SERVER_FIELDS),
            "torrents": {
                torrent_hash: _pick(torrent, TORRENT_FIELDS)
                for torrent_hash, torrent in self.torrents.items()
                if torrent.get("dlspeed") or torrent.get("upspeed")
            },
        }


def _pick(source, fields):
    return {field: source[field] for field in fields if field in source}
