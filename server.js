const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const app = express();
const START_PORT = 3000;
const DB_PATH = path.join(__dirname, 'database.json');

app.use(cors());
app.use(express.json());

// Serve static assets from the current directory
app.use(express.static(path.join(__dirname)));

// Helper to read database
function readDb() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      writeDb(getDefaultState());
    }
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database:", err);
    return getDefaultState();
  }
}

// Helper to write database
function writeDb(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error("Error writing database:", err);
  }
}

// Default state structure
function getDefaultState() {
  return {
    settings: {
      tone: "professional",
      soundEnabled: true,
      geminiApiKey: ""
    },
    metrics: {
      queryCount: 142
    },
    chatHistories: {},
    handoffSessions: {},
    customFaqs: {
      ecommerce: [],
      banking: [],
      telecom: [],
      hospitals: [],
      travel: [],
      education: [],
      software: []
    }
  };
}

// API Routes
app.get('/api/state', (req, res) => {
  const db = readDb();
  res.json(db);
});

app.post('/api/state', (req, res) => {
  const newState = req.body;
  const db = readDb();
  
  if (newState.settings) db.settings = newState.settings;
  if (newState.metrics) db.metrics = newState.metrics;
  if (newState.chatHistories) db.chatHistories = newState.chatHistories;
  if (newState.handoffSessions) db.handoffSessions = newState.handoffSessions;
  if (newState.customFaqs) db.customFaqs = newState.customFaqs;
  
  writeDb(db);
  res.json({ success: true, state: db });
});

app.post('/api/faqs', (req, res) => {
  const { industry, faq } = req.body;
  if (!industry || !faq) {
    return res.status(400).json({ error: "Missing industry or faq data" });
  }
  
  const db = readDb();
  if (!db.customFaqs[industry]) {
    db.customFaqs[industry] = [];
  }
  
  db.customFaqs[industry].push(faq);
  writeDb(db);
  res.json({ success: true, customFaqs: db.customFaqs });
});

app.delete('/api/faqs', (req, res) => {
  const { industry, index } = req.body;
  if (!industry || index === undefined) {
    return res.status(400).json({ error: "Missing industry or index" });
  }
  
  const db = readDb();
  if (db.customFaqs[industry] && db.customFaqs[industry][index] !== undefined) {
    db.customFaqs[industry].splice(index, 1);
    writeDb(db);
    res.json({ success: true, customFaqs: db.customFaqs });
  } else {
    res.status(404).json({ error: "FAQ entry not found" });
  }
});

app.post('/api/reset', (req, res) => {
  const defaults = getDefaultState();
  writeDb(defaults);
  res.json({ success: true, state: defaults });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Auto browser opening helper
function openBrowser(url) {
  const startCmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
  exec(`${startCmd} ${url}`, (err) => {
    if (err) {
      console.error("Failed to automatically open browser:", err);
    }
  });
}

// Recursive server starter with free port checking
function startServer(port) {
  const server = app.listen(port, () => {
    console.log(`==================================================`);
    console.log(`🚀 OmniSupport AI Server launched successfully!`);
    console.log(`🔗 Local Address: http://localhost:${port}`);
    console.log(`💾 Database file: ${DB_PATH}`);
    console.log(`==================================================`);
    
    // Automatically open the user's browser once server starts
    openBrowser(`http://localhost:${port}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`⚠️ Port ${port} is in use, trying next port ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error("Server startup error:", err);
    }
  });
}

startServer(START_PORT);
