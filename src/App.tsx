import React, { useState, useEffect, useRef } from 'react';
import { 
  Briefcase, 
  Code, 
  Brain, 
  Cpu, 
  Layers, 
  Globe, 
  Terminal, 
  Send, 
  Mail, 
  Github, 
  Linkedin, 
  MapPin, 
  Calendar, 
  Sparkles, 
  ExternalLink, 
  ChevronRight, 
  MessageSquare, 
  Settings, 
  CheckCircle,
  Clock,
  ArrowRight,
  Server,
  User,
  Trash2
} from 'lucide-react';

// Define structures matching server-side static values
interface Project {
  title: string;
  description: string;
  tags: string[];
  category: 'ai' | 'analytics' | 'tools';
  demoUrl?: string;
}

interface Education {
  institution: string;
  degree: string;
  period: string;
  grade: string;
  details: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface GuestbookEntry {
  name: string;
  company: string;
  text: string;
  timestamp: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'all' | 'ai' | 'analytics' | 'tools'>('all');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  
  // AI Chat Bot Statuses
  const [chatMessages, setChatMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello! I am Ramana's AI Career Assistant, powered by Gemini 1.5 Flash. Ask me any questions about his skills, B.Tech education, projects (like his AI Meeting Assistant), or professional coordinates!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Guestbook & Contact form states
  const [contactName, setContactName] = useState('');
  const [contactCompany, setContactCompany] = useState('');
  const [contactText, setContactText] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);
  const [guestbookEntries, setGuestbookEntries] = useState<GuestbookEntry[]>([]);

  // Time metrics
  const [currentTime, setCurrentTime] = useState(new Date().toUTCString());

  useEffect(() => {
    // Autoscroll chat
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  useEffect(() => {
    // Load local guestbook logs on start
    const stored = localStorage.getItem('guestbook_entries');
    if (stored) {
      try {
        setGuestbookEntries(JSON.parse(stored));
      } catch (e) {
        console.error(e);
      }
    } else {
      // Seed initial mock entries
      const defaultEntries: GuestbookEntry[] = [
        {
          name: "Dr. K. Raghavan",
          company: "DSEC Dept of AIDS",
          text: "Ramana is an exceptional student with great command over Python, Java, and Machine learning principles. He shows brilliant initative during practical lab assessments.",
          timestamp: "May 20, 2026, 4:15 PM"
        },
        {
          name: "Sarah Jenkins",
          company: "Tech Nexus Team",
          text: "The real-time Gemini assistant built on Ramana's resume responded with pristine accuracy regarding his data analytics exposure. Very impressive engineering interface!",
          timestamp: "May 22, 2026, 11:30 AM"
        }
      ];
      localStorage.setItem('guestbook_entries', JSON.stringify(defaultEntries));
      setGuestbookEntries(defaultEntries);
    }

    // Tick real time UTC
    const timer = setInterval(() => {
      setCurrentTime(new Date().toUTCString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('ramanaannamalai2006@gmail.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleCopyPhone = () => {
    navigator.clipboard.writeText('9345642909');
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;
    
    const userMsg: Message = {
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setChatMessages(prev => [...prev, userMsg]);
    setUserInput('');
    setIsTyping(true);
    setChatError(null);

    // Prepare message history formatted for endpoint
    const historyPayload = chatMessages.slice(1).map(m => ({
      role: m.role,
      content: m.content
    }));

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload
        })
      });

      if (!response.ok) {
        throw new Error("Failed to contact the career AI assistant.");
      }

      const data = await response.json();
      
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        content: data.reply || "I didn't receive a formal speech response. Please ask me another professional query!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (err: any) {
      console.error(err);
      setChatError("AI connection is booting or unavailable. Please ensure GEMINI_API_KEY is configured.");
    } finally {
      setIsTyping(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactText.trim()) return;

    const newEntry: GuestbookEntry = {
      name: contactName,
      company: contactCompany || "Independent",
      text: contactText,
      timestamp: new Date().toLocaleString()
    };

    const updated = [newEntry, ...guestbookEntries];
    setGuestbookEntries(updated);
    localStorage.setItem('guestbook_entries', JSON.stringify(updated));

    // Reset Form
    setContactName('');
    setContactCompany('');
    setContactText('');
    setFormSuccess(true);
    setTimeout(() => setFormSuccess(false), 4000);
  };

  const clearGuestbook = () => {
    if (window.confirm("Are you sure you want to clear the local guestbook?")) {
      localStorage.removeItem('guestbook_entries');
      setGuestbookEntries([]);
    }
  };

  const suggestions = [
    "What are Ramana's core AI and Programming skills?",
    "Tell me about the AI Meeting Assistant.",
    "Show me his B.Tech college CGPA status.",
    "Is Ramana fluent in Python, SQL, and Java?"
  ];

  const projectsData: Project[] = [
    {
      title: "AI Meeting Assistant",
      description: "An AI-powered meeting assistant designed to automate meeting management tasks, transcribe multi-speaker conversation, and extract critical action items securely.",
      tags: ["Python", "NLP", "Machine Learning", "Speech Recognition", "Audio Analysis"],
      category: "ai"
    },
    {
      title: "Exploratory Data Analytics Sandbox",
      description: "An interactive visualization dashboard for multi-variate trend graphs and automatic statistical model generation on uploaded CSV/JSON datasets.",
      tags: ["Python", "Pandas", "Matplotlib", "Seaborn", "Plotly"],
      category: "analytics"
    },
    {
      title: "Supervised Performance Estimator",
      description: "A machine learning pipeline utilizing decision trees to analyze student academic performance trends and estimate future course grades.",
      tags: ["Python", "Scikit-Learn", "NumPy", "Jupyter Notebook"],
      category: "tools"
    }
  ];

  const filteredProjects = activeTab === 'all' 
    ? projectsData 
    : projectsData.filter(p => p.category === activeTab);

  const educationData: Education[] = [
    {
      institution: "Dhanalakshmi Srinivasan Engineering College (Autonomous), Perambalur",
      degree: "Bachelor of Technology in Artificial Intelligence and Data Science",
      period: "2023 - Present",
      grade: "CGPA: 7.6 / 10",
      details: "Pursuing rigorous coursework in Artificial Intelligence, Supervised & Unsupervised Learning, Data Structures, Relational Databases, and Statistics."
    },
    {
      institution: "Little Flower Matric. Hr. Sec. School, Tirunelveli",
      degree: "Higher Secondary Certificate (Class XII)",
      period: "2022 - 2023",
      grade: "Score: 86.5%",
      details: "Completed core scientific subjects with distinction under standard state requirements."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-300">
      
      {/* Scroll indicator bar */}
      <div className="fixed top-0 left-0 w-full h-[3px] bg-neutral-900 z-50">
        <div className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 w-full animate-pulse" />
      </div>

      {/* Global Header */}
      <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-md border-b border-slate-900 px-4 py-3 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/10">
              <Code className="w-4.5 h-4.5 text-slate-950 font-bold" />
            </div>
            <div>
              <span className="font-bold tracking-tight text-white text-base">Ramana Annamalai B</span>
              <span className="hidden sm:inline-block mx-2 text-slate-800 text-xs">|</span>
              <p className="hidden sm:inline-block text-[11px] text-slate-400 font-mono tracking-widest uppercase">
                AI & Data Science Student
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-full text-[11px] font-mono text-slate-400">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              AI Agent Online
            </div>
            
            <a 
              href="#ai-assistant"
              className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-medium px-3.5 py-1.5 rounded-md border border-emerald-500/20 transition-all duration-200 shadow-sm"
              id="nav_ai_chat_btn"
            >
              Ask My Assistant
            </a>
          </div>

        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 md:pt-20 pb-12 px-4 sm:px-8 bg-gradient-to-b from-slate-950 to-slate-900 overflow-hidden">
        {/* Absolute Background Accent Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-emerald-900/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-[200px] h-[200px] bg-teal-900/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-12">
          
          {/* Hero Credentials */}
          <div className="lg:w-7/12 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-900 border border-slate-850/60 rounded-full text-xs text-emerald-400 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Available for New Roles & Collaborations</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Engineering <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-300">Intelligent</span> Systems.
            </h1>

            <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
              Hi, I'm <strong className="text-white">Ramana Annamalai B</strong>. I am an enthusiastic Artificial Intelligence and Data Science student with a strong foundation in programming languages, web development, data analytics, and machine learning.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a 
                href="#projects"
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-semibold px-6 py-3 rounded-lg hover:brightness-110 active:scale-[0.98] transition-all duration-200 shadow-lg shadow-emerald-500/10"
                id="hero_portfolio_btn"
              >
                <span>View My Projects</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a 
                href="#ai-assistant"
                className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-850 text-slate-100 border border-slate-800 px-6 py-3 rounded-lg transition-all duration-200"
                id="hero_chat_btn"
              >
                <Terminal className="w-4 h-4 text-emerald-500" />
                <span>Chat with Ramana's AI</span>
              </a>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-6 border-t border-slate-900">
              <div className="p-3 bg-slate-900/50 rounded-lg border border-slate-900">
                <span className="text-2xl font-bold text-emerald-400 font-mono">7.6</span>
                <p className="text-xs text-slate-400">B.Tech CGPA</p>
              </div>
              <div className="p-3 bg-slate-900/50 rounded-lg border border-slate-900">
                <span className="text-2xl font-bold text-teal-400 font-mono">86.5%</span>
                <p className="text-xs text-slate-400">Class XII Score</p>
              </div>
              <div className="p-3 bg-slate-900/50 rounded-lg border border-slate-900 col-span-2 md:col-span-1">
                <span className="text-2xl font-bold text-indigo-400 font-mono">Microsoft</span>
                <p className="text-xs text-slate-400">AI Certified</p>
              </div>
            </div>
          </div>

          {/* Core Interactive Card Layout / Local Time / Recruiter Prompt */}
          <div className="lg:w-5/12 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 backdrop-blur-sm self-start">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-slate-750" />
                <span className="text-xs font-mono text-slate-400">DEVELOPER ENVIRONMENT STATUS</span>
              </div>
              <Server className="w-4 h-4 text-emerald-500 animate-pulse" />
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-mono">CURRENT WORKSPACE TIME (UTC)</span>
                <p className="text-sm font-mono text-slate-300 flex items-center gap-1.5 bg-slate-950 p-2 rounded-lg border border-slate-901">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {currentTime}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-mono">CURRENT LOCATION & STATUS</span>
                <div className="text-sm text-slate-300 space-y-1">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-red-500" />
                    Tirunelveli, Tamil Nadu, India (Student)
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-405 text-xs font-mono">
                    <CheckCircle className="w-4.5 h-4.5 text-emerald-500" />
                    Dhanalakshmi Srinivasan Eng. College
                  </p>
                </div>
              </div>

              {/* Developer contact direct info */}
              <div className="pt-2">
                <span className="text-[10px] text-slate-500 font-mono">DIRECT CHANNEL</span>
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-900 flex flex-col gap-2.5 mt-1">
                  <div className="flex items-center justify-between gap-1.5 border-b border-slate-900 pb-2">
                    <span className="text-[11px] font-mono text-slate-300 truncate">
                      ramanaannamalai2006@gmail.com
                    </span>
                    <button 
                      onClick={handleCopyEmail}
                      className="shrink-0 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] px-2 py-1 rounded border border-slate-800 transition-all active:scale-[0.96]"
                      id="copy-email-btn"
                    >
                      {copiedEmail ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[11px] font-mono text-slate-300 truncate">
                      +91 9345642909
                    </span>
                    <button 
                      onClick={handleCopyPhone}
                      className="shrink-0 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] px-2 py-1 rounded border border-slate-800 transition-all active:scale-[0.96]"
                      id="copy-phone-btn"
                    >
                      {copiedPhone ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Projects Showcase section */}
      <section id="projects" className="py-16 px-4 sm:px-8 bg-slate-900/30">
        <div className="max-w-7xl mx-auto">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="h-[1px] w-6 bg-emerald-500" />
                <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">Featured Work</span>
              </div>
              <h2 className="text-3xl font-extrabold text-white tracking-tight">Interactive Code Artifacts</h2>
            </div>

            {/* Filter Buttons */}
            <div className="flex flex-wrap gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800 self-start">
              {(['all', 'ai', 'analytics', 'tools'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-all uppercase tracking-normal ${
                    activeTab === tab
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id={`filter_tab_${tab}`}
                >
                  {tab === 'all' ? 'All Systems' : tab}
                </button>
              ))}
            </div>
          </div>

          {/* Grid Layout of Projects */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((proj, idx) => (
              <div 
                key={idx}
                className="bg-slate-900/60 rounded-xl border border-slate-800/85 hover:border-emerald-500/30 transition-all duration-300 flex flex-col h-full group hover:-translate-y-1 shadow-md hover:shadow-emerald-950/20"
              >
                {/* Visual Category Label */}
                <div className="p-5 flex-1 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 uppercase">
                      {proj.category}
                    </span>
                    <Terminal className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                  </div>

                  <h3 className="text-lg font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {proj.title}
                  </h3>

                  <p className="text-sm text-slate-400 leading-relaxed">
                    {proj.description}
                  </p>
                </div>

                {/* Tech tags footer */}
                <div className="border-t border-slate-900/90 p-5 bg-slate-950/30 rounded-b-xl">
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {proj.tags.map((tg, key) => (
                      <span 
                        key={key} 
                        className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800"
                      >
                        {tg}
                      </span>
                    ))}
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 group-hover:text-emerald-300 group-hover:underline transition-all">
                    <span>Inspect Code Artifact</span>
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Tech Stack Mastery panel */}
      <section className="py-16 px-4 sm:px-8 bg-slate-950">
        <div className="max-w-7xl mx-auto">
          
          <div className="max-w-3xl mb-12">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-[1px] w-6 bg-teal-500" />
              <span className="text-xs font-mono uppercase tracking-wider text-teal-400 font-semibold">Specialization Matrix</span>
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Technical Mastery</h2>
            <p className="text-slate-400 text-sm mt-2">
              Structured architecture proficiency balanced across core full-stack coordinates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Programming Languages Panel */}
            <div className="p-5 bg-slate-900/40 rounded-xl border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Code className="w-5 h-5 text-emerald-400 shrink-0" />
                <h3 className="font-bold text-white text-md">Programming</h3>
              </div>
              <ul className="space-y-3">
                {[
                  { name: "Python", lvl: "95%" },
                  { name: "Java Core", lvl: "85%" },
                  { name: "SQL", lvl: "80%" },
                  { name: "HTML5 & CSS3", lvl: "90%" },
                  { name: "JavaScript", lvl: "75%" }
                ].map((item, idx) => (
                  <li key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono text-slate-300">
                      <span>{item.name}</span>
                      <span className="text-emerald-400">{item.lvl}</span>
                    </div>
                    <div className="h-1 bg-slate-950 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: item.lvl }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Data Science & ML Panel */}
            <div className="p-5 bg-slate-900/40 rounded-xl border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Brain className="w-5 h-5 text-teal-400 shrink-0" />
                <h3 className="font-bold text-white text-md">Data Science & ML</h3>
              </div>
              <ul className="space-y-3">
                {[
                  { name: "Pandas Library", lvl: "90%" },
                  { name: "NumPy Arrays", lvl: "90%" },
                  { name: "Scikit-Learn ML", lvl: "85%" },
                  { name: "Supervised Learning", lvl: "85%" },
                  { name: "Unsupervised Models", lvl: "80%" }
                ].map((item, idx) => (
                  <li key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono text-slate-300">
                      <span>{item.name}</span>
                      <span className="text-teal-400">{item.lvl}</span>
                    </div>
                    <div className="h-1 bg-slate-950 rounded-full overflow-hidden">
                      <div className="h-full bg-teal-500 rounded-full" style={{ width: item.lvl }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Data Visualization Panel */}
            <div className="p-5 bg-slate-900/40 rounded-xl border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Layers className="w-5 h-5 text-indigo-400 shrink-0" />
                <h3 className="font-bold text-white text-md">Data Visualization</h3>
              </div>
              <ul className="space-y-3">
                {[
                  { name: "Matplotlib Plots", lvl: "90%" },
                  { name: "Seaborn Visuals", lvl: "85%" },
                  { name: "Plotly Interactivity", lvl: "75%" }
                ].map((item, idx) => (
                  <li key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono text-slate-300">
                      <span>{item.name}</span>
                      <span className="text-indigo-400">{item.lvl}</span>
                    </div>
                    <div className="h-1 bg-slate-950 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: item.lvl }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tools & Platforms Panel */}
            <div className="p-5 bg-slate-900/40 rounded-xl border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Cpu className="w-5 h-5 text-amber-500 shrink-0" />
                <h3 className="font-bold text-white text-md">Tools & Lab Platforms</h3>
              </div>
              <ul className="space-y-3">
                {[
                  { name: "Jupyter Notebook", lvl: "95%" },
                  { name: "Google Colab", lvl: "90%" },
                  { name: "Git & VS Code", lvl: "85%" },
                  { name: "MS Excel & PowerPoint", lvl: "90%" }
                ].map((item, idx) => (
                  <li key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono text-slate-300">
                      <span>{item.name}</span>
                      <span className="text-amber-500">{item.lvl}</span>
                    </div>
                    <div className="h-1 bg-slate-950 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: item.lvl }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

          </div>

        </div>
      </section>

      {/* Chronological Career Journey Section */}
      <section className="py-16 px-4 sm:px-8 bg-slate-900/20 border-t border-slate-900">
        <div className="max-w-4xl mx-auto">
          
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="h-[1px] w-6 bg-emerald-500" />
              <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">Educational Journey</span>
              <div className="h-[1px] w-6 bg-emerald-500" />
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Academic Timeline</h2>
          </div>

          <div className="relative border-l border-slate-800 ml-4 md:ml-32 space-y-10 py-2">
            
            {educationData.map((edu, idx) => (
              <div key={idx} className="relative pl-6 md:pl-8 group">
                
                {/* Circle marker timeline */}
                <div className="absolute -left-[9px] top-1.5 w-4.5 h-4.5 rounded-full bg-slate-950 border-2 border-emerald-400 group-hover:scale-110 group-hover:bg-emerald-400 transition-all z-10" />

                {/* Left period column for medium screens */}
                <span className="hidden md:block absolute -left-36 top-1.5 text-right w-28 text-xs font-mono text-slate-400 uppercase tracking-wider">
                  {edu.period}
                </span>

                <div className="bg-slate-900/65 p-6 rounded-xl border border-slate-850 space-y-3 shadow-sm group-hover:border-slate-800 transition-all">
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-850 pb-2.5">
                    <div>
                      <h3 className="font-bold text-white text-base md:text-lg">
                        {edu.degree}
                      </h3>
                      <p className="text-emerald-400 font-medium text-xs sm:text-sm">
                        {edu.institution}
                      </p>
                    </div>

                    <span className="block md:hidden text-xs font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-850 self-start">
                      {edu.period}
                    </span>
                  </div>

                  <p className="text-indigo-300 text-xs font-mono font-bold bg-indigo-500/10 px-2 py-1 rounded inline-block">
                    {edu.grade}
                  </p>

                  <p className="text-slate-300 text-sm leading-relaxed">
                    {edu.details}
                  </p>

                </div>

              </div>
            ))}

          </div>

        </div>
      </section>

      {/* Interactive AI Assistant Area */}
      <section id="ai-assistant" className="py-16 px-4 sm:px-8 bg-slate-950">
        <div className="max-w-4xl mx-auto space-y-8">
          
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 text-xs font-mono px-3 py-1 rounded-full border border-emerald-500/20 mb-3">
              <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>Full-Stack AI Engine Live</span>
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Screen with Career AI Assistant
            </h2>
            <p className="text-sm text-slate-400 mt-2 max-w-xl mx-auto leading-relaxed">
              Have specific interview screening questions? Want to know if Ramana has experience in Python, Java, or SQL? Use this live agent conversation!
            </p>
          </div>

          {/* AI Chat Console Box */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-xl overflow-hidden flex flex-col min-h-[460px]">
            
            {/* Chat header panel */}
            <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/35 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <span className="block text-sm font-bold text-white">Gemini Screening Agent</span>
                  <p className="text-[10px] text-emerald-400 font-mono tracking-wider uppercase">
                    Model: gemini-3.5-flash
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-2 relative flex h-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] font-mono text-slate-400">STATUS READY</span>
              </div>
            </div>

            {/* Chat Messages Frame */}
            <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[340px] min-h-[260px] bg-slate-950/20">
              {chatMessages.map((msg, index) => (
                <div 
                  key={index} 
                  className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs border shrink-0 ${
                    msg.role === 'user'
                      ? 'bg-slate-800 border-slate-700 text-slate-200'
                      : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                  }`}>
                    {msg.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Brain className="w-3.5 h-3.5" />}
                  </div>

                  <div className={`p-4 rounded-xl space-y-1 text-sm shadow-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-gradient-to-tr from-emerald-600/90 to-teal-600/95 text-slate-950 font-medium'
                      : 'bg-slate-900 border border-slate-850 text-slate-350'
                  }`}>
                    <p className="whitespace-pre-line text-xs font-sans">
                      {msg.content}
                    </p>
                    <span className={`block text-[9px] text-right ${msg.role === 'user' ? 'text-slate-900/70' : 'text-slate-500'}`}>
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-3 max-w-[85%] mr-auto items-center">
                  <div className="w-7 h-7 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-xs text-emerald-400 shrink-0">
                    <Brain className="w-3.5 h-3.5 animate-pulse" />
                  </div>
                  <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl flex items-center gap-1.5 shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce duration-1000" />
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce delay-150 duration-1000" />
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce delay-300 duration-1000" />
                  </div>
                </div>
              )}

              {chatError && (
                <div className="p-3 bg-red-950/20 border border-red-900/50 rounded-lg text-xs font-mono text-red-400">
                  {chatError}
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Quick Suggestions Chips */}
            <div className="p-4 bg-slate-950/90 border-t border-slate-900 flex flex-wrap gap-1.5">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest my-auto mr-1.5 flex select-none">
                SUGGESTED FILTERS:
              </span>
              {suggestions.map((sug, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setUserInput(sug);
                    handleSendMessage(sug);
                  }}
                  disabled={isTyping}
                  className="text-[11px] font-medium bg-slate-900 hover:bg-slate-850 text-slate-350 hover:text-emerald-400 px-3 py-1 rounded-md border border-slate-800 transition-colors cursor-pointer select-none disabled:opacity-50"
                  id={`ai_sug_chip_${i}`}
                >
                  {sug}
                </button>
              ))}
            </div>

            {/* Input area */}
            <div className="p-4 bg-slate-900 border-t border-slate-800 flex gap-2">
              <input 
                type="text"
                placeholder="Ask Ramana's career AI (e.g., 'What programming languages does he use?')..."
                value={userInput}
                onChange={e => setUserInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSendMessage(userInput)}
                disabled={isTyping}
                className="flex-1 bg-slate-950 text-slate-100 rounded-lg border border-slate-850 hover:border-slate-800 focus:border-emerald-500/80 focus:outline-none px-4 py-2.5 text-xs font-sans transition-colors disabled:opacity-50"
                id="ai-user-prompt-input"
              />
              <button 
                onClick={() => handleSendMessage(userInput)}
                disabled={isTyping || !userInput.trim()}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 rounded-lg flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/5 cursor-pointer transition-all active:scale-[0.98] disabled:opacity-50"
                id="ai-send-prompt-btn"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>
      </section>

      {/* Recruiter Contact Form & Guestbook Feed */}
      <section className="py-16 px-4 sm:px-8 bg-slate-900/30 border-t border-slate-900">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12">
          
          {/* Guestbook Form Column */}
          <div className="lg:w-1/2 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="h-[1px] w-6 bg-emerald-500" />
                <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">Active Pipeline</span>
              </div>
              <h2 className="text-3xl font-extrabold text-white tracking-tight">Leave a Message</h2>
              <p className="text-sm text-slate-450 text-slate-400 mt-2 leading-relaxed">
                Connect directly or leave a greeting in the localized secure recruiter sandbox. Feel free to evaluate standard state controls by publishing feedback which persists right into browser localstorage context!
              </p>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 bg-slate-900/60 p-6 rounded-xl border border-slate-800">
              {formSuccess && (
                <div className="p-3 bg-emerald-900/15 border border-emerald-700/30 rounded-lg text-xs font-mono text-emerald-400 flex items-center gap-2 animate-fadeIn">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  Your message was stored successfully in local history database!
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="form_name" className="text-[10px] font-mono text-slate-400">NAME *</label>
                  <input 
                    type="text" 
                    id="form_name"
                    required
                    value={contactName}
                    onChange={e => setContactName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full bg-slate-950 rounded-lg border border-slate-850 px-3.5 py-2.5 text-xs focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="form_company" className="text-[10px] font-mono text-slate-400">COMPANY / FIRM</label>
                  <input 
                    type="text" 
                    id="form_company"
                    value={contactCompany}
                    onChange={e => setContactCompany(e.target.value)}
                    placeholder="Nexus Recruiting"
                    className="w-full bg-slate-950 rounded-lg border border-slate-850 px-3.5 py-2.5 text-xs focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="form_text" className="text-[10px] font-mono text-slate-400">MESSAGE *</label>
                <textarea 
                  id="form_text"
                  required
                  rows={4}
                  value={contactText}
                  onChange={e => setContactText(e.target.value)}
                  placeholder="Tell me about your job opportunities, freelance contract offerings, or provide general aesthetic feedback..."
                  className="w-full bg-slate-950 rounded-lg border border-slate-850 px-3.5 py-2.5 text-xs focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <button 
                type="submit"
                disabled={!contactName.trim() || !contactText.trim()}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-emerald-500/5 transition-all text-sm disabled:opacity-50"
                id="submit_message_btn"
              >
                <span>Save Local Message Entry</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Guestbook Entries Column */}
          <div className="lg:w-1/2 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-white text-lg">Local Feed History</h3>
              </div>
              
              {guestbookEntries.length > 0 && (
                <button 
                  onClick={clearGuestbook}
                  className="text-slate-500 hover:text-red-400 transition-colors text-xs font-mono flex items-center gap-1 bg-slate-900 border border-slate-850 px-2 py-1 rounded"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear History</span>
                </button>
              )}
            </div>

            <div className="space-y-4 max-h-[440px] overflow-y-auto pr-2">
              {guestbookEntries.length === 0 ? (
                <div className="p-8 text-center bg-slate-900/40 rounded-xl border border-slate-800 text-slate-500 text-sm font-mono leading-relaxed">
                  No published log history recorded in local storage dataset. Become the first log!
                </div>
              ) : (
                guestbookEntries.map((ent, i) => (
                  <div key={i} className="bg-slate-900/40 p-5 rounded-xl border border-slate-850 hover:border-slate-800 transition-all space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-slate-850/80 pb-2">
                      <div>
                        <span className="font-bold text-slate-250 text-sm text-white">
                          {ent.name}
                        </span>
                        <span className="mx-2 text-slate-700 text-xs">|</span>
                        <span className="text-emerald-400 text-xs font-mono">
                          {ent.company}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">
                        {ent.timestamp}
                      </span>
                    </div>

                    <p className="text-slate-300 text-xs font-sans leading-relaxed">
                      "{ent.text}"
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </section>

      {/* Global Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-10 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          
          <div className="space-y-1.5 text-center md:text-left">
            <span className="font-bold text-white text-sm">Ramana Annamalai B</span>
            <p className="text-xs text-slate-500 font-mono">
              Designed with precision — Powered by Gemini 1.5 & Node Fullstack
            </p>
          </div>

          <div className="flex items-center gap-4.5">
            <a 
              href="https://github.com/ramanaannamalai" 
              target="_blank" 
              className="w-10 h-10 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-850 flex items-center justify-center transition-all cursor-pointer active:scale-95"
              title="GitHub Profile"
            >
              <Github className="w-5 h-5" />
            </a>
            <a 
              href="https://linkedin.com" 
              target="_blank" 
              className="w-10 h-10 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-850 flex items-center justify-center transition-all cursor-pointer active:scale-95"
              title="LinkedIn Profile"
            >
              <Linkedin className="w-5 h-5" />
            </a>
            <a 
              href="mailto:ramanaannamalai2006@gmail.com" 
              className="w-10 h-10 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-850 flex items-center justify-center transition-all cursor-pointer active:scale-95"
              title="Send Direct Email"
            >
              <Mail className="w-5 h-5" />
            </a>
          </div>

          <p className="text-[11px] text-slate-600 font-mono text-center md:text-right">
            © 2026 UTC. All Rights Reserved. Sandbox environment v1.0.0
          </p>

        </div>
      </footer>

    </div>
  );
}
