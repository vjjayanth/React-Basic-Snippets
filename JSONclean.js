const express = require('express');
const https = require('https');

const app = express();
app.use(express.json());

const CODERBYTE_URL = 'https://coderbyte.com/api/challenges/json/json-cleaning';
const DEFAULT_BAD = ['N/A', '-', ''];

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch (err) { reject(err); }
      });
    }).on('error', reject);
  });
}

function clean(obj, bad = DEFAULT_BAD, counter = { count: 0 }) {
  if (Array.isArray(obj)) {
    return obj
      .map(item => (item && typeof item === 'object') ? clean(item, bad, counter) : item)
      .filter(item => {
        if (typeof item === 'string' && bad.includes(item)) { counter.count++; return false; }
        if (item === null || item === undefined) { counter.count++; return false; }
        return true;
      });
  }

  if (obj && typeof obj === 'object') {
    for (const key of Object.keys(obj)) {
      const val = obj[key];
      if (typeof val === 'string' && bad.includes(val)) {
        delete obj[key];
        counter.count++;
      } else if (val === null || val === undefined) {
        delete obj[key];
        counter.count++;
      } else if (typeof val === 'object') {
        const cleaned = clean(val, bad, counter);
        const isEmptyArray = Array.isArray(cleaned) && cleaned.length === 0;
        const isEmptyObject = !Array.isArray(cleaned) && Object.keys(cleaned).length === 0;
        if (isEmptyArray || isEmptyObject) delete obj[key];
        else obj[key] = cleaned;
      }
    }
  }

  return obj;
}

app.post('/clean', async (req, res) => {
  try {
    const payload = req.body;
    const counter = { count: 0 };
    const cleaned = clean(payload, DEFAULT_BAD, counter);
    cleaned.items_removed = counter.count;
    res.json(cleaned);
  } catch (err) {
    res.status(400).json({ error: 'Invalid JSON', details: err.message });
  }
});

app.get('/clean', async (req, res) => {
  try {
    if (req.query.source === 'coderbyte') {
      const data = await fetchJson(CODERBYTE_URL);
      const counter = { count: 0 };
      const cleaned = clean(data, DEFAULT_BAD, counter);
      cleaned.items_removed = counter.count;
      return res.json(cleaned);
    }
    res.status(400).json({ error: 'Unsupported source. Use ?source=coderbyte or POST JSON to /clean' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch or clean JSON', details: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`JSON cleaner listening on port ${PORT}`);
});
