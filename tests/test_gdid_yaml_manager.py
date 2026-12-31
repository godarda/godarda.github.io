import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from assets.gdid_sets import gdid


class YamlManagerTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp_dir.cleanup)
        self.repo_root = Path(self.temp_dir.name)

    def write_page(self, relative_path, title, permalink):
        html_path = self.repo_root / "pages" / relative_path
        html_path.parent.mkdir(parents=True, exist_ok=True)
        html_path.write_text(
            f"title: {title}\npermalink: {permalink}\n",
            encoding="utf-8",
        )
        return html_path

    def test_skips_list_based_catalog_yaml(self):
        yaml_path = self.repo_root / "_data" / "games" / "games.yml"
        yaml_path.parent.mkdir(parents=True)
        original_yaml = "- title: Snake\n  url: /games/gdabcde/\n"
        yaml_path.write_text(original_yaml, encoding="utf-8")
        html_path = self.write_page(
            Path("games") / "snake" / "index.html",
            "Snake",
            "/games/gdabcde/",
        )
        manager = gdid.YamlManager()

        with patch.object(gdid, "REPO_ROOT", self.repo_root):
            manager.update(html_path)

        self.assertEqual(yaml_path.read_text(encoding="utf-8"), original_yaml)
        self.assertEqual(manager.dirty, set())

    def test_updates_mapping_based_navigation_yaml(self):
        yaml_path = self.repo_root / "_data" / "learn" / "python.yml"
        yaml_path.parent.mkdir(parents=True)
        yaml_path.write_text(
            "grandparent:\n"
            "- parent: Python Fundamentals\n"
            "  subtree: Fundamentals\n"
            "  url: python/fundamentals\n"
            "  children: []\n",
            encoding="utf-8",
        )
        html_path = self.write_page(
            Path("learn") / "python" / "fundamentals" / "gdabcde.html",
            "Python example",
            "/python/fundamentals/gdabcde/",
        )
        manager = gdid.YamlManager()

        with patch.object(gdid, "REPO_ROOT", self.repo_root):
            manager.update(html_path)

        children = manager.cache[yaml_path]["grandparent"][0]["children"]
        self.assertEqual(
            children,
            [{"url": "/python/fundamentals/gdabcde/", "title": "Python example"}],
        )
        self.assertIn(yaml_path, manager.dirty)


if __name__ == "__main__":
    unittest.main()
