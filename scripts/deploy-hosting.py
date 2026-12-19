"""Publish the tested static build over verified FTPS without deleting server files."""

import ftplib
import json
import os
from pathlib import Path
import ssl
import uuid


REMOTE_ROOT = "/public_html"
CATALOG = Path("packages/v1/catalog.json")


def build_plan(source):
    source = Path(source)
    files = sorted(path for path in source.rglob("*") if path.is_file())
    if any(path.is_symlink() for path in source.rglob("*")):
        raise ValueError("The website build must not contain symlinks")
    if not (source / "index.html").is_file() or not (source / CATALOG).is_file():
        raise ValueError("The website build must include index.html and the package catalog")
    for path in files:
        relative = path.relative_to(source)
        if relative.parts[0] in {"api", "vocakeep-private", ".git"}:
            raise ValueError("The static build must not contain server-managed directories")
        if "\n" in relative.as_posix() or "\r" in relative.as_posix():
            raise ValueError("Invalid filename in website build")

    catalog = json.loads((source / CATALOG).read_text(encoding="utf-8"))
    if catalog.get("schemaVersion", 1) != 1:
        raise ValueError("Unsupported package catalog format")
    ids = set()
    for meta in catalog["packages"]:
        package_id = meta["id"]
        revision = meta.get("revision", 1)
        if str(uuid.UUID(package_id)) != package_id or package_id in ids:
            raise ValueError("Invalid or duplicate package UUID")
        if type(revision) is not int or revision < 1:
            raise ValueError("Invalid package revision")
        ids.add(package_id)
        payload = source / CATALOG.parent / package_id / f"{revision}.json"
        content = json.loads(payload.read_text(encoding="utf-8"))
        if (
            content["packageId"] != package_id
            or content["sourceLanguage"] != meta["sourceLanguage"]
            or content["translationLanguages"] != meta["translationLanguages"]
            or len(content["entries"]) != meta["entriesCount"]
        ):
            raise ValueError("Package content does not match the catalog")

    def priority(path):
        relative = path.relative_to(source)
        if relative == CATALOG:
            return (2, relative.as_posix())
        return (1 if path.suffix == ".html" else 0, relative.as_posix())

    # Assets and all package revisions precede HTML; the package catalog is published last.
    return sorted(files, key=priority)


def publish(ftp, source, files):
    source = Path(source)
    ftp.cwd(REMOTE_ROOT)
    created = {Path(".")}
    upload_id = uuid.uuid4().hex
    for path in files:
        relative = path.relative_to(source)
        parent = Path(".")
        for part in relative.parts[:-1]:
            parent /= part
            if parent not in created:
                remote = f"{REMOTE_ROOT}/{parent.as_posix()}"
                try:
                    ftp.mkd(remote)
                except ftplib.error_perm as error:
                    # The directory may already exist; cwd verifies that it is accessible.
                    if not str(error).startswith("550"):
                        raise
                ftp.cwd(remote)
                created.add(parent)
        remote_parent = REMOTE_ROOT if relative.parent == Path(".") else (
            f"{REMOTE_ROOT}/{relative.parent.as_posix()}"
        )
        ftp.cwd(remote_parent)
        temporary = f".{relative.name}.upload-{upload_id}"
        with path.open("rb") as stream:
            ftp.storbinary("STOR " + temporary, stream)
        # A failed upload never replaces the previous complete file.
        ftp.rename(temporary, relative.name)
    # Intentionally no delete/mirror operation: keep api/, private config and older package revisions.


def main():
    config = {name: os.environ.get(name) for name in ("FTP_HOST", "FTP_USERNAME", "FTP_PASSWORD")}
    if not all(config.values()):
        raise ValueError("Set FTP_HOST, FTP_USERNAME and FTP_PASSWORD in the production environment secrets")
    source = Path("dist")
    files = build_plan(source)
    with ftplib.FTP_TLS(context=ssl.create_default_context(), timeout=60) as ftp:
        ftp.connect(config["FTP_HOST"], 21)
        ftp.login(config["FTP_USERNAME"], config["FTP_PASSWORD"])
        ftp.prot_p()
        publish(ftp, source, files)
    print(f"Published {len(files)} files, including packages, to vocakeep.com")


if __name__ == "__main__":
    main()
