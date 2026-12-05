import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Brain, Code, Search, Check, PenTool, Globe, Image as ImageIcon, Sparkles, Menu, X, Terminal, Code2, BookOpen, User } from 'lucide-react';
import SEO from '../components/SEO';
import Footer from '../components/layout/Footer';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Navigation links (desktop + mobile dono ke liye)
  const navLinks = [
    { to: '/home', label: 'Home' },
    { to: '/blog', label: 'Blog' },
    { to: '/pricing', label: 'Pricing' },
    { to: '/contact', label: 'Contact' },
    { to: '/tools/python-error-fixer', label: 'Python Fixer' },
    { to: '/tools/regex-generator', label: 'Regex' },
    { to: '/tools/code-explainer', label: 'Explainer' },
  ];

  // Free tools cards
  const freeTools = [
    {
      to: '/tools/python-error-fixer',
      icon: Terminal,
      iconBg: 'bg-red-50 dark:bg-red-900/30',
      iconBgHover: 'group-hover:bg-red-100 dark:group-hover:bg-red-900/50',
      iconColor: 'text-red-600',
      borderHover: 'hover:border-red-300 dark:hover:border-red-700',
      title: 'Python Error Fixer',
      desc: 'Paste any Python traceback and get an AI-suggested fix in seconds.',
      cta: 'Fix an error',
      ctaColor: 'text-red-600',
    },
    {
      to: '/tools/regex-generator',
      icon: Code2,
      iconBg: 'bg-blue-50 dark:bg-blue-900/30',
      iconBgHover: 'group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50',
      iconColor: 'text-blue-600',
      borderHover: 'hover:border-blue-300 dark:hover:border-blue-700',
      title: 'AI Regex Generator',
      desc: 'Describe what you want to match in plain English and get a regex pattern.',
      cta: 'Generate regex',
      ctaColor: 'text-blue-600',
    },
    {
      to: '/tools/code-explainer',
      icon: BookOpen,
      iconBg: 'bg-purple-50 dark:bg-purple-900/30',
      iconBgHover: 'group-hover:bg-purple-100 dark:group-hover:bg-purple-900/50',
      iconColor: 'text-purple-600',
      borderHover: 'hover:border-purple-300 dark:hover:border-purple-700',
      title: 'AI Code Explainer',
      desc: 'Paste any code and get a line-by-line explanation with bug checks.',
      cta: 'Explain code',
      ctaColor: 'text-purple-600',
    },
  ];

  // Expanded skills

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is MonsterX AI?',
        acceptedAnswer: { '@type': 'Answer', text: 'MonsterX AI is an advanced AI assistant with persistent memory, a coding agent, and tools for debugging Python errors and generating regex.' }
      },
      {
        '@type': 'Question',
        name: 'Is MonsterX AI free to use?',
        acceptedAnswer: { '@type': 'Answer', text: 'Yes, MonsterX AI offers a free tier with 30 messages per day. No credit card is required.' }
      },
      {
        '@type': 'Question',
        name: 'How is this different from ChatGPT?',
        acceptedAnswer: { '@type': 'Answer', text: 'MonsterX AI has persistent memory across conversations, meaning it remembers your project context. ChatGPT forgets unless you re-paste context.' }
      }
    ]
  };

  const skills = [
    {
      icon: Brain,
      title: 'Real AI Memory',
      desc: 'Remembers your name, projects, code, and context across every chat — not just the last conversation.',
    },
    {
      icon: Code,
      title: 'Coding Agent',
      desc: 'Writes, debugs, and explains code in Python, JavaScript, React, and more. With syntax highlighting and one-click copy.',
    },
    {
      icon: PenTool,
      title: 'Writing & Content',
      desc: 'Drafts emails, blogs, and social posts. Edits for tone, grammar, and clarity in seconds.',
    },
    {
      icon: Globe,
      title: 'Web Design & Dev',
      desc: 'Generates HTML, CSS, and Tailwind layouts. Prototypes UIs and fixes responsive design bugs.',
    },
    {
      icon: Search,
      title: 'Deep Research',
      desc: 'Multi-source search for complex questions. Get thorough answers and summaries, not just links.',
    },
    {
      icon: ImageIcon,
      title: 'Image Vision',
      desc: 'Upload screenshots, charts, or photos. The AI analyzes them and answers questions about what it sees.',
    },
  ];

  return (
    <>
      <SEO
        title="MonsterX AI — Advanced AI Chat, Coding & Writing Assistant"
        description="MonsterX AI is a free AI assistant with real memory, coding agent, web design, writing, and image vision. Built by an indie developer. No credit card required."
        canonical="https://www.xoneai.in/home"
        keywords="AI chat, coding agent, AI memory, free AI, MonsterX AI, Xone AI, AI writing, web design AI"
        schema={faqSchema}
      />

      <div className="h-screen overflow-y-auto bg-white dark:bg-slate-950">
        {/* Header */}
        <header className="border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link to="/home" className="flex items-center gap-2.5">
              <img src="/favicon-192.png" alt="MonsterX AI - Advanced AI Chat Assistant Logo" className="w-9 h-9 rounded-lg" />
              <div>
                <div className="font-bold text-slate-900 dark:text-white text-sm leading-tight">MonsterX AI</div>
                <div className="text-xs text-slate-500 leading-tight">by Xone AI</div>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-6 text-sm">
              {navLinks.map((link, i) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-slate-700 dark:text-slate-300 hover:text-emerald-600 transition ${i === 0 ? 'font-medium' : ''}`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-3">
              {/* Desktop Login (Only Login) */}
              <Link to="/login" className="hidden md:block text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-emerald-600 transition px-2 py-2">
                Log in
              </Link>
              
              <button
                onClick={() => navigate('/chat')}
                className="hidden md:block bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-100 transition"
              >
                Open Chat
              </button>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition text-slate-700 dark:text-slate-300"
                aria-label="Open mobile menu"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {/* Mobile dropdown menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
              <nav className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg transition"
                  >
                    {link.label}
                  </Link>
                ))}
                
                {/* Mobile Login/Open Chat Actions */}
                <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
                  <button
                    onClick={() => { setMobileMenuOpen(false); navigate('/chat'); }}
                    className="w-full text-center py-2.5 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition"
                  >
                    Open Chat
                  </button>
                  <Link 
                    to="/login" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 transition"
                  >
                    Log in
                  </Link>
                </div>
              </nav>
            </div>
          )}
        </header>

        {/* Hero — Split layout, CSS mockup, no gradients */}
        <section className="max-w-6xl mx-auto px-6 py-12 md:py-20">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            {/* Left: Text */}
            <div>
              <div className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xs font-medium px-3 py-1 rounded-full mb-5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                Free · No credit card
              </div>

              <h1 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4 leading-tight tracking-tight">
                Your AI that actually remembers you.
              </h1>

              <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 mb-7 leading-relaxed">
                Chat, write, code, design, and research — with persistent memory across every conversation. Built for serious work, free to start.
              </p>

              <div className="flex flex-wrap gap-3 mb-6">
                <button
                  onClick={() => navigate('/chat')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-medium text-sm transition flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                >
                  Start Chatting Free <ArrowRight size={16} />
                </button>
                <button
                  onClick={() => navigate('/pricing')}
                  className="border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 px-6 py-3 rounded-lg font-medium text-sm hover:bg-slate-50 dark:hover:bg-slate-900 transition"
                >
                  View Pricing
                </button>
              </div>

              <div className="flex flex-wrap gap-5 text-sm text-slate-500 font-medium">
                <span className="flex items-center gap-1.5"><Check size={16} className="text-emerald-600" /> 30 messages/day free</span>
                <span className="flex items-center gap-1.5"><Check size={16} className="text-emerald-600" /> Sign up in 10 seconds</span>
              </div>
            </div>

            {/* Right: Premium CSS Mockup */}
            <div className="relative" style={{ contentVisibility: "auto", containIntrinsicSize: "300px" }}>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl bg-white dark:bg-slate-900">
                <div className="bg-slate-50 dark:bg-slate-800/80 px-4 py-3 flex items-center gap-2 border-b border-slate-200 dark:border-slate-700">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                  <span className="ml-2 text-xs font-medium text-slate-500">MonsterX AI</span>
                </div>
                <div className="p-6 space-y-5">
                  {/* User Message */}
                  <div className="flex justify-end">
                    <div className="bg-emerald-600 text-white text-sm px-4 py-2.5 rounded-2xl rounded-tr-sm max-w-[85%] shadow-sm">
                      Build a responsive navbar in React with Tailwind
                    </div>
                  </div>
                  {/* AI Message */}
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center flex-shrink-0">
                      <Sparkles size={16} className="text-emerald-600" />
                    </div>
                    <div className="space-y-3 flex-1">
                      <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                        Here is a clean, mobile-friendly navbar component:
                      </p>
                      <div className="bg-[#1e1e1e] rounded-lg overflow-hidden border border-slate-700">
                        <div className="flex items-center justify-between px-3 py-2 bg-[#2d2d2d] border-b border-slate-700">
                          <span className="text-xs text-slate-400 font-mono">Navbar.tsx</span>
                          <span className="text-[10px] text-slate-500">Copy</span>
                        </div>
                        <pre className="p-3 text-xs font-mono text-emerald-300 overflow-x-auto">
{`export default function Navbar() {
  return (
    <nav className="flex items-center justify-between p-4">
      <div className="text-xl font-bold">Logo</div>
      <div className="hidden md:flex gap-4">
        <a href="#">Home</a>
        <a href="#">About</a>
      </div>
    </nav>
  )
}`}
                        </pre>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Founder story */}
        <section className="border-y border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
          <div className="max-w-4xl mx-auto px-6 py-10 md:py-14">
            <div className="flex flex-col md:flex-row items-start gap-6">
              <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0">
                <User size={28} className="text-emerald-600" />
              </div>
              <div>
                <h2 className="text-lg md:text-xl font-semibold text-slate-900 dark:text-white mb-2">
                  Built by an independent developer, not a corporation
                </h2>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  I'm Samrat, a solo developer from India. I was tired of paying $20/month for AI tools
                  that forget everything after each chat. So I built my own — with real memory, honest pricing,
                  and no "unlimited then locked out" tricks. It's early days, and I'm building this in public.
                  Your feedback shapes what comes next.
                </p>
                <a
                  href="mailto:hackersamrat29@gmail.com"
                  className="inline-block mt-3 text-sm font-medium text-emerald-600 hover:text-emerald-700"
                >
                  Say hi → hackersamrat29@gmail.com
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Skills Grid — 6 skills */}
        <section className="max-w-6xl mx-auto px-6 py-16 md:py-24">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-3">
              Everything you need in one place
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-lg">
              No more switching between ChatGPT, Claude, and specialized tools. MonsterX AI handles it all.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {skills.map((f, i) => (
              <div key={i} className="border border-slate-200 dark:border-slate-800 rounded-xl p-6 hover:border-emerald-300 dark:hover:border-emerald-700 transition group">
                <div className="w-12 h-12 rounded-lg bg-slate-50 dark:bg-slate-800/80 flex items-center justify-center mb-5 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/30 transition">
                  <f.icon size={24} className="text-slate-700 dark:text-slate-300 group-hover:text-emerald-600 transition" />
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-2 text-lg">{f.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Free AI Tools — 3 cards */}
        <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
          <div className="max-w-6xl mx-auto px-6 py-16 md:py-20">
            <div className="text-center mb-10 max-w-2xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-3">
                Free AI Tools
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-lg">
                Try our free tools. No login required.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {freeTools.map((tool) => (
                <Link
                  key={tool.to}
                  to={tool.to}
                  className={`group border border-slate-200 dark:border-slate-800 rounded-2xl p-6 bg-white dark:bg-slate-900 transition hover:shadow-lg ${tool.borderHover}`}
                >
                  <div className={`w-12 h-12 rounded-lg ${tool.iconBg} ${tool.iconBgHover} flex items-center justify-center mb-4 transition`}>
                    <tool.icon size={24} className={tool.iconColor} />
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white mb-2 text-lg">{tool.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-5 leading-relaxed">{tool.desc}</p>
                  <span className={`text-sm font-semibold inline-flex items-center gap-1 group-hover:gap-2 transition-all ${tool.ctaColor}`}>
                    {tool.cta} <ArrowRight size={14} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Internal Linking to Comparison Pages */}
        <section className="max-w-6xl mx-auto px-6 py-8">
          <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center">
            <p className="text-slate-700 dark:text-slate-300 mb-3 text-sm">
              Wondering how MonsterX AI compares to ChatGPT or other tools?
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/compare/monsterx-vs-chatgpt" className="inline-flex items-center gap-2 text-emerald-600 font-semibold hover:underline text-sm">
                Read the MonsterX vs ChatGPT comparison →
              </Link>
              <Link to="/alternatives/chatgpt" className="inline-flex items-center gap-2 text-emerald-600 font-semibold hover:underline text-sm">
                View the best ChatGPT alternatives →
              </Link>
            </div>
          </div>
        </section>

        {/* Pricing preview */}
        <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
          <div className="max-w-6xl mx-auto px-6 py-16 md:py-20">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-4">
                  Start free. Upgrade when we launch.
                </h2>
                <p className="text-slate-600 dark:text-slate-400 mb-6 leading-relaxed text-lg">
                  30 messages per day, no credit card. Premium plans (Starter, Pro, Ultra) are coming soon —
                  with access to DeepSeek, Gemini, and Claude. Join the waitlist and be first to know.
                </p>
                <button
                  onClick={() => navigate('/pricing')}
                  className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-100 transition flex items-center gap-2 inline-flex"
                >
                  Explore Plans <ArrowRight size={16} />
                </button>
              </div>
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-8 bg-white dark:bg-slate-900 shadow-xl shadow-slate-200/20 dark:shadow-none">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="text-sm font-medium text-slate-500 mb-1">Free Tier</div>
                    <div className="text-4xl font-extrabold text-slate-900 dark:text-white">$0</div>
                  </div>
                  <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide">
                    Active
                  </span>
                </div>
                <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
                  <li className="flex items-center gap-3"><Check size={18} className="text-emerald-600 flex-shrink-0" /> 30 messages per day</li>
                  <li className="flex items-center gap-3"><Check size={18} className="text-emerald-600 flex-shrink-0" /> Real AI memory</li>
                  <li className="flex items-center gap-3"><Check size={18} className="text-emerald-600 flex-shrink-0" /> Coding & writing agent</li>
                  <li className="flex items-center gap-3"><Check size={18} className="text-emerald-600 flex-shrink-0" /> Image vision analysis</li>
                  <li className="flex items-center gap-3"><Check size={18} className="text-emerald-600 flex-shrink-0" /> No credit card needed</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-3xl mx-auto px-6 py-16 md:py-20">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white text-center mb-10">
              Common questions
            </h2>
            <div className="space-y-4">
              {[
                {
                  q: 'Is it really free?',
                  a: 'Yes — 30 messages per day, forever. No credit card, no trial period. Premium plans will launch later for power users who need more.',
                },
                {
                  q: 'How is this different from ChatGPT?',
                  a: 'MonsterX has persistent memory across every conversation (ChatGPT forgets unless you re-paste context). Plus it is built by an indie team, not a $100B company — so we can be honest about limits.',
                },
                {
                  q: 'Do you store my chats?',
                  a: 'Chats are stored securely in your account so you can return to them. We never train models on your data, and we do not share it with third parties. Read our Privacy Policy for details.',
                },
              ].map((faq, i) => (
                <details
                  key={i}
                  className="group border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900"
                >
                  <summary className="cursor-pointer px-6 py-5 font-medium text-slate-900 dark:text-white flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                    {faq.q}
                    <span className="text-slate-400 text-xl group-open:rotate-45 transition">+</span>
                  </summary>
                  <div className="px-6 pb-5 text-slate-600 dark:text-slate-400 leading-relaxed">
                    {faq.a}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Simple CTA */}
        <section className="border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-3xl mx-auto px-6 py-16 md:py-20 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Ready to try it?
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-8 text-lg">
              30 free messages per day. No credit card required.
            </p>
            <button
              onClick={() => navigate('/chat')}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl font-medium transition inline-flex items-center gap-2 shadow-lg shadow-emerald-600/20 text-lg"
            >
              Start Chatting Free <ArrowRight size={20} />
            </button>
          </div>
        </section>


        {/* Long-form SEO Content to fix Low Word Count */}
        <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <div className="max-w-4xl mx-auto px-6 py-16 md:py-20">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-6 text-center">
              The Complete AI Workspace for Modern Developers
            </h2>
            <div className="space-y-6 text-slate-600 dark:text-slate-400 leading-relaxed text-lg">
              <p>
                In today's fast-paced development environment, developers are constantly switching between multiple tools. You might use <a href="https://chatgpt.com" target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">ChatGPT</a> for brainstorming, a code editor for writing, and <a href="https://stackoverflow.com" target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">Stack Overflow</a> for debugging. MonsterX AI was built to eliminate this context-switching. 
              </p>
              <p>
                Whether you are working with <a href="https://docs.python.org/3/" target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">Python</a>, <a href="https://react.dev" target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">React</a>, or building complex databases, our AI understands your tech stack. Unlike traditional chatbots that treat every conversation as a blank slate, MonsterX AI utilizes a persistent memory layer. This means it remembers your coding style, your past errors, and your project architecture.
              </p>
              <p>
                We also understand that sometimes you don't want to sign up for a full account just to get a quick answer. That is why we built standalone, free tools. If you are dealing with a Python traceback, our <strong>Python Error Fixer</strong> can read the stack trace and suggest a working fix. If you need to validate data, our <strong>AI Regex Generator</strong> translates plain English into complex regular expressions.
              </p>
              <p>
                By combining a powerful conversational AI with dedicated developer utilities, we aim to create a central hub for your daily engineering tasks. And the best part? The core features are completely free.
              </p>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default Home;
