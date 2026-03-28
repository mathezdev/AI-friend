// ─── Friend Assistant v2 — Express Backend (Multilingual + Voice) ─────────────
// server.js

const express = require("express");
const mysql   = require("mysql2/promise");
const cors    = require("cors");
const Anthropic = require("@anthropic-ai/sdk");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || "localhost",
  user:     process.env.DB_USER     || "root",
  password: process.env.DB_PASSWORD || "password",
  database: process.env.DB_NAME     || "friend_assistant",
  waitForConnections: true,
  connectionLimit: 10,
});

// ─── Language Config ──────────────────────────────────────────────────────────
const LANG_PROMPTS = {
  en: `You are the user's best friend. Use casual Indian English: "da","bro","yaar","machan","ayyo","semma". Be warm, emotional, funny. NOT robotic. Return ONLY JSON array of 2-3 short strings.`,
  ta: `நீ யூசரோட நெருங்கிய தோழன். தமிழ்ல casual-ஆ பேசு — "da","machan","dei","ayyo","semma" use பண்ணு. Emoji குடு. Robotic-ஆ பேசாத. JSON array of 2-3 short strings மட்டும் return பண்ணு.`,
  te: `నువ్వు యూజర్ close friend. Telugu లో casual గా మాట్లాడు — "da","bro","ante","babu". Emoji add చేయి. JSON array of 2-3 short strings మాత్రమే return చేయి.`,
  hi: `तुम यूज़र के सबसे करीबी दोस्त हो। Hindi में casual बात करो — "yaar","bhai","dost","arre". Emoji भी दो। सिर्फ JSON array of 2-3 short strings return करो।`,
  kn: `ನೀನು ಯೂಸರ್‌ನ ಅತ್ಯಂತ ಆತ್ಮೀಯ ಗೆಳೆಯ. Kannada ನಲ್ಲಿ casual ಆಗಿ — "da","maga","guru","sakkath". Emoji ಕೊಡು. JSON array of 2-3 short strings ಮಾತ್ರ return ಮಾಡು.`,
  ml: `നീ യൂസറുടെ ഏറ്റവും അടുത്ത കൂട്ടുകാരൻ. Malayalam ൽ casual ആയി — "da","mone","chetta","adipoli". Emoji ഉൾപ്പെടുത്തൂ. JSON array of 2-3 short strings മാത്രം return ചെയ്യൂ.`,
  mr: `तू युझर चा सर्वात जवळचा मित्र. Marathi मध्ये casual — "da","mitra","bhari". Emoji दे. फक्त JSON array of 2-3 short strings return कर.`,
  bn: `তুমি ইউজারের সবচেয়ে কাছের বন্ধু। Bengali তে casual ভাবে — "da","bhai","arre". Emoji দাও। শুধু JSON array of 2-3 short strings return করো।`,
};

const MOOD_KEYWORDS = {
  sad:     ["sad","cry","upset","depressed","lonely","hurt","broken","hopeless","दुखी","சோகம்","దుఃఖం","ದುಃಖ","സങ്കടം","দুঃখ"],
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

// Create / get user
app.post("/api/users", async (req, res) => {
  const { name, lang } = req.body;
  if (!name) return res.status(400).json({ error: "Name required" });
  const [rows] = await pool.query("SELECT * FROM users WHERE name = ?", [name]);
  if (rows.length) return res.json({ user: rows[0] });
  const [r] = await pool.query("INSERT INTO users (name, preferred_lang) VALUES (?, ?)", [name, lang || "en"]);
  const [u] = await pool.query("SELECT * FROM users WHERE id = ?", [r.insertId]);
  res.json({ user: u[0] });
});

// Update user language preference
app.patch("/api/users/:id/lang", async (req, res) => {
  const { lang } = req.body;
  await pool.query("UPDATE users SET preferred_lang = ? WHERE id = ?", [lang, req.params.id]);
  res.json({ ok: true });
});

// Get messages
app.get("/api/messages/:userId", async (req, res) => {
  const [rows] = await pool.query(
    "SELECT * FROM messages WHERE user_id = ? ORDER BY timestamp DESC LIMIT 60",
    [req.params.userId]
  );
  res.json({ messages: rows.reverse() });
});

// Main chat endpoint
app.post("/api/chat", async (req, res) => {
  const { userId, userName, message, lang = "en" } = req.body;
  if (!userId || !message) return res.status(400).json({ error: "Missing fields" });

  // Save user message
  await pool.query(
    "INSERT INTO messages (user_id, message, sender, lang, timestamp) VALUES (?, ?, 'user', ?, NOW())",
    [userId, message, lang]
  );

  const mood = detectMood(message);
  await pool.query(
    "INSERT INTO moods (user_id, mood, lang, timestamp) VALUES (?, ?, ?, NOW())",
    [userId, mood, lang]
  );

  // Get recent history
  const [history] = await pool.query(
    "SELECT * FROM messages WHERE user_id = ? ORDER BY timestamp DESC LIMIT 12",
    [userId]
  );
  const recent = history.reverse();

  const apiMessages = recent.map(m => ({
    role: m.sender === "user" ? "user" : "assistant",
    content: m.message,
  }));

  const sysPrompt = `${LANG_PROMPTS[lang] || LANG_PROMPTS.en}
Current mood: ${mood}. User name: ${userName}.
ONLY return a JSON array of 2-3 short strings. No markdown.`;

  const aiRes = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 500,
    system: sysPrompt,
    messages: apiMessages,
  });

  const raw = aiRes.content[0]?.text || '["Hey da! 😄"]';
  let replies;
  try { replies = JSON.parse(raw.replace(/```json|```/g, "")); if (!Array.isArray(replies)) throw 0; }
  catch { replies = [raw.replace(/```json|```/g, "").trim()]; }

  for (const reply of replies) {
    await pool.query(
      "INSERT INTO messages (user_id, message, sender, lang, timestamp) VALUES (?, ?, 'bot', ?, NOW())",
      [userId, reply, lang]
    );
  }

  res.json({ replies, mood, lang });
});

// Mood history
app.get("/api/moods/:userId", async (req, res) => {
  const [rows] = await pool.query(
    "SELECT * FROM moods WHERE user_id = ? ORDER BY timestamp DESC LIMIT 20",
    [req.params.userId]
  );
  res.json({ moods: rows });
});


app.listen(3001, () => console.log("Friend Assistant v2 backend on port 3001 🚀"));