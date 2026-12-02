import React, { useState, useEffect } from 'react';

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
    <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 mb-8">
      <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2">Live Regex Tester</h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">Type a string below to see if it matches this pattern.</p>
      
      <input 
        type="text" 
        value={testString} 
        onChange={(e) => setTestString(e.target.value)} 
        placeholder="Type here to test..."
        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-sm focus:ring-2 focus:ring-blue-500 outline-none mb-3"
      />

      {testString && (
        <div className={`p-3 rounded-lg text-sm font-semibold ${match ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {match ? '✅ Match found! Your string is valid.' : '❌ No match. Your string does not fit the pattern.'}
        </div>
      )}
    </div>
  );
};
export default RegexTester;
