import React, { useState, useEffect } from 'react';
import { TestTube, CheckCircle, XCircle } from 'lucide-react';

const RegexTester = ({ pattern }: { pattern: string }) => {
  const [testString, setTestString] = useState('');
  const [isValid, setIsValid] = useState(true);

  useEffect(() => {
    try { new RegExp(pattern); setIsValid(true); } catch (e) { setIsValid(false); }
  }, [pattern]);

  let match = false;
  if (testString && isValid) {
    try {
      const regex = new RegExp(pattern);
      match = regex.test(testString);
    } catch (e) {}
  }

  return (
    <div className="mb-10 bg-white dark:bg-slate-900 border-2 border-emerald-200 dark:border-emerald-800 rounded-2xl shadow-sm overflow-hidden">
      <div className="bg-emerald-50 dark:bg-emerald-900/20 px-6 py-4 border-b border-emerald-100 dark:border-emerald-800 flex items-center gap-3">
        <TestTube className="text-emerald-600" size={24} />
        <div>
          <h3 className="font-bold text-lg text-slate-900 dark:text-white">Live Regex Tester</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">Type a string below to see if it matches this pattern.</p>
        </div>
      </div>
      
      <div className="p-6">
        <input 
          type="text" 
          value={testString} 
          onChange={(e) => setTestString(e.target.value)} 
          placeholder="Type here to test... (e.g. Passw0rd!)"
          className="w-full px-5 py-4 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-base focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all mb-4"
        />

        {testString && (
          <div className={`p-4 rounded-xl flex items-center gap-3 text-base font-bold transition-all ${match ? 'bg-emerald-50 text-emerald-700 border-2 border-emerald-200' : 'bg-red-50 text-red-700 border-2 border-red-200'}`}>
            {match ? <CheckCircle size={24} className="flex-shrink-0" /> : <XCircle size={24} className="flex-shrink-0" />}
            <span>{match ? 'Match found! Your string is valid.' : 'No match. Your string does not fit the pattern.'}</span>
          </div>
        )}
      </div>
    </div>
  );
};
export default RegexTester;
