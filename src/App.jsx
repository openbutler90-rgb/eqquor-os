import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as LucideIcons from 'lucide-react';

/**
 * ==============================================================================
 * EQQUOR OS - ULTIMATE STABLE V3.1 (Visual Upgrade)
 * ==============================================================================
 * [VISUAL UPDATE]
 * 1. EQQUOR MASTER CARD: Redesigned as a "Glowing Brain Chip".
 * - Added depth, shadows, and circuit patterns.
 * - Central CPU icon with glow effects.
 * 2. RESPONSIVENESS: Ensured PC/Mobile compatibility via 'phone-frame' architecture.
 */

// ==============================================================================
// [SECTION 1] CONSTANTS & ASSETS
// ==============================================================================

const DEFAULT_THEME = { mode: 'custom', bg: "#0f172a", card: "#1e293b", primary: "#8b5cf6", text: "#f8fafc", font: "Pretendard" };

const PRESETS = {
  '미드나잇': { bg: "#0f172a", card: "#1e293b", primary: "#8b5cf6", text: "#f8fafc", font: "Pretendard" },
  '옵시디언': { bg: "#000000", card: "#111111", primary: "#e11d48", text: "#e5e7eb", font: "Pretendard" },
  '딥 포레스트': { bg: "#052e16", card: "#14532d", primary: "#4ade80", text: "#f0fdf4", font: "Pretendard" },
  '오션 블루': { bg: "#0c4a6e", card: "#075985", primary: "#38bdf8", text: "#f0f9ff", font: "Pretendard" },
  '커피 브라운': { bg: "#271c19", card: "#433422", primary: "#fbbf24", text: "#fffbeb", font: "KoPub Batang" },
  '종이 질감': { bg: "#f5f5f0", card: "#ffffff", primary: "#2d3436", text: "#2d3436", font: "KoPub Batang" },
  '로얄 퍼플': { bg: "#2e1065", card: "#4c1d95", primary: "#c4b5fd", text: "#f5f3ff", font: "Pretendard" },
  '사이버펑크': { bg: "#09090b", card: "#18181b", primary: "#00d2d3", text: "#e4e4e7", font: "JetBrains Mono" },
  '붉은 노을': { bg: "#450a0a", card: "#7f1d1d", primary: "#fb7185", text: "#fff1f2", font: "Pretendard" },
  '모던 슬레이트': { bg: "#1e293b", card: "#334155", primary: "#94a3b8", text: "#f1f5f9", font: "Pretendard" }
};

const GENRE_DATA = {
  "판타지": { icons: ["Flame"], color: "#e056fd", label: "정통 판타지" },
  "현대물": { icons: ["Building2"], color: "#0984e3", label: "현대 드라마" },
  "로맨스 판타지": { icons: ["Crown", "Heart"], color: "#fd79a8", label: "로맨스 판타지" },
  "현대 판타지": { icons: ["Building2", "Zap"], color: "#00cec9", label: "현대 판타지" },
  "무협": { icons: ["Sword"], color: "#d63031", label: "무협" },
  "로맨스": { icons: ["Heart"], color: "#e84393", label: "로맨스" },
  "스릴러/공포": { icons: ["Skull"], color: "#636e72", label: "스릴러/공포" },
  "SF": { icons: ["Zap"], color: "#f1c40f", label: "SF" },
  "스페이스 오페라": { icons: ["Rocket", "Star"], color: "#6c5ce7", label: "스페이스 오페라" },
  "미스터리": { icons: ["Search"], color: "#a29bfe", label: "추리/미스터리" },
  "게임 판타지": { icons: ["Gamepad2"], color: "#00b894", label: "게임 판타지" },
  "스포츠": { icons: ["Trophy"], color: "#ff7675", label: "스포츠" },
  "대체 역사": { icons: ["Scroll"], color: "#fab1a0", label: "대체 역사" },
  "느와르": { icons: ["Glasses"], color: "#2d3436", label: "느와르" },
  "일상/힐링": { icons: ["Coffee"], color: "#ffeaa7", label: "일상/힐링" }
};

const TAB_NAMES = {
  'STORY_SETTING': '1. 작품 설정 (기획)',
  'SEASON_OUTLINE': '2. 전체 시즌 설계',
  'SEASON_SETTING': '3. 시즌별 설정',
  'EP_BRAIN': '4. 에피소드 설정',
  'SCENE_PLANNING': '5. 씬(Scene) 설계'
};

const INITIAL_DATA = {
  universe: { name: "이꼬르유니버스", premise: "", physics: "", history: "", globalBrain: "", ui: { ...DEFAULT_THEME, wallpaperKey: "", phoneBgKey: "" } },
  timelines: [{ id: 't1', title: "환상의 대륙 (메인)", genre: "판타지", nodeShape: "CIRCLE", parentId: null, probability: 1.0, isBranched: false, storyBrain: "", seasons: [], characters: [], backgrounds: [], memo: "" }]
};

// ==============================================================================
// [SECTION 2] UTILITIES (DB & API)
// ==============================================================================

const IDB_NAME = "EQQUOR_DB_V130";
const IDB_STORE = "kv";
const IDB_VER = 1;

function openDB() { return new Promise((r, j) => { const req = indexedDB.open(IDB_NAME, IDB_VER); req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(IDB_STORE)) req.result.createObjectStore(IDB_STORE); }; req.onsuccess = () => r(req.result); req.onerror = () => j(req.error); }); }
async function dbGet(key) { const db = await openDB(); return new Promise((r, j) => { const tx = db.transaction(IDB_STORE, "readonly"); const req = tx.objectStore(IDB_STORE).get(key); req.onsuccess = () => r(req.result); req.onerror = () => j(req.error); }); }
async function dbSet(key, value) { const db = await openDB(); return new Promise((r, j) => { const tx = db.transaction(IDB_STORE, "readwrite"); tx.objectStore(IDB_STORE).put(value, key); tx.oncomplete = () => r(true); tx.onerror = () => j(tx.error); }); }
async function dbDel(key) { const db = await openDB(); return new Promise((r) => { const tx = db.transaction(IDB_STORE, "readwrite"); tx.objectStore(IDB_STORE).delete(key); tx.oncomplete = () => r(true); }); }
const fileToBlobKey = async (file) => { const key = `blob_${Date.now()}_${Math.random().toString(16).slice(2)}`; await dbSet(key, file); return key; };

const SoundEngine = {
  play(type) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)(); const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination); const now = ctx.currentTime;
      if (type === 'click') { osc.frequency.setValueAtTime(800, now); gain.gain.setValueAtTime(0.01, now); osc.start(); osc.stop(now + 0.05); }
      else if (type === 'enter') { osc.frequency.setValueAtTime(400, now); gain.gain.setValueAtTime(0.02, now); osc.start(); osc.stop(now + 0.1); }
    } catch (e) { }
  }
};

const callGeminiOS = async (apiKey, prompt, systemContext, chatHistory = [], imageBase64 = null) => {
  const cleanKey = apiKey?.trim(); 
  if (!cleanKey) throw new Error("API 키가 설정되지 않았습니다. 우측 상단 설정(Orbit)에서 키를 입력해주세요.");
  
  const contents = chatHistory
    .filter((msg, index) => !(index === 0 && msg.role === 'ai'))
    .map(msg => ({
      role: msg.role === 'ai' ? 'model' : 'user',
      parts: [{ text: msg.text }]
    }));

  const currentParts = [{ text: prompt }];
  if (imageBase64) {
    let mimeType = "image/png";
    let realBase64 = imageBase64;
    if (imageBase64.includes(";base64,")) {
        mimeType = imageBase64.split(";base64,")[0].replace("data:", "");
        realBase64 = imageBase64.split(";base64,")[1];
    }
    currentParts.push({ inlineData: { mimeType, data: realBase64 } });
  }
  contents.push({ role: 'user', parts: currentParts });

  const payload = { contents, systemInstruction: { parts: [{ text: systemContext }] } };

  const CANDIDATES = [
    "gemini-3.0-pro", "gemini-2.5-flash-preview-09-2025", "gemini-2.0-flash-exp", "gemini-1.5-pro", "gemini-1.5-flash"
  ];

  let lastError = null;

  for (const model of CANDIDATES) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${cleanKey}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error?.message || "";
        const status = data.error?.status || "";
        if (res.status === 401 || res.status === 403 || msg.includes("key not valid") || status === "UNAUTHENTICATED") throw new Error("⛔ API 키가 올바르지 않습니다.");
        if (res.status === 429 || status === "RESOURCE_EXHAUSTED") throw new Error("⏳ 사용량 초과 (Quota Exceeded).");
        if (res.status === 503 || res.status === 404 || msg.includes('not found')) continue;
        throw new Error(`API Error: ${msg}`);
      }
      return data.candidates[0].content.parts[0].text;
    } catch (e) {
      if (e.message.includes("⛔") || e.message.includes("⏳")) throw e;
      lastError = e;
    }
  }

  try {
    const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${cleanKey}`);
    const listData = await listRes.json();
    if (listData.models) {
        const validModel = listData.models.find(m => m.name.includes("gemini") && m.supportedGenerationMethods?.includes("generateContent"));
        if (validModel) {
            const modelName = validModel.name.replace("models/", "");
            const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${cleanKey}`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (res.ok) return data.candidates[0].content.parts[0].text;
        }
    }
  } catch (e) { console.error("Auto-discovery failed", e); }
  
  throw new Error(`AI 연결 실패: ${lastError?.message || "네트워크 상태를 확인해주세요."}`);
};

const reIdTimelineDeep = (timeline) => {
  const newId = Date.now().toString() + Math.random().toString(36).substr(2, 5);
  const t = { ...timeline, id: newId };
  if (Array.isArray(t.seasons)) {
    t.seasons = t.seasons.map(s => {
      const sId = `s_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
      const newS = { ...s, id: sId };
      if (Array.isArray(newS.episodes)) {
        newS.episodes = newS.episodes.map(e => {
          const eId = `e_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
          const newE = { ...e, id: eId };
          if (Array.isArray(newE.scenes)) newE.scenes = newE.scenes.map(sc => ({ ...sc, id: `sc_${Date.now()}_${Math.random().toString(36).substr(2, 5)}` }));
          return newE;
        });
      }
      return newS;
    });
  }
  if (Array.isArray(t.characters)) t.characters = t.characters.map(c => ({ ...c, id: `c_${Date.now()}_${Math.random().toString(36).substr(2, 5)}` }));
  if (Array.isArray(t.backgrounds)) t.backgrounds = t.backgrounds.map(b => ({ ...b, id: `b_${Date.now()}_${Math.random().toString(36).substr(2, 5)}` }));
  t.memo = "";
  return t;
};

// ==============================================================================
// [SECTION 3] SUB-COMPONENTS
// ==============================================================================

const DynamicIcon = ({ name, size = 20, className = "", img, color }) => {
  if (img) return <img src={img} style={{ width: size, height: size }} className={`object-cover rounded-xl ${className}`} alt="" />;
  const IconComponent = LucideIcons[name] || LucideIcons['Activity'];
  return <IconComponent size={size} className={className} color={color || "currentColor"} />;
};

const GenreIconRenderer = ({ genre, size = 24, color }) => {
  const gData = GENRE_DATA[genre] || GENRE_DATA["판타지"];
  const icons = gData.icons;
  const finalColor = color || gData.color;

  if (icons.length > 1) {
    return (
      <div className="relative inline-block shrink-0" style={{ width: size, height: size }}>
        <DynamicIcon name={icons[0]} size={size * 0.8} color={finalColor} className="absolute top-0 left-0" />
        <DynamicIcon name={icons[1]} size={size * 0.5} color="#ffffff" className="absolute bottom-0 right-0 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]" />
      </div>
    );
  }
  return <DynamicIcon name={icons[0]} size={size} color={finalColor} className="shrink-0" />;
};

const OSInputArea = ({ label, value, onUpdate, h = "h-40", icon: IconName, onFocus, onAutoGenerate, theme }) => (
  <div className="mb-6 group text-left">
    <div className="flex justify-between items-center mb-2 px-1">
      <label className="text-[12px] font-bold uppercase tracking-widest flex items-center gap-2" style={{ color: theme.primary }}>
        {IconName ? <DynamicIcon name={IconName} size={14} color={theme.primary} /> : <LucideIcons.Cpu size={14} />} {label}
      </label>
      {onAutoGenerate && (
        <button
          onClick={(e) => { e.stopPropagation(); onAutoGenerate(); }}
          className="flex items-center gap-1 text-[10px] font-bold px-3 py-1.5 rounded-lg border transition active:scale-95"
          style={{ borderColor: theme.primary, color: theme.primary, backgroundColor: `${theme.primary}15` }}
        >
          <LucideIcons.Sparkles size={12} /> AI 작성
        </button>
      )}
    </div>
    <textarea
      className={`w-full rounded-xl p-4 text-sm leading-relaxed outline-none resize-none border focus:ring-1 transition shadow-sm ${h}`}
      style={{ backgroundColor: theme.card, color: theme.text, borderColor: `${theme.text}20`, fontFamily: theme.font === 'KoPub Batang' ? 'serif' : 'inherit' }}
      value={value || ""}
      onFocus={onFocus}
      onChange={(e) => onUpdate(e.target.value)}
      placeholder="내용을 입력하세요..."
    />
  </div>
);

const Header = ({ title, subTitle, onBack, rightAction, onTitleClick, theme }) => (
  <header className="h-[60px] w-full flex items-center justify-between px-5 shrink-0 z-40 border-b backdrop-blur-sm" style={{ backgroundColor: `${theme.bg}ee`, borderColor: `${theme.text}10` }}>
    <div className="flex items-center gap-4 min-w-0">
      {onBack && <button onClick={onBack} className="active:scale-90 transition shrink-0" style={{ color: theme.text }}><LucideIcons.ChevronLeft size={24} /></button>}
      <div className={`flex flex-col min-w-0 ${onTitleClick ? 'cursor-pointer active:opacity-70' : ''}`} onClick={onTitleClick}>
        <div className="flex items-center gap-1">
          <h1 className="text-[17px] font-bold truncate" style={{ color: theme.text }}>{title}</h1>
          {onTitleClick && <LucideIcons.ChevronDown size={14} style={{ color: theme.primary }} className="shrink-0" />}
        </div>
        {subTitle && <span className="text-[11px] opacity-60 truncate" style={{ color: theme.text }}>{subTitle}</span>}
      </div>
    </div>
    <div className="flex items-center gap-3 shrink-0">{rightAction}</div>
  </header>
);

// ==============================================================================
// [SECTION 4] MAIN APPLICATION
// ==============================================================================

export default function App() {
  const [screen, setScreen] = useState('START');
  const [navStack, setNavStack] = useState([]);
  const [ctx, setCtx] = useState({ timelineId: null, seasonId: null, episodeId: null, sceneId: null, workshopTab: 'SEASON_OUTLINE' });
  const [data, setData] = useState(INITIAL_DATA);
  const [booted, setBooted] = useState(false);
  const [blobURLMap, setBlobURLMap] = useState({});

  const [isAI, setIsAI] = useState(false);
  const [isSettings, setIsSettings] = useState(false);
  const [settingsTab, setSettingsTab] = useState('THEME');
  const [isEditMode, setIsEditMode] = useState(false);
  const [isFull, setIsFull] = useState(false);
  
  const [refDrawerOpen, setRefDrawerOpen] = useState(false);
  const [workshopMenuOpen, setWorkshopMenuOpen] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [genreMenuOpen, setGenreMenuOpen] = useState(null);
  const [selectorOpen, setSelectorOpen] = useState(null);
  const [modal, setModal] = useState(null);

  const [ttsState, setTtsState] = useState({ playing: false, paused: false, voices: [], selectedVoice: null, rate: 1.0 });
  const [readerContent, setReaderContent] = useState(null);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("GEMINI_KEY") || "");
  const [apiTestStatus, setApiTestStatus] = useState(null);
  const [activeField, setActiveField] = useState(null);
  
  const [aiMsgs, setAiMsgs] = useState([{ role: 'ai', text: "안녕하세요. 작가님의 집필을 보조합니다." }]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAttachment, setAiAttachment] = useState(null);
  
  const namingInputRef = useRef(null);
  const saveTimer = useRef(null);
  const aiScrollRef = useRef(null); 
  const messagesEndRef = useRef(null); 

  const currentTheme = data.universe.ui || DEFAULT_THEME;

  const GLOBAL_STYLE = `
    @import url('https://fonts.googleapis.com/css2?family=Pretendard:wght@300;400;500;600;700;800&display=swap');
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&display=swap');
    @import url('https://fonts.googleapis.com/css2?family=Nanum+Myeongjo:wght@400;700&display=swap');
    @import url('https://fonts.googleapis.com/earlyaccess/kopubbatang.css');

    html, body, #root { 
      margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; 
      background-color: #000;
    }
    .os-root { font-family: '${currentTheme.font}', sans-serif; background-color: #000; color: ${currentTheme.text}; width: 100%; height: 100dvh; display: flex; align-items: center; justify-content: center; }  
    
    /* [FIX] Layout: Use 100dvh for mobile viewport fix & Flex column */
    .phone-frame { 
      position: relative; 
      width: min(100vw, 393px); 
      height: min(100dvh, 852px); 
      background-color: ${currentTheme.bg}; 
      border-radius: 40px; 
      overflow: hidden; 
      box-shadow: 0 40px 80px rgba(0,0,0,0.8), 0 0 0 8px #2d3436; 
      display: flex; 
      flex-direction: column; 
      z-index: 10; 
    }  
    .full-mode { width: 100vw !important; height: 100dvh !important; max-width: none !important; border-radius: 0 !important; box-shadow: none !important; }  
    
    .gem-card { background-color: ${currentTheme.card}; border-radius: 20px; padding: 20px; border: 1px solid ${currentTheme.text}15; transition: 0.2s ease-out; position: relative; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }  
    .gem-card:active { transform: scale(0.98); opacity: 0.9; }  
    .dashboard-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 12px; }  
    .widget-box { background-color: ${currentTheme.card}; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; justify-content: space-between; border: 1px solid ${currentTheme.text}10; cursor: pointer; transition: 0.2s; min-height: 110px; }  
    .widget-box:active { transform: scale(0.96); }  
    .clean-input { background: transparent; border: none; outline: none; color: inherit; width: 100%; }  
    .scrollbar-hide::-webkit-scrollbar { display: none; }  
    .animate-os { animation: fadeIn 0.4s ease-out forwards; }  
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }  
    .sphere-container { perspective: 1000px; cursor: pointer; display: flex; justify-content: center; align-items: center; width: 280px; height: 280px; }  
    .loader-orb { position: relative; width: 180px; height: 180px; transform-style: preserve-3d; animation: orbRotate 24s linear infinite; }  
    .sphere-ring { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border-radius: 50%; border: 1px solid ${currentTheme.primary}60; transform-style: preserve-3d; }  
    @keyframes orbRotate { 0% { transform: rotateX(0deg) rotateY(0deg); } 100% { transform: rotateX(360deg) rotateY(360deg); } }  
    .dropdown-menu { position: absolute; top: 100%; right: 0; margin-top: 8px; background: ${currentTheme.card}; border: 1px solid ${currentTheme.text}20; border-radius: 16px; box-shadow: 0 10px 40px rgba(0,0,0,0.5); z-index: 100; overflow-y: auto; max-height: 300px; min-width: 220px; animation: slideDown 0.2s ease-out; }  
    .dropdown-menu.right-0 { left: auto; right: 0; }
    .dropdown-item { padding: 12px 16px; font-size: 13px; font-weight: 500; color: ${currentTheme.text}; display: flex; align-items: center; gap: 8px; cursor: pointer; transition: 0.2s; border-bottom: 1px solid ${currentTheme.text}05; }  
    .dropdown-item:hover { background: ${currentTheme.primary}20; color: ${currentTheme.primary}; }  
    .edit-mode-highlight { border: 1px dashed ${currentTheme.primary} !important; background-color: ${currentTheme.primary}10 !important; }  
    .book-cover { aspect-ratio: 2/3; background: linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.card}); border-radius: 12px; display: flex; align-items: center; justify-content: center; text-align: center; padding: 10px; font-weight: bold; color: white; box-shadow: 5px 5px 15px rgba(0,0,0,0.5); }  
    .reader-modal { position: fixed; inset: 0; background: ${currentTheme.bg}; z-index: 500; display: flex; flex-direction: column; }  
    .reader-content { max-width: 600px; margin: 0 auto; padding: 40px 20px; font-size: 18px; line-height: 2.2; text-align: justify; }  
    .nav-btn-active { color: ${currentTheme.primary} !important; text-shadow: 0 0 15px ${currentTheme.primary}; transform: translateY(-4px); }  
    .ai-btn-bounce { animation: bounce 2s infinite; }  
    @keyframes bounce { 0%, 100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-5px) scale(1.1); box-shadow: 0 0 20px ${currentTheme.primary}; } }
    @media (hover: none) { .action-row { opacity: 1 !important; } }
  `;

  // [FIX] Force "ko" lang and add "notranslate" class to prevent auto-translation issues
  useEffect(() => {
    document.documentElement.lang = "ko";
    document.documentElement.classList.add("notranslate");
  }, []);

  useEffect(() => { (async () => { try { const saved = await dbGet("EQQUOR_OS_MASTER_DATA_V130"); if (saved) setData(saved); } catch (e) { } setBooted(true); })(); }, []);
  useEffect(() => { if (!booted) return; if (saveTimer.current) clearTimeout(saveTimer.current); saveTimer.current = setTimeout(async () => { try { await dbSet("EQQUOR_OS_MASTER_DATA_V130", data); } catch (e) { } }, 400); return () => saveTimer.current && clearTimeout(saveTimer.current); }, [data, booted]);
  useEffect(() => { (async () => { if (!booted) return; const t = data.timelines.find(x => x.id === ctx.timelineId) || data.timelines[0]; const keys = [...(t?.characters || []).map(x => x.imgKey).filter(Boolean), ...(t?.backgrounds || []).map(x => x.imgKey).filter(Boolean), data.universe.ui?.wallpaperKey, data.universe.ui?.phoneBgKey].filter(Boolean); const nextMap = { ...blobURLMap }; for (const k of keys) { if (!nextMap[k]) { const blob = await dbGet(k); if (blob) nextMap[k] = URL.createObjectURL(blob); } } setBlobURLMap(nextMap); })(); }, [screen, ctx.timelineId, booted, data]);

  useEffect(() => {
    const loadVoices = () => {
      const vs = window.speechSynthesis.getVoices().filter(v => v.lang.includes('ko') || v.lang === 'ko-KR');
      setTtsState(prev => ({ ...prev, voices: vs, selectedVoice: vs[0] }));
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  useEffect(() => {
    if (isAI) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [aiMsgs, isAI]);

  useEffect(() => {
    setAiMsgs([{ role: 'ai', text: "새로운 이야기의 맥락을 불러왔습니다." }]);
    setAiAttachment(null);
  }, [ctx.timelineId]);

  const activeT = useMemo(() => data.timelines.find(t => t.id === ctx.timelineId), [data.timelines, ctx.timelineId]);
  const tIdx = useMemo(() => data.timelines.findIndex(t => t.id === ctx.timelineId), [data.timelines, ctx.timelineId]);
  const activeSIdx = useMemo(() => activeT?.seasons?.findIndex(s => s.id === ctx.seasonId) ?? -1, [activeT, ctx.seasonId]);
  const activeS = activeT?.seasons?.[activeSIdx];
  const activeEIdx = useMemo(() => activeS?.episodes?.findIndex(e => e.id === ctx.episodeId) ?? -1, [activeS, ctx.episodeId]);
  const activeE = activeS?.episodes?.[activeEIdx];
  const activeScIdx = useMemo(() => activeE?.scenes?.findIndex(sc => sc.id === ctx.sceneId) ?? -1, [activeE, ctx.sceneId]);
  const activeSc = activeE?.scenes?.[activeScIdx];

  const nav = useCallback((s, c = {}) => {
    SoundEngine.play('click');
    setNavStack(p => (p[p.length - 1] === screen ? p : [...p, screen]));
    setScreen(s);
    setCtx(prev => ({ ...prev, ...c }));
    setRefDrawerOpen(false);
    setReaderContent(null);
    window.scrollTo(0, 0);
  }, [screen]);

  const navBack = useCallback(() => { SoundEngine.play('click'); setNavStack(p => { const copy = [...p]; const prev = copy.pop(); if (prev) setScreen(prev); return copy; }); }, []);

  const handleTestKey = async () => {
    if(!apiKey.trim()) { alert("API 키를 입력해주세요."); return; }
    setApiTestStatus('loading');
    try {
      await callGeminiOS(apiKey, "Hello", "System check");
      setApiTestStatus('success');
    } catch (e) {
      setApiTestStatus(e.message.includes('API 키') ? 'invalid' : 'error');
      alert(e.message);
    }
  };

  const handleResetAI = () => {
    setAiMsgs([{ role: 'ai', text: "대화가 초기화되었습니다. 새로운 지시를 내려주세요." }]);
    setAiAttachment(null);
    SoundEngine.play('enter');
  };

  const updateContentById = useCallback((type, targetId, value, timelineIdOverride) => {
    setData(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      const tid = timelineIdOverride || ctx.timelineId;
      const timeline = next.timelines.find(t => t.id === tid);
      if (!timeline) return prev;
      if (type === 'scene') {
        for (const s of (timeline.seasons || [])) for (const ep of (s.episodes || [])) {
            const sc = (ep.scenes || []).find(x => x.id === targetId); if (sc) { sc.content = value; return next; }
        }
      } else if (type === 'scene_title') {
        for (const s of (timeline.seasons || [])) for (const ep of (s.episodes || [])) {
            const sc = (ep.scenes || []).find(x => x.id === targetId); if (sc) { sc.title = value; return next; }
        }
      } else if (type.startsWith('brain_')) {
        const subtype = type.split('_')[1];
        if (subtype === 'season') { const t = (timeline.seasons || []).find(s => s.id === targetId); if (t) t.brain = value; }
        else if (subtype === 'episode') { for (const s of timeline.seasons || []) { const t = (s.episodes || []).find(e => e.id === targetId); if (t) { t.brain = value; break; } } }
        else if (subtype === 'scene') { for (const s of timeline.seasons || []) for (const ep of s.episodes || []) { const t = (ep.scenes || []).find(sc => sc.id === targetId); if (t) { t.brain = value; break; } } }
        return next;
      }
      return prev;
    });
  }, [ctx.timelineId]);

  const updateContentByPath = useCallback((path, value) => { setData(prev => { const newData = JSON.parse(JSON.stringify(prev)); const keys = path.split('.'); let current = newData; for (let i = 0; i < keys.length - 1; i++) { const k = keys[i]; if (current == null) return prev; const idx = Number.isFinite(Number(k)) && String(Number(k)) === k ? Number(k) : null; current = idx !== null ? current[idx] : current[k]; } const lastKey = keys[keys.length - 1]; if (current == null) return prev; const lastIdx = Number.isFinite(Number(lastKey)) && String(Number(lastKey)) === lastKey ? Number(lastKey) : null; if (lastIdx !== null) { current[lastIdx] = value; } else { current[lastKey] = value; } return newData; }); }, []);
  const deleteDataSafe = useCallback((path) => { setModal({ type: 'confirm_delete', title: '삭제 확인', desc: '정말 삭제하시겠습니까? 복구할 수 없습니다.', onConfirm: () => { setData(prev => { const next = JSON.parse(JSON.stringify(prev)); const keys = path.split('.'); const last = keys.pop(); const index = Number(last); if (!Number.isFinite(index)) return prev; let cur = next; for (const k of keys) { if (cur == null) return prev; cur = cur[k]; } if (Array.isArray(cur)) cur.splice(index, 1); return next; }); setModal(null); SoundEngine.play('enter'); } }); }, []);

  const ensureIdsForEditor = useCallback((timelineId) => {
    if (!timelineId) return null;
    const t = data.timelines.find(item => item.id === timelineId);
    if (t && t.seasons?.[0]?.episodes?.[0]?.scenes?.[0]) return { seasonId: t.seasons[0].id, episodeId: t.seasons[0].episodes[0].id, sceneId: t.seasons[0].episodes[0].scenes[0].id };
    const now = Date.now();
    const newIds = { seasonId: `s_${now}`, episodeId: `e_${now}`, sceneId: `sc_${now}` };
    setData(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      const idx = next.timelines.findIndex(item => item.id === timelineId);
      if (idx < 0) return prev;
      const tt = next.timelines[idx];
      if (!tt.seasons || tt.seasons.length === 0) tt.seasons = [{ id: newIds.seasonId, title: "시즌 1", brain: "", episodes: [] }];
      const s0 = tt.seasons[0];
      if (!s0.episodes || s0.episodes.length === 0) s0.episodes = [{ id: newIds.episodeId, title: "1화", brain: "", scenes: [] }];
      const e0 = s0.episodes[0];
      if (!e0.scenes || e0.scenes.length === 0) e0.scenes = [{ id: newIds.sceneId, title: "씬 1", brain: "", content: "" }];
      return next;
    });
    return newIds;
  }, [data]);

  const buildAIContext = () => {
    if (!activeT) return "";
    let context = `[UNIVERSE]: ${data.universe.premise}\n[PHYSICS]: ${data.universe.globalBrain}\n[STORY]: ${activeT.title}\n`;
    const chars = (activeT.characters || []).map(c => `- ${c.name}(${c.role}): ${c.desc}`).join("\n");
    if (chars) context += `[CHARACTERS]:\n${chars}\n`;
    const bgs = (activeT.backgrounds || []).map(b => `- ${b.title}: ${b.desc}`).join("\n");
    if (bgs) context += `[LOCATIONS]:\n${bgs}\n`;
    if (activeS) context += `[SEASON]: ${activeS.title} - ${activeS.brain}\n`;
    if (activeE) context += `[EPISODE]: ${activeE.title} - ${activeE.brain}\n`;
    if (activeSc) context += `[SCENE]: ${activeSc.title} - ${activeSc.brain}\n`;
    return context;
  };

  const handleAISend = async () => { 
    if (!aiInput.trim() && !aiAttachment) return; 
    const currentPrompt = aiInput || (aiAttachment ? "이미지 분석 요청" : "");
    const currentAttachment = aiAttachment; 
    setAiMsgs(p => [...p, { role: 'user', text: currentPrompt, image: currentAttachment }]); 
    setAiInput(""); setAiAttachment(null); setAiLoading(true); 
    try { 
      const res = await callGeminiOS(apiKey, currentPrompt, `${buildAIContext()}\n[FOCUS]: ${activeField?.label || 'General Chat'}`, aiMsgs, currentAttachment); 
      setAiMsgs(p => [...p, { role: 'ai', text: res }]); 
      SoundEngine.play('enter'); 
    } catch (err) { setAiMsgs(p => [...p, { role: 'ai', text: `Error: ${err.message}` }]); } 
    setAiLoading(false); 
  };

  const handleApplyAI = (text) => {
    if (!activeField) return;
    try {
      const p = activeField.path;
      const snapTid = activeField.timelineId;
      if (p.startsWith('sc:')) updateContentById('scene', p.replace('sc:', ''), text, snapTid);
      else if (p.startsWith('brain_season:')) updateContentById('brain_season', p.split(':')[1], text, snapTid);
      else if (p.startsWith('brain_episode:')) updateContentById('brain_episode', p.split(':')[1], text, snapTid);
      else if (p.startsWith('brain_scene:')) updateContentById('brain_scene', p.split(':')[1], text, snapTid);
      else updateContentByPath(p, text);
      setIsAI(false); SoundEngine.play('enter');
    } catch (e) { setAiMsgs(p => [...p, { role: 'ai', text: `적용 실패: ${e.message}` }]); }
  };

  const handleAutoGenerate = async (fieldPath, label) => { 
    setIsAI(true); setAiLoading(true); 
    setActiveField({ path: fieldPath, label: label, timelineId: activeT?.id }); 
    try { 
      const res = await callGeminiOS(apiKey, `Generate content for "${label}" based on context.`, buildAIContext(), []); 
      setAiMsgs(p => [...p, { role: 'ai', text: res }]); 
      SoundEngine.play('enter'); 
    } catch (err) { setAiMsgs(p => [...p, { role: 'ai', text: `Error: ${err.message}` }]); } 
    setAiLoading(false); 
  };

  const handleAddTimeline = (name) => { if (!name) return; const newNode = { id: Date.now().toString(), title: name, genre: "판타지", nodeShape: "CIRCLE", parentId: null, probability: 1.0, isBranched: false, storyBrain: "", seasons: [], characters: [], backgrounds: [], memo: "" }; setData(p => ({ ...p, timelines: [newNode, ...p.timelines] })); setModal(null); SoundEngine.play('enter'); };
  const handleBranch = (originT) => { SoundEngine.play('enter'); setModal({ type: 'naming', title: '세계선 분기', desc: `'${originT.title}'의 설정을 복제합니다.`, onConfirm: (name) => { const deepCopied = JSON.parse(JSON.stringify(originT)); const branched = reIdTimelineDeep(deepCopied); branched.title = name; branched.isBranched = true; branched.parentId = originT.id; branched.probability = originT.probability * 0.5; branched.storyBrain = `[Inherited from ${originT.title}]\n(이곳에 새로운 분기점 설정을 작성하세요)`; setData(p => { const pIdx = p.timelines.findIndex(t => t.id === originT.id); const newTimelines = [...p.timelines]; newTimelines.splice(pIdx + 1, 0, branched); return { ...p, timelines: newTimelines }; }); setModal(null); } }); };
  const handleExportStory = () => { if (!activeT) return; let text = `[TITLE] ${activeT.title}\n[GENRE] ${activeT.genre}\n\n[STORY BRAIN]\n${activeT.storyBrain || "(No settings)"}\n\n`; (activeT.seasons || []).forEach(s => { text += `\n=================================\n[SEASON] ${s.title}\n=================================\n[Brain] ${s.brain || ""}\n\n`; (s.episodes || []).forEach(e => { text += `\n---------------------------------\n[EPISODE] ${e.title}\n---------------------------------\n[Brain] ${e.brain || ""}\n\n`; (e.scenes || []).forEach(sc => { text += `\n[SCENE] ${sc.title}\n`; text += `${sc.content || "(No content)"}\n`; }); }); }); const blob = new Blob([text], { type: "text/plain" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `${activeT.title}_Export.txt`; a.click(); URL.revokeObjectURL(url); };
  const handleSpeak = (text) => { if (!text) return; window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); if (ttsState.selectedVoice) u.voice = ttsState.selectedVoice; u.rate = ttsState.rate; u.onend = () => setTtsState(p => ({ ...p, playing: false, paused: false })); window.speechSynthesis.speak(u); setTtsState(p => ({ ...p, playing: true, paused: false })); };
  const handlePause = () => { window.speechSynthesis.pause(); setTtsState(p => ({ ...p, paused: true, playing: false })); };
  const handleResume = () => { window.speechSynthesis.resume(); setTtsState(p => ({ ...p, paused: false, playing: true })); };
  const handleStop = () => { window.speechSynthesis.cancel(); setTtsState(p => ({ ...p, playing: false, paused: false })); };

  const renderTimelineTree = (timelines) => timelines.map((t, idx) => {
      const isChild = !!t.parentId;
      return (
        <div key={t.id} className="relative transition-all duration-300">
          {isChild && <div className="absolute -left-2 top-0 bottom-1/2 w-4 border-l-2 border-b-2 rounded-bl-xl" style={{ borderColor: `${currentTheme.primary}80`, height: 'calc(50% + 20px)' }}></div>}
          <div className={`gem-card group cursor-pointer mb-4 ${isChild ? 'ml-3 border-l-4' : ''} ${isEditMode ? 'edit-mode-highlight' : ''}`} style={isChild ? { borderLeftColor: currentTheme.primary } : {}} onClick={() => !isEditMode && nav('TIMELINE_DASH', { timelineId: t.id })}>
            <div className="flex justify-between items-start mb-4">
              <div className="min-w-0 flex-1 pr-2">
                <div className="flex items-center gap-2">
                  {isChild && <LucideIcons.CornerDownRight size={16} style={{ color: currentTheme.primary }} className="shrink-0" />}
                  {isEditMode ? <input className="clean-input font-bold text-lg mb-1 border-b border-dashed border-white/30" value={t.title} onClick={e => e.stopPropagation()} onChange={e => updateContentByPath(`timelines.${idx}.title`, e.target.value)} /> : <h3 className="font-bold text-lg mb-1 truncate">{t.title}</h3>}
                </div>
                <span className="text-xs opacity-60 bg-black/20 px-2 py-1 rounded inline-flex items-center gap-1"><LucideIcons.Dices size={12} /> P: {(t.probability * 100).toFixed(1)}% | {GENRE_DATA[t.genre] ? GENRE_DATA[t.genre].label : t.genre}</span>
              </div>
              {isEditMode ? (
                <div className="relative shrink-0">
                  <button onClick={(e) => { e.stopPropagation(); setGenreMenuOpen(genreMenuOpen === t.id ? null : t.id); }}><GenreIconRenderer genre={t.genre} size={28} /></button>
                  {genreMenuOpen === t.id && ( <div className="dropdown-menu right-0 top-10"> {Object.keys(GENRE_DATA).map(g => ( <div key={g} className="dropdown-item" onClick={(e) => { e.stopPropagation(); updateContentByPath(`timelines.${idx}.genre`, g); setGenreMenuOpen(null); }}> <GenreIconRenderer genre={g} size={16} /> {g} </div> ))} </div> )}
                </div>
              ) : ( <GenreIconRenderer genre={t.genre} size={28} /> )}
            </div>
            <div className="flex gap-4 text-[10px] opacity-60 border-t pt-3" style={{ borderColor: `${currentTheme.text}10` }}><span className="flex items-center gap-1"><LucideIcons.Book size={12} /> {(t.seasons || []).length} S</span><span className="flex items-center gap-1"><LucideIcons.FolderOpen size={12} /> {(t.seasons || []).reduce((acc, s) => (acc + (s.episodes || []).length), 0)} EP</span></div>
            <div className={`mt-3 flex justify-end gap-2 transition-opacity duration-200 action-row ${isEditMode ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}><button onClick={(e) => { e.stopPropagation(); handleBranch(t); }} className="p-2 bg-black/30 rounded-lg hover:text-white"><LucideIcons.GitFork size={14} /></button><button onClick={(e) => { e.stopPropagation(); deleteDataSafe(`timelines.${idx}`); }} className="p-2 bg-red-900/30 text-red-400 rounded-lg"><LucideIcons.Trash2 size={14} /></button></div>
          </div>
        </div>
      );
  });

  const renderScreenContent = () => {
    switch (screen) {
      case 'ROOT': return ( 
      <div className="p-5 h-full overflow-y-auto scrollbar-hide pb-32 animate-os"> 
      {/* [PATCH] New "Brain Chip" EQQUOR MASTER Card */}
      <div onClick={() => nav('UNIVERSE_META')} 
           className="cursor-pointer group mb-6 h-36 relative overflow-hidden transition-all duration-300 hover:scale-[1.02]"
           style={{ 
             background: `linear-gradient(135deg, ${currentTheme.card}, ${currentTheme.bg})`,
             borderRadius: '24px',
             boxShadow: `0 0 20px ${currentTheme.primary}30, inset 0 0 0 1px ${currentTheme.primary}60`,
             border: `2px solid ${currentTheme.primary}20`
           }}>
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
            backgroundImage: `radial-gradient(${currentTheme.primary} 1px, transparent 1px), radial-gradient(${currentTheme.primary} 1px, transparent 1px)`,
            backgroundSize: '20px 20px',
            backgroundPosition: '0 0, 10px 10px'
        }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-gradient-to-tr from-transparent via-white/5 to-transparent rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        <div className="relative z-10 h-full flex flex-col justify-center items-center text-center p-4">
          <div className="mb-2 p-3 rounded-full bg-black/30 border border-white/10 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
             <LucideIcons.Cpu size={32} style={{ color: currentTheme.primary, filter: `drop-shadow(0 0 8px ${currentTheme.primary})` }} />
          </div>
          <h2 className="text-2xl font-black tracking-[0.2em] mb-1" style={{ color: currentTheme.text, textShadow: `0 0 10px ${currentTheme.primary}80` }}>EQQUOR MASTER</h2>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{backgroundColor: currentTheme.primary}}></div>
            <p className="text-[10px] font-bold opacity-60 uppercase tracking-wider">Primary World-Line Brain</p>
            <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{backgroundColor: currentTheme.primary}}></div>
          </div>
        </div>
      </div>
      <div className="flex justify-between items-center mb-4 px-1"><h2 className="font-bold text-lg">타임라인 (Timelines)</h2><button onClick={() => setModal({ type: 'naming', title: '새 루트 타임라인', onConfirm: (n) => handleAddTimeline(n) })} className="w-8 h-8 rounded-full flex items-center justify-center shadow-md transition active:scale-90" style={{ background: currentTheme.primary, color: currentTheme.bg }}><LucideIcons.Plus size={18} /></button></div> <div className="pl-2">{renderTimelineTree(data.timelines)}</div> </div> );
      case 'TIMELINE_DASH': return ( <div className="p-5 h-full overflow-y-auto scrollbar-hide pb-32 animate-os"> <div onClick={() => { const ids = ensureIdsForEditor(ctx.timelineId || data.timelines?.[0]?.id); if (ids) { setCtx(prev => ({ ...prev, timelineId: ctx.timelineId, seasonId: ids.seasonId, episodeId: ids.episodeId, sceneId: ids.sceneId })); nav('EDITOR'); } }} className="gem-card cursor-pointer shadow-xl mb-4 h-40 flex flex-col justify-between active:scale-[0.98] transition" style={{ background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.card})` }}> <div className="bg-black/20 w-10 h-10 rounded-xl flex items-center justify-center text-white"><LucideIcons.PenTool size={20} /></div> <div><h3 className="text-2xl font-bold text-white">집필실 입장</h3><p className="text-white/70 text-xs mt-1">이어서 쓰기</p></div> </div> <div className="dashboard-grid"> <div onClick={() => { setCtx(p => ({ ...p, workshopTab: 'SEASON_OUTLINE' })); nav('WORKSHOP'); }} className="widget-box"><div className="widget-icon" style={{ background: `${currentTheme.primary}15`, color: currentTheme.primary }}><LucideIcons.Layout size={18} /></div><div><h4 className="font-bold">워크숍 (설계)</h4><p className="text-[10px] opacity-60">시즌/에피/씬 기획</p></div></div> <div onClick={() => { setCtx(p => ({ ...p, workshopTab: 'STORY_SETTING' })); nav('WORKSHOP'); }} className="widget-box"><div className="widget-icon" style={{ background: `${currentTheme.primary}15`, color: currentTheme.primary }}><LucideIcons.Brain size={18} /></div><div><h4 className="font-bold">작품 설정</h4><p className="text-[10px] opacity-60">핵심 설정</p></div></div> <div onClick={() => nav('CHARS')} className="widget-box"><div className="widget-icon" style={{ background: `${currentTheme.primary}15`, color: currentTheme.primary }}><LucideIcons.Users size={18} /></div><div><h4 className="font-bold">캐릭터</h4><p className="text-[10px] opacity-60">{(activeT?.characters || []).length}명</p></div></div> <div onClick={() => nav('MAPS')} className="widget-box"><div className="widget-icon" style={{ background: `${currentTheme.primary}15`, color: currentTheme.primary }}><LucideIcons.MapPin size={18} /></div><div><h4 className="font-bold">배경</h4><p className="text-[10px] opacity-60">세계관 장소</p></div></div> </div> <div onClick={() => nav('LIBRARY')} className="gem-card cursor-pointer flex items-center justify-between mb-4 shadow-md active:scale-95 transition" style={{ borderColor: `${currentTheme.primary}40` }}> <div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-black/20 text-white"><LucideIcons.BookOpen size={20} /></div><div><h4 className="font-bold">책방 (Library)</h4><p className="text-[10px] opacity-60">완성본 열람 및 낭독</p></div></div><LucideIcons.ChevronRight size={18} className="opacity-50" /> </div> <div className="mt-2"><h4 className="text-xs font-bold opacity-60 mb-3 uppercase px-1">창작 도구</h4><div className="gem-card p-4"><div className="flex justify-between items-center mb-2"><span className="text-sm font-bold flex items-center gap-2"><LucideIcons.Sparkles size={14} style={{ color: currentTheme.primary }} /> Spark Pad</span><button onClick={() => alert(`Dice Roll: ${Math.floor(Math.random() * 100) + 1}`)} className="text-[10px] border px-2 py-1 rounded hover:bg-white/10 flex items-center gap-1" style={{ borderColor: `${currentTheme.text}20` }}><LucideIcons.Dices size={12} /> Prob. Dice</button></div><textarea className="w-full bg-black/20 rounded-lg p-3 text-xs outline-none resize-none h-24" placeholder="메모..." value={activeT?.memo || ""} onChange={(e) => updateContentByPath(`timelines.${tIdx}.memo`, e.target.value)} /></div></div> </div> );
      case 'WORKSHOP': return ( <div className="h-full flex flex-col animate-os pb-32 relative"> <div className="relative z-30 px-5 py-3 border-b flex justify-center items-center" style={{ borderColor: `${currentTheme.text}10`, backgroundColor: currentTheme.bg }}> <div className="relative"><button onClick={() => setWorkshopMenuOpen(!workshopMenuOpen)} className="flex items-center gap-2 font-bold text-sm px-3 py-2 rounded-xl border transition active:scale-95" style={{ backgroundColor: currentTheme.card, borderColor: `${currentTheme.text}15` }}><LucideIcons.List size={14} /> {TAB_NAMES[ctx.workshopTab]} <LucideIcons.ChevronDown size={12} /></button>{workshopMenuOpen && (<div className="dropdown-menu" style={{left:0}}>{Object.entries(TAB_NAMES).map(([k, v]) => (<div key={k} className={`dropdown-item ${ctx.workshopTab === k ? 'font-bold' : ''}`} style={ctx.workshopTab === k ? { color: currentTheme.primary } : {}} onClick={() => { setCtx(p => ({ ...p, workshopTab: k })); setWorkshopMenuOpen(false); }}>{v}</div>))}</div>)}</div> <button onClick={() => setRefDrawerOpen(true)} className="absolute right-5 p-2 opacity-60 hover:opacity-100"><LucideIcons.Book size={20} /></button> </div> <div className="flex-1 overflow-y-auto p-5 scrollbar-hide space-y-4"> {ctx.workshopTab === 'STORY_SETTING' && <OSInputArea label="작품 통합 브레인" value={activeT?.storyBrain} onUpdate={(v) => updateContentByPath(`timelines.${tIdx}.storyBrain`, v)} icon="Brain" onFocus={() => setActiveField({ path: `timelines.${tIdx}.storyBrain`, label: "작품 설정", timelineId: activeT?.id })} onAutoGenerate={() => handleAutoGenerate(`timelines.${tIdx}.storyBrain`, "작품 설정")} theme={currentTheme} h="h-[400px]" />} {ctx.workshopTab === 'SEASON_SETTING' && ( activeS ? <OSInputArea label={`시즌 브레인: ${activeS?.title}`} value={activeS?.brain} onUpdate={(v) => updateContentById('brain_season', ctx.seasonId, v)} icon="Layers" onFocus={() => setActiveField({ path: `brain_season:${ctx.seasonId}`, label: `시즌:${activeS?.title}`, timelineId: activeT?.id })} onAutoGenerate={() => handleAutoGenerate(`brain_season:${ctx.seasonId}`, `시즌 브레인`)} theme={currentTheme} h="h-[400px]" /> : <div className="text-center opacity-50 py-10">시즌 설계를 위해 '전체 시즌 설계' 탭에서<br/>시즌을 먼저 선택해주세요.</div> )} {ctx.workshopTab === 'EP_BRAIN' && ( activeE ? <OSInputArea label={`에피 브레인: ${activeE?.title}`} value={activeE?.brain} onUpdate={(v) => updateContentById('brain_episode', ctx.episodeId, v)} icon="Boxes" onFocus={() => setActiveField({ path: `brain_episode:${ctx.episodeId}`, label: `에피:${activeE?.title}`, timelineId: activeT?.id })} onAutoGenerate={() => handleAutoGenerate(`brain_episode:${ctx.episodeId}`, `에피 브레인`)} theme={currentTheme} h="h-[400px]" /> : <div className="text-center opacity-50 py-10">에피소드 설계를 위해 '전체 시즌 설계' 탭에서<br/>에피소드를 먼저 선택해주세요.</div> )} {ctx.workshopTab === 'SCENE_PLANNING' && ( <div className="space-y-4"> <OSInputArea label={`씬 기획: ${activeSc?.title}`} value={activeSc?.brain} onUpdate={(v) => updateContentById('brain_scene', ctx.sceneId, v)} icon="ScrollText" onFocus={() => setActiveField({ path: `brain_scene:${ctx.sceneId}`, label: `씬:${activeSc?.title}`, timelineId: activeT?.id })} onAutoGenerate={() => handleAutoGenerate(`brain_scene:${ctx.sceneId}`, `씬 브레인`)} theme={currentTheme} h="h-[300px]" /> <button onClick={() => { nav('EDITOR'); }} className="w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg" style={{ backgroundColor: currentTheme.primary, color: 'white' }}><LucideIcons.PenTool size={18} /> 이 씬 집필하기 (Editor)</button> </div> )} {ctx.workshopTab === 'SEASON_OUTLINE' && ( <div className="space-y-6"><div className="flex justify-between items-center px-1"><h3 className="font-bold">전체 시즌 플롯</h3><button onClick={() => { const now = Date.now(); const sId = `s_${now}`; const eId = `e_${now}`; const scId = `sc_${now}`; setData(prev => { const next = JSON.parse(JSON.stringify(prev)); const tt = next.timelines[tIdx]; if (!tt.seasons) tt.seasons = []; tt.seasons.push({ id: sId, title: `시즌 ${tt.seasons.length + 1}`, brain: "", episodes: [{ id: eId, title: "1화", brain: "", scenes: [{ id: scId, title: "씬 1", brain: "", content: "" }] }] }); return next; }); setCtx(p => ({ ...p, seasonId: sId, episodeId: eId, sceneId: scId })); SoundEngine.play('enter'); }} className="w-8 h-8 rounded-full flex items-center justify-center shadow-md text-white" style={{ backgroundColor: currentTheme.primary }}><LucideIcons.Plus size={16} /></button></div>{(activeT?.seasons || []).map((s, si) => (<div key={s.id} className="gem-card" style={s.id === ctx.seasonId ? {borderColor: currentTheme.primary} : {}}><div className="flex justify-between items-start mb-3" onClick={()=>setCtx(p=>({...p, seasonId: s.id}))}><div className="w-full cursor-pointer"><input className="clean-input text-lg font-bold outline-none w-full mb-1" value={s.title} onChange={e => updateContentByPath(`timelines.${tIdx}.seasons.${si}.title`, e.target.value)} /></div><button onClick={() => { const nextS = [...activeT.seasons]; if (!nextS[si].episodes) nextS[si].episodes = []; nextS[si].episodes.push({ id: `e_${Date.now()}`, title: "새 에피소드", brain: "", scenes: [] }); updateContentByPath(`timelines.${tIdx}.seasons`, nextS); }} className="text-[10px] px-2 py-1 rounded font-bold shrink-0" style={{ backgroundColor: `${currentTheme.primary}20`, color: currentTheme.primary }}>+ EP</button></div><div className="space-y-3 mt-4 pl-3 border-l" style={{ borderColor: `${currentTheme.text}10` }}>{(s.episodes || []).map((ep, ei) => (<div key={ep.id} onClick={(e)=>{e.stopPropagation(); setCtx(p=>({...p, seasonId: s.id, episodeId: ep.id}))}} className="p-3 rounded-xl border cursor-pointer transition" style={{ backgroundColor: `${currentTheme.bg}`, borderColor: ep.id === ctx.episodeId ? currentTheme.primary : `${currentTheme.text}10` }}><div className="flex justify-between items-center mb-2"><input className="clean-input text-sm font-bold outline-none w-[70%]" value={ep.title} onChange={e => updateContentByPath(`timelines.${tIdx}.seasons.${si}.episodes.${ei}.title`, e.target.value)} /><button onClick={() => { const nextE = [...s.episodes]; if (!nextE[ei].scenes) nextE[ei].scenes = []; nextE[ei].scenes.push({ id: `sc_${Date.now()}`, title: "새 씬", brain: "", content: "" }); updateContentByPath(`timelines.${tIdx}.seasons.${si}.episodes`, nextE); }} className="text-[10px] font-bold" style={{ color: currentTheme.primary }}>+ SC</button></div><div className="space-y-1">{(ep.scenes || []).map((sc, sci) => (<div key={sc.id} onClick={(e) => { e.stopPropagation(); const tid = ctx.timelineId || activeT?.id || data.timelines?.[0]?.id; if (!tid) return; setCtx(p => ({ ...p, timelineId: tid, seasonId: s.id, episodeId: ep.id, sceneId: sc.id, workshopTab: 'SCENE_PLANNING' })); }} className="flex justify-between items-center text-[11px] opacity-60 hover:opacity-100 cursor-pointer py-1"><span className="flex items-center gap-2"><span className="w-4 h-4 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: currentTheme.text, opacity: 0.3 }}>{sci + 1}</span> {sc.title}</span>{isEditMode && <button onClick={(e) => { e.stopPropagation(); deleteDataSafe(`timelines.${tIdx}.seasons.${si}.episodes.${ei}.scenes.${sci}`); }} className="text-red-500"><LucideIcons.Trash2 size={12} /></button>}</div>))}</div></div>))}</div></div>))}</div> )} </div> </div> );
      case 'EDITOR': return ( <div className="h-full flex flex-col animate-os pb-32" style={{ backgroundColor: currentTheme.bg }}> <header className="px-5 py-4 border-b flex justify-between items-center" style={{ borderColor: `${currentTheme.text}10` }}> <div className="flex items-center gap-3"><button onClick={navBack}><LucideIcons.ChevronLeft size={24} style={{ color: currentTheme.text }} /></button> <div className="flex items-center gap-2"> {isEditMode ? <input className="clean-input text-lg font-bold w-32" value={activeSc?.title || ""} onChange={e => updateContentById('scene_title', ctx.sceneId, e.target.value)} /> : <h2 className="text-lg font-bold truncate max-w-[120px]">{activeSc?.title || "제목 없음"}</h2>} <div className="relative"> <button onClick={() => setSelectorOpen(selectorOpen === 'EPISODE' ? '' : 'EPISODE')} className="text-[10px] px-2 py-1 bg-white/10 rounded flex items-center gap-1">{activeE?.title} <LucideIcons.ChevronDown size={8} /></button> {selectorOpen === 'EPISODE' && <div className="dropdown-menu top-8 left-0">{activeS?.episodes?.map(ep => <div key={ep.id} className="dropdown-item" onClick={() => { setCtx(p => ({ ...p, episodeId: ep.id, sceneId: ep.scenes?.[0]?.id })); setSelectorOpen(null); }}>{ep.title}</div>)}</div>} </div> </div> </div> <div className="flex gap-2 items-center"> <button onClick={() => setRefDrawerOpen(true)} className="p-2 opacity-60 hover:opacity-100"><LucideIcons.Book size={20} /></button> <button onClick={() => handleAutoGenerate(`sc:${ctx.sceneId}`, "본문 집필")} className="p-2 hover:opacity-100" style={{ color: currentTheme.primary }}><LucideIcons.Sparkles size={20} /></button> <button onClick={() => setIsEditMode(!isEditMode)} className={`p-2 rounded-lg ${isEditMode ? 'text-white' : 'opacity-60'}`} style={isEditMode ? { backgroundColor: currentTheme.primary } : {}}><LucideIcons.Edit3 size={20} /></button> </div> </header> <div className="flex-1 p-6 overflow-y-auto"><textarea className="w-full h-full bg-transparent text-[16px] leading-relaxed outline-none resize-none scrollbar-hide" style={{ fontFamily: currentTheme.font === 'KoPub Batang' ? 'serif' : 'inherit', color: currentTheme.text }} value={activeSc?.content || ""} onFocus={() => setActiveField({ path: `sc:${ctx.sceneId}`, label: "본문", timelineId: activeT?.id })} onChange={(e) => { if (!ctx.sceneId) return; updateContentById('scene', ctx.sceneId, e.target.value); }} placeholder="이곳에 집필을 시작하세요..." /></div> </div> );
      case 'LIBRARY': return ( <div className="h-full flex flex-col animate-os pb-32"> {!readerContent ? ( <> <div className="px-5 py-6 border-b" style={{ borderColor: `${currentTheme.text}10` }}> <div className="flex justify-between items-start"> <button onClick={navBack}><LucideIcons.ChevronLeft size={24} /></button> <div className="text-right"> <h2 className="text-2xl font-bold mb-1">{activeT?.title}</h2> <p className="text-xs opacity-60">{activeT?.genre} · {activeT?.seasons?.length} 시즌</p> </div> </div> <div className="flex justify-end mt-2"> <button onClick={handleExportStory} className="flex items-center gap-1 text-[10px] bg-white/10 px-2 py-1 rounded hover:bg-white/20 transition"><LucideIcons.Download size={12}/> 전체 내보내기 (.txt)</button> </div> </div> <div className="flex-1 overflow-y-auto p-5 scrollbar-hide"> {activeT?.seasons?.map(s => ( <div key={s.id} className="mb-6"> <h3 className="text-lg font-bold mb-3 opacity-80" style={{ color: currentTheme.primary }}>{s.title}</h3> <div className="grid grid-cols-2 gap-3"> {s.episodes.map(e => ( <div key={e.id} onClick={() => setReaderContent({ season: s, episode: e })} className="p-4 rounded-xl border cursor-pointer hover:bg-white/5 transition" style={{ borderColor: `${currentTheme.text}15`, backgroundColor: currentTheme.card }}> <div className="font-bold text-sm mb-1">{e.title}</div> <div className="text-[10px] opacity-50">{e.scenes.length} Scenes</div> </div> ))} </div> </div> ))} </div> </> ) : ( <div className="fixed inset-0 z-[100] flex flex-col" style={{ backgroundColor: currentTheme.bg }}> <div className="h-14 flex items-center justify-between px-4 border-b" style={{ borderColor: `${currentTheme.text}10` }}> <button onClick={() => setReaderContent(null)}><LucideIcons.ArrowLeft size={24} /></button> <span className="text-sm font-bold truncate max-w-[200px]">{readerContent.episode.title}</span> <div className="flex gap-3"> <select className="bg-transparent text-xs max-w-[80px] outline-none" onChange={(e) => setTtsState(p => ({ ...p, selectedVoice: ttsState.voices.find(v => v.name === e.target.value) }))}> {ttsState.voices.map((v, i) => <option key={v.name} value={v.name} className="text-black">{`한국어 음성 ${i + 1}`}</option>)} </select> <button onClick={() => handleSpeak(readerContent.episode.scenes.map(sc => sc.content).join("\n"))}><LucideIcons.Volume2 size={20} /></button> </div> </div> <div className="flex-1 overflow-y-auto p-6 scrollbar-hide" style={{ fontFamily: "KoPub Batang, serif", fontSize: "18px", lineHeight: "1.8" }}> {readerContent.episode.scenes.map(sc => ( <div key={sc.id} className="mb-6"> {sc.content ? sc.content.split('\n').map((line, li) => line.trim() && <p key={li} className="mb-4 cursor-pointer hover:text-white/80 transition" onClick={() => handleSpeak(line)}>{line}</p>) : <p className="opacity-30 text-center py-10">(작성된 내용이 없습니다)</p>} </div> ))} </div> <div className="h-16 border-t flex justify-between items-center px-6" style={{ borderColor: `${currentTheme.text}10`, backgroundColor: currentTheme.card }}> <button className="text-xs opacity-60">이전화</button> {ttsState.playing && (<div className="flex gap-4 items-center"><button onClick={handlePause}><LucideIcons.Pause size={24} /></button><button onClick={handleStop}><LucideIcons.StopCircle size={24} className="text-red-400" /></button></div>)} <button className="text-xs opacity-60">다음화</button> </div> </div> )} </div> );
      case 'CHARS': return ( <div className="p-5 h-full overflow-y-auto scrollbar-hide pb-32 animate-os"> <div className="flex justify-between items-center mb-6"> <div className="relative"> <button onClick={() => setCategoryMenuOpen(!categoryMenuOpen)} className="flex items-center gap-2 font-bold text-sm bg-black/20 px-3 py-2 rounded-xl border" style={{ borderColor: `${currentTheme.text}20` }}><span className="text-[10px] opacity-60 mr-1">이야기:</span> {activeT?.title} <LucideIcons.ChevronDown size={14} /></button> {categoryMenuOpen && (<div className="dropdown-menu">{data.timelines.map(t => (<div key={t.id} className="dropdown-item" onClick={() => { setCtx(p => ({ ...p, timelineId: t.id })); setCategoryMenuOpen(false); }}>{!!t.parentId && <LucideIcons.CornerDownRight size={12} className="opacity-50" />} {t.title}</div>))}</div>)} </div> <button onClick={() => { const newC = { id: Date.now().toString(), name: "새 인물", role: "주연", desc: "", imgKey: "", icon: "Users" }; updateContentByPath(`timelines.${tIdx}.characters`, [...(activeT?.characters || []), newC]); }} className="w-8 h-8 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: currentTheme.primary }}><LucideIcons.Plus size={16} /></button> </div> {(activeT?.characters || []).length === 0 && <div className="text-center opacity-40 text-xs mt-10">등록된 캐릭터가 없습니다.</div>} {(activeT?.characters || []).map((c, i) => ( <div key={c.id} className="mb-3 p-4 rounded-2xl flex gap-4 items-start border" style={{ backgroundColor: currentTheme.card, borderColor: `${currentTheme.text}10` }}> <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-black/20 flex items-center justify-center"> {c.imgKey ? (<img src={blobURLMap[c.imgKey]} className="w-full h-full object-cover" alt="" />) : (<LucideIcons.Users size={24} className="opacity-50" />)} <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 cursor-pointer transition"> <LucideIcons.Upload size={16} color="white" /> <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const key = await fileToBlobKey(f); updateContentByPath(`timelines.${tIdx}.characters.${i}.imgKey`, key); } }} /> </label> </div> <div className="flex-1 min-w-0"> <div className="flex justify-between mb-1"> {isEditMode ? <input className="clean-input font-bold" value={c.name} onChange={e => updateContentByPath(`timelines.${tIdx}.characters.${i}.name`, e.target.value)} /> : <div className="font-bold">{c.name}</div>} <button onClick={() => deleteDataSafe(`timelines.${tIdx}.characters.${i}`)} className="opacity-40 hover:text-red-500"><LucideIcons.Trash2 size={14} /></button> </div> {isEditMode ? <input className="clean-input text-xs opacity-60 mb-2" value={c.role} onChange={e => updateContentByPath(`timelines.${tIdx}.characters.${i}.role`, e.target.value)} /> : <div className="text-xs opacity-60 mb-2">{c.role}</div>} {isEditMode ? <textarea className="clean-input text-xs opacity-80 resize-none h-12" value={c.desc} onChange={e => updateContentByPath(`timelines.${tIdx}.characters.${i}.desc`, e.target.value)} /> : <div className="text-xs opacity-80 line-clamp-2">{c.desc}</div>} </div> </div> ))} </div> );
      case 'MAPS': return ( <div className="p-5 h-full overflow-y-auto scrollbar-hide pb-32 animate-os"> <div className="flex justify-between items-center mb-6"> <div className="relative"> <button onClick={() => setCategoryMenuOpen(!categoryMenuOpen)} className="flex items-center gap-2 font-bold text-sm bg-black/20 px-3 py-2 rounded-xl border" style={{ borderColor: `${currentTheme.text}20` }}><span className="text-[10px] opacity-60 mr-1">이야기:</span> {activeT?.title} <LucideIcons.ChevronDown size={14} /></button> {categoryMenuOpen && (<div className="dropdown-menu">{data.timelines.map(t => (<div key={t.id} className="dropdown-item" onClick={() => { setCtx(p => ({ ...p, timelineId: t.id })); setCategoryMenuOpen(false); }}>{!!t.parentId && <LucideIcons.CornerDownRight size={12} className="opacity-50" />} {t.title}</div>))}</div>)} </div> <button onClick={() => { const newB = { id: Date.now().toString(), title: "신규 장소", desc: "", imgKey: "", icon: "Map" }; updateContentByPath(`timelines.${tIdx}.backgrounds`, [...(activeT?.backgrounds || []), newB]); }} className="w-8 h-8 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: currentTheme.primary }}><LucideIcons.Plus size={16} /></button> </div> {(activeT?.backgrounds || []).length === 0 && <div className="text-center opacity-40 text-xs mt-10">등록된 장소가 없습니다.</div>} {(activeT?.backgrounds || []).map((bg, i) => ( <div key={bg.id} className="mb-4 rounded-2xl overflow-hidden border" style={{ backgroundColor: currentTheme.card, borderColor: `${currentTheme.text}10` }}> <div className="h-32 bg-black/20 relative group flex items-center justify-center"> {bg.imgKey ? (<img src={blobURLMap[bg.imgKey]} className="w-full h-full object-cover" alt="" />) : (<LucideIcons.MapPin size={32} className="opacity-30" />)} <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 cursor-pointer transition text-white text-xs font-bold gap-1"> <LucideIcons.Upload size={14} /> 이미지 변경 <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const key = await fileToBlobKey(f); updateContentByPath(`timelines.${tIdx}.backgrounds.${i}.imgKey`, key); } }} /> </label> </div> <div className="p-4"> <div className="flex justify-between items-center mb-2"> {isEditMode ? <input className="clean-input font-bold" value={bg.title} onChange={e => updateContentByPath(`timelines.${tIdx}.backgrounds.${i}.title`, e.target.value)} /> : <div className="font-bold">{bg.title}</div>} <button onClick={() => deleteDataSafe(`timelines.${tIdx}.backgrounds.${i}`)} className="opacity-40 hover:text-red-500"><LucideIcons.Trash2 size={16} /></button> </div> {isEditMode ? <textarea className="clean-input text-xs opacity-80 h-16 resize-none" value={bg.desc} onChange={e => updateContentByPath(`timelines.${tIdx}.backgrounds.${i}.desc`, e.target.value)} /> : <div className="text-xs opacity-80 line-clamp-3">{bg.desc}</div>} </div> </div> ))} </div> );
      case 'UNIVERSE_META': return ( <div className="p-5 h-full overflow-y-auto scrollbar-hide pb-32 animate-os text-center"> <h2 className="text-xl font-bold mt-8 mb-2">EQQUOR</h2><p className="text-xs opacity-60 mb-8">세계관 통합 설정</p> <div className="text-left space-y-6"> <OSInputArea label="유니버스 대전제" value={data.universe.premise} onUpdate={(v) => updateContentByPath('universe.premise', v)} icon="Globe" onFocus={() => setActiveField({ path: 'universe.premise', label: "유니버스 전제" })} onAutoGenerate={() => handleAutoGenerate('universe.premise', '유니버스 대전제')} theme={currentTheme} /> <OSInputArea label="전역 물리법칙" value={data.universe.globalBrain} onUpdate={(v) => updateContentByPath('universe.globalBrain', v)} icon="Brain" onFocus={() => setActiveField({ path: 'universe.globalBrain', label: "전역 물리법칙" })} onAutoGenerate={() => handleAutoGenerate('universe.globalBrain', '전역 물리법칙')} theme={currentTheme} /> </div> </div> );
      default: return null;
    }
  };

  if (screen === 'START') {
    return (
      <div className="os-root">
        <style>{GLOBAL_STYLE}</style>
        <div className="sphere-container" onClick={() => { SoundEngine.play('enter'); nav('ROOT'); }}>
          <div className="loader-orb">{[...Array(15)].map((_, i) => (<div key={i} className="sphere-ring" style={{ transform: `rotateY(${i * 24}deg)` }}><div className="sphere-item" /></div>))}</div>
        </div>
        <div className="absolute bottom-20 flex flex-col items-center gap-4">
          <p className="text-[10px] font-bold tracking-[0.6em] animate-pulse uppercase italic text-center opacity-60" style={{ color: currentTheme.primary }}>Touch Orb to Enter</p>
        </div>
      </div>
    );
  }

  return (
    <div className="os-root" style={{ backgroundImage: data.universe.ui?.wallpaperKey ? `url(${blobURLMap[data.universe.ui.wallpaperKey]})` : undefined, backgroundSize: 'cover' }}>
      <style>{GLOBAL_STYLE}</style>
      <div className={`phone-frame ${isFull ? 'full-mode' : ''}`} style={{ backgroundImage: data.universe.ui?.phoneBgKey ? `url(${blobURLMap[data.universe.ui.phoneBgKey]})` : undefined, backgroundSize: 'cover' }}>
        {screen !== 'START' && (
          <Header title={screen === 'ROOT' ? '세계관 관리' : activeT?.title || "EQQUOR"} subTitle={['TIMELINE_DASH', 'WORKSHOP', 'CHARS', 'MAPS', 'LIBRARY'].includes(screen) ? (screen === 'TIMELINE_DASH' ? "판타지 장편 소설" : (screen === 'LIBRARY' ? "완성본 열람실" : "설정 관리")) : null} onBack={screen !== 'ROOT' ? navBack : null}
            onTitleClick={screen === 'ROOT' ? null : () => nav('TIMELINE_DASH')}
            rightAction={<button onClick={() => setIsSettings(true)}><LucideIcons.Orbit size={22} color={currentTheme.text} /></button>}
            theme={currentTheme}
          />
        )}
        {isEditMode && screen !== 'START' && (
          <div className="h-10 border-b flex items-center justify-between px-4 bg-black/40 z-30 animate-os backdrop-blur-md" style={{ borderColor: `${currentTheme.text}10` }}>
            <span className="text-[10px] font-bold text-white uppercase flex items-center gap-2"><LucideIcons.Palette size={12} /> Design Mode</span>
            <div className="flex gap-2">
              <button onClick={() => updateContentByPath('universe.ui.font', currentTheme.font === 'Pretendard' ? 'KoPub Batang' : 'Pretendard')} className="text-[9px] px-2 py-0.5 rounded border border-white/20 text-white hover:bg-white/10">글꼴 변경</button>
              <button onClick={() => setSettingsTab('THEME') || setIsSettings(true)} className="text-[9px] px-2 py-0.5 rounded bg-white text-black font-bold">테마 설정</button>
            </div>
          </div>
        )}
        <main className="flex-1 relative z-10 overflow-hidden bg-transparent">{renderScreenContent()}</main>
        <div className="h-[70px] border-t flex justify-around items-center shrink-0 z-50 backdrop-blur-md" style={{ borderColor: `${currentTheme.text}10`, backgroundColor: `${currentTheme.bg}f0` }}>
          <button onClick={() => nav('ROOT')} className={`p-3 rounded-2xl transition duration-300 ${screen === 'ROOT' ? 'nav-btn-active' : 'opacity-40'}`} style={{ color: screen === 'ROOT' ? currentTheme.primary : currentTheme.text }}><LucideIcons.Equal size={28} /></button>
          <button onClick={() => { if (activeT) nav('TIMELINE_DASH'); }} disabled={!activeT} className={`p-3 rounded-2xl transition duration-300 ${screen === 'TIMELINE_DASH' ? 'nav-btn-active' : 'opacity-40'}`} style={{ color: screen === 'TIMELINE_DASH' ? currentTheme.primary : currentTheme.text }}><LucideIcons.BookOpen size={28} /></button>
          <button onClick={() => { SoundEngine.play('click'); if (screen === 'EDITOR' && ctx.sceneId && activeT?.id) { setActiveField({ path: `sc:${ctx.sceneId}`, label: "본문", timelineId: activeT.id }); } else if (screen === 'WORKSHOP' && activeT?.id) { setActiveField({ path: `timelines.${tIdx}.storyBrain`, label: "작품 설정", timelineId: activeT.id }); } setIsAI(true); }} className="w-14 h-14 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(108,92,231,0.6)] -mt-8 border-4 border-[#0f172a] transition transform active:scale-90 hover:scale-110 ai-btn-bounce" style={{ backgroundColor: currentTheme.primary, color: currentTheme.bg, borderColor: currentTheme.bg }}><LucideIcons.Sparkles size={28} className="animate-pulse" /></button>
          <button onClick={() => { setIsEditMode(!isEditMode); }} className={`p-3 rounded-2xl transition duration-300 ${isEditMode ? 'nav-btn-active' : 'opacity-40'}`} style={{ color: isEditMode ? currentTheme.primary : currentTheme.text }}><LucideIcons.Edit3 size={28} /></button>
          <button onClick={() => setIsFull(!isFull)} className="p-3 rounded-2xl transition duration-300 opacity-40 hover:opacity-100" style={{ color: currentTheme.text }}><LucideIcons.Maximize size={28} /></button>
        </div>
      </div>
      {isAI && (
        <div className="fixed inset-0 z-[200] flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsAI(false)} />
          <div className="w-[85%] max-w-[360px] h-full border-l flex flex-col z-10 shadow-2xl animate-os" style={{ backgroundColor: currentTheme.card, borderColor: `${currentTheme.text}20` }}>
            <div className="p-4 border-b flex justify-between items-center" style={{ borderColor: `${currentTheme.text}10` }}>
              <div className="flex items-center gap-2 font-bold" style={{ color: currentTheme.primary }}><LucideIcons.Sparkles size={18} /> AI 보조 작가</div>
              <div className="flex gap-2">
                <button onClick={handleResetAI} title="대화 초기화" className="active:scale-90 transition"><LucideIcons.RotateCcw size={20} className="opacity-50 hover:opacity-100" style={{color: currentTheme.text}}/></button>
                <button onClick={() => setIsAI(false)}><LucideIcons.X size={24} style={{ color: currentTheme.text }} /></button>
              </div>
            </div>
            <div className="px-4 py-2 flex justify-between text-[11px] opacity-70" style={{ backgroundColor: `${currentTheme.bg}80` }}><span>현재 포커스:</span><span className="font-bold" style={{ color: currentTheme.primary }}>{activeField ? activeField.label : "없음"}</span></div>
            <div ref={aiScrollRef} className="flex-1 overflow-y-auto p-4 space-y-3" style={{ backgroundColor: currentTheme.bg }}>
              {aiMsgs.map((m, i) => (
                <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`p-3 rounded-2xl text-[13px] leading-relaxed max-w-[90%] whitespace-pre-wrap ${m.role === 'user' ? 'rounded-br-none text-white' : 'rounded-tl-none border'}`} style={m.role === 'user' ? { backgroundColor: currentTheme.primary } : { backgroundColor: currentTheme.card, borderColor: `${currentTheme.text}20` }}>
                    {m.image && <img src={m.image} alt="uploaded" className="w-full rounded-lg mb-2 max-h-32 object-cover"/>}
                    {m.text}
                  </div>
                  {m.role === 'ai' && i !== 0 && activeField && (<button onClick={() => handleApplyAI(m.text)} className="mt-1 text-[10px] font-bold px-2 py-1 rounded border transition active:scale-95" style={{ color: currentTheme.primary, borderColor: `${currentTheme.primary}40`, backgroundColor: `${currentTheme.primary}10` }}>적용하기</button>)}
                </div>
              ))}
              <div ref={messagesEndRef} />
              {aiLoading && <div className="flex justify-center py-4"><LucideIcons.RefreshCw size={24} className="animate-spin" style={{ color: currentTheme.primary }} /></div>}
            </div>
            <div className="p-3 border-t flex flex-col gap-2" style={{ borderColor: `${currentTheme.text}10`, backgroundColor: currentTheme.card }}>
              {aiAttachment && ( <div className="flex items-center gap-2 p-2 bg-black/20 rounded-lg"> <img src={aiAttachment} alt="preview" className="w-8 h-8 rounded object-cover"/> <span className="text-[10px] opacity-70 truncate flex-1">이미지 첨부됨</span> <button onClick={() => setAiAttachment(null)}><LucideIcons.X size={14}/></button> </div> )}
              <div className="flex gap-2">
                <label className="p-3 rounded-xl cursor-pointer hover:bg-white/10 transition" style={{ color: currentTheme.text }}> <LucideIcons.Paperclip size={20} /> <input type="file" accept="image/*" className="hidden" onChange={(e) => { const file = e.target.files[0]; if (file) { const reader = new FileReader(); reader.onloadend = () => setAiAttachment(reader.result); reader.readAsDataURL(file); } }} /> </label>
                <input className="flex-1 border rounded-xl px-4 py-3 text-sm outline-none" style={{ backgroundColor: currentTheme.bg, borderColor: `${currentTheme.text}20`, color: currentTheme.text }} placeholder="무엇을 도와드릴까요?" value={aiInput} onChange={e => setAiInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAISend()} />
                <button onClick={handleAISend} className="p-3 rounded-xl text-white" style={{ backgroundColor: currentTheme.primary }}><LucideIcons.Send size={20} /></button>
              </div>
            </div>
          </div>
        </div>
      )}
      {refDrawerOpen && (
        <div className="fixed inset-0 z-[250] flex justify-end">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setRefDrawerOpen(false)} />
          <div className="w-[85%] max-w-[320px] h-full border-l flex flex-col z-10 shadow-2xl animate-os" style={{ backgroundColor: currentTheme.card, borderColor: `${currentTheme.text}20` }}>
            <div className="p-4 border-b flex justify-between items-center"><div className="flex items-center gap-2 font-bold"><LucideIcons.Book size={18} /> 참고 자료</div><button onClick={() => setRefDrawerOpen(false)}><LucideIcons.X size={24} /></button></div>
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <div><h4 className="text-xs font-bold mb-3 uppercase opacity-70">캐릭터 (Characters)</h4><div className="space-y-3">{(activeT?.characters || []).map(c => (<div key={c.id} className="flex gap-3 items-start p-2 rounded-lg border" style={{ backgroundColor: currentTheme.bg, borderColor: `${currentTheme.text}10` }}>{c.imgKey ? <img src={blobURLMap[c.imgKey]} className="w-10 h-10 rounded-lg object-cover" alt="" /> : <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-black/20"><LucideIcons.Users size={16} /></div>}<div><div className="text-sm font-bold">{c.name}</div><div className="text-[10px] opacity-60 line-clamp-2">{c.desc}</div></div></div>))}</div></div>
              <div><h4 className="text-xs font-bold mb-3 uppercase opacity-70">배경 (Backgrounds)</h4><div className="space-y-3">{(activeT?.backgrounds || []).map(b => (<div key={b.id} className="flex gap-3 items-start p-2 rounded-lg border" style={{ backgroundColor: currentTheme.bg, borderColor: `${currentTheme.text}10` }}>{b.imgKey ? <img src={blobURLMap[b.imgKey]} className="w-10 h-10 rounded-lg object-cover" alt="" /> : <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-black/20"><LucideIcons.MapPin size={16} /></div>}<div><div className="text-sm font-bold">{b.title}</div><div className="text-[10px] opacity-60 line-clamp-2">{b.desc}</div></div></div>))}</div></div>
            </div>
          </div>
        </div>
      )}
      {isSettings && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6"><div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setIsSettings(false)} />
          <div className="w-full max-w-md rounded-[32px] p-6 z-10 space-y-6 shadow-2xl h-[500px] flex flex-col" style={{ backgroundColor: currentTheme.card }}>
            <div className="flex items-center gap-3"><LucideIcons.Settings size={24} style={{ color: currentTheme.primary }} /><h3 className="text-xl font-bold">설정</h3></div>
            <div className="flex gap-2 border-b" style={{ borderColor: `${currentTheme.text}10` }}>
              {/* [FIX] Fixed ternary logic for tabs */}
              {['THEME', 'DATA', 'KEY'].map(tab => (
                <button key={tab} onClick={() => setSettingsTab(tab)} className={`pb-2 px-2 text-xs font-bold ${settingsTab === tab ? 'border-b-2' : 'opacity-50'}`} style={{ borderColor: currentTheme.primary, color: currentTheme.text }}>
                  {tab === 'THEME' ? '테마' : tab === 'DATA' ? '데이터' : 'API'}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-hide space-y-6">
              {settingsTab === 'THEME' && (
                <div className="space-y-4">
                  <div><label className="text-xs font-bold opacity-60 mb-2 block">빠른 설정 (PRESETS)</label><div className="grid grid-cols-5 gap-2">{Object.entries(PRESETS).map(([name, theme]) => (<button key={name} onClick={() => updateContentByPath('universe.ui', { ...theme, wallpaperKey: currentTheme.wallpaperKey, phoneBgKey: currentTheme.phoneBgKey })} className="h-8 rounded-lg border transition active:scale-95" style={{ backgroundColor: theme.primary, borderColor: `${currentTheme.text}20` }} title={name}></button>))}</div></div>
                  <div><label className="text-xs font-bold opacity-60 mb-2 block">상세 커스텀 (CUSTOM)</label><div className="grid grid-cols-2 gap-3"><label className="flex items-center justify-between p-2 rounded-lg bg-black/10 text-xs">배경색 <input type="color" value={currentTheme.bg} onChange={e => updateContentByPath('universe.ui.bg', e.target.value)} /></label><label className="flex items-center justify-between p-2 rounded-lg bg-black/10 text-xs">카드색 <input type="color" value={currentTheme.card} onChange={e => updateContentByPath('universe.ui.card', e.target.value)} /></label><label className="flex items-center justify-between p-2 rounded-lg bg-black/10 text-xs">강조색 <input type="color" value={currentTheme.primary} onChange={e => updateContentByPath('universe.ui.primary', e.target.value)} /></label><label className="flex items-center justify-between p-2 rounded-lg bg-black/10 text-xs">폰트색 <input type="color" value={currentTheme.text} onChange={e => updateContentByPath('universe.ui.text', e.target.value)} /></label></div></div>
                  <div className="grid grid-cols-2 gap-3"><div className="relative"><label className="p-3 border border-dashed rounded-xl text-xs flex flex-col items-center gap-1 cursor-pointer opacity-70 hover:opacity-100"><LucideIcons.Image size={16} /> 배경화면<input type="file" accept="image/*" className="hidden" onChange={async e => { const f = e.target.files?.[0]; if (f) { const key = await fileToBlobKey(f); updateContentByPath('universe.ui.wallpaperKey', key); } }} /></label>{currentTheme.wallpaperKey && <button onClick={() => updateContentByPath('universe.ui.wallpaperKey', '')} className="absolute top-1 right-1 p-1 bg-red-500 rounded-full text-white"><LucideIcons.X size={10}/></button>}</div><div className="relative"><label className="p-3 border border-dashed rounded-xl text-xs flex flex-col items-center gap-1 cursor-pointer opacity-70 hover:opacity-100"><LucideIcons.Frame size={16} /> 폰 배경<input type="file" accept="image/*" className="hidden" onChange={async e => { const f = e.target.files?.[0]; if (f) { const key = await fileToBlobKey(f); updateContentByPath('universe.ui.phoneBgKey', key); } }} /></label>{currentTheme.phoneBgKey && <button onClick={() => updateContentByPath('universe.ui.phoneBgKey', '')} className="absolute top-1 right-1 p-1 bg-red-500 rounded-full text-white"><LucideIcons.X size={10}/></button>}</div></div>
                </div>
              )}
              {settingsTab === 'KEY' && (
                <div className="space-y-4">
                  <div><label className="text-xs font-bold opacity-60">API KEY (Gemini)</label><div className="flex gap-2 mt-2"><input type="password" className="flex-1 border rounded-xl p-3 outline-none" style={{ backgroundColor: currentTheme.bg, color: currentTheme.text, borderColor: `${currentTheme.text}20` }} placeholder="Gemini API Key 입력" value={apiKey} onChange={(e) => { setApiKey(e.target.value); localStorage.setItem("GEMINI_KEY", e.target.value); }} /><button onClick={handleTestKey} className="px-4 rounded-xl font-bold bg-white/10 hover:bg-white/20 transition flex items-center justify-center shrink-0">{apiTestStatus === 'loading' ? <LucideIcons.RefreshCw className="animate-spin" size={18}/> : apiTestStatus === 'success' ? <LucideIcons.CheckCircle className="text-green-500" size={20}/> : apiTestStatus === 'invalid' || apiTestStatus === 'error' ? <LucideIcons.AlertTriangle className="text-red-500" size={20}/> : "테스트"}</button></div></div>
                  <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-bold bg-[#4285F4] text-white hover:opacity-90 transition"><LucideIcons.Link size={16} /> 구글 로그인하여 무료 키 받기</a>
                  <p className="text-[10px] opacity-60 leading-relaxed">* 위 버튼을 눌러 Google AI Studio에서 API Key를 생성한 후 복사하여 붙여넣으세요.</p>
                </div>
              )}
              {settingsTab === 'DATA' && (
                <div className="grid grid-cols-2 gap-3"><button onClick={() => { const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "eqquor_backup.json"; a.click(); URL.revokeObjectURL(url); }} className="py-3 rounded-xl text-xs font-bold flex flex-col items-center gap-1 border" style={{ borderColor: `${currentTheme.text}20` }}><LucideIcons.Download size={16} /> 백업 저장</button><label className="py-3 rounded-xl text-xs font-bold flex flex-col items-center gap-1 cursor-pointer border" style={{ borderColor: `${currentTheme.text}20` }}><LucideIcons.Upload size={16} /> 데이터 복원<input type="file" accept="application/json" className="hidden" onChange={async (e) => { try { const t = await e.target.files?.[0].text(); setData(JSON.parse(t)); SoundEngine.play('enter'); } catch (err) { alert("오류"); } e.target.value = ""; }} /></label></div>
              )}
            </div>
            <button onClick={() => nav('START')} className="w-full py-3 mb-2 rounded-2xl font-bold border border-red-500/30 text-red-400 hover:bg-red-500/10 flex items-center justify-center gap-2"><LucideIcons.LogOut size={16} /> 로그아웃 (시작 화면으로)</button>
            <button onClick={() => setIsSettings(false)} className="w-full py-4 rounded-2xl font-bold" style={{ backgroundColor: currentTheme.primary, color: currentTheme.bg }}>설정 닫기</button>
          </div>
        </div>
      )}
      {modal && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-6"><div className="absolute inset-0 bg-black/80" onClick={() => setModal(null)} />
          <div className="w-full max-w-sm rounded-[24px] p-6 z-10 space-y-4 shadow-2xl" style={{ backgroundColor: currentTheme.card }}>
            <h3 className="text-lg font-bold">{modal.title}</h3>
            {modal.type === 'naming' ? ( <><input ref={namingInputRef} autoFocus className="w-full border rounded-xl p-3 outline-none" style={{ backgroundColor: currentTheme.bg, borderColor: `${currentTheme.text}20` }} placeholder="입력하세요..." onKeyDown={e => { if (e.key === 'Enter') modal.onConfirm(namingInputRef.current.value) }} /><div className="flex gap-2"><button onClick={() => setModal(null)} className="flex-1 py-3 rounded-xl font-bold opacity-60 bg-black/20">취소</button><button onClick={() => modal.onConfirm(namingInputRef.current.value)} className="flex-1 py-3 rounded-xl font-bold text-white" style={{ backgroundColor: currentTheme.primary }}>확인</button></div></> ) : ( <><p className="text-sm opacity-60">{modal.desc}</p><div className="flex gap-2"><button onClick={() => setModal(null)} className="flex-1 py-3 rounded-xl font-bold opacity-60 bg-black/20">취소</button><button onClick={modal.onConfirm} className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold">삭제</button></div></> )}
          </div>
        </div>
      )}
    </div>
  );
}