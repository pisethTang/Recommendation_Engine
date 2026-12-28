"""Download MovieLens into engine/data, and check that it arrived intact."""

import hashlib
import sys
import zipfile
from pathlib import Path

import requests

DATA = Path(__file__).parents[2] / "data"
SITE = "https://files.grouplens.org/datasets/movielens"


def download(name: str) -> Path:
    folder = DATA / name
    if folder.exists():
        return folder

    DATA.mkdir(exist_ok=True)
    archive = DATA / f"{name}.zip"
    checksum = hashlib.md5()

    with requests.get(f"{SITE}/{name}.zip", stream=True, timeout=30) as response:
        response.raise_for_status()
        with archive.open("wb") as file:
            for chunk in response.iter_content(chunk_size=1024 * 1024):
                file.write(chunk)
                checksum.update(chunk)

    published = requests.get(f"{SITE}/{name}.zip.md5", timeout=30)
    published.raise_for_status()
    if checksum.hexdigest() not in published.text:
        archive.unlink()
        raise ValueError(f"{name}.zip arrived damaged, so I deleted it. Run this again.")

    with zipfile.ZipFile(archive) as zipped:
        zipped.extractall(DATA)
    archive.unlink()
    return folder


if __name__ == "__main__":
    for name in sys.argv[1:]:
        print(download(name))