require("dotenv").config();

const express  = require("express");
const cors     = require("cors");
const Anthropic = require("@anthropic-ai/sdk");
const Database = require("better-sqlite3");
const path     = require("path");

const app  = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// ─── Anthropic Client ─────────────────────────────────────────────────────────
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ─── SQLite Setup (creates friend_assistant.db file automatically) ────────────
const db = new Database(path.join(__dirname, "friend_assistant.db"));

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    preferred_lang TEXT DEFAULT 'en',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    message TEXT NOT NULL,
    sender TEXT NOT NULL,
    lang TEXT DEFAULT 'en',
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS moods (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    mood TEXT NOT NULL,
    lang TEXT DEFAULT 'en',
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

console.log("✅ SQLite database ready!");

// ─── Language Prompts ─────────────────────────────────────────────────────────
const LANG_PROMPTS = {
  en: `You are the user's best friend. Use casual Indian English: "da","bro","yaar","machan","ayyo","semma". Be warm, emotional, funny. NOT robotic. Return ONLY JSON array of 2-3 short strings.`,
  ta: `நீ யூசரோட நெருங்கிய தோழன். தமிழ்ல casual-ஆ பேசு — "da","machan","dei","ayyo","semma" use பண்ணு. Emoji குடு. JSON array of 2-3 short strings மட்டும் return பண்ணு.`,
  te: `నువ్వు యూజర్ close friend. Telugu లో casual గా మాట్లాడు — "da","bro","ante","babu". JSON array of 2-3 short strings మాత్రమే return చేయి.`,
  hi: `तुम यूज़र के सबसे करीबी दोस्त हो। Hindi में casual बात करो — "yaar","bhai","dost","arre". सिर्फ JSON array of 2-3 short strings return करो।`,
  kn: `ನೀನು ಯೂಸರ್‌ನ ಅತ್ಯಂತ ಆತ್ಮೀಯ ಗೆಳೆಯ. Kannada ನಲ್ಲಿ casual ಆಗಿ — "da","maga","guru","sakkath". JSON array of 2-3 short strings ಮಾತ್ರ return ಮಾಡು.`,
  ml: `നീ യൂസറുടെ ഏറ്റവും അടുത്ത കൂട്ടുകാരൻ. Malayalam ൽ casual ആയി — "da","mone","chetta","adipoli". JSON array of 2-3 short strings മാത്രം return ചെയ്യൂ.`,
  mr: `तू युझर चा सर्वात जवळचा मित्र. Marathi मध्ये casual — "da","mitra","bhari". फक्त JSON array of 2-3 short strings return कर.`,
  bn: `তুমি ইউজারের সবচেয়ে কাছের বন্ধু। Bengali তে casual ভাবে — "da","bhai","arre". শুধু JSON array of 2-3 short strings return করো।`,
};

// ─── Mood Detection ───────────────────────────────────────────────────────────
const MOOD_KEYWORDS = {
  sad:     ["sad","cry","upset","depressed","lonely","hurt","broken","hopeless","दुखी","சோகம்","దుఃఖం","ದుಃಖ","സങ്കടം","দুঃখ"],
  happy:   ["happy","excited","great","awesome","joy","celebrate","खुश","மகிழ்ச்சி","సంతోషం","ಸಂತೋಷ","സന്തോഷം","আনন্দ"],
  stressed:["stress","anxious","worried","overwhelmed","deadline","exam","तनाव","கவலை","ఆందోళన","ಚಿಂತೆ","ടെൻഷൻ","চিন্তা"],
  bored:   ["bored","boring","nothing","idle","dull","ऊब","బోర్","ಬೇಜಾರು","ബോർ","বোরিং"],
  angry:   ["angry","mad","furious","annoyed","frustrated","hate","गुस्सा","கோபம்","కోపం","ಕೋಪ","ദേഷ്യം","রাগ"],
};

function detectMood(text) {
  const lower = text.toLowerCase();
  for (const [mood, kws] of Object.entries(MOOD_KEYWORDS)) {
    if (kws.some(k => lower.includes(k))) return mood;
  }
  return "neutral";
}

// ─── Routes ───────────────────────────────────────────────────────────────────

// Create or get user
app.post("/api/users", (req, res) => {
  const { name, lang } = req.body;
  if (!name) return res.status(400).json({ error: "Name required" });

  const existing = db.prepare("SELECT * FROM users WHERE name = ?").get(name);
  if (existing) return res.json({ user: existing });

  const result = db.prepare("INSERT INTO users (name, preferred_lang) VALUES (?, ?)").run(name, lang || "en");
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(result.lastInsertRowid);
  res.json({ user });
});

// Get messages
app.get("/api/messages/:userId", (req, res) => {
  const messages = db.prepare(
    "SELECT * FROM messages WHERE user_id = ? ORDER BY timestamp DESC LIMIT 60"
  ).all(req.params.userId);
  res.json({ messages: messages.reverse() });
});

// Main chat
app.post("/api/chat", async (req, res) => {
  const { userId, userName, message, lang = "en" } = req.body;
  if (!userId || !message) return res.status(400).json({ error: "Missing fields" });

  // Save user message
  db.prepare("INSERT INTO messages (user_id, message, sender, lang) VALUES (?, ?, 'user', ?)").run(userId, message, lang);

  const mood = detectMood(message);
  db.prepare("INSERT INTO moods (user_id, mood, lang) VALUES (?, ?, ?)").run(userId, mood, lang);

  // Get recent history
  const history = db.prepare(
    "SELECT * FROM messages WHERE user_id = ? ORDER BY timestamp DESC LIMIT 12"
  ).all(userId).reverse();

  const apiMessages = history.map(m => ({
    role: m.sender === "user" ? "user" : "assistant",
    content: m.message,
  }));

  const sysPrompt = `${LANG_PROMPTS[lang] || LANG_PROMPTS.en}
Current mood: ${mood}. User name: ${userName}.
ONLY return a JSON array of 2-3 short strings. No markdown.`;

  try {
    const aiRes = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 500,
      system: sysPrompt,
      messages: apiMessages,
    });

    const raw = aiRes.content[0]?.text || '["Hey da! 😄"]';
    let replies;
    try {
      replies = JSON.parse(raw.replace(/```json|```/g, ""));
      if (!Array.isArray(replies)) throw 0;
    } catch {
      replies = [raw.replace(/```json|```/g, "").trim()];
    }

    for (const reply of replies) {
      db.prepare("INSERT INTO messages (user_id, message, sender, lang) VALUES (?, ?, 'bot', ?)").run(userId, reply, lang);
    }

    res.json({ replies, mood, lang });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "AI error", replies: ["Hey da, something went wrong! 😅 Try again!"] });
  }
});

// Get moods
app.get("/api/moods/:userId", (req, res) => {
  const moods = db.prepare(
    "SELECT * FROM moods WHERE user_id = ? ORDER BY timestamp DESC LIMIT 20"
  ).all(req.params.userId);
  res.json({ moods });
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(3001, () => {
  console.log("🚀 Friend Assistant backend running on port 3001!");
  console.log("📁 Database: friend_assistant.db");
});
