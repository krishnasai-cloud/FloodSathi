import React, { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { Activity, AlertTriangle, ArrowRight, Bell, CheckCircle2, ClipboardList, HeartHandshake, LifeBuoy, MapPin, Mic, MicOff, Package, ShieldCheck, Siren, Users, Volume2, Waves, Menu, X } from "lucide-react";

const API = "/api";
const LANGUAGES = [
  { label: "English", code: "en-IN", speech: "en-IN" },
  { label: "తెలుగు", code: "te-IN", speech: "te-IN" },
  { label: "हिन्दी", code: "hi-IN", speech: "hi-IN" },
  { label: "தமிழ்", code: "ta-IN", speech: "ta-IN" },
  { label: "ಕನ್ನಡ", code: "kn-IN", speech: "kn-IN" }
];
const DEMO_REQUESTS = [
  { id: 1003, name: "Lakshmi Devi", category: "Rescue", description: "Two elderly people trapped on first floor; water rising.", location: "Bhavanipuram, Vijayawada", priority: "Critical", status: "Assigned", created_at: "2026-11-30T17:42:00" },
  { id: 1002, name: "Ravi Kumar", category: "Medicine", description: "Insulin needed for a family member.", location: "Ajit Singh Nagar, Vijayawada", priority: "High", status: "Received", created_at: "2026-11-30T17:20:00" },
  { id: 1001, name: "Anita", category: "Food & Water", description: "Drinking water and food packets for five people.", location: "Payakapuram, Vijayawada", priority: "Medium", status: "In progress", created_at: "2026-11-30T16:55:00" }
];

function priorityFor(text) {
  const t = text.toLowerCase();
  if (/trapped|stranded|drown|breath|injur|bleed|baby|infant|elderly|pregnan|critical|unconscious|rescue/.test(t)) return "Critical";
  if (/medicine|medicin|insulin|water|food|shelter|power|road|blocked|wheelchair/.test(t)) return "High";
  return "Medium";
}
function categoryFor(text) {
  const t = text.toLowerCase();
  if (/road|bridge|street|blocked|damage/.test(t)) return "Road damage";
  if (/medicine|medicin|tablet|insulin|doctor/.test(t)) return "Medicine";
  if (/food|water|drink/.test(t)) return "Food & Water";
  if (/shelter|camp|stay/.test(t)) return "Shelter";
  return "Rescue";
}
function speak(text, lang) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang || "en-IN";
  window.speechSynthesis.speak(utterance);
}
function useVoice(lang, onText) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  useEffect(() => setSupported(Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)), []);
  const start = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { alert("Voice recognition is not available in this browser. Please type your request."); return; }
    const recognition = new Recognition();
    recognition.lang = lang; recognition.interimResults = false; recognition.maxAlternatives = 1;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.onresult = event => onText(event.results[0][0].transcript);
    recognition.start();
  };
  return { listening, supported, start };
}

function App() {
  const [page, setPage] = useState("home");
  const [lang, setLang] = useState("en-IN");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [requests, setRequests] = useState(DEMO_REQUESTS);
  const [alerts, setAlerts] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "", location: "", description: "", category: "Rescue" });
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("Demo mode · Not connected to emergency services");
  const [familyCode, setFamilyCode] = useState("");
  const voice = useVoice(lang, text => { setDraft(text); setForm(f => ({ ...f, description: text, category: categoryFor(text) })); });

  const loadRequests = async () => {
    try {
      const response = await fetch(`${API}/requests`);
      if (response.ok) { const data = await response.json(); if (data.length) setRequests(data); }
    } catch { /* Demo data remains available offline. */ }
  };
  useEffect(() => { loadRequests(); }, []);

  const nav = [{ id: "home", label: "Home", icon: Waves }, { id: "request", label: "Request help", icon: Siren }, { id: "map", label: "Relief map", icon: MapPin }, { id: "track", label: "Track request", icon: Activity }, { id: "admin", label: "Admin dashboard", icon: ClipboardList }];
  const updateField = (key, value) => setForm(f => ({ ...f, [key]: value }));
  const beginRequest = text => {
    const description = text || form.description;
    if (!description.trim()) { setNotice("Please describe what help you need."); return; }
    const next = { ...form, description, category: categoryFor(description), priority: priorityFor(description) };
    setForm(f => ({ ...f, ...next }));
    setPending(next);
    setPage("request");
    setNotice("Review the details below. Nothing is sent until you confirm.");
  };
  const submitRequest = async () => {
    if (!pending) return;
    setBusy(true);
    const payload = { ...pending, language: lang };
    try {
      const response = await fetch(`${API}/requests`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error("API unavailable");
      const saved = await response.json();
      setRequests(prev => [saved, ...prev]);
      setNotice(`Request #${saved.id} submitted. The demo admin dashboard can now see it.`);
      speak(`Your request has been saved. Your request number is ${saved.id}.`, lang);
    } catch {
      const saved = { ...payload, id: Math.floor(1000 + Math.random() * 8999), status: "Received", created_at: new Date().toISOString() };
      setRequests(prev => [saved, ...prev]);
      setNotice(`Demo request #${saved.id} saved in this browser session. Start Docker for persistent SQLite storage.`);
      speak(`Your demo request has been recorded. Request number ${saved.id}.`, lang);
    }
    setPending(null); setBusy(false); setPage("track");
  };
  const changeStatus = async (id, status) => {
    try { await fetch(`${API}/requests/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }); } catch {}
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
  };
  const createAlert = async () => {
    const message = prompt("Enter the emergency alert message:");
    if (!message) return;
    const item = { id: Date.now(), message, area: "All areas", created_at: new Date().toISOString() };
    try { await fetch(`${API}/alerts`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(item) }); } catch {}
    setAlerts(prev => [item, ...prev]); setNotice("Alert added to this demo dashboard.");
  };

  return <div className="app-shell">
    <header className="topbar">
      <button className="brand" onClick={() => setPage("home")}><span className="brand-mark"><Waves size={24}/></span><span>Flood<span className="brand-light">Saathi</span><small>SAFETY • SUPPORT • TOGETHER</small></span></button>
      <nav className="desktop-nav">{nav.map(item => <button key={item.id} className={page === item.id ? "nav-link active" : "nav-link"} onClick={() => setPage(item.id)}>{item.label}</button>)}</nav>
      <div className="top-actions"><select aria-label="Language" value={lang} onChange={e => setLang(e.target.value)}>{LANGUAGES.map(l => <option value={l.code} key={l.code}>{l.label}</option>)}</select><button className="icon-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu ? <X/> : <Menu/>}</button></div>
    </header>
    {mobileMenu && <div className="mobile-nav">{nav.map(item => <button key={item.id} onClick={() => { setPage(item.id); setMobileMenu(false); }}>{item.label}</button>)}</div>}
    <div className="demo-strip"><ShieldCheck size={15}/><span>{notice}</span><span className="demo-tag">DEMO</span></div>

    {page === "home" && <main>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span className="pulse"></span> FLOOD EMERGENCY ASSISTANCE</div><h1>When every second matters,<br/><em>help is one step closer.</em></h1><p>One place to request rescue, find relief support and keep your family connected during floods.</p><div className="hero-buttons"><button className="primary-button" onClick={() => setPage("request")}><Siren size={18}/> Request emergency help <ArrowRight size={17}/></button><button className="secondary-button" onClick={() => setPage("map")}><MapPin size={18}/> Find relief camps</button></div><div className="trust-row"><span><CheckCircle2/> Free to use</span><span><CheckCircle2/> Multilingual support</span><span><CheckCircle2/> Mobile friendly</span></div></div>
        <div className="hero-art"><div className="art-glow"></div><div className="art-card"><div className="art-top"><span className="live-dot"></span> COMMUNITY RESPONSE</div><div className="art-icon"><LifeBuoy size={76}/></div><h3>Stay safe. Stay connected.</h3><p>Share your situation so responders can coordinate help.</p><div className="art-stats"><span><b>{requests.length}</b><small>Requests</small></span><span><b>24/7</b><small>Ready to help</small></span><span><b>5</b><small>Languages</small></span></div></div><div className="float-chip chip-one"><HeartHandshake/> Help is on the way</div><div className="float-chip chip-two"><Bell/> Safety updates</div></div>
      </section>
      <section className="quick-section"><div className="section-heading"><div><span className="eyebrow">HOW CAN WE HELP?</span><h2>Choose the support you need</h2></div><p>Tell us what is happening. You can type or use your voice.</p></div><div className="service-grid">
        {[["Rescue assistance","Trapped, stranded or need evacuation?",Siren,"Rescue"],["Food & clean water","Request essential supplies for your family.",Package,"Food & Water"],["Medicine & health","Ask for urgent medicine or medical help.",HeartHandshake,"Medicine"],["Safe shelter","Find or request a nearby relief camp.",ShieldCheck,"Shelter"]].map(([title,desc,Icon,category])=><button className="service-card" key={title} onClick={() => { updateField("category",category); setPage("request"); }}><span className="service-icon"><Icon/></span><b>{title}</b><p>{desc}</p><span className="card-arrow"><ArrowRight size={18}/></span></button>)}
      </div></section>
      <section className="safety-banner"><div className="safety-symbol"><AlertTriangle/></div><div><b>In immediate danger?</b><p>This prototype is not an emergency dispatch service. Call India's emergency number <strong>112</strong> if you need immediate assistance.</p></div><a href="tel:112">Call 112 <ArrowRight size={16}/></a></section>
    </main>}

    {page === "request" && <main className="content-page"><div className="page-heading"><span className="eyebrow">REQUEST ASSISTANCE</span><h1>Tell us what you need</h1><p>Speak naturally or type your message. Review the details before submitting.</p></div>
      <div className="request-layout"><section className="panel request-panel"><div className="panel-title"><span className="service-icon"><Mic/></span><div><h2>Voice assistant</h2><p>Choose your language and describe your emergency.</p></div></div><div className="voice-box"><button className={voice.listening ? "mic-button listening" : "mic-button"} onClick={voice.start}><Mic size={27}/></button><div><b>{voice.listening ? "Listening…" : "Tap to speak"}</b><small>{voice.supported ? "Voice input uses your browser's speech recognition." : "Voice input may not be supported. You can type below."}</small></div><button className="listen-button" onClick={() => speak("Please describe your emergency. You can also type your request.",lang)}><Volume2 size={17}/> Hear prompt</button></div>
        <label className="field-label">Your message</label><textarea rows="4" placeholder="Example: We are three people trapped on the second floor. Water is rising. We need rescue…" value={form.description} onChange={e => { updateField("description",e.target.value); setDraft(e.target.value); }}></textarea>
        <div className="field-grid"><label><span>Your name</span><input value={form.name} onChange={e=>updateField("name",e.target.value)} placeholder="Name (optional)"/></label><label><span>Phone number</span><input value={form.phone} onChange={e=>updateField("phone",e.target.value)} placeholder="Phone (optional)" inputMode="tel"/></label><label className="wide"><span>Location / landmark</span><input value={form.location} onChange={e=>updateField("location",e.target.value)} placeholder="Area, street or nearby landmark"/></label><label><span>Request type</span><select value={form.category} onChange={e=>updateField("category",e.target.value)}>{["Rescue","Food & Water","Medicine","Shelter","Road damage","Other"].map(x=><option key={x}>{x}</option>)}</select></label></div>
        <button className="primary-button full-button" onClick={() => beginRequest()}><ClipboardList size={18}/> Review request <ArrowRight size={17}/></button>
        {pending && <div className="confirm-card"><div className="confirm-head"><CheckCircle2/> <b>Confirm before submitting</b></div><p><b>Type:</b> {pending.category} · <b>Priority:</b> <span className={`priority ${pending.priority.toLowerCase()}`}>{pending.priority}</span></p><p><b>Message:</b> {pending.description}</p><p><b>Location:</b> {pending.location || "Not provided"}</p><div className="confirm-actions"><button className="secondary-button" onClick={()=>setPending(null)}>Edit details</button><button className="primary-button" disabled={busy} onClick={submitRequest}>{busy?"Submitting…":"Confirm & submit"}</button></div></div>}
      </section><aside className="panel guidance-panel"><div className="guidance-icon"><ShieldCheck/></div><h3>Helpful information</h3><ul><li>Share your exact location or a nearby landmark.</li><li>Mention how many people need help.</li><li>Tell us if children, older adults or injured people are present.</li><li>Do not put yourself at further risk to collect information.</li></ul><div className="priority-note"><AlertTriangle/><span>Critical situations are flagged using transparent keyword-based demo triage, not a certified medical AI.</span></div></aside></div>
    </main>}

    {page === "track" && <main className="content-page"><div className="page-heading"><span className="eyebrow">REQUEST STATUS</span><h1>Track assistance requests</h1><p>Demo requests submitted from this browser and seeded sample requests.</p></div><div className="request-list">{requests.map(r=><article className="request-row" key={r.id}><div className="request-id">#{r.id}<small>{r.category}</small></div><div className="request-details"><b>{r.name || "Anonymous request"}</b><p>{r.description}</p><small><MapPin size={13}/> {r.location || "Location not provided"}</small></div><div className="request-meta"><span className={`priority ${(r.priority||"Medium").toLowerCase()}`}>{r.priority || "Medium"} priority</span><span className="status-pill">{r.status}</span></div></article>)}</div></main>}

    {page === "map" && <main className="content-page"><div className="page-heading"><span className="eyebrow">LOCAL RELIEF INFORMATION</span><h1>Relief camps & community support</h1><p>Illustrative demo locations around Vijayawada. Verify availability before travelling.</p></div><div className="map-layout"><div className="map-card"><MapContainer center={[16.5062,80.6480]} zoom={12} scrollWheelZoom={false} style={{height:"430px",width:"100%"}}><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>{[[16.5062,80.6480,"Vijayawada city demo point"],[16.5193,80.6305,"Bhavanipuram demo point"],[16.5350,80.6050,"Ajit Singh Nagar demo point"]].map(([lat,lng,label])=><Marker key={label} position={[lat,lng]}><Popup>{label}<br/>Illustrative location only</Popup></Marker>)}</MapContainer></div><div className="camp-list"><h3>Sample relief points</h3>{[["Municipal Community Hall","Bhavanipuram","Illustrative demo camp"],["Community School","Ajit Singh Nagar","Illustrative demo camp"],["Ward Support Centre","Payakapuram","Illustrative demo camp"]].map(([name,area,note])=><div className="camp-item" key={name}><span className="camp-pin"><MapPin/></span><div><b>{name}</b><p>{area}</p><small>{note}</small></div></div>)}<div className="priority-note"><AlertTriangle/><span>These are mock entries, not verified open shelters. Do not travel based only on this map.</span></div></div></div></main>}

    {page === "admin" && <main className="content-page"><div className="page-heading admin-heading"><div><span className="eyebrow">OPERATIONS CENTRE</span><h1>Response dashboard</h1><p>Demo admin view for coordinating community requests.</p></div><button className="primary-button" onClick={createAlert}><Bell size={17}/> Create alert</button></div><div className="metric-grid"><div className="metric"><span>Total requests</span><b>{requests.length}</b><small>All recorded requests</small></div><div className="metric critical-metric"><span>Critical priority</span><b>{requests.filter(r=>r.priority==="Critical").length}</b><small>Requires urgent review</small></div><div className="metric"><span>In progress</span><b>{requests.filter(r=>r.status==="In progress"||r.status==="Assigned").length}</b><small>Being coordinated</small></div><div className="metric"><span>Alerts</span><b>{alerts.length}</b><small>Demo notices created</small></div></div><section className="panel admin-table"><div className="table-title"><h2>Incoming requests</h2><span className="status-pill">Live in this session</span></div>{requests.map(r=><div className="admin-request" key={r.id}><div><b>#{r.id} · {r.category}</b><p>{r.description}</p><small>{r.location || "Location missing"} · {r.name || "Anonymous"}</small></div><div className="admin-controls"><span className={`priority ${(r.priority||"Medium").toLowerCase()}`}>{r.priority||"Medium"}</span><select value={r.status} onChange={e=>changeStatus(r.id,e.target.value)}><option>Received</option><option>Verified</option><option>Assigned</option><option>In progress</option><option>Resolved</option></select></div></div>)}</section>{alerts.length>0&&<section className="panel alerts-panel"><h2>Active demo alerts</h2>{alerts.map(a=><p key={a.id}><Bell size={15}/>{a.message}</p>)}</section>}</main>}

    <footer><div className="footer-brand"><Waves/> FloodSaathi</div><span>Built for community resilience · Prototype demonstration</span><span>For immediate danger, call 112 in India.</span></footer>
  </div>;
}
export default App;
