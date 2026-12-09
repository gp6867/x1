import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Code2, ArrowRight, Shield } from 'lucide-react';
import SEO from '../components/SEO';
import Footer from '../components/layout/Footer';
import { regexExamples } from '../data/regexExamples';
import InlineErrorFixer from '../components/InlineErrorFixer';
import RegexTester from '../components/RegexTester';

const RegexExamplePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const example = regexExamples.find(e => e.slug === slug);

  if (!example) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Regex example not found</h1>
          <button onClick={() => navigate('/tools/regex-generator')} className="text-emerald-600 hover:underline">
            ← Go to Regex Generator
          </button>
        </div>
      </div>
    );
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(example.pattern);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: example.faqs.map(faq => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a }
    }))
  };

  return (
    <>
      <SEO
        title={example.metaTitle}
        description={example.metaDescription}
        canonical={`https://www.xoneai.in/regex-examples/${example.slug}`}
        type="article"
        schema={[faqSchema]}
      />

      <div className="h-screen overflow-y-auto bg-slate-50 dark:bg-slate-950">
        <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <button onClick={() => navigate('/tools/regex-generator')} className="text-slate-700 dark:text-slate-300 hover:text-emerald-600 transition font-medium text-sm flex items-center gap-2">
              <ArrowLeft size={16} /> Regex Generator
            </button>
            <button onClick={() => navigate('/chat')} className="text-sm font-semibold text-emerald-600 hover:text-emerald-700">
              Try MonsterX AI →
            </button>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-6 py-12">
          <nav className="mb-6 text-xs text-slate-500 dark:text-slate-500">
            <span>Home</span> / <button onClick={() => navigate('/regex-examples')} className="hover:underline">Regex Examples</button> / <span className="text-slate-900 dark:text-white">{example.title.split(':')[0]}</span>
          </nav>

          <div className="mb-8">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 uppercase mb-3">
              <Code2 size={14} /> Regex Pattern
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-4 leading-tight">
              {example.title}
            </h1>
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-500 mb-4">
              <span>By <strong className="text-slate-700 dark:text-slate-300">Samrat</strong></span>
              <span>•</span>
              <span>Last updated: Dec 2026</span>
            </div>
            <div className="bg-slate-900 rounded-xl overflow-hidden mb-4 border border-slate-700">
              <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
                <span className="text-xs text-slate-400 font-mono">Regex Pattern</span>
                <button onClick={copyToClipboard} className="text-xs text-emerald-400 hover:text-emerald-300">
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="p-4 overflow-x-auto">
                <code className="text-emerald-300 font-mono text-sm whitespace-pre-wrap">{example.pattern}</code>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 rounded-xl p-4 mb-8">
            <p className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase mb-2">Quick answer</p>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{example.shortAnswer}</p>
          </div>

          <InlineErrorFixer 
            initialText={example.pattern}
            toolType="regex"
            toolName="AI Regex Generator"
            toolLink="/tools/regex-generator"
            promptPrefix="Explain this regex pattern and how to modify it:"
            description="Need to modify this pattern or generate a new one? Edit the regex below and let our AI help."
            placeholder="Describe what you want to match..."
          />

          <RegexTester pattern={example.pattern} />

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">How it works</h2>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{example.explanation}</p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Code Examples</h2>
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase mb-2">✅ Correct Usage</p>
                <pre className="text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto whitespace-pre-wrap">{example.goodCode}</pre>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <p className="text-xs font-bold text-red-700 dark:text-red-400 uppercase mb-2">❌ What NOT to do</p>
                <pre className="text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto whitespace-pre-wrap">{example.badCode}</pre>
              </div>
            </div>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Frequently asked questions</h2>
            <div className="space-y-6">
              {example.faqs.map((faq, i) => (
                <div key={i}>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{faq.q}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-12 p-6 md:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-6">Deep Dive: Understanding {example.title.split(':')[0]}</h2>
            <div className="space-y-5 text-slate-700 dark:text-slate-300 leading-relaxed text-base">
              <p>
                Regular expressions are a powerful tool for text processing, but they can be notoriously tricky to get right. When you are working with {example.title}, it is crucial to understand exactly what the pattern is doing. The pattern <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-sm font-mono text-emerald-600 dark:text-emerald-400">{example.pattern}</code> is designed to handle specific edge cases, but it is not a magic bullet.
              </p>
              <p>
                {example.explanation}
              </p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-6">Common Use Cases & Related Searches</h3>
              <p>
                Developers often search for <strong>{example.searchKeywords?.join(', ')}</strong> when they encounter issues with this pattern. This regex is frequently used in form validation, data scraping, and log parsing. If you are struggling with this, you might also be interested in related patterns like <strong>{example.related.join(', ')}</strong>. Understanding how these patterns interact is key to building a robust application.
              </p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-6">Performance and Security Implications</h3>
              <p>
                While regex is fast, poorly written patterns can lead to catastrophic backtracking, causing your application to freeze. Always test your regex against large strings. From a security perspective, if you are using this pattern to validate user input, ensure you are also sanitizing the data on the server side. Regular expressions alone are rarely sufficient for complete security.
              </p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-6">Best Practices for Testing</h3>
              <p>
                Always use a tool like the one above (or regex101.com) to test your pattern before deploying it to production. Include edge cases like empty strings, very long strings, and special characters. The examples provided in the code section above give you a solid starting point, but every application is different.
              </p>
            </div>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Related Regex Patterns</h2>
            <div className="flex flex-wrap gap-2">
              {example.related.map(relSlug => {
                const rel = regexExamples.find(e => e.slug === relSlug);
                if (!rel) return null;
                return (
                  <button
                    key={relSlug}
                    onClick={() => navigate(`/regex-examples/${relSlug}`)}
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
              <p className="text-sm font-semibold text-slate-900 dark:text-white mb-1">Need a custom regex pattern?</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Use the free <button onClick={() => navigate('/tools/regex-generator')} className="text-emerald-600 hover:underline font-semibold">AI Regex Generator</button> to describe what you need in plain English.</p>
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

export default RegexExamplePage;
