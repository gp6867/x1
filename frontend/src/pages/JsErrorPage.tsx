import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, ArrowRight, Loader, Shield } from 'lucide-react';
import SEO from '../components/SEO';
import Footer from '../components/layout/Footer';
import axios from 'axios';
import { jsErrors } from '../data/jsErrors';
import InlineErrorFixer from '../components/InlineErrorFixer';
import SelectorTester from '../components/SelectorTester';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const JsErrorPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const error = jsErrors.find(e => e.slug === slug);

  if (!error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Error page not found</h1>
          <button onClick={() => navigate('/tools/code-explainer')} className="text-emerald-600 hover:underline">
            ← Go to Code Explainer
          </button>
        </div>
      </div>
    );
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: error.faqs.map(faq => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a }
    }))
  };

  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: error.title,
    description: error.shortAnswer,
    step: error.steps.map((s, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      text: s
    }))
  };

  return (
    <>
      <SEO
        title={error.metaTitle}
        description={error.metaDescription}
        canonical={`https://www.xoneai.in/js-errors/${error.slug}`}
        type="article"
        schema={[faqSchema, howToSchema]}
      />

      <div className="h-screen overflow-y-auto bg-slate-50 dark:bg-slate-950">
        <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <button onClick={() => navigate('/tools/code-explainer')} className="text-slate-700 dark:text-slate-300 hover:text-emerald-600 transition font-medium text-sm flex items-center gap-2">
              <ArrowLeft size={16} /> Code Explainer
            </button>
            <button onClick={() => navigate('/chat')} className="text-sm font-semibold text-emerald-600 hover:text-emerald-700">
              Try MonsterX AI →
            </button>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-6 py-12">
          <nav className="mb-6 text-xs text-slate-500 dark:text-slate-500">
            <span>Home</span> / <span>JS Errors</span> / <span className="text-slate-900 dark:text-white">{error.title.split(':')[0]}</span>
          </nav>

          <div className="mb-8">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 uppercase mb-3">
              <AlertTriangle size={14} /> JavaScript Error
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-4 leading-tight">
              {error.title}
            </h1>
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-500 mb-4">
              <span>By <strong className="text-slate-700 dark:text-slate-300">Samrat</strong></span>
              <span>•</span>
              <span>Last updated: Dec 2026</span>
            </div>
            <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl p-4 mb-4">
              <p className="text-xs font-bold text-red-700 dark:text-red-400 uppercase mb-2">Exact message</p>
              <pre className="text-sm font-mono text-slate-800 dark:text-slate-200 overflow-x-auto whitespace-pre-wrap">{error.exactMessage}</pre>
            </div>
          </div>

          <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 rounded-xl p-4 mb-8">
            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase mb-2">Quick answer</p>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{error.shortAnswer}</p>
          </div>

          <InlineErrorFixer 
            initialText={error.badCode || error.exactMessage}
            toolType="js"
            toolName="Code Explainer"
            toolLink="/tools/code-explainer"
            promptPrefix="Fix this JavaScript error and explain the cause briefly:"
          />

          {error.slug === 'dom-exception-not-enough-arguments' && <SelectorTester />}

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Why this error happens</h2>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{error.cause}</p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Example: Wrong vs Right</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl p-4">
                <p className="text-xs font-bold text-red-700 dark:text-red-400 uppercase mb-2">Wrong</p>
                <pre className="text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto whitespace-pre-wrap">{error.badCode}</pre>
              </div>
              <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 rounded-xl p-4">
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase mb-2">Right</p>
                <pre className="text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto whitespace-pre-wrap">{error.goodCode}</pre>
              </div>
            </div>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">How to fix it (step by step)</h2>
            <ol className="space-y-3 text-slate-700 dark:text-slate-300 list-decimal pl-6">
              {error.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Frequently asked questions</h2>
            <div className="space-y-6">
              {error.faqs.map((faq, i) => (
                <div key={i}>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{faq.q}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-12 p-6 md:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-6">Deep Dive: Mastering {error.title.split(':')[0]}</h2>
            <div className="space-y-5 text-slate-700 dark:text-slate-300 leading-relaxed text-base">
              <p>
                Encountering <strong>{error.title}</strong> is a common hurdle for developers. This error is rarely just a simple typo; it is usually a symptom of a deeper architectural issue, a mismatch in data types, or an unhandled edge case in your application logic.
              </p>
              <p>
                {error.cause}
              </p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-6">Real-World Scenarios and Related Searches</h3>
              <p>
                Developers frequently search for <strong>{error.searchKeywords?.join(', ')}</strong> when they encounter this issue. This error often happens alongside related problems like <strong>{error.related.join(', ')}</strong>. Understanding the interconnected nature of these errors is key to building a resilient system. Whether you are building a web app or a data pipeline, handling these edge cases gracefully is what separates a junior developer from a senior one.
              </p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-6">Prevention and Best Practices</h3>
              <p>
                The most effective way to prevent this is to adopt strict type-checking. In Python, use tools like Mypy or Pydantic. In JavaScript/TypeScript, enable strict mode. Always validate external inputs (like API responses or user forms) before processing them. By catching these errors at the boundary of your application, you save hours of debugging later.
              </p>
              <p>
                Finally, always write unit tests. A test that specifically tries to trigger this error will ensure that your fix actually works and that future changes do not reintroduce the bug.
              </p>
            </div>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Related JS errors</h2>
            <div className="flex flex-wrap gap-2">
              {error.related.map(relSlug => {
                const rel = jsErrors.find(e => e.slug === relSlug);
                if (!rel) return null;
                return (
                  <button
                    key={relSlug}
                    onClick={() => navigate(`/js-errors/${relSlug}`)}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition text-xs font-medium"
                  >
                    {rel.title}
                  </button>
                );
              })}
            </div>
          </section>

          <div className="mb-8 p-4 bg-slate-100 dark:bg-slate-900 rounded-xl flex items-start gap-3">
            <Shield size={18} className="text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mb-1">Need to fix JS code not just errors?</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Use the free <button onClick={() => navigate('/tools/code-explainer')} className="text-emerald-600 hover:underline font-semibold">AI Code Explainer</button> to paste any JS snippet and get a line-by-line explanation.</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 text-center text-white">
            <h3 className="font-bold mb-2">Want an AI with memory for your project?</h3>
            <p className="text-emerald-50 text-sm mb-4">MonsterX AI remembers your codebase across chats.</p>
            <button onClick={() => navigate('/register')} className="bg-white text-emerald-700 px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-emerald-50 transition">
              Try MonsterX AI Free
            </button>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default JsErrorPage;
