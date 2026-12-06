"""Check local Groq credentials without printing secrets or provider error bodies."""
import json
import os
from pathlib import Path
import sys
from urllib.error import HTTPError
from urllib.request import Request, urlopen

root = Path(__file__).resolve().parents[1]
config = root / 'backend' / '.env'
if config.exists():
    for line in config.read_text(encoding='utf-8-sig').splitlines():
        if line.strip() and not line.lstrip().startswith('#') and '=' in line:
            name, value = line.split('=', 1)
            os.environ.setdefault(name.strip(), value.strip())

key = os.getenv('GROQ_API_KEY')
if not key:
    sys.exit('GROQ_API_KEY is not configured in the backend environment.')
try:
    request = Request('https://api.groq.com/openai/v1/models', headers={'Authorization': 'Bearer ' + key, 'User-Agent': 'PortfolioBackend/1.0'})
    with urlopen(request, timeout=15) as response:
        models = {m['id'] for m in json.load(response)['data'] if m.get('active', True)}
    model = os.getenv('GROQ_MODEL')
    if not model:
        model = next((m for m in ('llama-3.1-8b-instant', 'llama-3.3-70b-versatile', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b') if m in models), None)
    if not model or model not in models:
        print('Available model IDs:', ', '.join(sorted(models)))
        sys.exit('Choose an available chat model and set GROQ_MODEL privately, then retry.')
    os.environ['GROQ_MODEL'] = model
    os.environ['ENABLE_GENERATION'] = 'true'
    sys.path.insert(0, str(root / 'backend'))
    from generation import generate
    answer = generate('What input does this desktop application process?', [
        {'question': 'GNSS Gaussian SLD99 Processor', 'shortAnswer': 'This Python desktop application processes GNSS observations from gLAB .out files.'}
    ])
    if not answer:
        sys.exit('Authentication succeeded, but generation fell back. Model availability or the provider request needs investigation.')
    if config.exists() and not any(line.startswith('GROQ_MODEL=') and line.split('=', 1)[1].strip() for line in config.read_text(encoding='utf-8-sig').splitlines()):
        lines = [line for line in config.read_text(encoding='utf-8-sig').splitlines() if not line.startswith('GROQ_MODEL=')]
        config.write_text('\n'.join(lines + ['GROQ_MODEL=' + model]) + '\n', encoding='utf-8')
    print('Groq authentication and live generation passed. Model:', model)
    print('Response received; this smoke check does not certify factual accuracy or live Sanity retrieval.')
except HTTPError as error:
    sys.exit(f'Groq authentication/model lookup failed (HTTP {error.code}). No credential or response body logged.')
except (OSError, ValueError, KeyError, TypeError):
    sys.exit('Groq check failed due to a network or response error. No credential or response body logged.')
