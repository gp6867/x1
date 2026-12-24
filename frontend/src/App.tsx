import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { trackPageView } from './utils/analytics';

// Core Pages (Load immediately because they are landing pages)
import Home from './pages/Home';

// Lazy Loaded Pages (Load only when user goes to these routes)
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const Chat = lazy(() => import('./pages/chat/Chat'));
const ChatNew = lazy(() => import('./pages/chat/ChatNew'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Contact = lazy(() => import('./pages/Contact'));
const Privacy = lazy(() => import('./pages/Privacy'));
const About = lazy(() => import('./pages/About'));
const Terms = lazy(() => import('./pages/Terms'));
const CompareChatGPT = lazy(() => import('./pages/CompareChatGPT'));
const ChatGPTAlternative = lazy(() => import('./pages/ChatGPTAlternative'));
const PillarGuide = lazy(() => import('./pages/PillarGuide'));
const ToolPythonFixer = lazy(() => import('./pages/ToolPythonFixer'));
const ToolRegexGenerator = lazy(() => import('./pages/ToolRegexGenerator'));
const ToolCodeExplainer = lazy(() => import('./pages/ToolCodeExplainer'));
const PythonErrorPage = lazy(() => import('./pages/PythonErrorPage'));
const PythonErrorsHub = lazy(() => import('./pages/PythonErrorsHub'));
const NodejsErrorsHub = lazy(() => import('./pages/NodejsErrorsHub'));
const PhpErrorsHub = lazy(() => import('./pages/PhpErrorsHub'));
const LinuxErrorsHub = lazy(() => import('./pages/LinuxErrorsHub'));
const JavaErrorsHub = lazy(() => import('./pages/JavaErrorsHub'));
const JavaErrorPage = lazy(() => import('./pages/JavaErrorPage'));
const LinuxErrorPage = lazy(() => import('./pages/LinuxErrorPage'));
const PhpErrorPage = lazy(() => import('./pages/PhpErrorPage'));
const NodejsErrorPage = lazy(() => import('./pages/NodejsErrorPage'));
const ReactErrorsHub = lazy(() => import('./pages/ReactErrorsHub'));
const ReactErrorPage = lazy(() => import('./pages/ReactErrorPage'));
const SqlErrorsHub = lazy(() => import('./pages/SqlErrorsHub'));
const SqlErrorPage = lazy(() => import('./pages/SqlErrorPage'));
const JsErrorPage = lazy(() => import('./pages/JsErrorPage'));
const RegexExamplePage = lazy(() => import('./pages/RegexExamplePage'));
const RegexExamplesHub = lazy(() => import('./pages/RegexExamplesHub'));
const ErrorFixerPage = lazy(() => import('./pages/ErrorFixerPage'));
const Settings = lazy(() => import('./pages/settings/Settings'));
const OAuthCallback = lazy(() => import('./pages/oauth/Callback'));

// ❌ AI VIDEO AND IMAGES (COMMENTED OUT - Re-enable when needed)
// const AIVideo = lazy(() => import('./pages/ai/AIVideo'));
// const AIImages = lazy(() => import('./pages/ai/AIImages'));

import './App.css';

function PageViewTracker() {
  const location = useLocation();
  useEffect(() => {
    trackPageView(location.pathname + location.search);
  }, [location]);
  return null;
}

const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950">
    <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

function App() {
  return (
    <Router>
      <PageViewTracker />
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/" element={<Navigate to="/chat" replace />} />
          <Route path="/home" element={<Home />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/about" element={<About />} />
          <Route path="/terms" element={<Terms />} />
          
          <Route path="/compare/monsterx-vs-chatgpt" element={<CompareChatGPT />} />
          <Route path="/alternatives/chatgpt" element={<ChatGPTAlternative />} />
          <Route path="/guides/ai-coding-assistants" element={<PillarGuide />} />
          <Route path="/tools/python-error-fixer" element={<ToolPythonFixer />} />
          <Route path="/tools/regex-generator" element={<ToolRegexGenerator />} />
          <Route path="/tools/code-explainer" element={<ToolCodeExplainer />} />
          <Route path="/python-errors" element={<PythonErrorsHub />} />
          <Route path="/python-errors/:slug" element={<PythonErrorPage />} />
          <Route path="/nodejs-errors" element={<NodejsErrorsHub />} />
          <Route path="/nodejs-errors/:slug" element={<NodejsErrorPage />} />
          <Route path="/php-errors" element={<PhpErrorsHub />} />
          <Route path="/php-errors/:slug" element={<PhpErrorPage />} />
          <Route path="/linux-errors" element={<LinuxErrorsHub />} />
          <Route path="/linux-errors/:slug" element={<LinuxErrorPage />} />
          <Route path="/java-errors" element={<JavaErrorsHub />} />
          <Route path="/java-errors/:slug" element={<JavaErrorPage />} />
          <Route path="/react-errors" element={<ReactErrorsHub />} />
          <Route path="/react-errors/:slug" element={<ReactErrorPage />} />
          <Route path="/sql-errors" element={<SqlErrorsHub />} />
          <Route path="/sql-errors/:slug" element={<SqlErrorPage />} />
          <Route path="/js-errors/:slug" element={<JsErrorPage />} />
          <Route path="/regex-examples" element={<RegexExamplesHub />} />
          <Route path="/regex-examples/:slug" element={<RegexExamplePage />} />
          <Route path="/fix/:errorSlug" element={<ErrorFixerPage />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/oauth-callback" element={<OAuthCallback />} />
          
          <Route path="/chat" element={<Chat />} />
          <Route path="/chat/:id" element={<Chat />} />
          <Route path="/chat/new" element={<ChatNew />} />
          <Route path="/settings" element={<Settings />} />
          
          {/* ❌ AI VIDEO AND IMAGES ROUTES (COMMENTED OUT - Re-enable when needed) */}
          {/* <Route path="/ai-video" element={<AIVideo />} /> */}
          {/* <Route path="/ai-images" element={<AIImages />} /> */}

          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
