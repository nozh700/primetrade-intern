import { useState, useEffect, useCallback } from "react";
const API = "http://localhost:8000/api/v1";
async function apiFetch(path, options = {}, token = null) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers["Authorization"] = Bearer ${token};
  const res = await fetch(${API}${path}, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || "Something went wrong");
  return data;
}
export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("pt_token"));
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem("pt_user")); } catch { return null; } });
  const handleLogin = (t, u) => { setToken(t); setUser(u); localStorage.setItem("pt_token", t); localStorage.setItem("pt_user", JSON.stringify(u)); };
  const handleLogout = () => { setToken(null); setUser(null); localStorage.removeItem("pt_token"); localStorage.removeItem("pt_user"); };
  return token && user ? <Dashboard token={token} user={user} onLogout={handleLogout} /> : <AuthPage onLogin={handleLogin} />;
}
function AuthPage({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ username: "", email: "", password: "", role: "user" });
  const [msg, setMsg] = useState("");
  const handle = async () => {
    try {
      if (isLogin) { const data = await apiFetch("/auth/login", { method: "POST", body: JSON.stringify({ email: form.email, password: form.password }) }); onLogin(data.access_token, data.user); }
      else { await apiFetch("/auth/register", { method: "POST", body: JSON.stringify(form) }); setMsg("Account created! Please login."); setIsLogin(true); }
    } catch (e) { setMsg(e.message); }
  };
  return (
    <div style={{ minHeight: "100vh", background: "#0f0c29", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 24, padding: 40, width: 400 }}>
        <h1 style={{ color: "#fff", textAlign: "center", marginBottom: 24 }}>⚡ Primetrade</h1>
        <div style={{ display: "flex", marginBottom: 20 }}>
          {["Login","Register"].map((l,i) => <button key={l} onClick={() => setIsLogin(i===0)} style={{ flex:1, padding:10, background: (i===0)===isLogin?"#7c3aed":"transparent", color:"#fff", border:"none", borderRadius:8, cursor:"pointer", fontWeight:700 }}>{l}</button>)}
        </div>
        {!isLogin && <input placeholder="Username" value={form.username} onChange={e => setForm(f=>({...f,username:e.target.value}))} style={inp} />}
        <input placeholder="Email" value={form.email} onChange={e => setForm(f=>({...f,email:e.target.value}))} style={inp} />
        <input placeholder="Password" type="password" value={form.password} onChange={e => setForm(f=>({...f,password:e.target.value}))} style={inp} />
        {!isLogin && <select value={form.role} onChange={e => setForm(f=>({...f,role:e.target.value}))} style={inp}><option value="user">User</option><option value="admin">Admin</option></select>}
        {msg && <p style={{ color:"#ff4757", fontSize:13 }}>{msg}</p>}
        <button onClick={handle} style={{ width:"100%", padding:14, background:"#7c3aed", color:"#fff", border:"none", borderRadius:10, fontWeight:800, cursor:"pointer", marginTop:8 }}>{isLogin?"Sign In":"Create Account"}</button>
      </div>
    </div>
  );
}
const inp = { width:"100%", padding:"10px 14px", background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:10, color:"#fff", fontSize:14, marginBottom:12, boxSizing:"border-box" };
function Dashboard({ token, user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({ title:"", description:"", status:"pending" });
  const [msg, setMsg] = useState("");
  const fetchTasks = useCallback(async () => { try { setTasks(await apiFetch("/tasks/", {}, token)); } catch(e) { setMsg(e.message); } }, [token]);
  useEffect(() => { fetchTasks(); }, [fetchTasks]);
  const createTask = async () => { try { await apiFetch("/tasks/", { method:"POST", body:JSON.stringify(form) }, token); setForm({title:"",description:"",status:"pending"}); fetchTasks(); setMsg("Task created!"); } catch(e) { setMsg(e.message); } };
  const deleteTask = async (id) => { try { await apiFetch(/tasks/${id}, { method:"DELETE" }, token); fetchTasks(); } catch(e) { setMsg(e.message); } };
  return (
    <div style={{ minHeight:"100vh", background:"#0d0d14", color:"#fff", padding:32 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:32 }}>
        <h1>⚡ Primetrade Dashboard</h1>
        <div style={{ display:"flex", alignItems:"center", gap:16 }}>
          <span style={{ color:"rgba(255,255,255,0.6)" }}>👤 {user.username} ({user.role})</span>
          <button onClick={onLogout} style={{ background:"#ff4757", color:"#fff", border:"none", borderRadius:8, padding:"8px 16px", cursor:"pointer", fontWeight:700 }}>Logout</button>
        </div>
      </div>
      <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:16, padding:24, marginBottom:24 }}>
        <h3 style={{ marginBottom:16 }}>Create New Task</h3>
        <input placeholder="Title" value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} style={inp} />
        <input placeholder="Description" value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))} style={inp} />
        <select value={form.status} onChange={e => setForm(f=>({...f,status:e.target.value}))} style={inp}>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <button onClick={createTask} style={{ background:"#7c3aed", color:"#fff", border:"none", borderRadius:10, padding:"10px 24px", cursor:"pointer", fontWeight:700 }}>+ Create Task</button>
        {msg && <p style={{ color:"#2ed573", marginTop:8, fontSize:13 }}>{msg}</p>}
      </div>
      <div>
        <h3 style={{ marginBottom:16 }}>My Tasks ({tasks.length})</h3>
        {tasks.length === 0 ? <p style={{ color:"rgba(255,255,255,0.3)" }}>No tasks yet!</p> : tasks.map(t => (
          <div key={t.id} style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:12, padding:"16px 20px", marginBottom:12, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div>
              <div style={{ fontWeight:700 }}>{t.title}</div>
              {t.description && <div style={{ fontSize:13, color:"rgba(255,255,255,0.45)", marginTop:4 }}>{t.description}</div>}
            </div>
            <div style={{ display:"flex", gap:12, alignItems:"center" }}>
              <span style={{ background: t.status==="completed"?"#2ed57322":t.status==="in_progress"?"#1e90ff22":"#ffa50222", color: t.status==="completed"?"#2ed573":t.status==="in_progress"?"#1e90ff":"#ffa502", padding:"4px 12px", borderRadius:20, fontSize:12, fontWeight:700 }}>{t.status}</span>
              <button onClick={() => deleteTask(t.id)} style={{ background:"#ff475722", color:"#ff4757", border:"none", borderRadius:8, padding:"6px 12px", cursor:"pointer", fontWeight:700 }}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
