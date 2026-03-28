import { useState, useEffect, useRef } from "react";

const LANGUAGES = {
  en: { code: "en-IN", label: "English", native: "English", flag: "🇮🇳", greeting: ["Hey {name}! 👋 Finally you showed up!", "What's up da? How's life?", "Tell me everything — good stuff, bad stuff, I'm all ears! 👂"] },
  ta: { code: "ta-IN", label: "Tamil", native: "தமிழ்", flag: "🌺", greeting: ["ஏய் {name}! 👋 வந்துட்டே!", "என்னாச்சு da? எப்படி இருக்க?", "சொல்லு சொல்லு, நான் கேக்குறேன் 👂"] },
  te: { code: "te-IN", label: "Telugu", native: "తెలుగు", flag: "🌸", greeting: ["హేయ్ {name}! 👋 వచ్చావా!", "ఏం జరుగుతుందో చెప్పు da!", "నేను ఇక్కడ ఉన్నాను, చెప్పు 👂"] },
  hi: { code: "hi-IN", label: "Hindi", native: "हिन्दी", flag: "🪷", greeting: ["अरे {name}! 👋 आ गए!", "क्या हाल है यार? बताओ!", "सब सुनूँगा, कुछ भी छुपाओ मत 👂"] },
  kn: { code: "kn-IN", label: "Kannada", native: "ಕನ್ನಡ", flag: "🌻", greeting: ["ಹೇ {name}! 👋 ಬಂದ್ಯಾ!", "ಏನ್ ಮಾಡ್ತಿದ್ದೀಯಾ da? ಹೇಳು!", "ನಾನು ಇಲ್ಲಿದ್ದೀನಿ, ಎಲ್ಲಾ ಹೇಳು 👂"] },
  ml: { code: "ml-IN", label: "Malayalam", native: "മലയാളം", flag: "🌴", greeting: ["ഹേ {name}! 👋 വന്നോ!", "എന്തൊക്കെ ഉണ്ട്? പറ da!", "ഞാൻ ഇവിടുണ്ട്, എല്ലാം പറ 👂"] },
  mr: { code: "mr-IN", label: "Marathi", native: "मराठी", flag: "🌼", greeting: ["हे {name}! 👋 आलास!", "काय चाललंय da? सांग!", "मी इथे आहे, सगळं सांग 👂"] },
  bn: { code: "bn-IN", label: "Bengali", native: "বাংলা", flag: "🌿", greeting: ["হেই {name}! 👋 এলে!", "কী খবর da? বলো!", "আমি এখানে আছি, সব বলো 👂"] },
};

const MOOD_KEYWORDS = {
  sad: ["sad","cry","upset","depressed","lonely","hurt","broken","hopeless","दुखी","சோகம்","దుఃఖం","ದುಃಖ","സങ്കടം","দুঃখ"],
  happy: ["happy","excited","great","awesome","joy","celebrate","खुश","மகிழ்ச்சி","సంతోషం","ಸಂತೋಷ","സന്തോഷം","আনন্দ"],
  stressed: ["stress","anxious","worried","overwhelmed","deadline","exam","तनाव","கவலை","ఆందోళన","ಚಿಂತೆ","ടെൻഷൻ","চিন্তা"],
  bored: ["bored","boring","nothing","idle","dull","ऊब","బోర్","ಬೇಜಾರು","ബോർ","বোরিং"],
  angry: ["angry","mad","furious","annoyed","frustrated","hate","गुस्सा","கோபம்","కోపం","ಕೋಪ","ദേഷ്യം","রাগ"],
};

function detectMood(text) {
  const lower = text.toLowerCase();
  for (const [mood, kws] of Object.entries(MOOD_KEYWORDS)) {
    if (kws.some(k => lower.includes(k))) return mood;
  }
  return "neutral";
}

const SONGS = {
  ta: [{title:"Rowdy Baby",artist:"Yuvan",mood:"happy",e:"🌶️"},{title:"Kannaana Kanney",artist:"D. Imman",mood:"sad",e:"💙"},{title:"Vaathi Coming",artist:"Anirudh",mood:"happy",e:"🔥"},{title:"Nee Partha Vizhigal",artist:"Sid Sriram",mood:"sad",e:"🌊"}],
  te: [{title:"Butta Bomma",artist:"Armaan Malik",mood:"happy",e:"🌸"},{title:"Samajavaragamana",artist:"Sid Sriram",mood:"sad",e:"💜"},{title:"Srivalli",artist:"Sid Sriram",mood:"neutral",e:"✨"}],
  hi: [{title:"Tum Hi Ho",artist:"Arijit Singh",mood:"sad",e:"❤️"},{title:"Kesariya",artist:"Arijit Singh",mood:"happy",e:"🌸"},{title:"Ghungroo",artist:"Arijit Singh",mood:"happy",e:"💃"}],
  kn: [{title:"Kannadave Sathya",artist:"Rajkumar",mood:"happy",e:"🌻"},{title:"Nagu Nagu",artist:"Manomurthy",mood:"happy",e:"😄"}],
  ml: [{title:"Entammede Jimikki Kammal",artist:"Vineeth",mood:"happy",e:"🌴"},{title:"Malare",artist:"Shaan Rahman",mood:"sad",e:"🌸"}],
  mr: [{title:"Zingaat",artist:"Ajay-Atul",mood:"happy",e:"🎉"},{title:"Apsara Aali",artist:"Ajay-Atul",mood:"happy",e:"✨"}],
  bn: [{title:"Ekla Cholo Re",artist:"Tagore",mood:"stressed",e:"🚶"},{title:"Tumi Robe Nirobe",artist:"Tagore",mood:"sad",e:"💙"}],
  en: [{title:"Blinding Lights",artist:"The Weeknd",mood:"happy",e:"🌟"},{title:"Someone Like You",artist:"Adele",mood:"sad",e:"💙"},{title:"Happy",artist:"Pharrell",mood:"bored",e:"☀️"},{title:"Fix You",artist:"Coldplay",mood:"sad",e:"🕊️"}],
};

const QUIZ = [
  {q:"What planet is closest to the Sun? 🪐",a:"mercury",h:"Smallest planet!"},
  {q:"How many colors in a rainbow? 🌈",a:"7",h:"VIBGYOR!"},
  {q:"7 × 8 = ? 🔢",a:"56",h:"7×7=49, add 7"},
  {q:"Fastest land animal? 🐆",a:"cheetah",h:"112 km/h!"},
  {q:"Capital of France? 🗼",a:"paris",h:"City of Lights!"},
];

const MOOD_META = {
  happy:{color:"#f59e0b",emoji:"😄",bg:"#fef3c7"},
  sad:{color:"#6366f1",emoji:"🥺",bg:"#e0e7ff"},
  stressed:{color:"#ef4444",emoji:"😰",bg:"#fee2e2"},
  bored:{color:"#8b5cf6",emoji:"😑",bg:"#ede9fe"},
  angry:{color:"#dc2626",emoji:"😤",bg:"#fecaca"},
  neutral:{color:"#10b981",emoji:"😊",bg:"#d1fae5"},
};

const THEMES = {
  light:{bg:"#fdf6ff",card:"#fff",header:"#fff",msgBg:"#f5f0ff",botBubble:"#ede9fe",userBubble:"#7c3aed",inputBg:"#f5f0ff",text:"#1e1b4b",muted:"#a78bfa",border:"#ddd6fe",accent:"#7c3aed",quickBg:"#f5f0ff"},
  dark:{bg:"#0f0a1e",card:"#1a1030",header:"#1a1030",msgBg:"#0f0a1e",botBubble:"#2d1f50",userBubble:"#6d28d9",inputBg:"#2d1f50",text:"#ede9fe",muted:"#7c3aed",border:"#3b1f6e",accent:"#a78bfa",quickBg:"#1a1030"},
};

const DB = {
  getUser:()=>{try{return JSON.parse(localStorage.getItem("fa2_user")||"null")}catch{return null}},
  setUser:(u)=>localStorage.setItem("fa2_user",JSON.stringify(u)),
  getMessages:()=>{try{return JSON.parse(localStorage.getItem("fa2_msgs")||"[]")}catch{return[]}},
  saveMessage:(m)=>{const ms=DB.getMessages();ms.push(m);localStorage.setItem("fa2_msgs",JSON.stringify(ms.slice(-120)))},
  getLang:()=>localStorage.getItem("fa2_lang")||"en",
  setLang:(l)=>localStorage.setItem("fa2_lang",l),
  clear:()=>["fa2_user","fa2_msgs","fa2_lang"].forEach(k=>localStorage.removeItem(k)),
};

function uid(){return Math.random().toString(36).slice(2)}
function ts(){return new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}

export default function App() {
  const [screen, setScreen] = useState("onboard");
  const [userName, setUserName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [lang, setLang] = useState("en");
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [mood, setMood] = useState("neutral");
  const [darkMode, setDarkMode] = useState(false);
  const [game, setGame] = useState(null);
  const [gameInput, setGameInput] = useState("");
  const [gameFeedback, setGameFeedback] = useState("");
  const [showMusic, setShowMusic] = useState(false);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceSupported] = useState(!!(window.SpeechRecognition||window.webkitSpeechRecognition));
  const [ttsSupported] = useState("speechSynthesis" in window);
  const [transcript, setTranscript] = useState("");

  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const recRef = useRef(null);
  const msgsRef = useRef(messages);
  const userNameRef = useRef(userName);
  const langRef = useRef(lang);
  msgsRef.current = messages;
  userNameRef.current = userName;
  langRef.current = lang;

  const t = darkMode ? THEMES.dark : THEMES.light;
  const L = LANGUAGES[lang];

  useEffect(()=>{
    const user = DB.getUser();
    const savedLang = DB.getLang();
    if(savedLang) setLang(savedLang);
    if(user){
      setUserName(user.name);
      const saved = DB.getMessages();
      if(saved.length){setMessages(saved);setScreen("chat");}
      else{startChat(user.name,savedLang||"en",[]);}
    }
  },[]);

  useEffect(()=>{chatEndRef.current?.scrollIntoView({behavior:"smooth"})},[messages,isTyping]);

  // ── TTS ──────────────────────────────────────────────────────────────────
  function speak(text, langCode) {
    if(!ttsSupported) return;
    window.speechSynthesis.cancel();
    const plain = text.replace(/[^\w\s\u0900-\u0DFF\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F.,!?]/g,"").trim();
    if(!plain) return;
    const utt = new SpeechSynthesisUtterance(plain);
    utt.lang = langCode||"en-IN";
    utt.rate = 0.9;
    utt.onstart=()=>setIsSpeaking(true);
    utt.onend=()=>setIsSpeaking(false);
    utt.onerror=()=>setIsSpeaking(false);
    const voices = window.speechSynthesis.getVoices();
    const v = voices.find(v=>v.lang===langCode)||voices.find(v=>v.lang.startsWith(langCode?.split("-")[0]))||null;
    if(v) utt.voice=v;
    window.speechSynthesis.speak(utt);
  }

  // ── STT ──────────────────────────────────────────────────────────────────
  function startListening() {
    const SR = window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR||isListening) return;
    window.speechSynthesis.cancel();

    const rec = new SR();
    rec.lang = LANGUAGES[langRef.current]?.code||"en-IN";
    rec.continuous = false;
    rec.interimResults = true;

    let finalText = "";

    rec.onstart=()=>{setIsListening(true);setTranscript("");};

    rec.onresult=(e)=>{
      let interim = "";
      for(let i=e.resultIndex;i<e.results.length;i++){
        if(e.results[i].isFinal){
          finalText += e.results[i][0].transcript;
        } else {
          interim += e.results[i][0].transcript;
        }
      }
      setTranscript(finalText||interim);
      setInputText(finalText||interim);
    };

    rec.onend=()=>{
      setIsListening(false);
      setTranscript("");
      if(finalText.trim()){
        // Send the voice message
        handleSendVoice(finalText.trim());
      }
    };

    rec.onerror=(e)=>{
      console.log("Speech error:",e.error);
      setIsListening(false);
      setTranscript("");
      if(finalText.trim()){
        handleSendVoice(finalText.trim());
      }
    };

    recRef.current = rec;
    rec.start();
  }

  function stopListening() {
    recRef.current?.stop();
  }

  function handleSendVoice(text) {
    setInputText("");
    sendMessage(text);
  }

  // ── Chat ──────────────────────────────────────────────────────────────────
  async function startChat(name, lk, base) {
    const tmpl = LANGUAGES[lk]?.greeting||LANGUAGES.en.greeting;
    const greet = tmpl.map(g=>g.replace("{name}",name));
    await deliverBotMessages(greet, base, lk);
    setScreen("chat");
  }

  function handleOnboard() {
    if(!nameInput.trim()) return;
    const name = nameInput.trim();
    setUserName(name);
    DB.setUser({id:uid(),name});
    DB.setLang(lang);
    startChat(name, lang, []);
  }

  async function deliverBotMessages(msgs, base=null, langOverride=null) {
    const lk = langOverride||langRef.current;
    const list = base!==null?[...base]:[...msgsRef.current];
    for(let i=0;i<msgs.length;i++){
      setIsTyping(true);
      await new Promise(r=>setTimeout(r,600+msgs[i].length*15));
      setIsTyping(false);
      const m={id:uid(),sender:"bot",text:msgs[i],time:ts(),lang:lk};
      list.push(m);
      DB.saveMessage(m);
      setMessages([...list]);
      if(i<msgs.length-1) await new Promise(r=>setTimeout(r,250));
    }
    // Speak last message
    if(msgs.length) speak(msgs[msgs.length-1], LANGUAGES[lk]?.code);
  }

  async function sendMessage(text) {
    const raw = (text||inputText).trim();
    if(!raw||isTyping) return;
    setInputText("");

    const detectedMood = detectMood(raw);
    setMood(detectedMood);

    const userMsg={id:uid(),sender:"user",text:raw,time:ts(),lang:langRef.current};
    const newMsgs=[...msgsRef.current,userMsg];
    DB.saveMessage(userMsg);
    setMessages(newMsgs);

    const lower = raw.toLowerCase();
    if(lower.includes("quiz")||lower.includes("game")||lower.includes("play")){
      await deliverBotMessages(["Quiz time! 🧠","Here comes your question..."],newMsgs);
      startQuiz();return;
    }
    if(lower.includes("song")||lower.includes("music")||lower.includes("பாடல்")||lower.includes("పాట")||lower.includes("गाना")){
      await deliverBotMessages(["Music mode! 🎧","Here are my picks ✨"],newMsgs);
      setShowMusic(true);return;
    }

    await fetchAIReply(raw, newMsgs, detectedMood);
  }

  async function fetchAIReply(userText, currentMsgs, detectedMood) {
    setIsTyping(true);
    try {
      const res = await fetch("http://localhost:3001/api/chat", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({
          userId: DB.getUser()?.id||"1",
          userName: userNameRef.current,
          message: userText,
          lang: langRef.current,
        }),
      });
      const data = await res.json();
      const replies = data.replies||["Hey da! 😄"];
      setIsTyping(false);
      await deliverBotMessages(replies, currentMsgs);
    } catch(e) {
      console.error("Chat error:",e);
      setIsTyping(false);
      const fallback={
        sad:["Hey, I'm here da 🥺","Tell me everything..."],
        happy:["Yesss! 🎉","Tell me more!!"],
        stressed:["Breathe da 😌","You got this!"],
        bored:["Let's fix that 😄","Quiz? 🎮 Music? 🎵"],
        neutral:["Interesting da 😄","Tell me more!"],
      };
      await deliverBotMessages(fallback[detectedMood]||fallback.neutral, currentMsgs);
    }
  }

  // ── Game ──────────────────────────────────────────────────────────────────
  function startQuiz() {
    const q=QUIZ[Math.floor(Math.random()*QUIZ.length)];
    setGame({type:"quiz",question:q,attempts:0,solved:false});
    setGameFeedback("");setGameInput("");
    setScreen("game");
  }

  function handleGameSubmit() {
    if(!gameInput.trim()||!game) return;
    const ans=gameInput.trim().toLowerCase();setGameInput("");
    if(ans===game.question.a){
      setGameFeedback("🎉 CORRECT! You're brilliant da!");
      setGame({...game,solved:true});
      speak("Correct! You are brilliant da!",L.code);
    } else if(game.attempts===0){
      setGameFeedback(`Not quite! Hint: ${game.question.h} 💡`);
      setGame({...game,attempts:1});
    } else {
      setGameFeedback(`Ayyo! It was "${game.question.a}" 😄`);
      setGame({...game,solved:true});
    }
  }

  function changeLang(lk) {
    setLang(lk);DB.setLang(lk);setShowLangPicker(false);
    const names={ta:"தமிழ்",te:"తెలుగు",hi:"हिन्दी",kn:"ಕನ್ನಡ",ml:"മലയാളം",mr:"मराठी",bn:"বাংলা",en:"English"};
    const botMsg={id:uid(),sender:"bot",text:`Language changed to ${names[lk]}! 🌐`,time:ts(),lang:lk};
    const nm=[...msgsRef.current,botMsg];DB.saveMessage(botMsg);setMessages(nm);
  }

  const moodMeta=MOOD_META[mood];
  const songs=(SONGS[lang]||SONGS.en).filter(s=>s.mood===mood||s.mood==="neutral");

  // ── Onboard Screen ────────────────────────────────────────────────────────
  if(screen==="onboard") return(
    <div style={{...S.root,background:t.bg}}>
      <Fonts/>
      <div style={{...S.onboard,background:t.card,boxShadow:"0 24px 80px rgba(124,58,237,0.15)"}}>
        <div style={{fontSize:80}}>🤝</div>
        <h1 style={{margin:0,fontFamily:"'Pacifico',cursive",fontSize:34,background:"linear-gradient(135deg,#7c3aed,#a78bfa)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Friend Assistant</h1>
        <p style={{margin:0,color:t.muted,fontSize:14,fontWeight:600}}>Not a bot. Your actual friend 💯</p>
        <input style={{...S.inp,background:t.inputBg,color:t.text,borderColor:t.border,width:"100%",boxSizing:"border-box"}}
          placeholder="Your name da? 👋" value={nameInput}
          onChange={e=>setNameInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleOnboard()} autoFocus/>
        <div style={{width:"100%"}}>
          <p style={{margin:"0 0 10px",color:t.muted,fontSize:13,fontWeight:700}}>🌐 Choose your language:</p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            {Object.entries(LANGUAGES).map(([k,v])=>(
              <button key={k} onClick={()=>setLang(k)} style={{...S.langBtn,background:lang===k?t.accent:t.inputBg,color:lang===k?"#fff":t.text,borderColor:lang===k?t.accent:t.border,fontWeight:lang===k?800:600}}>
                {v.flag} {v.native}
              </button>
            ))}
          </div>
        </div>
        <button onClick={handleOnboard} style={{...S.btn,width:"100%"}}>Let's Go! 🚀</button>
      </div>
    </div>
  );

  // ── Game Screen ───────────────────────────────────────────────────────────
  if(screen==="game") return(
    <div style={{...S.root,background:t.bg}}>
      <Fonts/>
      <div style={{...S.chatBox,background:t.card}}>
        <div style={{...S.header,background:t.header}}>
          <button onClick={()=>{setScreen("chat");setGame(null);}} style={{...S.ghostBtn,color:t.text}}>← Back</button>
          <span style={{fontWeight:800,color:t.text,fontSize:17}}>🧠 Quiz Challenge!</span>
          <span/>
        </div>
        <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:32,gap:20}}>
          <div style={{fontSize:72}}>🧠</div>
          <div style={{background:t.botBubble,borderRadius:20,padding:"20px 28px",textAlign:"center",maxWidth:340}}>
            <p style={{fontSize:19,fontWeight:800,color:t.text,margin:0}}>{game?.question.q}</p>
          </div>
          {gameFeedback&&(
            <div style={{background:game?.solved?"#d1fae5":"#fef3c7",borderRadius:14,padding:"12px 24px",textAlign:"center"}}>
              <p style={{margin:0,fontWeight:800,fontSize:16,color:"#1f2937"}}>{gameFeedback}</p>
            </div>
          )}
          {!game?.solved?(
            <div style={{display:"flex",gap:10,width:"100%",maxWidth:340}}>
              <input style={{...S.inp,background:t.inputBg,color:t.text,borderColor:t.border,flex:1}}
                placeholder="Your answer..." value={gameInput}
                onChange={e=>setGameInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleGameSubmit()} autoFocus/>
              <button onClick={handleGameSubmit} style={{...S.btn,padding:"10px 20px"}}>✓</button>
            </div>
          ):(
            <div style={{display:"flex",gap:12}}>
              <button onClick={()=>{setGame(null);startQuiz();}} style={{...S.btn,padding:"10px 20px",fontSize:14}}>Again 🔄</button>
              <button onClick={()=>{setScreen("chat");setGame(null);}} style={{...S.btn,background:"#6b7280",padding:"10px 20px",fontSize:14}}>Back 💬</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // ── Music Screen ──────────────────────────────────────────────────────────
  if(showMusic) return(
    <div style={{...S.root,background:t.bg}}>
      <Fonts/>
      <div style={{...S.chatBox,background:t.card}}>
        <div style={{...S.header,background:t.header}}>
          <button onClick={()=>setShowMusic(false)} style={{...S.ghostBtn,color:t.text}}>← Back</button>
          <span style={{fontWeight:800,color:t.text,fontSize:17}}>🎵 My Picks for You</span>
          <span style={{fontSize:13,color:t.muted}}>{L.native}</span>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:20,display:"flex",flexDirection:"column",gap:12}}>
          <p style={{color:t.muted,textAlign:"center",fontSize:13,margin:"4px 0 8px"}}>Vibe: {moodMeta.emoji} {mood}</p>
          {songs.map((s,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:14,padding:"14px 18px",borderRadius:18,background:t.botBubble,border:`1px solid ${t.border}`}}>
              <span style={{fontSize:38}}>{s.e}</span>
              <div style={{flex:1}}>
                <p style={{margin:0,fontWeight:800,color:t.text,fontSize:16}}>{s.title}</p>
                <p style={{margin:"2px 0 0",color:t.muted,fontSize:13}}>{s.artist}</p>
              </div>
              <button onClick={()=>speak(`${s.title} by ${s.artist}`,L.code)} style={{...S.ghostBtn,color:t.accent,fontSize:20}}>▶</button>
            </div>
          ))}
          <button onClick={()=>setShowMusic(false)} style={{...S.btn,marginTop:8}}>Back to Chat 💬</button>
        </div>
      </div>
    </div>
  );

  // ── Main Chat ─────────────────────────────────────────────────────────────
  return(
    <div style={{...S.root,background:t.bg}}>
      <Fonts/>
      {showLangPicker&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center"}}
          onClick={()=>setShowLangPicker(false)}>
          <div style={{background:t.card,borderRadius:24,padding:28,width:340,display:"flex",flexDirection:"column",gap:12}}
            onClick={e=>e.stopPropagation()}>
            <h3 style={{margin:0,color:t.text,fontWeight:800}}>🌐 Switch Language</h3>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {Object.entries(LANGUAGES).map(([k,v])=>(
                <button key={k} onClick={()=>changeLang(k)}
                  style={{...S.langBtn,background:lang===k?t.accent:t.inputBg,color:lang===k?"#fff":t.text,borderColor:lang===k?t.accent:t.border,fontWeight:lang===k?800:600,padding:"12px 8px"}}>
                  {v.flag} {v.native}
                </button>
              ))}
            </div>
            <button onClick={()=>setShowLangPicker(false)} style={{...S.ghostBtn,color:t.muted,alignSelf:"center"}}>Close</button>
          </div>
        </div>
      )}

      <div style={{...S.chatBox,background:t.card}}>
        {/* Header */}
        <div style={{...S.header,background:t.header}}>
          <div style={{position:"relative"}}>
            <div style={{...S.avatar,background:"linear-gradient(135deg,#7c3aed,#a78bfa)",fontSize:22}}>
              {isSpeaking?"🔊":isListening?"🎙️":"🤝"}
            </div>
            <div style={{position:"absolute",bottom:1,right:1,width:11,height:11,borderRadius:"50%",background:"#10b981",border:`2px solid ${t.card}`}}/>
          </div>
          <div style={{flex:1}}>
            <p style={{margin:0,fontWeight:800,fontSize:16,color:t.text}}>{userName}'s Friend</p>
            <p style={{margin:0,fontSize:11,color:isSpeaking?"#f59e0b":isListening?"#ef4444":"#10b981"}}>
              {isSpeaking?"● Speaking...":isListening?"● Listening...":"● Online — always here!"}
            </p>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <div style={{fontSize:11,fontWeight:700,padding:"3px 8px",borderRadius:20,background:moodMeta.bg,color:moodMeta.color}}>{moodMeta.emoji} {mood}</div>
            <button onClick={()=>setShowLangPicker(true)} style={{...S.iconBtn,color:t.accent,fontSize:20}}>🌐</button>
            <button onClick={()=>setDarkMode(!darkMode)} style={{...S.iconBtn,color:t.muted,fontSize:18}}>{darkMode?"☀️":"🌙"}</button>
            <button onClick={()=>{DB.clear();window.location.reload();}} style={{...S.iconBtn,color:"#ef4444",fontSize:13}}>↩</button>
          </div>
        </div>

        {/* Quick Bar */}
        <div style={{display:"flex",gap:8,padding:"8px 14px",borderBottom:`1px solid ${t.border}`,overflowX:"auto",background:t.quickBg}}>
          {[["🎮 Quiz",()=>{const u={id:uid(),sender:"user",text:"Let's play quiz!",time:ts(),lang};const nm=[...msgsRef.current,u];DB.saveMessage(u);setMessages(nm);deliverBotMessages(["Quiz time! 🧠","Here comes your question..."],nm).then(()=>startQuiz());}],
            ["🎵 Music",()=>setShowMusic(true)],
            ["🌐 Language",()=>setShowLangPicker(true)],
            ["💬 Talk",()=>sendMessage("Just wanna talk da")],
          ].map(([lbl,fn])=>(
            <button key={lbl} onClick={fn} style={{whiteSpace:"nowrap",border:`1px solid ${t.accent}44`,borderRadius:20,padding:"5px 13px",fontSize:12,fontWeight:800,cursor:"pointer",background:t.accent+"18",color:t.accent,fontFamily:"inherit"}}>{lbl}</button>
          ))}
        </div>

        {/* Messages */}
        <div style={{flex:1,overflowY:"auto",padding:"16px 14px",display:"flex",flexDirection:"column",gap:10,background:t.msgBg}}>
          {messages.map(m=>(
            <div key={m.id} style={{display:"flex",gap:8,alignItems:"flex-end",justifyContent:m.sender==="user"?"flex-end":"flex-start"}}>
              {m.sender==="bot"&&<div style={{...S.avatar,width:28,height:28,fontSize:14,background:"linear-gradient(135deg,#7c3aed,#a78bfa)",flexShrink:0}}>🤝</div>}
              <div style={{maxWidth:"73%"}}>
                <div style={{padding:"10px 15px",fontSize:15,lineHeight:1.55,fontWeight:600,wordBreak:"break-word",background:m.sender==="user"?t.userBubble:t.botBubble,color:m.sender==="user"?"#fff":t.text,borderRadius:m.sender==="user"?"18px 18px 4px 18px":"18px 18px 18px 4px"}}>
                  {m.text}
                </div>
                <div style={{display:"flex",alignItems:"center",gap:6,marginTop:3,justifyContent:m.sender==="user"?"flex-end":"flex-start"}}>
                  <span style={{fontSize:11,color:t.muted}}>{m.time}</span>
                  {m.sender==="bot"&&ttsSupported&&(
                    <button onClick={()=>speak(m.text,LANGUAGES[m.lang||lang]?.code)} style={{...S.ghostBtn,fontSize:13,color:t.muted,padding:"0 4px"}}>🔊</button>
                  )}
                </div>
              </div>
              {m.sender==="user"&&<div style={{...S.avatar,width:28,height:28,fontSize:13,background:t.userBubble,flexShrink:0,color:"#fff"}}>😊</div>}
            </div>
          ))}
          {isTyping&&(
            <div style={{display:"flex",gap:8,alignItems:"flex-end"}}>
              <div style={{...S.avatar,width:28,height:28,fontSize:14,background:"linear-gradient(135deg,#7c3aed,#a78bfa)"}}>🤝</div>
              <div style={{padding:"12px 16px",background:t.botBubble,borderRadius:"18px 18px 18px 4px"}}>
                <TypingDots color={t.muted}/>
              </div>
            </div>
          )}
          <div ref={chatEndRef}/>
        </div>

        {/* Input Bar */}
        <div style={{padding:"12px 14px",display:"flex",gap:10,alignItems:"center",borderTop:`1px solid ${t.border}`,background:t.card}}>
          {voiceSupported&&(
            <button
              onClick={isListening?stopListening:startListening}
              style={{width:46,height:46,borderRadius:"50%",border:`2px solid ${isListening?"#ef4444":t.border}`,background:isListening?"#ef444422":t.inputBg,fontSize:20,cursor:"pointer",flexShrink:0,color:isListening?"#ef4444":t.muted,display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}>
              {isListening?"⏹":"🎙️"}
              {isListening&&<span style={{position:"absolute",inset:0,borderRadius:"50%",border:"3px solid #ef4444",animation:"ping 1s infinite"}}/>}
            </button>
          )}
          <input ref={inputRef}
            style={{...S.inp,background:t.inputBg,color:t.text,borderColor:t.border,flex:1}}
            placeholder={isListening?`Listening... (${transcript||"speak now"})`:`Say something in ${L.native}... 💬`}
            value={inputText} onChange={e=>setInputText(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&sendMessage()}
            disabled={isListening}/>
          {isSpeaking&&(
            <button onClick={()=>{window.speechSynthesis.cancel();setIsSpeaking(false);}} style={{...S.iconBtn,color:"#f59e0b",fontSize:20,flexShrink:0}}>⏹</button>
          )}
          <button onClick={()=>sendMessage()}
            disabled={isTyping||!inputText.trim()||isListening}
            style={{width:46,height:46,borderRadius:"50%",border:"none",background:isTyping||!inputText.trim()||isListening?"#9ca3af":"linear-gradient(135deg,#7c3aed,#a78bfa)",color:"#fff",fontSize:19,cursor:"pointer",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
            ➤
          </button>
        </div>
      </div>
      <style>{`@keyframes ping{0%{transform:scale(1);opacity:0.8}100%{transform:scale(1.8);opacity:0}}`}</style>
    </div>
  );
}

function TypingDots({color}){
  return(
    <span style={{display:"inline-flex",gap:5,alignItems:"center",padding:"2px 4px"}}>
      {[0,1,2].map(i=>(
        <span key={i} style={{width:7,height:7,borderRadius:"50%",background:color||"#9ca3af",animation:"bounce 1.2s infinite",animationDelay:`${i*0.2}s`}}/>
      ))}
      <style>{`@keyframes bounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-7px)}}`}</style>
    </span>
  );
}

function Fonts(){
  return <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Pacifico&display=swap" rel="stylesheet"/>;
}

const S={
  root:{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Nunito',sans-serif"},
  onboard:{borderRadius:28,padding:"44px 36px",display:"flex",flexDirection:"column",alignItems:"center",gap:18,width:360},
  chatBox:{width:"100%",maxWidth:520,height:"100vh",display:"flex",flexDirection:"column",boxShadow:"0 0 80px rgba(124,58,237,0.15)"},
  header:{padding:"11px 16px",display:"flex",alignItems:"center",gap:12,boxShadow:"0 1px 12px rgba(0,0,0,0.07)",zIndex:10},
  avatar:{width:42,height:42,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center"},
  inp:{border:"1.5px solid",borderRadius:24,padding:"10px 16px",fontSize:15,outline:"none",fontFamily:"inherit",fontWeight:600},
  btn:{background:"linear-gradient(135deg,#7c3aed,#a78bfa)",color:"#fff",border:"none",borderRadius:14,padding:"12px 28px",fontSize:15,fontWeight:800,cursor:"pointer",fontFamily:"inherit"},
  ghostBtn:{background:"none",border:"none",cursor:"pointer",fontWeight:700,fontSize:14,padding:"4px 8px",fontFamily:"inherit"},
  iconBtn:{background:"none",border:"none",cursor:"pointer",fontSize:18,padding:4,display:"flex",alignItems:"center",justifyContent:"center"},
  langBtn:{border:"1.5px solid",borderRadius:12,padding:"8px 10px",fontSize:14,cursor:"pointer",fontFamily:"inherit",textAlign:"center"},
};
