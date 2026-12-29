"""Look up facts about movies on Wikidata, a free public database."""

import json
from collections.abc import Iterator
from pathlib import Path

import requests
from requests.adapters import HTTPAdapter
from urllib3.util import Retry

QUERIES = "https://query.wikidata.org/sparql"
ITEMS = "https://www.wikidata.org/w/api.php"

# Wikidata stores each fact under a numbered property. Animated movies list voice actors separately.
PROPERTIES = {
    "directors": ["P57"],
    "cast": ["P161", "P725"],
    "styles": ["P136"],
    "themes": ["P921"],
    "series": ["P179"],
}
LONGEST_CAST = 20


def look_up(imdb_ids: list[str], saved: Path) -> dict[str, dict]:
    """Return the facts for each IMDb ID, and save them so that the next run needs no internet."""
    if saved.exists():
        return json.loads(saved.read_text())

    with connect() as session:
        items = find_items(session, imdb_ids)
        facts = {}
        for batch in batches(sorted(set(items.values())), 50):
            facts |= fetch_facts(session, batch)

        ids = {id for movie in facts.values() for name in PROPERTIES for id in movie[name]}
        names = {}
        for batch in batches(sorted(ids), 300):
            names |= fetch_names(session, batch)

    found = {imdb_id: with_names(facts[item], names) for imdb_id, item in items.items()}
    saved.write_text(json.dumps(found, ensure_ascii=False))
    return found


def connect() -> requests.Session:
    session = requests.Session()
    session.headers["User-Agent"] = "movie-recommender/0.1 (python-requests)"
    # Waits and tries again when Wikidata is busy or asks us to slow down.
    retry = Retry(total=6, backoff_factor=2, status_forcelist=[429, 500, 502, 503, 504], allowed_methods=None)
    session.mount("https://", HTTPAdapter(max_retries=retry))
    return session


def find_items(session: requests.Session, imdb_ids: list[str]) -> dict[str, str]:
    """Match each IMDb ID to a Wikidata item, such as tt0113277 to Q42198 for Heat."""
    items = {}
    for batch in batches(imdb_ids, 1000):
        values = " ".join(f'"{id}"' for id in batch)
        rows = query(session, f"SELECT ?imdb ?item {{ VALUES ?imdb {{ {values} }} ?item p:P345/ps:P345 ?imdb }}")
        # A few movies have two items. The older one has the lower number, and usually more facts.
        for row in sorted(rows, key=lambda row: int(row["item"].rpartition("/Q")[2])):
            items.setdefault(row["imdb"], row["item"].rpartition("/")[2])
    return items


def fetch_facts(session: requests.Session, items: list[str]) -> dict[str, dict]:
    response = session.get(
        ITEMS,
        params={
            "action": "wbgetentities",
            "ids": "|".join(items),
            "props": "claims|labels",
            "languages": "en|mul",
            "format": "json",
        },
        timeout=60,
    )
    response.raise_for_status()
    return {item: read_facts(entity) for item, entity in response.json()["entities"].items()}


def read_facts(entity: dict) -> dict:
    labels = entity.get("labels", {})
    label = labels.get("en") or labels.get("mul") or {}
    facts = {name: linked_ids(entity, properties) for name, properties in PROPERTIES.items()}
    facts["cast"] = facts["cast"][:LONGEST_CAST]
    return {"title": label.get("value"), "year": first_year(entity)} | facts


def linked_ids(entity: dict, properties: list[str]) -> list[str]:
    claims = [claim for property in properties for claim in entity.get("claims", {}).get(property, [])]
    ids = [
        claim["mainsnak"]["datavalue"]["value"]["id"]
        for claim in claims
        if claim["rank"] != "deprecated" and "datavalue" in claim["mainsnak"]
    ]
    return list(dict.fromkeys(ids))


def first_year(entity: dict) -> int | None:
    dates = [
        claim["mainsnak"]["datavalue"]["value"]["time"]
        for claim in entity.get("claims", {}).get("P577", [])
        if claim["rank"] != "deprecated" and "datavalue" in claim["mainsnak"]
    ]
    return min((int(date[1:5]) for date in dates), default=None)


def fetch_names(session: requests.Session, items: list[str]) -> dict[str, dict]:
    """Return each item's name, and how many Wikipedias cover it, which shows how well known it is."""
    values = " ".join(f"wd:{item}" for item in items)
    # Names that are the same in every language are stored under "mul". Q13406463 is a list article,
    # such as "BBC's 100 Greatest Films", which some movies have as their series.
    rows = query(
        session,
        f"""SELECT ?item ?links (COALESCE(?en, ?mul) AS ?name) {{
            VALUES ?item {{ {values} }}
            ?item wikibase:sitelinks ?links
            OPTIONAL {{ ?item rdfs:label ?en FILTER(LANG(?en) = "en") }}
            OPTIONAL {{ ?item rdfs:label ?mul FILTER(LANG(?mul) = "mul") }}
            FILTER NOT EXISTS {{ ?item wdt:P31 wd:Q13406463 }}
        }}""",
    )
    return {
        row["item"].rpartition("/")[2]: {"name": row["name"], "wikipedias": int(row["links"])}
        for row in rows
        if "name" in row
    }


def with_names(facts: dict, names: dict[str, dict]) -> dict:
    named = {key: [names[id] for id in facts[key] if id in names] for key in PROPERTIES}
    people = {"cast": named.pop("cast")}
    return facts | people | {key: [item["name"] for item in items] for key, items in named.items()}


def query(session: requests.Session, sparql: str) -> list[dict[str, str]]:
    response = session.post(
        QUERIES, data={"query": sparql}, headers={"Accept": "application/sparql-results+json"}, timeout=60
    )
    response.raise_for_status()
    return [{key: cell["value"] for key, cell in row.items()} for row in response.json()["results"]["bindings"]]


def batches(items: list[str], size: int) -> Iterator[list[str]]:
    for start in range(0, len(items), size):
        yield items[start : start + size]
