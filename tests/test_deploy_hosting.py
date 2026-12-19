import ftplib
from contextlib import contextmanager
import importlib.util
import json
from pathlib import Path, PurePosixPath
import tempfile
import unittest


spec = importlib.util.spec_from_file_location("deploy_hosting", Path(__file__).parents[1] / "scripts/deploy-hosting.py")
deploy = importlib.util.module_from_spec(spec)
spec.loader.exec_module(deploy)
PACKAGE_ID = "4f16f4f2-db56-48d5-a131-4a984c2d9864"


class FakeFTP:
    def __init__(self):
        self.directory = PurePosixPath("/public_html")
        self.files = {}
        self.renamed = []
        self.fail_upload = False

    def cwd(self, path):
        self.directory = PurePosixPath(path)

    def mkd(self, path):
        raise ftplib.error_perm("550 Directory already exists")

    def storbinary(self, command, stream):
        target = self.directory / command.removeprefix("STOR ")
        self.files[str(target)] = stream.read()
        if self.fail_upload:
            raise OSError("Interrupted transfer")

    def rename(self, source, destination):
        target = str(self.directory / destination)
        self.files[target] = self.files.pop(str(self.directory / source))
        self.renamed.append(target)


class DeployHostingTest(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.source = Path(self.temporary.name)
        self.write("index.html", "<html>home</html>")
        self.write("_astro/site.css", "body{}")
        self.write("packages/v1/.htaccess", 'Header set Cache-Control "no-cache"\n')
        self.meta = {
            "id": PACKAGE_ID, "revision": 2, "sourceLanguage": "es",
            "translationLanguages": ["pl"], "entriesCount": 1,
        }
        self.write_catalog()
        self.write(f"packages/v1/{PACKAGE_ID}/2.json", json.dumps({
            "packageId": PACKAGE_ID, "sourceLanguage": "es",
            "translationLanguages": ["pl"], "entries": [{"term": "hola"}],
        }))

    def write(self, relative, text):
        path = self.source / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")

    def write_catalog(self):
        self.write("packages/v1/catalog.json", json.dumps({"schemaVersion": 1, "packages": [self.meta]}))

    def test_assets_and_package_payloads_precede_html_and_catalog(self):
        plan = deploy.build_plan(self.source)
        paths = [path.relative_to(self.source).as_posix() for path in plan]
        self.assertLess(paths.index("_astro/site.css"), paths.index("index.html"))
        self.assertLess(paths.index(f"packages/v1/{PACKAGE_ID}/2.json"), paths.index("index.html"))
        self.assertIn("packages/v1/.htaccess", paths)
        self.assertEqual("packages/v1/catalog.json", paths[-1])

    def test_missing_referenced_revision_stops_deployment(self):
        self.meta["revision"] = 3
        self.write_catalog()
        with self.assertRaises(FileNotFoundError):
            deploy.build_plan(self.source)

    def test_wrong_entry_count_stops_deployment(self):
        self.meta["entriesCount"] = 2
        self.write_catalog()
        with self.assertRaises(ValueError):
            deploy.build_plan(self.source)

    def test_invalid_uuid_stops_deployment(self):
        self.meta["id"] = "../../outside"
        self.write_catalog()
        with self.assertRaises(ValueError):
            deploy.build_plan(self.source)

    def test_static_build_cannot_replace_the_form_api(self):
        self.write("api/forms.php", "unexpected")
        with self.assertRaises(ValueError):
            deploy.build_plan(self.source)

    def test_publish_keeps_server_files_and_old_package_versions(self):
        ftp = FakeFTP()
        preserved = {
            "/public_html/api/forms.php": b"existing api",
            f"/public_html/packages/v1/{PACKAGE_ID}/1.json": b"old package",
        }
        ftp.files.update(preserved)
        deploy.publish(ftp, self.source, deploy.build_plan(self.source))
        for path, content in preserved.items():
            self.assertEqual(content, ftp.files[path])
        self.assertEqual("/public_html/packages/v1/catalog.json", ftp.renamed[-1])
        self.assertEqual(b"body{}", ftp.files["/public_html/_astro/site.css"])

    def test_interrupted_upload_does_not_replace_previous_file(self):
        ftp = FakeFTP()
        ftp.files["/public_html/index.html"] = b"previous home"
        ftp.fail_upload = True
        with self.assertRaises(OSError):
            deploy.publish(ftp, self.source, [self.source / "index.html"])
        self.assertEqual(b"previous home", ftp.files["/public_html/index.html"])
        self.assertEqual([], ftp.renamed)

    def test_parallel_transfers_finish_assets_before_html_and_catalog(self):
        shared_files = {}
        renamed = []

        @contextmanager
        def connect():
            ftp = FakeFTP()
            ftp.files = shared_files
            ftp.renamed = renamed
            yield ftp

        deploy.publish_phases(connect, self.source, deploy.build_plan(self.source))
        html = renamed.index("/public_html/index.html")
        self.assertLess(renamed.index("/public_html/_astro/site.css"), html)
        self.assertLess(renamed.index(f"/public_html/packages/v1/{PACKAGE_ID}/2.json"), html)
        self.assertEqual("/public_html/packages/v1/catalog.json", renamed[-1])

    def test_failed_asset_transfer_prevents_html_and_catalog_publication(self):
        renamed = []

        @contextmanager
        def connect():
            ftp = FakeFTP()
            ftp.renamed = renamed
            ftp.fail_upload = True
            yield ftp

        with self.assertRaises(OSError):
            deploy.publish_phases(connect, self.source, deploy.build_plan(self.source))
        self.assertNotIn("/public_html/index.html", renamed)
        self.assertNotIn("/public_html/packages/v1/catalog.json", renamed)


if __name__ == "__main__":
    unittest.main()
