import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Server, ArrowRight, BookOpen } from 'lucide-react';
import SEO from '../components/SEO';
import Footer from '../components/layout/Footer';
import { nodejsErrors } from '../data/nodejsErrors';

const NodejsErrorsHub: React.FC = () => {
  const navigate = useNavigate();

  return (
    <>
      <SEO
        title="All Node.js Errors — Server, Memory & Async Fixes"
        description="Browse our complete list of Node.js errors. Fix EADDRINUSE, UnhandledPromiseRejection, ERR_HTTP_HEADERS_SENT, heap out of memory and ECONNREFUSED with AI-powered solutions."
        canonical="https://www.xoneai.in/nodejs-errors"
      />

      <div className="h-screen overflow-y-auto bg-slate-50 dark:bg-slate-950">
        <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="max-w-4xl mx-auto px-6 py-4">
            <button onClick={() => navigate('/home')} className="text-slate-700 dark:text-slate-300 hover:text-emerald-600 transition font-medium text-sm flex items-center gap-2">
              <ArrowLeft size={16} /> Back to Home
            </button>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-16">
          <div className="text-center mb-12">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Server className="text-red-600" size={32} />
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
              Node.js Error Solutions
            </h1>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              A complete library of common Node.js errors. Click on any error to see the cause, the fix, and real working examples.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {nodejsErrors.map((error) => (
              <button
                key={error.slug}
                onClick={() => navigate('/nodejs-errors/' + error.slug)}
                className="group flex flex-col text-left p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-emerald-300 dark:hover:border-emerald-700 hover:shadow-md transition"
              >
                <div className="flex items-start gap-3 mb-2">
                  <BookOpen size={18} className="text-red-500 mt-1 flex-shrink-0" />
                  <h2 className="font-semibold text-slate-900 dark:text-white group-hover:text-emerald-600 transition">
                    {error.title}
                  </h2>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">
                  {error.shortAnswer}
                </p>
                <span className="mt-auto text-sm font-medium text-emerald-600 flex items-center gap-1 group-hover:gap-2 transition-all">
                  View Solution <ArrowRight size={14} />
                </span>
              </button>
            ))}
          </div>

          <div className="mt-12 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
              Have a different Node.js error? Paste it into MonsterX AI chat.
            </p>
            <button onClick={() => navigate('/chat')} className="bg-emerald-600 text-white px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-emerald-700 transition">
              Open AI Chat
            </button>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default NodejsErrorsHub;
