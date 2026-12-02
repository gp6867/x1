import React, { useState } from 'react';
import { Code, Play, CheckCircle, XCircle } from 'lucide-react';

const SelectorTester = () => {
  const [selector, setSelector] = useState('');
  const [result, setResult] = useState<{ status: 'idle' | 'valid' | 'invalid'; msg: string }>({ status: 'idle', msg: '' });

  const testSelector = () => {
    if (!selector.trim()) return;
    try {
      document.querySelector(selector);
      setResult({ status: 'valid', msg: 'Valid selector! This will not throw a DOMException.' });
    } catch (e: any) {
      let fix = "";
      if (selector.startsWith('#') || selector.startsWith('.')) {
        try {
          fix = " Try escaping it: " + selector[0] + CSS.escape(selector.slice(1));
        } catch (err) {}
      }
      setResult({ status: 'invalid', msg: e.message + fix });
    }
  };

  return (
    <div className="mb-10 bg-white dark:bg-slate-900 border-2 border-emerald-200 dark:border-emerald-800 rounded-2xl shadow-sm overflow-hidden">
      <div className="bg-emerald-50 dark:bg-emerald-900/20 px-6 py-4 border-b border-emerald-100 dark:border-emerald-800 flex items-center gap-3">
        <Code className="text-emerald-600" size={24} />
        <div>
          <h3 className="font-bold text-lg text-slate-900 dark:text-white">Live Selector Tester</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">Paste a CSS selector below to check if it throws a DOMException.</p>
        </div>
      </div>
      
      <div className="p-6">
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <input 
            type="text" 
            value={selector} 
            onChange={(e) => setSelector(e.target.value)} 
            placeholder="e.g. #1box, .item, or div > p"
            className="flex-1 px-5 py-4 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-base focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
          />
          <button onClick={testSelector} className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl font-bold text-base transition flex items-center justify-center gap-2 shadow-md">
            <Play size={20} /> Test Now
          </button>
        </div>

        {result.status !== 'idle' && (
          <div className={`p-4 rounded-xl flex items-start gap-3 text-base border-2 ${result.status === 'valid' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-red-50 text-red-800 border-red-200'}`}>
            {result.status === 'valid' ? <CheckCircle size={24} className="mt-0.5 flex-shrink-0" /> : <XCircle size={24} className="mt-0.5 flex-shrink-0" />}
            <div>
              <p className="font-bold text-lg mb-1">{result.status === 'valid' ? 'Success' : 'Error'}</p>
              <p className="whitespace-pre-wrap font-mono text-sm">{result.msg}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default SelectorTester;
