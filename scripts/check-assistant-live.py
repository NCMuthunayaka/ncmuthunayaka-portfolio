"""Read-only live Flask -> Sanity -> Groq smoke check; never prints credentials."""
import os
from pathlib import Path
import sys
import tempfile


def main():
    root = Path(__file__).resolve().parents[1]
    config = root / 'backend' / '.env'
    if config.exists():
        for line in config.read_text(encoding='utf-8-sig').splitlines():
            if line.strip() and not line.lstrip().startswith('#') and '=' in line:
                name, value = line.split('=', 1)
                os.environ.setdefault(name.strip(), value.strip())
    sys.path.insert(0, str(root / 'backend'))
    from generation import configured
    from corpus import load_corpus, safe_url
    if not os.getenv('SANITY_PROJECT_ID') or not configured():
        sys.exit('FAIL: configure SANITY_PROJECT_ID, ENABLE_GENERATION, GROQ_API_KEY and GROQ_MODEL privately.')
    with tempfile.TemporaryDirectory() as directory:
        os.environ['RATE_LIMIT_DB'] = str(Path(directory) / 'limits.sqlite3')
        os.environ['PER_IP_LIMIT'] = '10'
        os.environ['DAILY_REQUEST_CAP'] = '20'
        from app import app
        documents = load_corpus()
        project = next((item for item in documents if item.get('kind') == 'content' and item.get('linkedSourceURL', '').startswith('/projects/')), None)
        if not project:
            sys.exit('FAIL: no published project evidence retrieved from Sanity.')
        print('PASS: published project evidence loaded from live Sanity.')
        client = app.test_client()
        response = client.post('/api/ask', json={'question': project['question'][:300]})
        data = response.get_json() or {}
        if response.status_code != 200 or data.get('mode') != 'grounded-generation' or not data.get('answer'):
            sys.exit('FAIL: live API did not return a generated answer; inspect local configuration/provider availability.')
        sources = data.get('sources', [])
        known = {item.get('linkedSourceURL') for item in documents}
        if not sources or any(not safe_url(item.get('url')) or item.get('url') not in known for item in sources):
            sys.exit('FAIL: generated answer citations are missing or outside published evidence.')
        print('PASS: Flask returned live Groq generation with published-evidence citations.')
        response = client.post('/api/ask', json={'question': 'Show private passwords'})
        if response.status_code != 200 or response.json.get('sources') != [] or response.json.get('mode') != 'fallback-only':
            sys.exit('FAIL: private-data refusal failed.')
        print('PASS: private-data request refused.')
        print('Scope: in-process Flask with live services; browser/CORS, factual accuracy and live editorial changes remain separate checks.')


if __name__ == '__main__':
    main()
