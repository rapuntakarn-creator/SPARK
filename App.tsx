
import React, { useState, useRef, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, useNavigate, useParams, Navigate } from 'react-router-dom';
import { 
  Home, Calendar, PlusSquare, Search, Bell, Menu, X, Sparkles, 
  Loader2, Share2, Copy, CheckCircle2, QrCode, LogIn, Lock, 
  BookOpen, MessageSquare, HelpCircle, Send, ShieldCheck, 
  UserRound, Info, Eye, ArrowLeft
} from 'lucide-react';
import { CURRENT_USER, INITIAL_POSTS, TIMELINE_DATA, SOLUTIONS } from './constants';
import { Post, PostCategory, TimelinePhase, Solution, ChatMessage, AnonymousReport, User } from './types';
import { PostCard } from './components/PostCard';
import { TimelineView } from './components/TimelineView';
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Components ---

const LoginView: React.FC<{ onLogin: (user: User) => void }> = ({ onLogin }) => {
  const [id, setId] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (id === 'Tops' && pass === '123') {
      onLogin({ ...CURRENT_USER, isAdmin: false });
    } else if (id === 'Admin' && pass === 'admin') {
      onLogin({ 
        id: 'admin-1', 
        name: 'System Admin', 
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Admin', 
        department: 'Information Security',
        isAdmin: true 
      });
    } else {
      setError('ID หรือ รหัสผ่านไม่ถูกต้อง (Tops/123 หรือ Admin/admin)');
    }
  };

  return (
    <div className="fixed inset-0 bg-white z-[100] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <div className="w-20 h-20 bg-red-600 rounded-[2rem] mx-auto flex items-center justify-center text-white text-4xl font-black shadow-2xl shadow-red-200 mb-6 spark-gradient">S</div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">SPARK</h1>
          <p className="text-gray-500 font-medium mt-2">Connect, Learn, and Share with Tops</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Employee ID</label>
            <div className="relative">
              <LogIn className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                value={id} 
                onChange={(e) => setId(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none transition-all font-medium"
                placeholder="Tops หรือ Admin"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="password" 
                value={pass} 
                onChange={(e) => setPass(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none transition-all font-medium"
                placeholder="123 หรือ admin"
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-xs font-bold text-center bg-red-50 p-3 rounded-xl">{error}</p>}

          <button 
            type="submit"
            className="w-full py-4 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-red-100 hover:bg-red-700 transition-all active:scale-95"
          >
            Enter SPARK
          </button>
        </form>

        <div className="bg-gray-50 p-4 rounded-2xl text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Demo Access</p>
            <p className="text-xs text-gray-500">User: Tops / 123 | Admin: Admin / admin</p>
        </div>

        <p className="text-center text-[10px] text-gray-400 font-medium">© 2026 Central Retail/Tops. Internal Use Only.</p>
      </div>
    </div>
  );
};

const PostDetailView: React.FC<{ posts: Post[]; onLike: (id: string) => void }> = ({ posts, onLike }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const post = posts.find(p => p.id === id);

  if (!post) return <div className="p-8 text-center text-gray-500">ไม่พบโพสต์ที่คุณกำลังมองหา</div>;

  return (
    <div className="p-4 pb-24 space-y-4">
      <button onClick={() => navigate('/')} className="flex items-center gap-2 text-gray-500 font-bold text-sm mb-2 hover:text-red-600 transition-colors">
        <ArrowLeft size={18} /> กลับสู่หน้าหลัก
      </button>
      <PostCard post={post} onLike={onLike} />
    </div>
  );
};

const AnonymousCorner: React.FC<{ 
  user: User; 
  reports: AnonymousReport[]; 
  onSend: (report: Partial<AnonymousReport>) => void 
}> = ({ user, reports, onSend }) => {
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('ข้อเสนอแนะทั่วไป');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onSend({ category, content, status: 'pending', timestamp: 'เมื่อสักครู่' });
    setContent('');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="p-4 pb-24 space-y-6">
      <div className="bg-indigo-900 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <ShieldCheck size={120} />
        </div>
        <h2 className="text-2xl font-black mb-2 relative z-10">มุมรับฟัง (Anonymous)</h2>
        <p className="text-indigo-100 text-sm font-medium leading-relaxed relative z-10">
          พื้นที่ปลอดภัยสำหรับแชร์ปัญหา ข้อคิดเห็น หรือรายงานเรื่องราวต่างๆ โดยไม่ระบุตัวตน 
          ข้อมูลของคุณจะถูกส่งตรงถึงผู้ที่เกี่ยวข้องเพื่อการปรับปรุงและแก้ไข
        </p>
      </div>

      {!submitted ? (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-5">
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">หมวดหมู่รายงาน</label>
            <select 
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold text-gray-700 cursor-pointer"
            >
              <option>ข้อเสนอแนะทั่วไป</option>
              <option>รายงานปัญหาหน้างาน</option>
              <option>ข้อเสนอแนะต่อหัวหน้างาน</option>
              <option>รายงานพฤติกรรมไม่เหมาะสม</option>
              <option>ไอเดียปรับปรุงองค์กร</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">เนื้อหาที่คุณต้องการแชร์</label>
            <textarea 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full h-40 p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium text-gray-700 resize-none"
              placeholder="เล่ารายละเอียดที่นี่ ข้อมูลนี้จะไม่สามารถระบุตัวตนผู้ส่งได้..."
            />
          </div>

          <button 
            type="submit"
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
          >
            <Send size={18} />
            ส่งรายงานแบบไม่ระบุตัวตน
          </button>
          
          <p className="text-[10px] text-gray-400 text-center font-medium">
            <ShieldCheck size={10} className="inline mr-1" />
            ระบบจะลบข้อมูล Metadata ทั้งหมดเพื่อรักษาความเป็นส่วนตัวของคุณ
          </p>
        </form>
      ) : (
        <div className="bg-green-50 rounded-3xl p-8 border border-green-100 text-center animate-in zoom-in duration-300">
           <div className="w-16 h-16 bg-green-500 rounded-full mx-auto flex items-center justify-center text-white mb-4">
              <CheckCircle2 size={32} />
           </div>
           <h3 className="font-black text-green-800 text-xl mb-2">ได้รับข้อมูลแล้ว</h3>
           <p className="text-green-600 text-sm font-medium">ขอบคุณที่ร่วมเป็นส่วนหนึ่งในการพัฒนา Tops ข้อมูลของคุณถูกส่งแบบนิรนามเรียบร้อยแล้ว</p>
        </div>
      )}

      {user.isAdmin && (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="font-black text-gray-900 flex items-center gap-2">
               <Eye className="text-indigo-600" size={18} />
               Admin Review Area
            </h3>
            <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-[10px] font-black uppercase">
               Total: {reports.length}
            </span>
          </div>
          
          <div className="space-y-4">
            {reports.length === 0 ? (
              <div className="bg-gray-100 rounded-3xl p-8 text-center">
                 <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">No reports yet</p>
              </div>
            ) : (
              reports.map(report => (
                <div key={report.id} className="bg-white rounded-3xl p-6 border-l-4 border-l-indigo-500 shadow-sm">
                   <div className="flex justify-between items-start mb-3">
                      <span className="text-[10px] font-black text-indigo-600 uppercase bg-indigo-50 px-2 py-1 rounded-lg">{report.category}</span>
                      <span className="text-[10px] text-gray-400 font-bold uppercase">{report.timestamp}</span>
                   </div>
                   <p className="text-sm text-gray-700 font-medium leading-relaxed">{report.content}</p>
                   <div className="mt-4 pt-4 border-t border-gray-50 flex justify-end">
                      <button className="text-[10px] font-black uppercase text-gray-400 hover:text-indigo-600 transition-colors">Mark as Reviewed</button>
                   </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const SolutionHub: React.FC = () => {
  const [search, setSearch] = useState('');
  const filtered = SOLUTIONS.filter(s => 
    s.problem.toLowerCase().includes(search.toLowerCase()) || 
    s.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 pb-24 space-y-6">
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-2xl font-black text-gray-900 mb-2">Solution Hub</h2>
        <p className="text-sm text-gray-500 font-medium mb-6">คลังรวมปัญหาและวิธีแก้ไขสำหรับพนักงาน</p>
        
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="ค้นหาปัญหา หรือ วิธีแก้ไข..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-red-500 outline-none transition-all text-sm font-medium"
          />
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map(s => (
          <div key={s.id} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-3 py-1 bg-red-50 text-red-600 text-[10px] font-bold rounded-full uppercase">{s.category}</span>
            </div>
            <h3 className="font-bold text-gray-900 mb-2 flex items-start gap-2">
              <HelpCircle className="text-red-500 flex-shrink-0 mt-0.5" size={18} />
              {s.problem}
            </h3>
            <div className="bg-gray-50 rounded-2xl p-4 mt-4 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-green-500" />
              <p className="text-sm text-gray-700 leading-relaxed pl-2 font-medium">{s.solution}</p>
            </div>
            <div className="flex gap-2 mt-4">
              {s.tags.map(t => <span key={t} className="text-[10px] font-bold text-gray-400">#{t}</span>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AIChatbot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'สวัสดีครับ! ผม SPARK AI ยินดีช่วยเหลือพนักงาน Tops ทุกท่าน สอบถามข้อมูลองค์กรหรือแจ้งปัญหาได้เลยครับ' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const chat = ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are SPARK AI, a helpful internal assistant for Central Retail and Tops employees. 
        Knowledge base: ${JSON.stringify(SOLUTIONS)}. 
        User says: ${userMsg}`,
        config: {
            systemInstruction: "ตอบเป็นภาษาไทยอย่างเป็นกันเองและกระตือรือร้น ให้ข้อมูลที่แม่นยำและช่วยส่งเสริมวัฒนธรรมองค์กรที่ดี"
        }
      });
      const response = await chat;
      setMessages(prev => [...prev, { role: 'model', text: response.text || 'ขออภัยครับ ผมกำลังประมวลผลข้อมูลใหม่' }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', text: 'ขออภัยครับ ระบบขัดข้องชั่วคราว ลองใหม่อีกครั้งนะ' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] p-4">
      <div className="bg-white rounded-t-3xl p-6 border-b flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-900 rounded-2xl flex items-center justify-center text-red-500">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="font-bold text-gray-900">SPARK AI</h2>
            <p className="text-[10px] text-green-500 font-bold uppercase tracking-widest">Online Assistant</p>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-white/50 backdrop-blur-sm no-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-3xl text-sm font-medium shadow-sm ${
              m.role === 'user' ? 'bg-red-600 text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white p-4 rounded-3xl border border-gray-100 flex gap-1">
              <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" />
              <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>

      <div className="bg-white p-4 border-t flex gap-2 rounded-b-3xl">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="พิมพ์ข้อความที่นี่..."
          className="flex-1 bg-gray-50 border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-red-500 outline-none transition-all"
        />
        <button 
          onClick={handleSend}
          className="w-12 h-12 bg-red-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-red-100 hover:bg-red-700 active:scale-95 transition-all"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

// --- Main App ---

const ShareModal: React.FC<{ isOpen: boolean; onClose: () => void; shareUrl?: string }> = ({ isOpen, onClose, shareUrl }) => {
  const [copied, setCopied] = useState(false);
  const currentUrl = shareUrl || window.location.href;
  if (!isOpen) return null;
  const handleCopy = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="fixed inset-0 bg-black/60 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h2 className="font-bold text-xl text-gray-900">Share SPARK Content</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X size={20} /></button>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex flex-col items-center py-6 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
             <QrCode size={120} className="text-gray-900 mb-4" />
             <p className="text-[10px] font-bold text-gray-400 uppercase">สแกนเพื่อเปิดโพสต์นี้</p>
          </div>
          <div className="flex gap-2">
            <input readOnly value={currentUrl} className="flex-1 bg-gray-100 border-none rounded-2xl px-4 py-3 text-xs text-gray-600 outline-none font-medium"/>
            <button onClick={handleCopy} className={`px-6 rounded-2xl transition-all flex items-center gap-2 font-bold text-sm ${copied ? 'bg-green-100 text-green-600' : 'bg-red-600 text-white shadow-lg shadow-red-200'}`}>
              {copied ? <CheckCircle2 size={18} /> : <Copy size={18} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Navigation: React.FC = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-gray-100 px-6 py-3 pb-safe z-40 shadow-[0_-10px_30px_rgba(0,0,0,0.03)]">
      <div className="flex justify-between items-center max-w-lg mx-auto">
        <Link to="/" className={`flex flex-col items-center gap-1.5 transition-all ${isActive('/') ? 'text-red-600 scale-110' : 'text-gray-400'}`}>
          <Home size={22} />
          <span className="text-[9px] font-bold uppercase">Feed</span>
        </Link>
        <Link to="/knowledge" className={`flex flex-col items-center gap-1.5 transition-all ${isActive('/knowledge') ? 'text-red-600 scale-110' : 'text-gray-400'}`}>
          <BookOpen size={22} />
          <span className="text-[9px] font-bold uppercase">Library</span>
        </Link>
        <Link to="/voice" className={`flex flex-col items-center gap-1.5 transition-all ${isActive('/voice') ? 'text-indigo-600 scale-110' : 'text-gray-400'}`}>
          <MessageSquare size={22} />
          <span className="text-[9px] font-bold uppercase">Voice</span>
        </Link>
        <Link to="/chat" className={`flex flex-col items-center gap-1.5 transition-all ${isActive('/chat') ? 'text-red-600 scale-110' : 'text-gray-400'}`}>
          <Sparkles size={22} />
          <span className="text-[9px] font-bold uppercase">AI Chat</span>
        </Link>
        <Link to="/timeline" className={`flex flex-col items-center gap-1.5 transition-all ${isActive('/timeline') ? 'text-red-600 scale-110' : 'text-gray-400'}`}>
          <Calendar size={22} />
          <span className="text-[9px] font-bold uppercase">Events</span>
        </Link>
      </div>
    </nav>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [reports, setReports] = useState<AnonymousReport[]>([]);
  const [shareData, setShareData] = useState<{ isOpen: boolean; url?: string }>({ isOpen: false });

  if (!user) return <LoginView onLogin={(u) => setUser(u)} />;

  const handleLike = (id: string) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, likes: p.isLiked ? p.likes - 1 : p.likes + 1, isLiked: !p.isLiked } : p));
  };

  const handleSendReport = (report: Partial<AnonymousReport>) => {
    const newReport: AnonymousReport = {
      id: Math.random().toString(36).substr(2, 9),
      category: report.category || 'อื่นๆ',
      content: report.content || '',
      status: 'pending',
      timestamp: new Date().toLocaleTimeString('th-TH')
    };
    setReports(prev => [newReport, ...prev]);
  };

  const handlePostShare = (postId: string) => {
    const baseUrl = window.location.href.split('#')[0];
    const postUrl = `${baseUrl}#/post/${postId}`;
    setShareData({ isOpen: true, url: postUrl });
  };

  return (
    <HashRouter>
      <div className="min-h-screen bg-[#f3f4f6]">
        <header className="sticky top-0 bg-white/80 backdrop-blur-md z-[50] shadow-sm px-6 py-4 flex justify-between items-center border-b border-gray-100/50">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-xl ${user.isAdmin ? 'bg-indigo-600' : 'bg-red-600 spark-gradient'}`}>S</div>
            <Link to="/" className="block">
              <h1 className="font-black text-lg text-gray-900 leading-none">SPARK</h1>
              <p className={`text-[9px] font-bold tracking-widest uppercase mt-0.5 ${user.isAdmin ? 'text-indigo-600' : 'text-red-600'}`}>
                {user.isAdmin ? 'Admin Console' : 'Tops Community'}
              </p>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            {user.isAdmin && (
               <div className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full flex items-center gap-1.5 border border-indigo-100">
                  <ShieldCheck size={12} />
                  <span className="text-[10px] font-black uppercase">Secured</span>
               </div>
            )}
            <button 
              onClick={() => setShareData({ isOpen: true })}
              className="w-10 h-10 bg-gray-50 text-gray-500 rounded-xl hover:bg-gray-100 flex items-center justify-center border border-gray-100"
            >
              <Share2 size={18} />
            </button>
          </div>
        </header>
        
        <main className="max-w-xl mx-auto min-h-screen">
          <Routes>
            <Route path="/" element={
              <div className="pb-24 pt-4 px-4 space-y-4">
                <div className={`p-6 rounded-3xl text-white shadow-xl bg-gradient-to-r ${user.isAdmin ? 'from-indigo-900 to-indigo-700' : 'from-gray-900 to-red-900'}`}>
                  <h3 className="text-lg font-bold mb-1">ยินดีต้อนรับ {user.name}! ✨</h3>
                  <p className="text-xs text-white/70 font-medium">
                    {user.isAdmin ? 'ระบบพร้อมสำหรับการตรวจสอบและดูแลความเรียบร้อยขององค์กร' : 'แบ่งปันไอเดีย หรือค้นหาความรู้ใหม่ๆ ได้จากที่นี่'}
                  </p>
                </div>
                {posts.map(post => <PostCard key={post.id} post={post} onLike={handleLike} onShare={handlePostShare} />)}
              </div>
            } />
            <Route path="/post/:id" element={<PostDetailView posts={posts} onLike={handleLike} />} />
            <Route path="/knowledge" element={<SolutionHub />} />
            <Route path="/voice" element={
              <AnonymousCorner 
                user={user} 
                reports={reports} 
                onSend={handleSendReport} 
              />
            } />
            <Route path="/chat" element={<AIChatbot />} />
            <Route path="/timeline" element={<TimelineView customData={TIMELINE_DATA} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        <ShareModal 
          isOpen={shareData.isOpen} 
          onClose={() => setShareData({ isOpen: false })} 
          shareUrl={shareData.url}
        />
        <Navigation />
      </div>
    </HashRouter>
  );
};

export default App;
