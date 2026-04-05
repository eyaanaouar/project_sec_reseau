import { useState, useEffect } from "react";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Rajdhani:wght@400;500;600;700&display=swap');`;

const USERS = [
  { username: "admin",    password: "admin123",   role: "ADMINISTRATEUR" },
  { username: "analyst",  password: "analyst2024", role: "ANALYSTE SOC"   },
  { username: "operator", password: "op@secure",  role: "OPÉRATEUR"       },
];

const Scanline = () => (
  <div style={{
    position:"fixed", inset:0, pointerEvents:"none", zIndex:9999,
    background:"repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,255,100,0.012) 2px,rgba(0,255,100,0.012) 4px)"
  }}/>
);

export default function Login({ onLogin }) {
  const [username, setUsername]   = useState("");
  const [password, setPassword]   = useState("");
  const [error, setError]         = useState("");
  const [loading, setLoading]     = useState(false);
  const [showPass, setShowPass]   = useState(false);
  const [dots, setDots]           = useState("");
  const [time, setTime]           = useState(new Date());
  const [attempts, setAttempts]   = useState(0);
  const [locked, setLocked]       = useState(false);
  const [lockTimer, setLockTimer] = useState(0);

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
    if (locked) return;
    if (!username || !password) { setError("⚠ Identifiants requis"); return; }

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

  const inputStyle = (focused) => ({
    width:"100%", background:"rgba(6,6,8,0.9)",
    border:`1px solid ${focused ? "#30d158" : "#2c2c2e"}`,
    borderLeft:`3px solid ${focused ? "#30d158" : "#3a3a3c"}`,
    color:"#e5e5ea", fontFamily:"'Share Tech Mono',monospace", fontSize:13,
    padding:"12px 14px", outline:"none",
    boxShadow: focused ? "0 0 0 1px rgba(48,209,88,0.15)" : "none",
    transition:"all 0.2s", letterSpacing:1,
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
        @keyframes fadeUp   { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shake    { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-6px)} 40%,80%{transform:translateX(6px)} }
      `}</style>

      <Scanline/>

      {/* Moving scan line */}
      <div style={{
        position:"fixed", left:0, right:0, height:2, pointerEvents:"none", zIndex:9998,
        background:"linear-gradient(90deg,transparent,rgba(0,255,100,0.15),transparent)",
        animation:"scanMove 8s linear infinite"
      }}/>

      <div style={{
        minHeight:"100vh", background:"#060608", display:"flex",
        flexDirection:"column", alignItems:"center", justifyContent:"center",
        fontFamily:"'Rajdhani',sans-serif", padding:20, position:"relative",
      }}>

        {/* Top status bar */}
        <div style={{
          position:"fixed", top:0, left:0, right:0, padding:"10px 24px",
          display:"flex", justifyContent:"space-between", alignItems:"center",
          borderBottom:"1px solid #1c1c1e", background:"rgba(6,6,8,0.95)",
          fontFamily:"'Share Tech Mono',monospace", fontSize:10, color:"#48484a",
          zIndex:100,
        }}>
          <span style={{color:"#3a3a3c"}}>SOC//PREDICTIVE — THREAT INTELLIGENCE PLATFORM v2.4.1</span>
          <div style={{display:"flex", gap:20}}>
            <span>{time.toLocaleDateString('fr-FR')}</span>
            <span style={{color:"#30d158", animation:"blink 1s step-start infinite"}}>
              {time.toLocaleTimeString('fr-FR')}
            </span>
          </div>
        </div>

        {/* Grid background decoration */}
        <div style={{
          position:"fixed", inset:0, pointerEvents:"none", zIndex:0,
          backgroundImage:"linear-gradient(rgba(48,209,88,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(48,209,88,0.03) 1px, transparent 1px)",
          backgroundSize:"40px 40px",
        }}/>

        {/* Corner decorations */}
        {[
          {top:60,left:20}, {top:60,right:20},
          {bottom:20,left:20}, {bottom:20,right:20},
        ].map((pos, i) => (
          <div key={i} style={{
            position:"fixed", ...pos, width:30, height:30,
            borderTop: (pos.top !== undefined) ? "1px solid #30d15833" : "none",
            borderBottom: (pos.bottom !== undefined) ? "1px solid #30d15833" : "none",
            borderLeft: (pos.left !== undefined) ? "1px solid #30d15833" : "none",
            borderRight: (pos.right !== undefined) ? "1px solid #30d15833" : "none",
            pointerEvents:"none", zIndex:1,
          }}/>
        ))}

        {/* Login card */}
        <div style={{
          position:"relative", zIndex:10, width:"100%", maxWidth:420,
          animation:"fadeUp 0.6s ease both",
        }}>

          {/* Logo */}
          <div style={{textAlign:"center", marginBottom:36}}>
            <div style={{display:"flex", alignItems:"center", justifyContent:"center", gap:16, marginBottom:12}}>
              <div style={{position:"relative", width:44, height:44}}>
                <div style={{
                  position:"absolute", inset:0, border:"2px solid #30d158",
                  borderRadius:"50%", animation:"spin 8s linear infinite",
                  borderTopColor:"transparent", borderRightColor:"transparent"
                }}/>
                <div style={{position:"absolute", inset:4, border:"1px solid #30d15844", borderRadius:"50%"}}/>
                <div style={{
                  position:"absolute", inset:"50%", width:8, height:8,
                  transform:"translate(-50%,-50%)", background:"#30d158",
                  borderRadius:"50%", boxShadow:"0 0 12px #30d158"
                }}/>
              </div>
              <div>
                <div style={{fontFamily:"'Share Tech Mono',monospace", fontSize:22, color:"#30d158", letterSpacing:4}}>
                  SOC//PREDICTIVE
                </div>
                <div style={{fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:"#48484a", letterSpacing:3, marginTop:2}}>
                  ACCÈS SÉCURISÉ — PORTAIL D'AUTHENTIFICATION
                </div>
              </div>
            </div>
          </div>

          {/* Card */}
          <div style={{
            background:"rgba(10,12,16,0.95)",
            border:"1px solid #1c1c1e",
            borderTop:"2px solid #30d15844",
            padding:"32px 36px",
            position:"relative", overflow:"hidden",
          }}>
            {/* Glow top */}
            <div style={{
              position:"absolute", top:0, left:"50%", transform:"translateX(-50%)",
              width:200, height:2,
              background:"linear-gradient(90deg,transparent,#30d15866,transparent)",
            }}/>

            <div style={{fontFamily:"'Share Tech Mono',monospace", fontSize:10, color:"#48484a", letterSpacing:2, marginBottom:24}}>
              ◈ IDENTIFICATION REQUISE
            </div>

            {/* Username */}
            <div style={{marginBottom:16}}>
              <label style={{fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:"#636366", letterSpacing:2, display:"block", marginBottom:6}}>
                IDENTIFIANT UTILISATEUR
              </label>
              <input
                type="text"
                value={username}
                onChange={e => { setUsername(e.target.value); setError(""); }}
                onKeyDown={handleKey}
                placeholder="user@soc"
                disabled={locked || loading}
                style={inputStyle(false)}
                onFocus={e => Object.assign(e.target.style, inputStyle(true))}
                onBlur={e => Object.assign(e.target.style, inputStyle(false))}
                autoComplete="username"
              />
            </div>

            {/* Password */}
            <div style={{marginBottom:24}}>
              <label style={{fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:"#636366", letterSpacing:2, display:"block", marginBottom:6}}>
                MOT DE PASSE
              </label>
              <div style={{position:"relative"}}>
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(""); }}
                  onKeyDown={handleKey}
                  placeholder="••••••••••"
                  disabled={locked || loading}
                  style={{...inputStyle(false), paddingRight:44}}
                  onFocus={e => Object.assign(e.target.style, {...inputStyle(true), paddingRight:"44px"})}
                  onBlur={e => Object.assign(e.target.style, {...inputStyle(false), paddingRight:"44px"})}
                  autoComplete="current-password"
                />
                <button
                  onClick={() => setShowPass(v => !v)}
                  style={{
                    position:"absolute", right:12, top:"50%", transform:"translateY(-50%)",
                    background:"none", border:"none", cursor:"pointer",
                    fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:"#636366",
                    padding:4,
                  }}
                >
                  {showPass ? "MASQ" : "VOIR"}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={{
                padding:"10px 14px", marginBottom:16,
                border:"1px solid #ff2d5544", background:"rgba(255,45,85,0.06)",
                fontFamily:"'Share Tech Mono',monospace", fontSize:10, color:"#ff2d55",
                animation:"shake 0.4s ease",
                borderLeft:"3px solid #ff2d55",
              }}>
                {error}
                {locked && lockTimer > 0 && <span style={{color:"#ff6b35"}}> ({lockTimer}s)</span>}
              </div>
            )}

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={locked || loading}
              style={{
                width:"100%", padding:"13px",
                background: locked ? "rgba(28,28,30,0.5)" : loading ? "rgba(48,209,88,0.08)" : "rgba(48,209,88,0.1)",
                border:`1px solid ${locked ? "#2c2c2e" : "#30d15866"}`,
                borderLeft:`3px solid ${locked ? "#2c2c2e" : "#30d158"}`,
                color: locked ? "#48484a" : "#30d158",
                fontFamily:"'Share Tech Mono',monospace", fontSize:12, letterSpacing:3,
                cursor: locked ? "not-allowed" : "pointer",
                transition:"all 0.2s",
              }}
              onMouseEnter={e => { if (!locked && !loading) e.target.style.background = "rgba(48,209,88,0.18)"; }}
              onMouseLeave={e => { if (!locked && !loading) e.target.style.background = "rgba(48,209,88,0.1)"; }}
            >
              {locked
                ? `🔒 VERROUILLÉ (${lockTimer}s)`
                : loading
                  ? `▸ VÉRIFICATION${dots}`
                  : "▸ ACCÉDER AU SOC"}
            </button>

            {/* Footer info */}
            <div style={{marginTop:20, paddingTop:16, borderTop:"1px solid #1c1c1e"}}>
              <div style={{fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:"#3a3a3c", textAlign:"center", lineHeight:1.8}}>
                ACCÈS RESTREINT — PERSONNEL AUTORISÉ UNIQUEMENT<br/>
                TOUTE TENTATIVE NON AUTORISÉE EST JOURNALISÉE
              </div>
            </div>
          </div>

          {/* Bottom status */}
          <div style={{
            display:"flex", justifyContent:"space-between", alignItems:"center",
            marginTop:16, padding:"0 4px",
            fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:"#3a3a3c",
          }}>
            <span>SYS: <span style={{color:"#30d158"}}>OPÉRATIONNEL</span></span>
            <span>TLS 1.3 <span style={{color:"#30d158"}}>✓ CHIFFRÉ</span></span>
            <span>FEED TI: <span style={{color:"#30d158"}}>ACTIF</span></span>
          </div>
        </div>
      </div>
    </>
  );
}
