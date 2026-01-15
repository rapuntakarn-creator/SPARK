
import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, Routes, Route, Link, useLocation, useNavigate, useParams, Navigate } from 'react-router-dom';
import { 
  Home, Calendar, PlusSquare, Search, Bell, Menu, X, Sparkles, 
  Loader2, Share2, Copy, CheckCircle2, QrCode, LogIn, Lock, 
  BookOpen, MessageSquare, HelpCircle, Send, ShieldCheck, 
  UserRound, Info, Eye, ArrowLeft, Target, Award, Video, Heart, MessageCircle, MoreHorizontal
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// --- 1. Types & Interfaces ---

export interface User {
  id: string;
  name: string;
  avatar: string;
  department: string;
  isAdmin?: boolean;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: string;
}

export enum PostCategory {
  GENERAL = "ทั่วไป",
  WORK_TIPS = "แชร์วิธี/เครื่องมือทำงาน",
  CUSTOMER_STORY = "เรื่องราวลูกค้า",
  Q_AND_A = "ถามผู้เชี่ยวชาญ",
  IDEA = "เสนอไอเดีย",
  FUN = "กิจกรรมสนุกๆ",
  KNOWLEDGE = "แบ่งปันความรู้/หนังสือ",
  APPRECIATION = "ขอบคุณเพื่อนร่วมงาน",
}

export interface Post {
  id: string;
  author: User;
  content: string;
  image?: string;
  category: PostCategory;
  likes: number;
  comments: Comment[];
  timestamp: string;
  isLiked?: boolean;
}

export interface TimelinePhase {
  period: string;
  focus: string;
  outputs: string[];
  outcomes: string[];
  color: string;
}

export interface Solution {
  id: string;
  problem: string;
  solution: string;
  category: string;
  tags: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface AnonymousReport {
  id: string;
  category: string;
  content: string;
  timestamp: string;
  status: 'pending' | 'reviewed';
}

// --- 2. Constants & Mock Data ---

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const CURRENT_USER_MOCK: User = {
  id: 'u1',
  name: 'Tops User',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
  department: 'Operations'
};

const INITIAL_POSTS: Post[] = [
  {
    id: 'p1',
    author: {
      id: 'u2',
      name: 'Piti Ops',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Piti',
      department: 'Store Operations'
    },
    category: PostCategory.WORK_TIPS,
    content: 'พบเทคนิคการเติมสินค้าหน้าเชลฟ์ให้ไวขึ้น 20% โดยใช้รถเข็นแบบใหม่ ใครอยากรู้เทคนิคทักมานะครับ!',
    likes: 89,
    comments: [],
    timestamp: '1 ชั่วโมงที่แล้ว',
    isLiked: false
  },
  {
    id: 'p2',
    author: {
      id: 'u3',
      name: 'Sarah HR',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
      department: 'People Team'
    },
    category: PostCategory.APPRECIATION,
    content: 'ขอบคุณทีมงานสาขาชิดลมที่ช่วยกันแก้ไขปัญหาหน้างานเมื่อวานได้อย่างมืออาชีพมากค่ะ! 🌟',
    likes: 156,
    comments: [],
    timestamp: '3 ชั่วโมงที่แล้ว',
    isLiked: true
  }
];

const SOLUTIONS: Solution[] = [
  {
    id: 's1',
    problem: 'เครื่อง POS ค้างขณะกำลังพักบิลลูกค้า',
    solution: 'กดปุ่ม F12 ค้างไว้ 3 วินาทีเพื่อรีเซ็ตแคชของโปรแกรม โดยไม่ต้องปิดเครื่องใหม่',
    category: 'IT Support',
    tags: ['POS', 'System', 'Checkout']
  },
  {
    id: 's2',
    problem: 'ป้ายราคาสินค้าไม่ตรงกับฐานข้อมูลตอนสแกน',
    solution: 'ให้ตรวจสอบรหัสสินค้าในระบบ SSS และทำ Re-print Label ผ่านเครื่องพกพาภายใน 5 นาที',
    category: 'Operations',
    tags: ['Pricing', 'Store']
  },
  {
    id: 's3',
    problem: 'ลูกค้าต้องการขอคืนสินค้าแต่ทำใบเสร็จหาย',
    solution: 'ตรวจสอบผ่านเบอร์สมาชิก The1 Card ในระบบเพื่อดึงประวัติการซื้อย้อนหลัง 30 วัน',
    category: 'Customer Service',
    tags: ['Return', 'The1']
  }
];

const TIMELINE_DATA: TimelinePhase[] = [
  {
    period: "Q1",
    focus: "Knowledge Foundation & Spark Launch",
    outputs: ["เปิดตัวระบบ SPARK", "กิจกรรมแชร์เทคนิคทำงาน"],
    outcomes: ["80% Awareness", "Knowledge Base เริ่มมีข้อมูล"],
    color: "bg-red-50 text-red-700 border-red-200"
  },
  {
    period: "Q2",
    focus: "Efficiency & Tools Mastery",
    outputs: ["Live Training เครื่องมือ SSS/LJ", "ประกาศรางวัล Top Sharer"],
    outcomes: ["ลดเวลาทำงานซ้ำซ้อน", "Engagement เพิ่มขึ้น 30%"],
    color: "bg-orange-50 text-orange-700 border-orange-200"
  }
];

// --- 3. Sub-Components ---

const PostCard: React.FC<{ post: Post; onLike: (id: string) => void; onShare?: (id: string) => void }> = ({ post, onLike, onShare }) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const handleLike = () => {
    setIsAnimating(true);
    onLike(post.id);
    setTimeout(() => setIsAnimating(false), 300);
  };
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-4 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="p-4 flex justify-between items-start">
        <div className="flex gap-3">
          <img src={post.author.avatar} alt="" className="w-10 h-10 rounded-full border border-gray-100" />
          <div>
            <h3 className="font-bold text-gray-900 text-sm">{post.author.name}</h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{post.author.department} • {post.timestamp}</p>
          </div>
        </div>
        <span className="px-2 py-1 bg-red-50 text-red-600 text-[9px] font-black rounded-lg uppercase border border-red-100">{post.category}</span>
      </div>
      <div className="px-4 pb-4">
        <p className="text-gray-700 text-sm leading-relaxed font-medium">{post.content}</p>
      </div>
      {post.image && <img src={post.image} className="w-full h-48 object-cover" alt="" />}
      <div className="px-4 py-2 border-t border-gray-50 flex items-center justify-between">
        <div className="flex gap-4">
          <button onClick={handleLike} className={`flex items-center gap-1.5 text-xs font-bold transition-all ${post.isLiked ? 'text-red-600' : 'text-gray-400'}`}>
            <Heart size={16} className={`${isAnimating ? 'scale-125' : 'scale-100'} transition-transform ${post.isLiked ? 'fill-current' : ''}`} />
            {post.likes}
          </button>
          <button className="flex items-center gap-1.5 text-xs font-bold text-gray-400">
            <MessageCircle size={16} />
            {post.comments.length}
          </button>
        </div>
        <button onClick={() => onShare?.(post.id)} className="text-gray-400 hover:text-red-600 transition-colors">
          <Share2 size={16} />
        </button>
      </div>
    </div>
  );
};

const TimelineView: React.FC<{ data: TimelinePhase[] }> = ({ data }) => (
  <div className="p-4 pb-24 space-y-8">
    <div className="mb-6">
      <h2 className="text-2xl font-black text-gray-900">Roadmap 2026</h2>
      <p className="text-sm text-gray-500 font-medium">ก้าวสำคัญในการพัฒนา Tops ไปด้วยกัน</p>
    </div>
    <div className="relative pl-6 border-l-2 border-gray-100 space-y-8">
      {data.map((phase, i) => (
        <div key={i} className="relative">
          <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-red-600 border-4 border-white shadow-sm" />
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase mb-4 ${phase.color}`}>{phase.period}</span>
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2"><Target size={12}/> Focus</h4>
            <p className="font-bold text-gray-900 mb-4">{phase.focus}</p>
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-2xl p-4">
                <h5 className="text-[10px] font-bold text-gray-400 uppercase mb-2">Deliverables</h5>
                <ul className="space-y-1">
                  {phase.outputs.map((o, idx) => <li key={idx} className="text-xs font-medium text-gray-600 flex items-center gap-2"><div className="w-1 h-1 bg-red-400 rounded-full"/>{o}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// --- 4. Main Application Views ---

const LoginView: React.FC<{ onLogin: (user: User) => void }> = ({ onLogin }) => {
  const [id, setId] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (id === 'Tops' && pass === '123') onLogin({ ...CURRENT_USER_MOCK, isAdmin: false });
    else if (id === 'Admin' && pass === 'admin') onLogin({ id: 'admin-1', name: 'System Admin', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Admin', department: 'Information Security', isAdmin: true });
    else setError('ID หรือ รหัสผ่านไม่ถูกต้อง');
  };
  return (
    <div className="fixed inset-0 bg-white z-[100] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="text-center">
          <div className="w-20 h-20 bg-red-600 rounded-[2rem] mx-auto flex items-center justify-center text-white text-4xl font-black shadow-2xl spark-gradient mb-6">S</div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">SPARK</h1>
          <p className="text-gray-500 font-medium mt-2">Internal Platform for Tops Employees</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Employee ID</label>
            <div className="relative">
              <LogIn className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input type="text" value={id} onChange={(e) => setId(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none transition-all font-medium" placeholder="Tops หรือ Admin" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none transition-all font-medium" placeholder="123 หรือ admin" />
            </div>
          </div>
          {error && <p className="text-red-500 text-xs font-bold text-center bg-red-50 p-3 rounded-xl">{error}</p>}
          <button type="submit" className="w-full py-4 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-red-100 hover:bg-red-700 transition-all active:scale-95">Enter SPARK</button>
        </form>
        <div className="bg-gray-50 p-4 rounded-2xl text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest">
            Demo: Tops / 123 | Admin: Admin / admin
        </div>
      </div>
    </div>
  );
};

const PostDetailView: React.FC<{ posts: Post[]; onLike: (id: string) => void; onShare: (id: string) => void }> = ({ posts, onLike, onShare }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const post = posts.find(p => p.id === id);
  if (!post) return <div className="p-8 text-center text-gray-500 font-bold">ไม่พบเนื้อหาที่คุณต้องการ</div>;
  return (
    <div className="p-4 pb-24 space-y-4">
      <button onClick={() => navigate('/')} className="flex items-center gap-2 text-gray-400 font-bold text-xs uppercase mb-2 hover:text-red-600 transition-colors">
        <ArrowLeft size={16} /> กลับหน้าฟีด
      </button>
      <PostCard post={post} onLike={onLike} onShare={onShare} />
    </div>
  );
};

const SolutionHub: React.FC = () => {
  const [search, setSearch] = useState('');
  const filtered = SOLUTIONS.filter(s => s.problem.toLowerCase().includes(search.toLowerCase()) || s.category.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="p-4 pb-24 space-y-6">
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-2xl font-black text-gray-900 mb-2">Solution Hub</h2>
        <div className="relative mt-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" placeholder="ค้นหาวิธีแก้ปัญหา..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-red-500 outline-none text-sm font-medium" />
        </div>
      </div>
      <div className="space-y-4">
        {filtered.map(s => (
          <div key={s.id} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all">
            <span className="px-2 py-1 bg-red-50 text-red-600 text-[9px] font-black rounded-lg uppercase mb-3 inline-block">{s.category}</span>
            <h3 className="font-bold text-gray-900 mb-3 flex items-start gap-2"><HelpCircle className="text-red-500 mt-0.5 shrink-0" size={18} /> {s.problem}</h3>
            <div className="bg-gray-50 rounded-2xl p-4 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-green-500" />
              <p className="text-sm text-gray-700 leading-relaxed font-medium pl-2">{s.solution}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AnonymousCorner: React.FC<{ user: User; reports: AnonymousReport[]; onSend: (r: Partial<AnonymousReport>) => void }> = ({ user, reports, onSend }) => {
  const [content, setContent] = useState('');
  const [cat, setCat] = useState('ข้อเสนอแนะทั่วไป');
  const [done, setDone] = useState(false);
  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onSend({ category: cat, content });
    setContent('');
    setDone(true);
    setTimeout(() => setDone(false), 3000);
  };
  return (
    <div className="p-4 pb-24 space-y-6">
      <div className="bg-indigo-900 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <ShieldCheck className="absolute top-0 right-0 p-8 opacity-10" size={120} />
        <h2 className="text-2xl font-black mb-2 relative z-10">มุมรับฟัง</h2>
        <p className="text-indigo-100 text-sm font-medium relative z-10 leading-relaxed">พื้นที่ปลอดภัยสำหรับรายงานหรือแชร์ปัญหาแบบไม่ระบุตัวตน</p>
      </div>
      {!done ? (
        <form onSubmit={handleSend} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-5">
           <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 block">หมวดหมู่</label>
            <select value={cat} onChange={(e) => setCat(e.target.value)} className="w-full p-4 bg-gray-50 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold text-gray-700">
              <option>ข้อเสนอแนะทั่วไป</option>
              <option>รายงานปัญหาหน้างาน</option>
              <option>รายงานพฤติกรรมไม่เหมาะสม</option>
            </select>
          </div>
          <textarea value={content} onChange={(e) => setContent(e.target.value)} className="w-full h-32 p-4 bg-gray-50 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium text-gray-700 resize-none" placeholder="เล่ารายละเอียดที่นี่..." />
          <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-100 flex items-center justify-center gap-2">
            <Send size={18} /> ส่งรายงานแบบนิรนาม
          </button>
        </form>
      ) : (
        <div className="bg-green-50 rounded-3xl p-8 text-center animate-in zoom-in duration-300">
           <CheckCircle2 className="mx-auto text-green-500 mb-4" size={48} />
           <h3 className="font-black text-green-800 text-xl">ได้รับเรื่องแล้ว</h3>
        </div>
      )}
      {user.isAdmin && (
        <div className="space-y-4">
           <h3 className="font-black text-gray-900 flex items-center gap-2 px-2"><Eye className="text-indigo-600" size={18} /> Admin Review</h3>
           {reports.map(r => (
             <div key={r.id} className="bg-white rounded-3xl p-6 border-l-4 border-l-indigo-500 shadow-sm animate-in slide-in-from-right-4">
                <div className="flex justify-between items-center mb-2">
                   <span className="text-[9px] font-black text-indigo-600 uppercase bg-indigo-50 px-2 py-1 rounded-lg">{r.category}</span>
                   <span className="text-[9px] text-gray-400 font-bold uppercase">{r.timestamp}</span>
                </div>
                <p className="text-sm text-gray-700 font-medium leading-relaxed">{r.content}</p>
             </div>
           ))}
        </div>
      )}
    </div>
  );
};

const AIChatbot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: 'model', text: 'สวัสดีครับ! ผม SPARK AI ยินดีช่วยเหลือครับ' }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight); }, [messages]);
  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const msg = input; setInput(''); setMessages(p => [...p, { role: 'user', text: msg }]); setLoading(true);
    try {
      const chat = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Internal Assistant. Base: ${JSON.stringify(SOLUTIONS)}. User: ${msg}`,
        config: { systemInstruction: "ตอบเป็นภาษาไทยอย่างเป็นกันเองและกระตือรือร้น ให้ข้อมูลที่ช่วยส่งเสริมวัฒนธรรมองค์กร Tops" }
      });
      setMessages(p => [...p, { role: 'model', text: chat.text || '...' }]);
    } catch (e) { setMessages(p => [...p, { role: 'model', text: 'ขออภัยครับ ระบบขัดข้องชั่วคราว' }]); }
    finally { setLoading(false); }
  };
  return (
    <div className="flex flex-col h-[calc(100vh-140px)] p-4">
      <div className="bg-white rounded-t-3xl p-6 border-b flex items-center gap-3 shadow-sm">
        <div className="w-10 h-10 bg-gray-900 rounded-2xl flex items-center justify-center text-red-500"><Sparkles size={20} /></div>
        <h2 className="font-bold text-gray-900">SPARK AI</h2>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-white/50 no-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-3xl text-sm font-medium shadow-sm ${m.role === 'user' ? 'bg-red-600 text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'}`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && <div className="flex justify-start"><div className="bg-white p-4 rounded-3xl border border-gray-100 animate-pulse text-xs font-bold text-gray-400">Thinking...</div></div>}
      </div>
      <div className="bg-white p-4 border-t flex gap-2 rounded-b-3xl shadow-sm">
        <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} className="flex-1 bg-gray-50 border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-red-500 outline-none transition-all" placeholder="สอบถามเรื่องงานหรือแจ้งปัญหา..." />
        <button onClick={handleSend} className="w-12 h-12 bg-red-600 text-white rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-all"><Send size={20} /></button>
      </div>
    </div>
  );
};

// --- 5. Main App Component ---

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [reports, setReports] = useState<AnonymousReport[]>([]);
  const [share, setShare] = useState<{ open: boolean; url?: string }>({ open: false });

  if (!user) return <LoginView onLogin={setUser} />;

  const handleLike = (id: string) => setPosts(p => p.map(x => x.id === id ? { ...x, likes: x.isLiked ? x.likes - 1 : x.likes + 1, isLiked: !x.isLiked } : x));
  const handleReport = (r: Partial<AnonymousReport>) => setReports(p => [{ id: Date.now().toString(), category: r.category!, content: r.content!, status: 'pending', timestamp: 'เมื่อครู่' }, ...p]);
  const handleShare = (id?: string) => {
    const url = id ? `${window.location.origin}${window.location.pathname}#/post/${id}` : window.location.href;
    setShare({ open: true, url });
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6]">
      <header className="sticky top-0 bg-white/80 backdrop-blur-md z-[50] shadow-sm px-6 py-4 flex justify-between items-center border-b border-gray-100">
        <Link to="/" className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-xl ${user.isAdmin ? 'bg-indigo-600' : 'bg-red-600 spark-gradient'}`}>S</div>
          <div>
            <h1 className="font-black text-lg text-gray-900 leading-none">SPARK</h1>
            <p className={`text-[9px] font-bold uppercase mt-0.5 ${user.isAdmin ? 'text-indigo-600' : 'text-red-600'}`}>{user.isAdmin ? 'Admin' : 'Community'}</p>
          </div>
        </Link>
        <button onClick={() => handleShare()} className="w-10 h-10 bg-gray-50 text-gray-500 rounded-xl flex items-center justify-center border border-gray-100"><Share2 size={18} /></button>
      </header>
      
      <main className="max-w-xl mx-auto min-h-screen">
        <Routes>
          <Route path="/" element={
            <div className="pb-24 pt-4 px-4 space-y-4">
              <div className={`p-6 rounded-3xl text-white shadow-xl bg-gradient-to-r ${user.isAdmin ? 'from-indigo-900 to-indigo-700' : 'from-gray-900 to-red-900'}`}>
                <h3 className="text-lg font-bold mb-1">สวัสดีคุณ {user.name} 👋</h3>
                <p className="text-xs text-white/70 font-medium">ร่วมแชร์ไอเดียและสร้างแรงบันดาลใจให้เพื่อนร่วมงานกัน!</p>
              </div>
              {posts.map(p => <PostCard key={p.id} post={p} onLike={handleLike} onShare={handleShare} />)}
            </div>
          } />
          <Route path="/post/:id" element={<PostDetailView posts={posts} onLike={handleLike} onShare={handleShare} />} />
          <Route path="/knowledge" element={<SolutionHub />} />
          <Route path="/voice" element={<AnonymousCorner user={user} reports={reports} onSend={handleReport} />} />
          <Route path="/chat" element={<AIChatbot />} />
          <Route path="/timeline" element={<TimelineView data={TIMELINE_DATA} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      {share.open && (
        <div className="fixed inset-0 bg-black/60 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md shadow-2xl p-6 space-y-6 animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center"><h2 className="font-bold text-xl">Share Content</h2><button onClick={() => setShare({ open: false })} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button></div>
            <div className="flex flex-col items-center py-6 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200"><QrCode size={120} className="mb-4" /><p className="text-[10px] font-bold text-gray-400 uppercase">Scan to Open</p></div>
            <div className="flex gap-2">
              <input readOnly value={share.url} className="flex-1 bg-gray-100 border-none rounded-2xl px-4 py-3 text-xs outline-none font-medium"/>
              <button onClick={() => { navigator.clipboard.writeText(share.url!); }} className="px-6 py-3 bg-red-600 text-white rounded-2xl font-bold text-sm shadow-lg active:scale-95">Copy</button>
            </div>
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-gray-100 px-6 py-3 pb-safe z-40 flex justify-between items-center max-w-lg mx-auto shadow-2xl">
        {[
          { to: '/', icon: <Home size={22}/>, label: 'Feed' },
          { to: '/knowledge', icon: <BookOpen size={22}/>, label: 'Lib' },
          { to: '/voice', icon: <MessageSquare size={22}/>, label: 'Voice', color: 'text-indigo-600' },
          { to: '/chat', icon: <Sparkles size={22}/>, label: 'AI' },
          { to: '/timeline', icon: <Calendar size={22}/>, label: 'Plan' }
        ].map((n, i) => (
          <Link key={i} to={n.to} className={`flex flex-col items-center gap-1.5 transition-all text-gray-400 active:scale-110 ${useLocation().pathname === n.to ? (n.color || 'text-red-600') : ''}`}>
            {n.icon}<span className="text-[9px] font-bold uppercase">{n.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(<HashRouter><App /></HashRouter>);
