import { useState, useEffect, useRef } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, BarChart, Bar, Cell } from "recharts";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Rajdhani:wght@400;500;600;700&display=swap');`;

// ── Credentials ─────────────────────────────────────────────────
const USERS = [
  { username: "admin",    password: "admin123",    role: "ADMINISTRATEUR" },
  { username: "analyst",  password: "analyst2024", role: "ANALYSTE SOC"   },
  { username: "operator", password: "op@secure",   role: "OPÉRATEUR"      },
];

// ── Simulated data ───────────────────────────────────────────────
const generateEvents = () => {
  const threats  = ["APT29","Lazarus Group","FIN7","Cobalt Group","Sandworm","TA505","Turla"];
  const types    = ["Port Scan","Brute Force","C2 Beacon","Data Exfil","Lateral Move","Phishing","DNS Tunnel"];
  const statuses = ["CRITICAL","HIGH","MEDIUM","LOW"];
  const colors   = { CRITICAL:"#ff2d55", HIGH:"#ff6b35", MEDIUM:"#ffd60a", LOW:"#30d158" };
  return Array.from({length: 18}, (_, i) => ({
    id:     `EVT-${String(1000+i).padStart(4,"0")}`,
    ip:     `${Math.floor(Math.random()*200+10)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`,
    type:   types[Math.floor(Math.random()*types.length)],
    threat: Math.random() > 0.5 ? threats[Math.floor(Math.random()*threats.length)] : null,
    score:  Math.floor(Math.random()*100),
    status: statuses[Math.floor(Math.random()*statuses.length)],
    color:  colors[statuses[Math.floor(Math.random()*statuses.length)]],
    time:   `${String(Math.floor(Math.random()*23)).padStart(2,"0")}:${String(Math.floor(Math.random()*59)).padStart(2,"0")}:${String(Math.floor(Math.random()*59)).padStart(2,"0")}`,
    geo:    ["RU","CN","KP","IR","US","DE","FR"][Math.floor(Math.random()*7)],
  }));
};

const timelineData = Array.from({length: 24}, (_, i) => ({
  h:         `${String(i).padStart(2,"0")}h`,
  anomalies: Math.floor(Math.random()*80 + 5),
  critiques: Math.floor(Math.random()*30),
  bloqués:   Math.floor(Math.random()*60 + 10),
}));

const radarData = [
  { subject:"Réseau",   score:78 },
  { subject:"Endpoint", score:45 },
  { subject:"Identity", score:62 },
  { subject:"Cloud",    score:88 },
  { subject:"Email",    score:34 },
  { subject:"DNS",      score:71 },
];

const geoThreats = [
  { pays:"RU",    count:142, color:"#ff2d55" },
  { pays:"CN",    count:98,  color:"#ff6b35" },
  { pays:"KP",    count:67,  color:"#ffd60a" },
  { pays:"IR",    count:45,  color:"#ff9f0a" },
  { pays:"US",    count:23,  color:"#30d158" },
  { pays:"OTHER", count:31,  color:"#636366" },
];

const EVENTS = generateEvents();

// ── Shared sub-components ────────────────────────────────────────
const Scanline = () => (
  <div style={{
    position:"fixed", inset:0, pointerEvents:"none", zIndex:9999,
    background:"repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,255,100,0.015) 2px,rgba(0,255,100,0.015) 4px)"
  }}/>
);

const GlowDot = ({color, pulse}) => (
  <span style={{
    display:"inline-block", width:8, height:8, borderRadius:"50%",
    background:color, boxShadow:`0 0 6px ${color}`,
    animation: pulse ? "pulse 1.4s ease-in-out infinite" : "none",
    flexShrink:0
  }}/>
);

const StatCard = ({label, value, sub, color, icon, delay}) => (
  <div style={{
    background:"rgba(10,12,16,0.9)", border:`1px solid ${color}33`,
    borderLeft:`3px solid ${color}`, padding:"18px 20px",
    position:"relative", overflow:"hidden",
    animation:`fadeSlide 0.5s ease ${delay}s both`,
  }}>
    <div style={{
      position:"absolute", top:0, right:0, width:60, height:60,
      background:`radial-gradient(circle at 80% 20%, ${color}18, transparent 70%)`,
    }}/>
    <div style={{fontFamily:"'Share Tech Mono',monospace", fontSize:11, color:"#636366", letterSpacing:2, marginBottom:8}}>{icon} {label}</div>
    <div style={{fontFamily:"'Rajdhani',sans-serif", fontSize:32, fontWeight:700, color, lineHeight:1}}>{value}</div>
    {sub && <div style={{fontFamily:"'Share Tech Mono',monospace", fontSize:10, color:"#48484a", marginTop:6}}>{sub}</div>}
  </div>
);

const ThreatBadge = ({name}) => (
  <span style={{
    fontFamily:"'Share Tech Mono',monospace", fontSize:9, padding:"2px 6px",
    border:"1px solid #ff2d5566", color:"#ff2d55",
    background:"rgba(255,45,85,0.1)", borderRadius:2, whiteSpace:"nowrap"
  }}>{name}</span>
);

const RiskBar = ({score}) => {
  const color = score > 75 ? "#ff2d55" : score > 50 ? "#ff6b35" : score > 25 ? "#ffd60a" : "#30d158";
  return (
    <div style={{display:"flex", alignItems:"center", gap:8}}>
      <div style={{flex:1, height:4, background:"#1c1c1e", borderRadius:2, overflow:"hidden"}}>
        <div style={{width:`${score}%`, height:"100%", background:color, borderRadius:2,
          boxShadow:`0 0 8px ${color}`, transition:"width 0.3s"}}/>
      </div>
      <span style={{fontFamily:"'Share Tech Mono',monospace", fontSize:10, color, width:28, textAlign:"right"}}>{score}</span>
    </div>
  );
};

const LogLine = ({event, idx}) => {
  const statusColors = { CRITICAL:"#ff2d55", HIGH:"#ff6b35", MEDIUM:"#ffd60a", LOW:"#30d158" };
  const c = statusColors[event.status];
  return (
    <div
      style={{
        display:"grid", gridTemplateColumns:"80px 130px 1fr 110px 80px 60px 90px",
        gap:8, padding:"8px 12px", borderBottom:"1px solid #1c1c1e",
        fontFamily:"'Share Tech Mono',monospace", fontSize:10,
        animation:`fadeIn 0.3s ease ${idx * 0.04}s both`,
        background: event.status === "CRITICAL" ? "rgba(255,45,85,0.04)" : "transparent",
        transition:"background 0.2s", cursor:"default",
      }}
      onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.04)"}
      onMouseLeave={e => e.currentTarget.style.background = event.status === "CRITICAL" ? "rgba(255,45,85,0.04)" : "transparent"}
    >
      <span style={{color:"#48484a"}}>{event.time}</span>
      <span style={{color:"#aeaeb2"}}>{event.ip}</span>
      <span style={{color:"#e5e5ea"}}>{event.type}</span>
      <span>{event.threat ? <ThreatBadge name={event.threat}/> : <span style={{color:"#3a3a3c"}}>—</span>}</span>
      <RiskBar score={event.score}/>
      <span style={{color:"#636366"}}>{event.geo}</span>
      <span style={{color:c, fontWeight:600}}>{event.status}</span>
    </div>
  );
};

const CustomTooltip = ({active, payload, label}) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{background:"#0a0c10", border:"1px solid #2c2c2e", padding:"10px 14px",
      fontFamily:"'Share Tech Mono',monospace", fontSize:10}}>
      <div style={{color:"#636366", marginBottom:6}}>{label}</div>
      {payload.map((p,i) => (
        <div key={i} style={{color:p.color, marginBottom:2}}>{p.name}: <span style={{color:"#e5e5ea"}}>{p.value}</span></div>
      ))}
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════
// LOGIN PAGE
// ══════════════════════════════════════════════════════════════════
function LoginPage({ onLogin }) {
  const [username, setUsername]   = useState("");
  const [password, setPassword]   = useState("");
  const [showPass, setShowPass]   = useState(false);
  const [error, setError]         = useState("");
  const [loading, setLoading]     = useState(false);
  const [dots, setDots]           = useState("");
  const [attempts, setAttempts]   = useState(0);
  const [locked, setLocked]       = useState(false);
  const [lockTimer, setLockTimer] = useState(0);
  const [time, setTime]           = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!loading) return;
    const t = setInterval(() => setDots(d => d.length >= 3 ? "" : d + "."), 400);
    return () => clearInterval(t);
  }, [loading]);

  useEffect(() => {
    if (!locked) return;
    setLockTimer(30);
    const t = setInterval(() => {
      setLockTimer(v => {
        if (v <= 1) { clearInterval(t); setLocked(false); setAttempts(0); return 0; }
        return v - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [locked]);

  const handleSubmit = () => {
    if (locked || loading) return;
    if (!username.trim() || !password.trim()) { setError("⚠ Identifiants requis"); return; }
    setLoading(true);
    setError("");
    setTimeout(() => {
      const user = USERS.find(u => u.username === username && u.password === password);
      if (user) {
        onLogin({ username: user.username, role: user.role });
      } else {
        const next = attempts + 1;
        setAttempts(next);
        if (next >= 3) {
          setLocked(true);
          setError("🔒 Compte verrouillé — trop de tentatives");
        } else {
          setError(`✗ Identifiants incorrects — tentative ${next}/3`);
        }
        setLoading(false);
      }
    }, 1400);
  };

  const handleKey = e => { if (e.key === "Enter") handleSubmit(); };

  const inp = (focused) => ({
    width:"100%", background:"rgba(6,6,8,0.95)",
    border:`1px solid ${focused ? "#30d158" : "#2c2c2e"}`,
    borderLeft:`3px solid ${focused ? "#30d158" : "#3a3a3c"}`,
    color:"#e5e5ea", fontFamily:"'Share Tech Mono',monospace", fontSize:13,
    padding:"12px 14px", outline:"none", transition:"all 0.2s", letterSpacing:1,
    opacity: locked ? 0.4 : 1,
  });

  return (
    <>
      <style>{`
        ${FONTS}
        * { box-sizing:border-box; margin:0; padding:0; }
        body { background:#060608; }
        @keyframes pulse    { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes blink    { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes scanMove { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
        @keyframes spin     { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes fadeUp   { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shake    { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-6px)} 40%,80%{transform:translateX(6px)} }
      `}</style>
      <Scanline/>
      <div style={{position:"fixed",left:0,right:0,height:2,pointerEvents:"none",zIndex:9998,
        background:"linear-gradient(90deg,transparent,rgba(0,255,100,0.15),transparent)",
        animation:"scanMove 8s linear infinite"}}/>

      {/* Grid bg */}
      <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:0,
        backgroundImage:"linear-gradient(rgba(48,209,88,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(48,209,88,0.04) 1px,transparent 1px)",
        backgroundSize:"44px 44px"}}/>

      {/* Top bar */}
      <div style={{position:"fixed",top:0,left:0,right:0,zIndex:100,
        padding:"10px 24px",display:"flex",justifyContent:"space-between",
        borderBottom:"1px solid #1c1c1e",background:"rgba(6,6,8,0.97)",
        fontFamily:"'Share Tech Mono',monospace",fontSize:10}}>
        <span style={{color:"#3a3a3c"}}>SOC//PREDICTIVE — THREAT INTELLIGENCE PLATFORM v2.4.1</span>
        <div style={{display:"flex",gap:20}}>
          <span style={{color:"#48484a"}}>{time.toLocaleDateString("fr-FR")}</span>
          <span style={{color:"#30d158",animation:"blink 1s step-start infinite"}}>{time.toLocaleTimeString("fr-FR")}</span>
        </div>
      </div>

      <div style={{minHeight:"100vh",background:"#060608",display:"flex",alignItems:"center",
        justifyContent:"center",fontFamily:"'Rajdhani',sans-serif",padding:20,
        position:"relative",zIndex:1}}>
        <div style={{width:"100%",maxWidth:420,animation:"fadeUp 0.6s ease both"}}>

          {/* Logo */}
          <div style={{textAlign:"center",marginBottom:36}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:16,marginBottom:10}}>
              <div style={{position:"relative",width:44,height:44}}>
                <div style={{position:"absolute",inset:0,border:"2px solid #30d158",borderRadius:"50%",
                  animation:"spin 8s linear infinite",borderTopColor:"transparent",borderRightColor:"transparent"}}/>
                <div style={{position:"absolute",inset:4,border:"1px solid #30d15844",borderRadius:"50%"}}/>
                <div style={{position:"absolute",inset:"50%",width:8,height:8,
                  transform:"translate(-50%,-50%)",background:"#30d158",borderRadius:"50%",
                  boxShadow:"0 0 12px #30d158"}}/>
              </div>
              <div>
                <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:22,color:"#30d158",letterSpacing:4}}>SOC//PREDICTIVE</div>
                <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:"#48484a",letterSpacing:3,marginTop:2}}>
                  PORTAIL D'AUTHENTIFICATION SÉCURISÉ
                </div>
              </div>
            </div>
          </div>

          {/* Card */}
          <div style={{background:"rgba(10,12,16,0.97)",border:"1px solid #1c1c1e",
            borderTop:"2px solid #30d15844",padding:"32px 36px",position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:0,left:"50%",transform:"translateX(-50%)",
              width:200,height:1,background:"linear-gradient(90deg,transparent,#30d15888,transparent)"}}/>
            <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:10,color:"#48484a",letterSpacing:2,marginBottom:24}}>
              ◈ IDENTIFICATION REQUISE
            </div>

            {/* Username */}
            <div style={{marginBottom:16}}>
              <label style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:"#636366",letterSpacing:2,display:"block",marginBottom:6}}>
                IDENTIFIANT
              </label>
              <input type="text" value={username} placeholder="user@soc"
                disabled={locked || loading}
                onChange={e => { setUsername(e.target.value); setError(""); }}
                onKeyDown={handleKey}
                onFocus={e => Object.assign(e.target.style, inp(true))}
                onBlur={e  => Object.assign(e.target.style, inp(false))}
                style={inp(false)} autoComplete="username"/>
            </div>

            {/* Password */}
            <div style={{marginBottom:24}}>
              <label style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:"#636366",letterSpacing:2,display:"block",marginBottom:6}}>
                MOT DE PASSE
              </label>
              <div style={{position:"relative"}}>
                <input type={showPass?"text":"password"} value={password} placeholder="••••••••••"
                  disabled={locked || loading}
                  onChange={e => { setPassword(e.target.value); setError(""); }}
                  onKeyDown={handleKey}
                  onFocus={e => Object.assign(e.target.style, {...inp(true), paddingRight:"52px"})}
                  onBlur={e  => Object.assign(e.target.style, {...inp(false), paddingRight:"52px"})}
                  style={{...inp(false), paddingRight:52}} autoComplete="current-password"/>
                <button onClick={() => setShowPass(v => !v)} style={{
                  position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",
                  background:"none",border:"none",cursor:"pointer",
                  fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:"#636366",padding:4}}>
                  {showPass?"MASQ":"VOIR"}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={{padding:"10px 14px",marginBottom:16,
                border:"1px solid #ff2d5544",borderLeft:"3px solid #ff2d55",
                background:"rgba(255,45,85,0.07)",
                fontFamily:"'Share Tech Mono',monospace",fontSize:10,color:"#ff2d55",
                animation:"shake 0.4s ease"}}>
                {error}{locked && lockTimer > 0 && <span style={{color:"#ff6b35"}}> ({lockTimer}s)</span>}
              </div>
            )}

            {/* Submit */}
            <button onClick={handleSubmit} disabled={locked || loading} style={{
              width:"100%", padding:"13px", cursor: locked ? "not-allowed" : "pointer",
              background: locked ? "rgba(28,28,30,0.5)" : "rgba(48,209,88,0.1)",
              border:`1px solid ${locked ? "#2c2c2e" : "#30d15866"}`,
              borderLeft:`3px solid ${locked ? "#2c2c2e" : "#30d158"}`,
              color: locked ? "#48484a" : "#30d158",
              fontFamily:"'Share Tech Mono',monospace", fontSize:12, letterSpacing:3, transition:"all 0.2s"}}
              onMouseEnter={e => { if (!locked && !loading) e.currentTarget.style.background="rgba(48,209,88,0.2)"; }}
              onMouseLeave={e => { if (!locked && !loading) e.currentTarget.style.background="rgba(48,209,88,0.1)"; }}>
              {locked ? `🔒 VERROUILLÉ (${lockTimer}s)` : loading ? `▸ VÉRIFICATION${dots}` : "▸ ACCÉDER AU SOC"}
            </button>

            <div style={{marginTop:20,paddingTop:16,borderTop:"1px solid #1c1c1e",
              fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:"#3a3a3c",textAlign:"center",lineHeight:2}}>
              ACCÈS RESTREINT — PERSONNEL AUTORISÉ UNIQUEMENT<br/>
              TOUTE TENTATIVE NON AUTORISÉE EST JOURNALISÉE
            </div>
          </div>

          <div style={{display:"flex",justifyContent:"space-between",marginTop:14,padding:"0 4px",
            fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:"#3a3a3c"}}>
            <span>SYS: <span style={{color:"#30d158"}}>OPÉRATIONNEL</span></span>
            <span>TLS 1.3 <span style={{color:"#30d158"}}>✓</span></span>
            <span>FEED TI: <span style={{color:"#30d158"}}>ACTIF</span></span>
          </div>
        </div>
      </div>
    </>
  );
}

// ══════════════════════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════════════════════
function Dashboard({ user, onLogout }) {
  const [time, setTime]               = useState(new Date());
  const [filter, setFilter]           = useState("ALL");
  const [threatCount, setThreatCount] = useState(247);
  const [liveScore, setLiveScore]     = useState(73);
  const [logLines, setLogLines]       = useState([]);
  const logRef = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setThreatCount(v => v + Math.floor(Math.random()*3));
      setLiveScore(v => Math.min(100, Math.max(0, v + (Math.random()>0.5?1:-1)*Math.floor(Math.random()*4))));
    }, 2000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const msgs = [
      "SCAN détecté depuis 185.220.101.45 → Port 22/TCP",
      "TI MATCH: 91.108.4.32 associé à [Lazarus Group]",
      "ANOMALIE: trafic DNS inhabituel détecté host:WS-047",
      "BLOCAGE auto: score risque 94 → IP mise en quarantaine",
      "C2 BEACON: connexion sortante vers 198.51.100.x:4444",
      "AUTH FAIL: 47 tentatives en 2min → user:admin@DC01",
      "EXFIL suspecte: 2.3GB vers 203.0.113.0 (CN)",
    ];
    const t = setInterval(() => {
      const msg = msgs[Math.floor(Math.random()*msgs.length)];
      const ts  = new Date().toLocaleTimeString("fr-FR");
      setLogLines(prev => [`[${ts}] ${msg}`, ...prev.slice(0,19)]);
    }, 1800);
    return () => clearInterval(t);
  }, []);

  const filteredEvents = filter === "ALL" ? EVENTS : EVENTS.filter(e => e.status === filter);
  const critCount      = EVENTS.filter(e => e.status === "CRITICAL").length;
  const tiCount        = EVENTS.filter(e => e.threat).length;
  const scoreColor     = liveScore > 75 ? "#ff2d55" : liveScore > 50 ? "#ff6b35" : liveScore > 25 ? "#ffd60a" : "#30d158";

  return (
    <>
      <style>{`
        ${FONTS}
        * { box-sizing:border-box; margin:0; padding:0; }
        body { background:#060608; }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-track { background:#0a0c10; }
        ::-webkit-scrollbar-thumb { background:#2c2c2e; }
        @keyframes pulse     { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes fadeSlide { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn    { from{opacity:0} to{opacity:1} }
        @keyframes blink     { 0%,100%{opacity:1} 49%{opacity:1} 50%,99%{opacity:0} }
        @keyframes scanMove  { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
        @keyframes spin      { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      `}</style>
      <Scanline/>
      <div style={{position:"fixed",left:0,right:0,height:2,pointerEvents:"none",zIndex:9998,
        background:"linear-gradient(90deg,transparent,rgba(0,255,100,0.15),transparent)",
        animation:"scanMove 8s linear infinite"}}/>

      <div style={{minHeight:"100vh",background:"#060608",color:"#e5e5ea",
        fontFamily:"'Rajdhani',sans-serif",padding:"16px",
        display:"flex",flexDirection:"column",gap:12}}>

        {/* ── HEADER ── */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",
          borderBottom:"1px solid #1c1c1e",paddingBottom:12}}>
          <div style={{display:"flex",alignItems:"center",gap:16}}>
            <div style={{position:"relative",width:36,height:36}}>
              <div style={{position:"absolute",inset:0,border:"2px solid #30d158",borderRadius:"50%",
                animation:"spin 8s linear infinite",borderTopColor:"transparent",borderRightColor:"transparent"}}/>
              <div style={{position:"absolute",inset:4,border:"1px solid #30d15866",borderRadius:"50%"}}/>
              <div style={{position:"absolute",inset:"50%",width:6,height:6,
                transform:"translate(-50%,-50%)",background:"#30d158",borderRadius:"50%",
                boxShadow:"0 0 10px #30d158"}}/>
            </div>
            <div>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:18,color:"#30d158",letterSpacing:4}}>SOC//PREDICTIVE</div>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:"#48484a",letterSpacing:3}}>THREAT INTELLIGENCE PLATFORM v2.4.1</div>
            </div>
          </div>

          <div style={{display:"flex",alignItems:"center",gap:20}}>
            <div style={{textAlign:"center"}}>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:"#48484a"}}>GLOBAL RISK</div>
              <div style={{fontFamily:"'Rajdhani',sans-serif",fontSize:28,fontWeight:700,color:scoreColor,
                textShadow:`0 0 20px ${scoreColor}`}}>{liveScore}</div>
            </div>
            <div style={{width:1,height:40,background:"#2c2c2e"}}/>
            <div style={{display:"flex",gap:12}}>
              {[["SYS","OPÉRATIONNEL","#30d158"],["FEED TI","ACTIF","#30d158"],["ML ENGINE","EN LIGNE","#ffd60a"]].map(([k,v,c]) => (
                <div key={k} style={{textAlign:"center"}}>
                  <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:8,color:"#48484a"}}>{k}</div>
                  <div style={{display:"flex",alignItems:"center",gap:4,marginTop:2}}>
                    <GlowDot color={c} pulse={k==="ML ENGINE"}/>
                    <span style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:c}}>{v}</span>
                  </div>
                </div>
              ))}
            </div>
            <div style={{width:1,height:40,background:"#2c2c2e"}}/>
            <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:11,color:"#636366"}}>
              <div>{time.toLocaleDateString("fr-FR")}</div>
              <div style={{color:"#30d158",animation:"blink 1s step-start infinite"}}>{time.toLocaleTimeString("fr-FR")}</div>
            </div>
            <div style={{width:1,height:40,background:"#2c2c2e"}}/>

            {/* ── USER + LOGOUT ── */}
            <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:3}}>
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                <GlowDot color="#30d158"/>
                <span style={{fontFamily:"'Share Tech Mono',monospace",fontSize:10,color:"#e5e5ea",letterSpacing:1}}>
                  {user.username.toUpperCase()}
                </span>
              </div>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:8,color:"#48484a"}}>{user.role}</div>
              <button
                onClick={onLogout}
                style={{
                  fontFamily:"'Share Tech Mono',monospace",fontSize:8,letterSpacing:1,
                  padding:"3px 10px",cursor:"pointer",
                  background:"rgba(255,45,85,0.08)",
                  border:"1px solid #ff2d5555",
                  color:"#ff2d55",transition:"all 0.2s",
                }}
                onMouseEnter={e => e.currentTarget.style.background="rgba(255,45,85,0.22)"}
                onMouseLeave={e => e.currentTarget.style.background="rgba(255,45,85,0.08)"}>
                ⏻ DÉCONNEXION
              </button>
            </div>
          </div>
        </div>

        {/* ── KPI ROW ── */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10}}>
          <StatCard label="MENACES DÉTECTÉES"    value={threatCount} sub="↑ +12 dernière heure"  color="#ff2d55" icon="⚠" delay={0}/>
          <StatCard label="ÉVÉNEMENTS CRITIQUES"  value={critCount}   sub="Nécessitent attention" color="#ff6b35" icon="🔴" delay={0.1}/>
          <StatCard label="GROUPES TI IDENTIFIÉS" value={tiCount}     sub="Sur 18 événements"     color="#ffd60a" icon="☠" delay={0.2}/>
          <StatCard label="IPs BLOQUÉES AUTO"     value={89}          sub="Score risque > 80"     color="#bf5af2" icon="🛡" delay={0.3}/>
          <StatCard label="SCORE MOYEN"           value={`${Math.floor(EVENTS.reduce((a,e)=>a+e.score,0)/EVENTS.length)}%`} sub="Tous événements" color="#30d158" icon="◈" delay={0.4}/>
        </div>

        {/* ── CHARTS ROW ── */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 280px 220px",gap:10}}>
          <div style={{background:"rgba(10,12,16,0.9)",border:"1px solid #1c1c1e",padding:"14px 16px"}}>
            <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:10,color:"#636366",marginBottom:12,letterSpacing:2}}>◈ TIMELINE ANOMALIES — 24H</div>
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={timelineData}>
                <defs>
                  <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#ff2d55" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ff2d55" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gb" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#30d158" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#30d158" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="h" tick={{fill:"#48484a",fontSize:9,fontFamily:"'Share Tech Mono',monospace"}} axisLine={false} tickLine={false}/>
                <YAxis hide/>
                <Tooltip content={<CustomTooltip/>}/>
                <Area type="monotone" dataKey="anomalies" stroke="#ff2d55" fill="url(#ga)" strokeWidth={1.5} name="Anomalies"/>
                <Area type="monotone" dataKey="bloqués"   stroke="#30d158" fill="url(#gb)" strokeWidth={1.5} name="Bloqués"/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div style={{background:"rgba(10,12,16,0.9)",border:"1px solid #1c1c1e",padding:"14px 16px"}}>
            <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:10,color:"#636366",marginBottom:8,letterSpacing:2}}>◈ SURFACE D'ATTAQUE</div>
            <ResponsiveContainer width="100%" height={160}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#1c1c1e"/>
                <PolarAngleAxis dataKey="subject" tick={{fill:"#48484a",fontSize:9,fontFamily:"'Share Tech Mono',monospace"}}/>
                <Radar dataKey="score" stroke="#ffd60a" fill="#ffd60a" fillOpacity={0.15} strokeWidth={1.5}/>
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div style={{background:"rgba(10,12,16,0.9)",border:"1px solid #1c1c1e",padding:"14px 16px"}}>
            <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:10,color:"#636366",marginBottom:12,letterSpacing:2}}>◈ ORIGINE GÉOGRAPHIQUE</div>
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={geoThreats} layout="vertical">
                <XAxis type="number" hide/>
                <YAxis dataKey="pays" type="category" tick={{fill:"#636366",fontSize:9,fontFamily:"'Share Tech Mono',monospace"}} axisLine={false} tickLine={false} width={30}/>
                <Tooltip content={<CustomTooltip/>}/>
                <Bar dataKey="count" radius={[0,2,2,0]} name="Menaces">
                  {geoThreats.map((e,i) => <Cell key={i} fill={e.color}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── BOTTOM ROW ── */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 300px",gap:10,flex:1}}>
          <div style={{background:"rgba(10,12,16,0.9)",border:"1px solid #1c1c1e",overflow:"hidden",display:"flex",flexDirection:"column"}}>
            <div style={{padding:"12px 16px",borderBottom:"1px solid #1c1c1e",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:10,color:"#636366",letterSpacing:2}}>◈ ÉVÉNEMENTS DE SÉCURITÉ — TEMPS RÉEL</div>
              <div style={{display:"flex",gap:6}}>
                {["ALL","CRITICAL","HIGH","MEDIUM","LOW"].map(f => (
                  <button key={f} onClick={() => setFilter(f)} style={{
                    fontFamily:"'Share Tech Mono',monospace",fontSize:9,padding:"3px 8px",
                    border:`1px solid ${filter===f?"#30d158":"#2c2c2e"}`,
                    background: filter===f?"rgba(48,209,88,0.1)":"transparent",
                    color: filter===f?"#30d158":"#636366",cursor:"pointer",borderRadius:2,transition:"all 0.2s"
                  }}>{f}</button>
                ))}
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"80px 130px 1fr 110px 80px 60px 90px",
              gap:8,padding:"6px 12px",borderBottom:"1px solid #2c2c2e",
              fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:"#48484a",
              background:"rgba(28,28,30,0.5)"}}>
              <span>HEURE</span><span>IP SOURCE</span><span>TYPE</span>
              <span>GROUPE TI</span><span>RISQUE</span><span>GEO</span><span>STATUT</span>
            </div>
            <div style={{overflowY:"auto",flex:1}}>
              {filteredEvents.map((e,i) => <LogLine key={e.id} event={e} idx={i}/>)}
            </div>
          </div>

          <div style={{background:"rgba(10,12,16,0.9)",border:"1px solid #1c1c1e",display:"flex",flexDirection:"column"}}>
            <div style={{padding:"12px 16px",borderBottom:"1px solid #1c1c1e",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:10,color:"#636366",letterSpacing:2}}>◈ LIVE FEED</div>
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                <GlowDot color="#30d158" pulse/>
                <span style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:"#30d158"}}>EN DIRECT</span>
              </div>
            </div>
            <div ref={logRef} style={{flex:1,overflowY:"auto",padding:"8px 0"}}>
              {logLines.length === 0 && (
                <div style={{padding:"12px 16px",fontFamily:"'Share Tech Mono',monospace",fontSize:10,color:"#3a3a3c"}}>
                  En attente d'événements...
                </div>
              )}
              {logLines.map((line,i) => {
                const isCrit = line.includes("BLOCAGE") || line.includes("TI MATCH") || line.includes("EXFIL");
                const isWarn = line.includes("ANOMALIE") || line.includes("SCAN") || line.includes("AUTH");
                const color  = isCrit?"#ff2d55":isWarn?"#ffd60a":"#30d158";
                return (
                  <div key={i} style={{
                    padding:"6px 14px",fontFamily:"'Share Tech Mono',monospace",
                    fontSize:9.5,color:i===0?color:"#48484a",
                    borderLeft:i===0?`2px solid ${color}`:"2px solid transparent",
                    marginBottom:1,lineHeight:1.6,
                    background:i===0?`${color}08`:"transparent",transition:"all 0.3s"
                  }}>{line}</div>
                );
              })}
            </div>
            <div style={{padding:"14px 16px",borderTop:"1px solid #1c1c1e"}}>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:"#636366",marginBottom:8,letterSpacing:2}}>
                SCORE RISQUE GLOBAL AJUSTÉ
              </div>
              <div style={{position:"relative",height:6,background:"#1c1c1e",borderRadius:3,overflow:"hidden"}}>
                <div style={{
                  position:"absolute",left:0,top:0,bottom:0,width:`${liveScore}%`,
                  background:`linear-gradient(90deg,#30d158,${liveScore>60?"#ffd60a":"#30d158"},${liveScore>80?"#ff2d55":liveScore>60?"#ffd60a":"#30d158"})`,
                  boxShadow:`0 0 10px ${scoreColor}`,transition:"width 0.5s ease",borderRadius:3
                }}/>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:6}}>
                <span style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:"#30d158"}}>0 — BAS</span>
                <span style={{fontFamily:"'Share Tech Mono',monospace",fontSize:11,color:scoreColor,fontWeight:700}}>{liveScore}/100</span>
                <span style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:"#ff2d55"}}>CRITIQUE — 100</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ══════════════════════════════════════════════════════════════════
// ROOT — gère l'état d'authentification (pas de router nécessaire)
// ══════════════════════════════════════════════════════════════════
export default function App() {
  const [user, setUser] = useState(null);

  if (!user) return <LoginPage onLogin={setUser} />;
  return <Dashboard user={user} onLogout={() => setUser(null)} />;
}
