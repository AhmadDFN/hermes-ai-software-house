import json
import unittest
from pathlib import Path


class ProjectFixtureTests(unittest.TestCase):
    def test_identity_and_marker_are_synthetic(self):
        data = json.loads((Path(__file__).parent / "project.json").read_text(encoding="utf-8"))
        self.assertEqual(data["project_id"], "MOODLE-SYN")
        self.assertEqual(data["marker"], "FIXTURE_ONLY_MOODLE")

    def test_acceptance_criteria_are_present(self):
        data = json.loads((Path(__file__).parent / "project.json").read_text(encoding="utf-8"))
        self.assertEqual(len(data["acceptance_criteria"]), 2)
        self.assertTrue(all(isinstance(item, str) and item for item in data["acceptance_criteria"]))


if __name__ == "__main__":
    unittest.main()
