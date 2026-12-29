import json

from recommender import wikidata


def claim(value, rank="normal"):
    return {"rank": rank, "mainsnak": {"datavalue": {"value": value}}}


HEAT = {
    "labels": {"mul": {"value": "Heat"}},
    "claims": {
        "P57": [claim({"id": "Q1"})],
        "P161": [claim({"id": "Q2"}), claim({"id": "Q3"}, rank="deprecated"), {"rank": "normal", "mainsnak": {}}],
        "P725": [claim({"id": "Q2"}), claim({"id": "Q4"})],
        "P577": [claim({"time": "+1996-02-01T00:00:00Z"}), claim({"time": "+1995-12-15T00:00:00Z"})],
    },
}


def test_reads_the_facts_and_skips_wrong_empty_and_repeated_ones():
    facts = wikidata.read_facts(HEAT)

    assert facts["title"] == "Heat"
    assert facts["year"] == 1995
    assert facts["directors"] == ["Q1"]
    assert facts["cast"] == ["Q2", "Q4"]
    assert facts["themes"] == []


def test_swaps_ids_for_names_and_drops_ids_without_one():
    names = {"Q1": {"name": "Michael Mann", "wikipedias": 60}, "Q2": {"name": "Al Pacino", "wikipedias": 135}}

    movie = wikidata.with_names(wikidata.read_facts(HEAT), names)

    assert movie["directors"] == ["Michael Mann"]
    assert movie["cast"] == [{"name": "Al Pacino", "wikipedias": 135}]


def test_a_second_run_reads_the_saved_file(tmp_path, monkeypatch):
    saved = tmp_path / "facts.json"
    saved.write_text(json.dumps({"tt1": {"title": "Heat"}}))
    monkeypatch.setattr(wikidata, "connect", None)

    assert wikidata.look_up(["tt1"], saved) == {"tt1": {"title": "Heat"}}
