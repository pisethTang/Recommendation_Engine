import numpy as np
import pytest

from recommender.hybrid import same_scale, similarity

# The best match of each movie scores 0.1 in the first table and 0.8 in the second, which has the opposite matches.
SMALL = np.array([[1, 0.1, 0], [0.1, 1, 0], [0, 0.1, 1]])
LARGE = np.array([[1, 0, 0.8], [0, 1, 0.8], [0.8, 0, 1]])


def test_puts_both_models_on_the_same_scale(monkeypatch):
    monkeypatch.setattr("recommender.hybrid.BEST", 1)

    assert same_scale(SMALL)[0].tolist() == pytest.approx([10, 1, 0])
    # Half and half, so that a match from either model counts the same, whatever the size of its scores.
    assert similarity(SMALL, LARGE, content_share=0.5)[0, 1:].tolist() == pytest.approx([0.5, 0.5])


def test_the_share_decides_which_model_wins(monkeypatch):
    monkeypatch.setattr("recommender.hybrid.BEST", 1)

    assert similarity(SMALL, LARGE, content_share=0.9)[0, 1:].tolist() == pytest.approx([0.9, 0.1])
    assert similarity(SMALL, LARGE, content_share=0)[0, 1:].tolist() == pytest.approx([0, 1])
