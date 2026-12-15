"""Allowlisted published portfolio evidence, cached and ranked for grounded answers."""
import os
import re
import time
import json
import threading
import logging
import math
from http.client import HTTPException
from collections import Counter
from urllib.parse import urlencode, urlparse
from urllib.request import urlopen

_cache = []
_expires = 0
_lock = threading.Lock()
MAX_CORPUS_BYTES = 2 * 1024 * 1024
STOP = set('a an the is are what when how can i you me about do does to of my please'.split())

def tokens(text):
    return set(re.findall(r'[a-z0-9]+', text.lower())) - STOP

def safe_url(value):
    if not isinstance(value, str) or re.search(r'[\s\\\x00-\x1f\x7f]', value):
        return None
    if value in ('/projects', '/contact', '/about') or re.fullmatch(r'/(projects|blog)/[a-z0-9]+(?:-[a-z0-9]+)*', value):
        return value
    try:
        parsed = urlparse(value or '')
        return value if parsed.scheme in ('http', 'https') and parsed.netloc else None
    except (ValueError, TypeError):
        return None

def load_corpus():
    global _cache, _expires
    with _lock:
        if time.monotonic() < _expires:
            return _cache
        project = os.getenv('SANITY_PROJECT_ID', '')
        dataset = os.getenv('SANITY_DATASET', 'production')
        if not project:
            return []
        if not re.fullmatch(r'[a-z0-9-]+', project) or not re.fullmatch(r'[A-Za-z0-9_-]+', dataset):
            return []
        query = '''{
          "faqs": *[_type == "faq" && visibleToAssistant == true]{_id,question,shortAnswer,linkedSourceURL},
          "profile": *[_type == "profile" && _id == "profile"][0]{name,intro,degree,year,focus,availability,skills,email,github,linkedin},
          "projects": *[_type == "project"]{_id,title,"slug":slug.current,summary,problem,role,result,decisions,improvements,stack,stage,repoURL,attribution},
          "posts": *[_type == "post"]{_id,title,"slug":slug.current,excerpt,body}
        }'''
        url = f'https://{project}.api.sanity.io/v2025-02-19/data/query/{dataset}?' + urlencode({'query': query, 'perspective': 'published'})
        try:
            with urlopen(url, timeout=8) as response:
                body = response.read(MAX_CORPUS_BYTES + 1)
            if len(body) > MAX_CORPUS_BYTES:
                raise ValueError('Public corpus too large')
            documents = json.loads(body)['result']
            _cache = build_chunks(documents)
            _expires = time.monotonic() + 600
        except (HTTPException, OSError, ValueError, KeyError, TypeError):
            logging.getLogger(__name__).warning('Public CMS corpus unavailable; expired content discarded')
            _cache = []
            _expires = time.monotonic() + 30
        return _cache

def retrieve(question, documents):
    words = tokens(question)
    if not words:
        return None
    scored = [(len(words & tokens(d['question'])) / len(words), d) for d in documents]
    score, doc = max(scored, key=lambda item: item[0], default=(0, None))
    return doc if score >= 0.5 else None


def build_chunks(data):
    """Allowlisted published fields only. Draft content is never a corpus source."""
    if isinstance(data, list):  # Compatibility with existing FAQ fixtures.
        return [d for d in data if isinstance(d, dict) and isinstance(d.get('question'), str) and isinstance(d.get('shortAnswer'), str)]
    if not isinstance(data, dict):
        raise ValueError('Invalid public corpus')
    profile = data.get('profile')
    if profile is not None and not isinstance(profile, dict):
        raise ValueError('Invalid profile')
    for collection in ('faqs', 'projects', 'posts'):
        records = data.get(collection)
        if records is not None and (not isinstance(records, list) or any(not isinstance(record, dict) for record in records)):
            raise ValueError('Invalid public collection')
    for record in [profile or {}, *(data.get('projects') or []), *(data.get('posts') or [])]:
        for field, value in record.items():
            if field == 'body':
                if value is not None and not isinstance(value, list):
                    raise ValueError('Invalid article body')
                for block in value or []:
                    if isinstance(block, dict) and block.get('_type') == 'block':
                        spans = block.get('children', [])
                        if not isinstance(spans, list) or any(not isinstance(span, dict) or not isinstance(span.get('text', ''), str) for span in spans):
                            raise ValueError('Invalid article text')
            elif field in ('skills', 'stack'):
                if value is not None and (not isinstance(value, list) or any(not isinstance(item, str) for item in value)):
                    raise ValueError('Invalid public tags')
            elif value is not None and not isinstance(value, (str, int, float, bool)):
                raise ValueError('Invalid public field')
        if 'title' in record and not isinstance(record['title'], str):
            raise ValueError('Invalid public title')
    chunks = []

    def add(title, text, url, identity):
        if not isinstance(text, str) or not text.strip():
            return
        words = text.split()
        for start in range(0, len(words), 160):
            chunks.append({'question': title, 'shortAnswer': ' '.join(words[start:start + 200]), 'linkedSourceURL': url, 'id': f'{identity}:{start}', 'kind': 'content'})

    for faq in data.get('faqs') or []:
        if isinstance(faq, dict) and not str(faq.get('_id', '')).startswith(('drafts.', 'versions.')) and isinstance(faq.get('question'), str) and isinstance(faq.get('shortAnswer'), str):
            chunks.append({**faq, 'kind': 'faq'})
    profile = data.get('profile') or {}
    for title, fields, url in [
        ('Internship availability start date work mode contact', ['focus', 'availability', 'email'], '/contact'),
        ('Education skills degree university about', ['name', 'intro', 'degree', 'year', 'skills'], '/about'),
        ('Source code GitHub LinkedIn contact links', ['github', 'linkedin'], '/contact'),
    ]:
        text = '\n'.join(f'{key}: {", ".join(profile[key]) if isinstance(profile.get(key), list) else profile[key]}' for key in fields if profile.get(key))
        add(title, text, url, 'profile-' + url)
    for project in data.get('projects') or []:
        slug = project.get('slug', '')
        if not isinstance(slug, str) or not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', slug) or str(project.get('_id', '')).startswith(('drafts.', 'versions.')):
            continue
        fields = ['summary', 'problem', 'role', 'result', 'decisions', 'improvements', 'stack', 'stage', 'repoURL', 'attribution']
        text = '\n'.join(f'{key}: {", ".join(project[key]) if isinstance(project.get(key), list) else project[key]}' for key in fields if project.get(key))
        add(project.get('title', slug) + ' project source code', text, '/projects/' + slug, project.get('_id', slug))
    for post in data.get('posts') or []:
        slug = post.get('slug', '')
        if not isinstance(slug, str) or not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', slug) or str(post.get('_id', '')).startswith(('drafts.', 'versions.')):
            continue
        body = ' '.join(''.join(s.get('text', '') for s in b.get('children', []) if isinstance(s, dict)) for b in (post.get('body') or []) if isinstance(b, dict) and b.get('_type') == 'block')
        add(post.get('title', slug), (post.get('excerpt') or '') + ' ' + body, '/blog/' + slug, post.get('_id', slug))
    return chunks


def retrieve_chunks(question, documents, limit=4):
    """BM25-style relevance with title weighting; never call a model without a match."""
    aliases = {'available': 'availability', 'internships': 'internship', 'projects': 'project', 'built': 'project', 'repositories': 'github', 'coding': 'code'}
    def terms(text):
        return [aliases.get(w, w) for w in re.findall(r'[a-z0-9]+', text.lower()) if w not in STOP]
    query = set(terms(question))
    if not query or not documents:
        return []
    bags = [terms(d['question'] + ' ' + d['question'] + ' ' + d['shortAnswer']) for d in documents]
    avg = sum(map(len, bags)) / len(bags) or 1
    frequency = Counter(t for bag in bags for t in set(bag))
    scored = []
    for doc, bag in zip(documents, bags):
        counts = Counter(bag)
        overlap = query & counts.keys()
        if not overlap or len(overlap) / len(query) < 0.35:
            continue
        score = sum(math.log(1 + (len(bags) - frequency[t] + 0.5) / (frequency[t] + 0.5)) * counts[t] * 2.2 / (counts[t] + 1.2 * (0.25 + 0.75 * len(bag) / avg)) for t in overlap)
        scored.append((score, doc))
    return [d for _, d in sorted(scored, key=lambda pair: pair[0], reverse=True)[:limit]]
