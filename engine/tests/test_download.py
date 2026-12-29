import hashlib
import io
import zipfile

import pytest

from recommender import download


def make_zip() -> bytes:
    file = io.BytesIO()
    with zipfile.ZipFile(file, "w") as zipped:
        zipped.writestr("tiny/movies.csv", "movieId,title\n1,Toy Story (1995)\n")
    return file.getvalue()


ZIP = make_zip()


class FakeResponse:
    def __init__(self, content: bytes):
        self.content = content
        self.text = content.decode(errors="ignore")

    def __enter__(self):
        return self

    def __exit__(self, *error):
        pass

    def raise_for_status(self):
        pass

    def iter_content(self, chunk_size):
        yield self.content


@pytest.fixture
def fake_site(monkeypatch, tmp_path):
    def use(checksum: str):
        def get(url, **options):
            return FakeResponse(checksum.encode() if url.endswith(".md5") else ZIP)

        monkeypatch.setattr(download, "DATA", tmp_path)
        monkeypatch.setattr(download.requests, "get", get)

    return use


def test_unpacks_a_good_download(fake_site):
    fake_site(checksum=hashlib.md5(ZIP).hexdigest())

    folder = download.download("tiny")

    assert (folder / "movies.csv").exists()


def test_deletes_a_damaged_download(fake_site, tmp_path):
    fake_site(checksum="does not match")

    with pytest.raises(ValueError, match="damaged"):
        download.download("tiny")

    assert list(tmp_path.iterdir()) == []
