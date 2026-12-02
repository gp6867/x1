import React, { useState } from 'react';
import { Play, CheckCircle, XCircle } from 'lucide-react';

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
    <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 mb-10">
      <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2">Live Selector Tester</h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">Paste a CSS selector below to check if it will throw a DOMException.</p>
      
      <div className="flex gap-2 mb-4">
        <input 
          type="text" 
          value={selector} 
          onChange={(e) => setSelector(e.target.value)} 
          placeholder="e.g. #1box, .item, or div > p"
          className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
        />
        <button onClick={testSelector} className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 rounded-lg font-bold transition flex items-center gap-2">
          <Play size={16} /> Test
        </button>
      </div>

      {result.status !== 'idle' && (
        <div className={`p-4 rounded-lg flex items-start gap-3 text-sm ${result.status === 'valid' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {result.status === 'valid' ? <CheckCircle size={18} className="mt-0.5 flex-shrink-0" /> : <XCircle size={18} className="mt-0.5 flex-shrink-0" />}
          <div>
            <p className="font-semibold">{result.status === 'valid' ? 'Success' : 'Error'}</p>
            <p className="whitespace-pre-wrap font-mono mt-1">{result.msg}</p>
          </div>
        </div>
      )}
    </div>
  );
};
export default SelectorTester;
