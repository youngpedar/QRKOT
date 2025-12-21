const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3001;
const DB_FILE = path.join(__dirname, 'likes.json');

app.use(cors());
app.use(express.json());

// Initialize DB if not exists
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ likes: 0 }));
}

function getLikes() {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data).likes || 0;
  } catch (err) {
    return 0;
  }
}

function saveLikes(count) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ likes: count }));
}

app.get('/api/likes', (req, res) => {
  const count = getLikes();
  res.json({ value: count });
});

app.get('/api/likes/hit', (req, res) => {
  // We use GET for hit to match the simple fetch logic, but POST is semantically better.
  // However, to keep frontend changes minimal and consistent with previous "hit" logic which might have been GET
  // actually countapi uses GET for hit usually. Let's support GET for simplicity in migration.
  let count = getLikes();
  count++;
  saveLikes(count);
  res.json({ value: count });
});

app.listen(PORT, () => {
  console.log(`Like server running on port ${PORT}`);
});
