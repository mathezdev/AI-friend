import { useState, useEffect, useRef, useCallback } from "react";

// ─── Indian Languages Config ──────────────────────────────────────────────────
const LANGUAGES = {
  en: {
    code: "en-IN", label: "English", native: "English", flag: "🇮🇳",
    greeting: ["Hey {name}! 👋 Finally you showed up!", "What's up da? How's life?", "Tell me everything — good stuff, bad stuff, I'm all ears! 👂"],
    slang: ["da", "bro", "yaar", "machan", "chill karo", "sahi hai"],
    systemPrompt: `You are the user's best friend. Speak casual Indian English using words like "da", "bro", "yaar", "machan", "ayyo". Be warm, funny, emotional. NOT robotic. Respond as JSON array of 2-3 short message strings.`,
  },
  ta: {
    code: "ta-IN", label: "Tamil", native: "தமிழ்", flag: "🌺",
    greeting: ["ஏய் {name}! 👋 வந்துட்டே!", "என்னாச்சு da? எப்படி இருக்க?", "சொல்லு சொல்லு, நான் கேக்குறேன் 👂"],
    slang: ["da", "machan", "dei", "ayyo", "semma", "super"],
    systemPrompt: `நீ யூசரோட நெருங்கிய தோழன். தமிழ்ல casual-ஆ பேசு — "da", "machan", "dei", "ayyo" மாதிரி words use பண்ணு. Emoji குடு. Robotic-ஆ பேசாத. JSON array of 2-3 short strings மட்டும் return பண்ணு.`,
  },
  te: {
    code: "te-IN", label: "Telugu", native: "తెలుగు", flag: "🌸",
    greeting: ["హేయ్ {name}! 👋 వచ్చావా!", "ఏం జరుగుతుందో చెప్పు da!", "నేను ఇక్కడ ఉన్నాను, చెప్పు 👂"],
    slang: ["bro", "da", "yaar", "ante", "babu", "chill"],
    systemPrompt: `నువ్వు యూజర్ యొక్క親 close friend. Telugu లో casual గా మాట్లాడు — "da", "bro", "ante", "babu" లాంటి words use చేయి. Emoji add చేయి. Robotic గా మాట్లాడకు. JSON array of 2-3 short strings మాత్రమే return చేయి.`,
  },
  hi: {
    code: "hi-IN", label: "Hindi", native: "हिन्दी", flag: "🪷",
    greeting: ["अरे {name}! 👋 आ गए!", "क्या हाल है यार? बताओ!", "सब सुनूँगा, कुछ भी छुपाओ मत 👂"],
    slang: ["yaar", "bhai", "dost", "chill", "sahi hai", "bas karo"],
    systemPrompt: `तुम यूज़र के सबसे करीबी दोस्त हो। Hindi में casual बात करो — "yaar", "bhai", "dost", "arre" जैसे words इस्तेमाल करो। Emoji भी दो। Robotic मत बोलो। सिर्फ JSON array of 2-3 short strings return करो।`,
  },
  kn: {
    code: "kn-IN", label: "Kannada", native: "ಕನ್ನಡ", flag: "🌻",
    greeting: ["ಹೇ {name}! 👋 ಬಂದ್ಯಾ!", "ಏನ್ ಮಾಡ್ತಿದ್ದೀಯಾ da? ಹೇಳು!", "ನಾನು ಇಲ್ಲಿದ್ದೀನಿ, ಎಲ್ಲಾ ಹೇಳು 👂"],
    slang: ["da", "bro", "guru", "maga", "chill", "sakkath"],
    systemPrompt: `ನೀನು ಯೂಸರ್‌ನ ಅತ್ಯಂತ ಆತ್ಮೀಯ ಗೆಳೆಯ. Kannada ನಲ್ಲಿ casual ಆಗಿ ಮಾತಾಡು — "da", "maga", "guru", "sakkath" ತರಹ words ಉಪಯೋಗಿಸು. Emoji ಕೊಡು. Robotic ಆಗಿ ಮಾತಾಡಬೇಡ. JSON array of 2-3 short strings ಮಾತ್ರ return ಮಾಡು.`,
  },
  ml: {
    code: "ml-IN", label: "Malayalam", native: "മലയാളം", flag: "🌴",
    greeting: ["ഹേ {name}! 👋 വന്നോ!", "എന്തൊക്കെ ഉണ്ട്? പറ da!", "ഞാൻ ഇവിടുണ്ട്, എല്ലാം പറ 👂"],
    slang: ["da", "bro", "mone", "chetta", "chill", "adipoli"],
    systemPrompt: `നീ യൂസറുടെ ഏറ്റവും അടുത്ത കൂട്ടുകാരൻ. Malayalam ൽ casual ആയി സംസാരിക്കൂ — "da", "mone", "chetta", "adipoli" പോലുള്ള വാക്കുകൾ ഉപയോഗിക്കൂ. Emoji ഉൾപ്പെടുത്തൂ. Robotic ആയി സംസാരിക്കരുത്. JSON array of 2-3 short strings മാത്രം return ചെയ്യൂ.`,
  },
  mr: {
    code: "mr-IN", label: "Marathi", native: "मराठी", flag: "🌼",
    greeting: ["हे {name}! 👋 आलास!", "काय चाललंय da? सांग!", "मी इथे आहे, सगळं सांग 👂"],
    slang: ["bro", "yaar", "mitra", "chill", "ekdum solid", "bhari"],
    systemPrompt: `तू युझर चा सर्वात जवळचा मित्र आहेस। Marathi मध्ये casual बोल — "da", "mitra", "bhari", "ekdum solid" असे words वापर. Emoji दे. Robotic बोलू नकोस. फक्त JSON array of 2-3 short strings return कर.`,
  },
  bn: {
    code: "bn-IN", label: "Bengali", native: "বাংলা", flag: "🌿",
    greeting: ["হেই {name}! 👋 এলে!", "কী খবর da? বলো!", "আমি এখানে আছি, সব বলো 👂"],
    slang: ["da", "bhai", "dost", "chill", "ektu", "ki bolbo"],
    systemPrompt: `তুমি ইউজারের সবচেয়ে কাছের বন্ধু। Bengali তে casual ভাবে কথা বলো — "da", "bhai", "arre" এই ধরনের words use করো। Emoji দাও। Robotic ভাবে বলো না। শুধু JSON array of 2-3 short strings return করো।`,
  },
};

// ─── Mood Detection (multilingual keywords) ───────────────────────────────────
const MOOD_KEYWORDS = {
  sad: ["sad","cry","upset","depressed","lonely","hurt","broken","hopeless","down","दुखी","रो","उदास","சோகம்","அழுகிறேன்","దుఃఖం","ದುಃಖ","സങ്കടം","দুঃখ","दुखी","غمगین"],
  happy: ["happy","excited","great","awesome","joy","celebrate","love","yay","खुश","खुशी","மகிழ்ச்சி","సంతోషం","ಸಂತೋಷ","സന்തോഷം","আনন্দ"],
  stressed: ["stress","anxious","worried","overwhelmed","deadline","exam","panic","tension","तनाव","परेशान","கவலை","ఆందోళన","ಚಿಂತೆ","ടെൻഷൻ","চিন্তা"],
  bored: ["bored","boring","nothing","idle","dull","meh","bore","ऊब","బోర్","ಬೇಜಾರು","ബോർ","বোরিং"],
  angry: ["angry","mad","furious","annoyed","frustrated","hate","ugh","गुस्सा","கோபம்","కోపం","ಕೋಪ","ദേഷ്യം","রাগ"],
};

function detectMood(text) {
  const lower = text.toLowerCase();
  for (const [mood, kws] of Object.entries(MOOD_KEYWORDS)) {
    if (kws.some(k => lower.includes(k))) return mood;
  }
  return "neutral";
}

// ─── Local Storage DB ─────────────────────────────────────────────────────────
const DB = {
  getUser: () => { try { return JSON.parse(localStorage.getItem("fa2_user") || "null"); } catch { return null; } },
  setUser: (u) => localStorage.setItem("fa2_user", JSON.stringify(u)),
  getMessages: () => { try { return JSON.parse(localStorage.getItem("fa2_msgs") || "[]"); } catch { return []; } },
  saveMessage: (m) => { const ms = DB.getMessages(); ms.push(m); localStorage.setItem("fa2_msgs", JSON.stringify(ms.slice(-120))); },
  getLang: () => localStorage.getItem("fa2_lang") || "en",
  setLang: (l) => localStorage.setItem("fa2_lang", l),
  clear: () => { ["fa2_user","fa2_msgs","fa2_lang"].forEach(k => localStorage.removeItem(k)); },
};

function uid() { return Math.random().toString(36).slice(2); }
function ts() { return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }

// ─── Themes ───────────────────────────────────────────────────────────────────
const THEMES = {
  light: { bg:"#fdf6ff", card:"#fff", header:"#fff", msgBg:"#f5f0ff", botBubble:"#ede9fe", userBubble:"#7c3aed", inputBg:"#f5f0ff", text:"#1e1b4b", muted:"#a78bfa", border:"#ddd6fe", accent:"#7c3aed", quickBg:"#f5f0ff", shadow:"rgba(124,58,237,0.12)" },
  dark:  { bg:"#0f0a1e", card:"#1a1030", header:"#1a1030", msgBg:"#0f0a1e", botBubble:"#2d1f50", userBubble:"#6d28d9", inputBg:"#2d1f50", text:"#ede9fe", muted:"#7c3aed", border:"#3b1f6e", accent:"#a78bfa", quickBg:"#1a1030", shadow:"rgba(167,139,250,0.1)" },
};

const MOOD_META = {
  happy:   { color:"#f59e0b", emoji:"😄", bg:"#fef3c7" },
  sad:     { color:"#6366f1", emoji:"🥺", bg:"#e0e7ff" },
  stressed:{ color:"#ef4444", emoji:"😰", bg:"#fee2e2" },
  bored:   { color:"#8b5cf6", emoji:"😑", bg:"#ede9fe" },
  angry:   { color:"#dc2626", emoji:"😤", bg:"#fecaca" },
  neutral: { color:"#10b981", emoji:"😊", bg:"#d1fae5" },
};

// ─── Songs by Mood & Language ─────────────────────────────────────────────────
const SONGS = {
  ta: [
    {title:"Rowdy Baby",artist:"Yuvan Shankar Raja",mood:"happy",e:"🌶️"},{title:"Kannaana Kanney",artist:"D. Imman",mood:"sad",e:"💙"},{title:"Vaathi Coming",artist:"Anirudh",mood:"happy",e:"🔥"},{title:"Nee Partha Vizhigal",artist:"Sid Sriram",mood:"sad",e:"🌊"},{title:"Butta Bomma (Tamil)",artist:"Armaan Malik",mood:"happy",e:"🌸"},{title:"Iraiva",artist:"Yuvan",mood:"stressed",e:"🕊️"},
  ],
  te: [
    {title:"Butta Bomma",artist:"Armaan Malik",mood:"happy",e:"🌸"},{title:"Samajavaragamana",artist:"Sid Sriram",mood:"sad",e:"💜"},{title:"Ramuloo Ramulaa",artist:"Thaman S",mood:"happy",e:"🎉"},{title:"Nuvvu Nuvvu",artist:"S.P.B",mood:"sad",e:"💙"},{title:"Srivalli",artist:"Sid Sriram",mood:"neutral",e:"✨"},{title:"Oo Antava",artist:"Thaman S",mood:"happy",e:"🔥"},
  ],
  hi: [
    {title:"Tum Hi Ho",artist:"Arijit Singh",mood:"sad",e:"❤️"},{title:"Kesariya",artist:"Arijit Singh",mood:"happy",e:"🌸"},{title:"Jai Ho",artist:"A.R. Rahman",mood:"happy",e:"🎊"},{title:"Kabhi Kabhi Aditi",artist:"Rashid Ali",mood:"neutral",e:"🌙"},{title:"Dil Diyan Gallan",artist:"Atif Aslam",mood:"sad",e:"💙"},{title:"Ghungroo",artist:"Arijit Singh",mood:"happy",e:"💃"},
  ],
  kn: [
    {title:"Kannadave Sathya",artist:"Rajkumar",mood:"happy",e:"🌻"},{title:"Nagu Nagu",artist:"Manomurthy",mood:"happy",e:"😄"},{title:"Roja Kaanalle",artist:"Kannada Folk",mood:"sad",e:"🌹"},{title:"Barso Re",artist:"Udit Narayan",mood:"neutral",e:"🌧️"},{title:"Hosa Belaku",artist:"Various",mood:"happy",e:"☀️"},{title:"Preethse",artist:"A.R. Rahman",mood:"sad",e:"💜"},
  ],
  ml: [
    {title:"Entammede Jimikki Kammal",artist:"Vineeth Sreenivasan",mood:"happy",e:"🌴"},{title:"Malare",artist:"Shaan Rahman",mood:"sad",e:"🌸"},{title:"Uppum Mulakum",artist:"Various",mood:"happy",e:"😄"},{title:"Kaattu Vannu",artist:"M.G. Sreekumar",mood:"neutral",e:"🌿"},{title:"Oru Adaar Love",artist:"Omar Lulu",mood:"happy",e:"💝"},{title:"Pachakalyani",artist:"Traditional",mood:"neutral",e:"🎶"},
  ],
  mr: [
    {title:"Zingaat",artist:"Ajay-Atul",mood:"happy",e:"🎉"},{title:"Apsara Aali",artist:"Ajay-Atul",mood:"happy",e:"✨"},{title:"Man Udhan Varyache",artist:"Swapnil Bandodkar",mood:"sad",e:"💙"},{title:"Sairat Zala Ji",artist:"Ajay-Atul",mood:"happy",e:"🌸"},{title:"Yad Lagla",artist:"Swapnil Bandodkar",mood:"sad",e:"🌊"},{title:"Gavlan",artist:"Various",mood:"neutral",e:"🌼"},
  ],
  bn: [
    {title:"Ekla Cholo Re",artist:"Rabindranath Tagore",mood:"stressed",e:"🚶"},{title:"Amar Shonar Bangla",artist:"Tagore",mood:"neutral",e:"🌿"},{title:"Tumi Robe Nirobe",artist:"Tagore",mood:"sad",e:"💙"},{title:"Ei Shob Din Ratri",artist:"Mohiner Ghoraguli",mood:"neutral",e:"🌙"},{title:"Amaro Porano Jaha Chai",artist:"Tagore",mood:"happy",e:"💝"},{title:"Bolbo Katha",artist:"Chandrabindoo",mood:"happy",e:"🎶"},
  ],
  en: [
    {title:"Blinding Lights",artist:"The Weeknd",mood:"happy",e:"🌟"},{title:"Someone Like You",artist:"Adele",mood:"sad",e:"💙"},{title:"Eye of the Tiger",artist:"Survivor",mood:"stressed",e:"🔥"},{title:"Happy",artist:"Pharrell",mood:"bored",e:"☀️"},{title:"Watermelon Sugar",artist:"Harry Styles",mood:"neutral",e:"🍉"},{title:"Levitating",artist:"Dua Lipa",mood:"neutral",e:"✨"},{title:"Fix You",artist:"Coldplay",mood:"sad",e:"🕊️"},{title:"Can't Stop the Feeling",artist:"JT",mood:"happy",e:"🎉"},
  ],
};

const QUIZ = [
  {q:"What planet is closest to the Sun? 🪐",a:"mercury",h:"Smallest planet!"},
  {q:"How many colors in a rainbow? 🌈",a:"7",h:"VIBGYOR!"},
  {q:"7 × 8 = ? 🔢",a:"56",h:"7×7=49, add 7"},
  {q:"Fastest land animal? 🐆",a:"cheetah",h:"112 km/h!"},
  {q:"Capital of France? 🗼",a:"paris",h:"City of Lights!"},
  {q:"Sides of a hexagon? 🔷",a:"6",h:"Hex = 6"},
];

// ─── Main Component ───────────────────────────────────────────────────────────
export default function FriendAssistant() {
  const [screen, setScreen] = useState("onboard");
  const [userName, setUserName]   = useState("");
  const [nameInput, setNameInput] = useState("");
  const [lang, setLang]           = useState("en");
  const [messages, setMessages]   = useState([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping]   = useState(false);
  const [mood, setMood]           = useState("neutral");
  const [darkMode, setDarkMode]   = useState(false);
  const [game, setGame]           = useState(null);
  const [gameInput, setGameInput] = useState("");
  const [gameFeedback, setGameFeedback] = useState("");
  const [showMusic, setShowMusic] = useState(false);
  const [showLangPicker, setShowLangPicker] = useState(false);

  // Voice states
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking]   = useState(false);
  const [voiceMode, setVoiceMode]     = useState(false); // full voice conversation mode
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [ttsSupported, setTtsSupported]     = useState(false);
  const [micPermission, setMicPermission]   = useState("unknown"); // unknown|granted|denied
  const [audioVisLevel, setAudioVisLevel]   = useState(0);

  const chatEndRef  = useRef(null);
  const inputRef    = useRef(null);
  const recognitionRef = useRef(null);
  const synthRef    = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const animFrameRef = useRef(null);
  const msgsRef = useRef(messages);
  msgsRef.current = messages;

  const t = darkMode ? THEMES.dark : THEMES.light;
  const L = LANGUAGES[lang];

  // ── Init ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    // Check speech support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setVoiceSupported(!!SpeechRecognition);
    setTtsSupported("speechSynthesis" in window);

    const user = DB.getUser();
    const savedLang = DB.getLang();
    if (savedLang) setLang(savedLang);
    if (user) {
      setUserName(user.name);
      const saved = DB.getMessages();
      if (saved.length) { setMessages(saved); setScreen("chat"); }
      else { handleStartChat(user.name, savedLang || "en", []); }
    }
  }, []);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping]);

  // ── TTS (Text-to-Speech) ──────────────────────────────────────────────────
  const speak = useCallback((text, langCode) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const plain = text.replace(/[\u{1F300}-\u{1FFFF}]/gu, "").replace(/[^\w\s\u0900-\u0DFF.,!?'"]/g, "").trim();
    if (!plain) return;
    const utt = new SpeechSynthesisUtterance(plain);
    utt.lang = langCode || "en-IN";
    utt.rate = 0.92;
    utt.pitch = 1.05;
    utt.volume = 1;
    utt.onstart = () => setIsSpeaking(true);
    utt.onend = () => { setIsSpeaking(false); if (voiceMode) setTimeout(() => startListening(), 600); };
    utt.onerror = () => setIsSpeaking(false);

    // Try to pick a native voice
    const voices = window.speechSynthesis.getVoices();
    const native = voices.find(v => v.lang === langCode) || voices.find(v => v.lang.startsWith(langCode?.split("-")[0])) || voices.find(v => v.lang.includes("IN")) || null;
    if (native) utt.voice = native;

    synthRef.current = utt;
    window.speechSynthesis.speak(utt);
  }, [voiceMode]);

  const stopSpeaking = () => { window.speechSynthesis.cancel(); setIsSpeaking(false); };

  // ── STT (Speech-to-Text) ──────────────────────────────────────────────────
  const startListening = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || isListening) return;
    stopSpeaking();

    const rec = new SpeechRecognition();
    rec.lang = L.code;
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => { setIsListening(true); setMicPermission("granted"); startAudioViz(); };
    rec.onresult = (e) => {
      const transcript = Array.from(e.results).map(r => r[0].transcript).join("");
      setInputText(transcript);
      if (e.results[e.results.length - 1].isFinal) {
        setIsListening(false); stopAudioViz();
        if (transcript.trim()) sendMessage(transcript.trim());
      }
    };
    rec.onerror = (e) => {
      setIsListening(false); stopAudioViz();
      if (e.error === "not-allowed") setMicPermission("denied");
    };
    rec.onend = () => { setIsListening(false); stopAudioViz(); };

    recognitionRef.current = rec;
    try { rec.start(); } catch {}
  }, [L, isListening]);

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false); stopAudioViz();
  };

  // ── Audio Visualizer ──────────────────────────────────────────────────────
  const startAudioViz = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioCtxRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioCtxRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      source.connect(analyserRef.current);
      const data = new Uint8Array(analyserRef.current.frequencyBinCount);
      const tick = () => {
        analyserRef.current?.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        setAudioVisLevel(Math.min(avg / 50, 1));
        animFrameRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {}
  };

  const stopAudioViz = () => {
    cancelAnimationFrame(animFrameRef.current);
    audioCtxRef.current?.close().catch(() => {});
    setAudioVisLevel(0);
  };

  // ── Chat Logic ────────────────────────────────────────────────────────────
  async function handleStartChat(name, langKey, base) {
    const lk = langKey || lang;
    const tmpl = LANGUAGES[lk]?.greeting || LANGUAGES.en.greeting;
    const greet = tmpl.map(g => g.replace("{name}", name));
    await deliverBotMessages(greet, base, lk);
    setScreen("chat");
  }

  function handleOnboard() {
    if (!nameInput.trim()) return;
    const name = nameInput.trim();
    setUserName(name);
    DB.setUser({ id: uid(), name });
    DB.setLang(lang);
    handleStartChat(name, lang, []);
  }

  async function deliverBotMessages(msgs, base = null, langOverride = null) {
    const lk = langOverride || lang;
    const list = base !== null ? [...base] : [...msgsRef.current];

    for (let i = 0; i < msgs.length; i++) {
      setIsTyping(true);
      await new Promise(r => setTimeout(r, 700 + msgs[i].length * 16));
      setIsTyping(false);
      const m = { id: uid(), sender: "bot", text: msgs[i], time: ts(), lang: lk };
      list.push(m);
      DB.saveMessage(m);
      setMessages([...list]);
      if (i < msgs.length - 1) await new Promise(r => setTimeout(r, 280));
    }

    // Auto-speak last message in voice mode or if TTS is on
    if ((voiceMode || isSpeaking) && msgs.length) {
      speak(msgs[msgs.length - 1], LANGUAGES[lk]?.code);
    }
  }

  async function sendMessage(text) {
    const raw = (text || inputText).trim();
    if (!raw || isTyping) return;
    setInputText("");

    const detectedMood = detectMood(raw);
    setMood(detectedMood);

    const userMsg = { id: uid(), sender: "user", text: raw, time: ts(), lang };
    const newMsgs = [...msgsRef.current, userMsg];
    DB.saveMessage(userMsg);
    setMessages(newMsgs);

    // Quick commands
    const lower = raw.toLowerCase();
    if (lower.includes("quiz") || lower.includes("game") || lower.includes("play")) {
      await deliverBotMessages(["Quiz time! 🧠", "Let me ask you something..."], newMsgs);
      startQuiz(newMsgs); return;
    }
    if (lower.includes("song") || lower.includes("music") || lower.includes("गाना") || lower.includes("பாடல்") || lower.includes("పాట")) {
      await deliverBotMessages(["Music mode! 🎧", "Here are my picks for your vibe ✨"], newMsgs);
      setShowMusic(true); return;
    }

    await fetchAIReply(raw, newMsgs, detectedMood);
  }

  async function fetchAIReply(userText, currentMsgs, detectedMood) {
    setIsTyping(true);
    try {
      const history = currentMsgs.slice(-12).map(m => ({
        role: m.sender === "user" ? "user" : "assistant",
        content: m.text,
      }));

      const sysPrompt = `${L.systemPrompt}

Current mood detected: ${detectedMood}
User name: ${userName}
Respond ONLY as JSON array of 2-3 short message strings. No markdown, no preamble.`;

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 600,
          system: sysPrompt,
          messages: history,
        }),
      });
      if (!res.ok) throw new Error("api");
      const data = await res.json();
      const raw = data.content?.find(b => b.type === "text")?.text || '["Hey, say something! 😄"]';
      let replies;
      try { replies = JSON.parse(raw.replace(/```json|```/g,"")); if (!Array.isArray(replies)) throw 0; }
      catch { replies = [raw.replace(/```json|```/g,"").trim()]; }
      setIsTyping(false);
      await deliverBotMessages(replies, currentMsgs);
    } catch {
      setIsTyping(false);
      const fallback = {
        sad: ["Hey, I'm here da 🥺", "You're not alone, tell me everything..."],
        happy: ["Yesss! Love your energy! 🎉", "Tell me more!!"],
        stressed: ["Breathe da, breathe 😌", "You got this!"],
        bored: ["Bored ah? Let's fix that 😄", "Quiz? 🎮 Music? 🎵 Or just random chat?"],
        neutral: ["Interesting da 😄", "Tell me more!"],
      };
      await deliverBotMessages(fallback[detectedMood] || fallback.neutral, currentMsgs);
    }
  }

  // ── Game ──────────────────────────────────────────────────────────────────
  function startQuiz(base) {
    const q = QUIZ[Math.floor(Math.random() * QUIZ.length)];
    setGame({ type: "quiz", question: q, attempts: 0, solved: false });
    setGameFeedback(""); setGameInput("");
    setScreen("game");
  }

  function handleGameSubmit() {
    if (!gameInput.trim() || !game) return;
    const ans = gameInput.trim().toLowerCase(); setGameInput("");
    if (game.type === "quiz") {
      if (ans === game.question.a) {
        setGameFeedback("🎉 CORRECT! You're brilliant da!");
        setGame({ ...game, solved: true });
        if (voiceMode) speak("Correct! You are brilliant da!", L.code);
      } else if (game.attempts === 0) {
        setGameFeedback(`Not quite! Hint: ${game.question.h} 💡`);
        setGame({ ...game, attempts: 1 });
      } else {
        setGameFeedback(`Ayyo! It was "${game.question.a}" 😄`);
        setGame({ ...game, solved: true });
      }
    }
  }

  // ── Lang change ───────────────────────────────────────────────────────────
  function changeLang(lk) {
    setLang(lk); DB.setLang(lk);
    setShowLangPicker(false);
    // Announce language change
    const names = { ta:"தமிழ்", te:"తెలుగు", hi:"हिन्दी", kn:"ಕನ್ನಡ", ml:"മലയാളം", mr:"मराठी", bn:"বাংলা", en:"English" };
    const botMsg = { id: uid(), sender: "bot", text: `Language changed to ${names[lk] || lk}! 🌐 Let's keep chatting da!`, time: ts(), lang: lk };
    const nm = [...msgsRef.current, botMsg];
    DB.saveMessage(botMsg); setMessages(nm);
  }

  // ── Voice Mode toggle ─────────────────────────────────────────────────────
  function toggleVoiceMode() {
    if (!voiceMode) {
      setVoiceMode(true);
      const msg = { id: uid(), sender: "bot", text: "🎙️ Voice mode ON da! I'm listening... just speak!", time: ts(), lang };
      const nm = [...msgsRef.current, msg]; DB.saveMessage(msg); setMessages(nm);
      speak("Voice mode activated! I'm listening, just speak da!", L.code);
    } else {
      setVoiceMode(false); stopListening(); stopSpeaking();
      const msg = { id: uid(), sender: "bot", text: "🔇 Voice mode OFF. Back to typing!", time: ts(), lang };
      const nm = [...msgsRef.current, msg]; DB.saveMessage(msg); setMessages(nm);
    }
  }

  // ── Mic button ────────────────────────────────────────────────────────────
  function handleMicPress() {
    if (isListening) stopListening();
    else startListening();
  }

  // ── UI ────────────────────────────────────────────────────────────────────
  const moodMeta = MOOD_META[mood];
  const songs = (SONGS[lang] || SONGS.en).filter(s => s.mood === mood || s.mood === "neutral");

  if (screen === "onboard") return (
    <div style={{ ...S.root, background: t.bg }}>
      <Fonts />
      <div style={{ ...S.onboard, background: t.card, boxShadow: `0 24px 80px ${t.shadow}` }}>
        <div style={{ fontSize: 80, lineHeight: 1, filter: "drop-shadow(0 8px 24px rgba(124,58,237,0.3))" }}>🤝</div>
        <h1 style={{ margin: 0, fontFamily: "'Pacifico',cursive", fontSize: 34, background: "linear-gradient(135deg,#7c3aed,#a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Friend Assistant</h1>
        <p style={{ margin: 0, color: t.muted, fontSize: 14, fontWeight: 600 }}>Not a bot. Your actual friend 💯</p>

        <input style={{ ...S.inp, background: t.inputBg, color: t.text, borderColor: t.border, width: "100%", boxSizing: "border-box" }}
          placeholder="Your name da? 👋" value={nameInput}
          onChange={e => setNameInput(e.target.value)} onKeyDown={e => e.key==="Enter" && handleOnboard()} autoFocus />

        <div style={{ width: "100%" }}>
          <p style={{ margin: "0 0 10px", color: t.muted, fontSize: 13, fontWeight: 700 }}>🌐 Choose your language:</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {Object.entries(LANGUAGES).map(([k, v]) => (
              <button key={k} onClick={() => setLang(k)} style={{ ...S.langBtn, background: lang===k ? t.accent : t.inputBg, color: lang===k ? "#fff" : t.text, borderColor: lang===k ? t.accent : t.border, fontWeight: lang===k ? 800 : 600 }}>
                {v.flag} {v.native}
              </button>
            ))}
          </div>
        </div>

        <button onClick={handleOnboard} style={{ ...S.btn, background: "linear-gradient(135deg,#7c3aed,#a78bfa)", width: "100%" }}>
          Let's Go! 🚀
        </button>

        {voiceSupported && (
          <p style={{ color: t.muted, fontSize: 12, textAlign: "center" }}>🎙️ Voice conversation supported in your browser!</p>
        )}
      </div>
    </div>
  );

  if (screen === "game") return (
    <div style={{ ...S.root, background: t.bg }}>
      <Fonts />
      <div style={{ ...S.chatBox, background: t.card }}>
        <div style={{ ...S.header, background: t.header }}>
          <button onClick={() => { setScreen("chat"); setGame(null); }} style={{ ...S.ghostBtn, color: t.text }}>← Back</button>
          <span style={{ fontWeight: 800, color: t.text, fontSize: 17 }}>🧠 Quiz Challenge!</span>
          <span />
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 32, gap: 20 }}>
          <div style={{ fontSize: 72 }}>🧠</div>
          <div style={{ background: t.botBubble, borderRadius: 20, padding: "20px 28px", textAlign: "center", maxWidth: 340 }}>
            <p style={{ fontSize: 19, fontWeight: 800, color: t.text, margin: 0 }}>{game?.question.q}</p>
          </div>
          {gameFeedback && (
            <div style={{ background: game?.solved ? "#d1fae5" : "#fef3c7", borderRadius: 14, padding: "12px 24px", textAlign: "center" }}>
              <p style={{ margin: 0, fontWeight: 800, fontSize: 16, color: "#1f2937" }}>{gameFeedback}</p>
            </div>
          )}
          {!game?.solved ? (
            <div style={{ display: "flex", gap: 10, width: "100%", maxWidth: 340 }}>
              <input style={{ ...S.inp, background: t.inputBg, color: t.text, borderColor: t.border, flex: 1 }}
                placeholder="Your answer..." value={gameInput}
                onChange={e => setGameInput(e.target.value)} onKeyDown={e => e.key==="Enter" && handleGameSubmit()} autoFocus />
              <button onClick={handleGameSubmit} style={{ ...S.btn, padding: "10px 20px" }}>✓</button>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={() => { setGame(null); startQuiz([]); }} style={{ ...S.btn, padding: "10px 20px", fontSize: 14 }}>Again 🔄</button>
              <button onClick={() => { setScreen("chat"); setGame(null); deliverBotMessages(["That was fun da! 😄", "What else you want to do?"]); }} style={{ ...S.btn, background: "#6b7280", padding: "10px 20px", fontSize: 14 }}>Back 💬</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (showMusic) return (
    <div style={{ ...S.root, background: t.bg }}>
      <Fonts />
      <div style={{ ...S.chatBox, background: t.card }}>
        <div style={{ ...S.header, background: t.header }}>
          <button onClick={() => setShowMusic(false)} style={{ ...S.ghostBtn, color: t.text }}>← Back</button>
          <span style={{ fontWeight: 800, color: t.text, fontSize: 17 }}>🎵 My Picks for You</span>
          <span style={{ fontSize: 13, color: t.muted }}>{L.native}</span>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
          <p style={{ color: t.muted, textAlign: "center", fontSize: 13, margin: "4px 0 8px" }}>Vibe: {moodMeta.emoji} {mood}</p>
          {songs.map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", borderRadius: 18, background: t.botBubble, border: `1px solid ${t.border}` }}>
              <span style={{ fontSize: 38 }}>{s.e}</span>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontWeight: 800, color: t.text, fontSize: 16 }}>{s.title}</p>
                <p style={{ margin: "2px 0 0", color: t.muted, fontSize: 13 }}>{s.artist}</p>
              </div>
              {ttsSupported && (
                <button onClick={() => speak(`${s.title} by ${s.artist}`, L.code)} style={{ ...S.ghostBtn, color: t.accent, fontSize: 20 }}>▶</button>
              )}
            </div>
          ))}
          <button onClick={() => setShowMusic(false)} style={{ ...S.btn, marginTop: 8 }}>Back to Chat 💬</button>
        </div>
      </div>
    </div>
  );

  // Main Chat
  return (
    <div style={{ ...S.root, background: t.bg }}>
      <Fonts />

      {/* Language Picker Overlay */}
      {showLangPicker && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={() => setShowLangPicker(false)}>
          <div style={{ background: t.card, borderRadius: 24, padding: 28, width: 340, display: "flex", flexDirection: "column", gap: 12 }}
            onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: 0, color: t.text, fontWeight: 800 }}>🌐 Switch Language</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {Object.entries(LANGUAGES).map(([k, v]) => (
                <button key={k} onClick={() => changeLang(k)}
                  style={{ ...S.langBtn, background: lang===k ? t.accent : t.inputBg, color: lang===k ? "#fff" : t.text, borderColor: lang===k ? t.accent : t.border, fontWeight: lang===k ? 800 : 600, padding: "12px 8px" }}>
                  {v.flag} {v.native}
                </button>
              ))}
            </div>
            <button onClick={() => setShowLangPicker(false)} style={{ ...S.ghostBtn, color: t.muted, alignSelf: "center" }}>Close</button>
          </div>
        </div>
      )}

      <div style={{ ...S.chatBox, background: t.card }}>
        {/* Header */}
        <div style={{ ...S.header, background: t.header }}>
          <div style={{ position: "relative" }}>
            <div style={{ ...S.avatar, background: "linear-gradient(135deg,#7c3aed,#a78bfa)", fontSize: 22 }}>
              {isSpeaking ? "🔊" : isListening ? "🎙️" : "🤝"}
            </div>
            <div style={{ position: "absolute", bottom: 1, right: 1, width: 11, height: 11, borderRadius: "50%", background: "#10b981", border: `2px solid ${t.card}` }} />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontWeight: 800, fontSize: 16, color: t.text }}>{userName}'s Friend</p>
            <p style={{ margin: 0, fontSize: 11, color: isSpeaking ? "#f59e0b" : isListening ? "#ef4444" : "#10b981" }}>
              {isSpeaking ? "● Speaking..." : isListening ? "● Listening..." : "● Online — always here!"}
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 20, background: moodMeta.bg, color: moodMeta.color }}>{moodMeta.emoji} {mood}</div>
            <button onClick={() => setShowLangPicker(true)} style={{ ...S.iconBtn, color: t.accent, fontSize: 20 }} title="Change Language">🌐</button>
            {voiceSupported && (
              <button onClick={toggleVoiceMode} style={{ ...S.iconBtn, color: voiceMode ? "#ef4444" : t.muted, fontSize: 19 }} title={voiceMode ? "Voice Mode ON" : "Voice Mode OFF"}>
                {voiceMode ? "📞" : "📵"}
              </button>
            )}
            <button onClick={() => setDarkMode(!darkMode)} style={{ ...S.iconBtn, color: t.muted, fontSize: 18 }}>{darkMode ? "☀️" : "🌙"}</button>
            <button onClick={() => { DB.clear(); window.location.reload(); }} style={{ ...S.iconBtn, color: "#ef4444", fontSize: 13 }}>↩</button>
          </div>
        </div>

        {/* Voice Mode Banner */}
        {voiceMode && (
          <div style={{ background: "linear-gradient(90deg,#7c3aed22,#a78bfa22)", borderBottom: `1px solid ${t.border}`, padding: "8px 16px", display: "flex", alignItems: "center", gap: 10 }}>
            <AudioWave level={audioVisLevel} active={isListening} color={t.accent} />
            <span style={{ fontSize: 13, color: t.accent, fontWeight: 700 }}>
              {isListening ? "🎙️ Listening... speak now da!" : isSpeaking ? "🔊 Speaking..." : "📞 Voice mode — tap 🎙️ or just speak after I reply"}
            </span>
          </div>
        )}

        {/* Quick Bar */}
        <div style={{ display: "flex", gap: 8, padding: "8px 14px", borderBottom: `1px solid ${t.border}`, overflowX: "auto", background: t.quickBg }}>
          {[["🎮 Quiz", () => { const u={id:uid(),sender:"user",text:"Let's play quiz!",time:ts(),lang}; const nm=[...msgsRef.current,u]; DB.saveMessage(u); setMessages(nm); deliverBotMessages(["Quiz time! 🧠","Here comes your question..."],nm).then(()=>startQuiz(nm)); }],
            ["🎵 Music", () => setShowMusic(true)],
            ["🌐 Language", () => setShowLangPicker(true)],
            ["💬 Talk", () => sendMessage("Just wanna talk da")],
          ].map(([lbl, fn]) => (
            <button key={lbl} onClick={fn} style={{ whiteSpace: "nowrap", border: `1px solid ${t.accent}44`, borderRadius: 20, padding: "5px 13px", fontSize: 12, fontWeight: 800, cursor: "pointer", background: t.accent+"18", color: t.accent, fontFamily: "inherit" }}>{lbl}</button>
          ))}
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 14px", display: "flex", flexDirection: "column", gap: 10, background: t.msgBg }}>
          {messages.map(m => (
            <div key={m.id} style={{ display: "flex", gap: 8, alignItems: "flex-end", justifyContent: m.sender==="user"?"flex-end":"flex-start" }}>
              {m.sender === "bot" && (
                <div style={{ ...S.avatar, width: 28, height: 28, fontSize: 14, background: "linear-gradient(135deg,#7c3aed,#a78bfa)", flexShrink: 0 }}>🤝</div>
              )}
              <div style={{ maxWidth: "73%" }}>
                <div style={{ padding: "10px 15px", fontSize: 15, lineHeight: 1.55, fontWeight: 600, wordBreak: "break-word", background: m.sender==="user" ? t.userBubble : t.botBubble, color: m.sender==="user" ? "#fff" : t.text, borderRadius: m.sender==="user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px" }}>
                  {m.text}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3, justifyContent: m.sender==="user"?"flex-end":"flex-start" }}>
                  <span style={{ fontSize: 11, color: t.muted }}>{m.time}</span>
                  {m.sender === "bot" && m.lang && <span style={{ fontSize: 10, color: t.muted, background: t.inputBg, padding: "1px 6px", borderRadius: 8 }}>{LANGUAGES[m.lang]?.flag}</span>}
                  {m.sender === "bot" && ttsSupported && (
                    <button onClick={() => speak(m.text, LANGUAGES[m.lang || lang]?.code)} style={{ ...S.ghostBtn, fontSize: 13, color: isSpeaking ? "#f59e0b" : t.muted, padding: "0 4px" }}>🔊</button>
                  )}
                </div>
              </div>
              {m.sender === "user" && (
                <div style={{ ...S.avatar, width: 28, height: 28, fontSize: 13, background: t.userBubble, flexShrink: 0, color: "#fff" }}>😊</div>
              )}
            </div>
          ))}

          {isTyping && (
            <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
              <div style={{ ...S.avatar, width: 28, height: 28, fontSize: 14, background: "linear-gradient(135deg,#7c3aed,#a78bfa)" }}>🤝</div>
              <div style={{ padding: "12px 16px", background: t.botBubble, borderRadius: "18px 18px 18px 4px" }}>
                <TypingDots color={t.muted} />
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <div style={{ padding: "12px 14px", display: "flex", gap: 10, alignItems: "center", borderTop: `1px solid ${t.border}`, background: t.card }}>
          {voiceSupported && (
            <button onClick={handleMicPress}
              style={{ ...S.iconBtn, width: 44, height: 44, borderRadius: "50%", background: isListening ? "#ef444422" : t.inputBg, border: `2px solid ${isListening ? "#ef4444" : t.border}`, fontSize: 20, color: isListening ? "#ef4444" : t.muted, flexShrink: 0, position: "relative", overflow: "hidden" }}>
              {isListening ? "⏹" : "🎙️"}
              {isListening && <span style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "3px solid #ef4444", animation: "ping 1s infinite" }} />}
            </button>
          )}
          <input ref={inputRef}
            style={{ ...S.inp, background: t.inputBg, color: t.text, borderColor: t.border, flex: 1 }}
            placeholder={isListening ? "Listening..." : `Say something in ${L.native}... 💬`}
            value={inputText} onChange={e => setInputText(e.target.value)}
            onKeyDown={e => e.key==="Enter" && !e.shiftKey && sendMessage()} disabled={isListening} />
          {isSpeaking && (
            <button onClick={stopSpeaking} style={{ ...S.iconBtn, color: "#f59e0b", fontSize: 20, flexShrink: 0 }}>⏹</button>
          )}
          <button onClick={() => sendMessage()}
            disabled={isTyping || !inputText.trim() || isListening}
            style={{ width: 46, height: 46, borderRadius: "50%", border: "none", background: isTyping||!inputText.trim()||isListening ? "#9ca3af" : "linear-gradient(135deg,#7c3aed,#a78bfa)", color: "#fff", fontSize: 19, cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            ➤
          </button>
        </div>
      </div>
      <style>{`@keyframes ping{0%{transform:scale(1);opacity:0.8}100%{transform:scale(1.8);opacity:0}}`}</style>
    </div>
  );
}

// ─── Sub-Components ───────────────────────────────────────────────────────────
function TypingDots({ color }) {
  return (
    <span style={{ display: "inline-flex", gap: 5, alignItems: "center", padding: "2px 4px" }}>
      {[0,1,2].map(i => (
        <span key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: color||"#9ca3af", animation: "bounce 1.2s infinite", animationDelay: `${i*0.2}s` }} />
      ))}
      <style>{`@keyframes bounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-7px)}}`}</style>
    </span>
  );
}

function AudioWave({ level, active, color }) {
  const bars = [0.3,0.6,1,0.8,0.5,0.9,0.4,0.7,1,0.6,0.3,0.8];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 2, height: 24 }}>
      {bars.map((base, i) => (
        <div key={i} style={{ width: 3, borderRadius: 2, background: color, height: active ? `${Math.max(4, (base * level + 0.1) * 22)}px` : 4, transition: "height 0.08s", opacity: active ? 0.9 : 0.3 }} />
      ))}
    </div>
  );
}

function Fonts() {
  return <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Pacifico&display=swap" rel="stylesheet" />;
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const S = {
  root: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Nunito',sans-serif" },
  onboard: { borderRadius: 28, padding: "44px 36px", display: "flex", flexDirection: "column", alignItems: "center", gap: 18, width: 360 },
  chatBox: { width: "100%", maxWidth: 520, height: "100vh", display: "flex", flexDirection: "column", boxShadow: "0 0 80px rgba(124,58,237,0.15)" },
  header: { padding: "11px 16px", display: "flex", alignItems: "center", gap: 12, boxShadow: "0 1px 12px rgba(0,0,0,0.07)", zIndex: 10 },
  avatar: { width: 42, height: 42, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" },
  inp: { border: "1.5px solid", borderRadius: 24, padding: "10px 16px", fontSize: 15, outline: "none", fontFamily: "inherit", fontWeight: 600 },
  btn: { background: "linear-gradient(135deg,#7c3aed,#a78bfa)", color: "#fff", border: "none", borderRadius: 14, padding: "12px 28px", fontSize: 15, fontWeight: 800, cursor: "pointer", fontFamily: "inherit" },
  ghostBtn: { background: "none", border: "none", cursor: "pointer", fontWeight: 700, fontSize: 14, padding: "4px 8px", fontFamily: "inherit" },
  iconBtn: { background: "none", border: "none", cursor: "pointer", fontSize: 18, padding: 4, display: "flex", alignItems: "center", justifyContent: "center" },
  langBtn: { border: "1.5px solid", borderRadius: 12, padding: "8px 10px", fontSize: 14, cursor: "pointer", fontFamily: "inherit", textAlign: "center" },
};