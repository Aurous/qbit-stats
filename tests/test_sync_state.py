import unittest

from sync_state import SyncState

FULL = {
    "rid": 1,
    "full_update": True,
    "server_state": {"alltime_dl": 100, "alltime_ul": 50, "dl_info_speed": 7, "up_info_speed": 3},
    "torrents": {
        "a": {"name": "one", "dlspeed": 7, "upspeed": 0, "save_path": "/data"},
        "b": {"name": "two", "dlspeed": 0, "upspeed": 3},
        "c": {"name": "idle", "dlspeed": 0, "upspeed": 0},
    },
}


class SyncStateTest(unittest.TestCase):
    def setUp(self):
        self.state = SyncState()
        self.state.merge(FULL)

    def test_snapshot_has_only_active_torrents_and_needed_fields(self):
        self.assertEqual(
            self.state.snapshot()["torrents"],
            {
                "a": {"name": "one", "dlspeed": 7, "upspeed": 0},
                "b": {"name": "two", "dlspeed": 0, "upspeed": 3},
            },
        )

    def test_partial_update_keeps_unchanged_values(self):
        self.state.merge({"rid": 2, "server_state": {"alltime_dl": 121}, "torrents": {"a": {"upspeed": 1}}})
        snapshot = self.state.snapshot()
        self.assertEqual(snapshot["rid"], 2)
        self.assertEqual(
            snapshot["server_state"],
            {"alltime_dl": 121, "alltime_ul": 50, "dl_info_speed": 7, "up_info_speed": 3},
        )
        self.assertEqual(snapshot["torrents"]["a"], {"name": "one", "dlspeed": 7, "upspeed": 1})
        self.assertIn("b", snapshot["torrents"])

    def test_empty_update_changes_nothing(self):
        before = self.state.snapshot()
        self.state.merge({"rid": 1})
        self.assertEqual(self.state.snapshot(), before)

    def test_removed_torrents_disappear(self):
        self.state.merge({"rid": 2, "torrents_removed": ["a", "unknown"]})
        self.assertEqual(list(self.state.snapshot()["torrents"]), ["b"])

    def test_full_update_replaces_everything(self):
        self.state.merge({"rid": 1, "full_update": True, "torrents": {"d": {"name": "new", "dlspeed": 1}}})
        self.assertEqual(list(self.state.snapshot()["torrents"]), ["d"])
        self.assertEqual(self.state.snapshot()["server_state"], {})


if __name__ == "__main__":
    unittest.main()
