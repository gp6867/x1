export interface ReactError {
  slug: string;
  title: string;
  exactMessage: string;
  metaTitle: string;
  metaDescription: string;
  shortAnswer: string;
  cause: string;
  badCode: string;
  goodCode: string;
  steps: string[];
  faqs: { q: string; a: string }[];
  related: string[];
  deepDive?: { heading: string; blocks: string[] }[];
  searchKeywords?: string[];
}

export const reactErrors: ReactError[] = [
  {
    slug: 'maximum-update-depth-exceeded',
    title: "Fix React: Maximum update depth exceeded",
    exactMessage: "Maximum update depth exceeded. This can happen when a component repeatedly calls setState inside componentWillUpdate or componentDidUpdate. React limits the number of nested updates to prevent infinite loops.",
    metaTitle: "Fix React Maximum Update Depth Exceeded Error",
    metaDescription: "Fix React 'Maximum update depth exceeded'. Stop the infinite re-render loop from setState in render, bad useEffect deps or object in deps with real code.",
    shortAnswer: "React 'Maximum update depth exceeded' means a component is re-rendering itself in an infinite loop because setState is being called on every render. The three common causes are: calling setState directly in the render body, a useEffect whose dependency array includes an object or array that changes every render, and a useEffect without a dependency array that always calls setState.",
    cause: "React re-renders a component when its state or props change. If setState is called during the render body - not inside an event handler or useEffect - it triggers another render immediately, which calls setState again, and so on. React detects this after about 50 nested updates and throws. The same happens when a useEffect runs on every render (no dep array or an object/array in deps) and calls setState - each setState causes a re-render, which runs the effect, which calls setState again. A third cause is a useEffect whose deps include a value derived from state without useMemo - the derived value is a new object each render, so the effect re-runs.",
    badCode: `// Wrong 1: setState directly in the render body
function Counter() {
  const [count, setCount] = useState(0);
  setCount(count + 1); // runs on every render -> infinite loop
  return <div>{count}</div>;
}

// Wrong 2: object literal in useEffect deps
function Profile() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    setUser({ name: 'Samrat' }); // new object every render
  }, [user]); // user is new object -> effect runs again -> loop
  return <div>{user?.name}</div>;
}

// Wrong 3: useEffect without deps that always setState
function FetchData() {
  const [data, setData] = useState(null);
  useEffect(() => {
    fetch('/api/data').then(r => r.json()).then(setData);
  }); // no dep array -> runs after every render
  return <pre>{JSON.stringify(data)}</pre>;
}`,
    goodCode: `// Fix 1: setState inside an event handler, not render
function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}

// Fix 2: remove the object from deps, use primitive
function Profile() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    setUser({ name: 'Samrat' });
  }, []); // run once on mount
  return <div>{user?.name}</div>;
}

// Fix 3: useMemo for derived objects, or use functional update
function FetchData() {
  const [data, setData] = useState(null);
  useEffect(() => {
    fetch('/api/data').then(r => r.json()).then(setData);
  }, []); // run once
  return <pre>{JSON.stringify(data)}</pre>;
}

// Fix 4: functional update avoids stale count in deps
// setCount(c => c + 1) instead of setCount(count + 1)`,
    steps: [
      "Read the error stack - it points to the component and the line that called setState repeatedly",
      "Search for setState calls in the render body (not inside useEffect, event handlers, or other callbacks)",
      "Check every useEffect - does the dep array include an object, array, or function that is recreated on each render?",
      "If a useEffect has no dep array and calls setState, add [] or the correct primitives to deps",
      "Use functional updates: setCount(c => c + 1) instead of setCount(count + 1) to avoid stale closures",
      "Use useMemo or useCallback for values that are recreated every render and used in deps"
    ],
    faqs: [
      {q: "What does 'Maximum update depth exceeded' actually mean?", a: "It means React detected ~50 nested re-renders from a single component and stopped the infinite loop. The component is calling setState on every render, which causes another render, and so on."},
      {q: "Why is an object in useEffect deps a problem?", a: "React compares deps with Object.is (reference equality). An object literal is a new reference every render, so the effect runs every render. If it calls setState, you get an infinite loop. Use primitives (id, name) or useMemo."},
      {q: "How do I know which component is looping?", a: "The error stack shows the component name and the useEffect or setState line. Open React DevTools Profiler, record a render, and look for a component with a very high render count (hundreds or thousands of renders)."},
      {q: "Can setState inside render ever be valid?", a: "No. setState during render is a bug. If you need to derive state from props, compute it during render (const derived = compute(props)) or use useMemo. Never call setState directly in the render body."},
      {q: "Why does useEffect without deps cause this?", a: "A useEffect with no dep array runs after every render. If it calls setState, the setState triggers a render, which runs the effect again, and you get an infinite loop. Add a dep array or move setState out of the effect."}
    ],
    related: ['too-many-rerenders-react-limits-number-of-renders', 'react-cannot-update-component-while-rendering-different-component'],
    deepDive: [
      {
        heading: 'Reading the stack trace: which line is looping',
        blocks: [
          `The error message in the console shows a component name and the line where setState was called. In development it also shows the render count - a component with 50+ renders is the culprit. In React DevTools Profiler, record a render and sort by render count: the looping component is always at the top.`,
          `If the stack points to a useEffect, look at its dependency array. If it points to the render body, search for a direct setState call there. The line number is your first clue - React only fires this error when the same component updates repeatedly.`
        ]
      },
      {
        heading: 'Why object and array deps break useEffect',
        blocks: [
          `React compares useEffect dependencies with Object.is (reference equality). A primitive like count compares by value; an object like { id: 1 } compares by reference. Every render creates a new object reference, so the effect runs again.`,
          `Fix 1: use primitives in deps - [user.id, user.name] instead of [user]. Fix 2: wrap the object in useMemo so its reference is stable - useMemo(() => ({ name: 'Samrat' }), []). Fix 3: remove the object from deps entirely if the effect does not actually need it.`
        ]
      },
      {
        heading: 'The functional update pattern',
        blocks: [
          `setCount(count + 1) captures the current count value at the time the handler is defined. If the effect depends on count, every state change re-runs the effect. Functional updates - setCount(c => c + 1) - do not need count in the dependency array because they receive the current value.`,
          `Use functional updates when the new state depends on the old state. This eliminates the need for count in useEffect deps and removes one common loop trigger. It also works correctly under StrictMode double-invocation.`
        ]
      },
      {
        heading: 'Debugging with React DevTools Profiler',
        blocks: [
          `Open React DevTools, go to the Profiler tab, click record, interact with the page, then stop. The flame graph shows every component with its render count and render time. Sort by render count - the looping component is usually the one with hundreds or thousands of renders.`,
          `Also check "Highlight updates when components render" in DevTools settings. The looping component flashes constantly. This gives you a visual clue in one second, before you even read the stack trace.`
        ]
      }
    ],
    searchKeywords: ["maximum update depth exceeded", "react maximum update depth", "react infinite re-render", "react setState infinite loop", "react useEffect infinite loop"]
  },
  {
    slug: 'cannot-read-properties-of-undefined-reading-map',
    title: "Fix React: Cannot read properties of undefined (reading 'map')",
    exactMessage: "TypeError: Cannot read properties of undefined (reading 'map')",
    metaTitle: "Fix React Cannot Read Properties of Undefined Reading Map",
    metaDescription: "Fix React 'Cannot read properties of undefined (reading map)'. Stop the crash from async data, missing state and API responses with optional chaining and defaults.",
    shortAnswer: "This error means you called .map() on a value that is undefined - usually an API response that has not arrived yet, a state variable initialized with no value, or a prop that was not passed. Fix it by initializing state with an empty array (useState([])), using optional chaining (items?.map()), or checking with Array.isArray() before mapping.",
    cause: "In React, when you render a component, any variable in the state or props might be undefined on the first render. If you call items.map() and items is undefined, JavaScript throws this TypeError. The most common pattern: useState() with no initial value returns undefined, so the first render crashes before useEffect fetches the data. Another cause: an API returns { data: [...] } but your code expects a top-level array, so the parsed value is an object, not an array. Optional chaining and default values at the state level fix both.",
    badCode: `// Wrong 1: useState with no initial value
function UserList() {
  const [users, setUsers] = useState(); // undefined
  useEffect(() => {
    fetch('/api/users').then(r => r.json()).then(setUsers);
  }, []);
  return (
    <ul>
      {users.map(u => <li key={u.id}>{u.name}</li>)}
    </ul>
  );
}

// Wrong 2: API returns { data: [...] } but code expects array
function UserList() {
  const [users, setUsers] = useState([]);
  useEffect(() => {
    fetch('/api/users')
      .then(r => r.json())
      .then(res => setUsers(res)); // res is { data: [...] }, not array
  }, []);
  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}

// Wrong 3: prop not passed
function List({ items }) {
  return <ul>{items.map(i => <li key={i.id}>{i.name}</li>)}</ul>;
}
// <List /> -> items is undefined`,
    goodCode: `// Fix 1: initialize state with empty array
function UserList() {
  const [users, setUsers] = useState([]); // empty array, not undefined
  useEffect(() => {
    fetch('/api/users').then(r => r.json()).then(setUsers);
  }, []);
  return (
    <ul>
      {users.map(u => <li key={u.id}>{u.name}</li>)}
    </ul>
  );
}

// Fix 2: unwrap the API response
function UserList() {
  const [users, setUsers] = useState([]);
  useEffect(() => {
    fetch('/api/users')
      .then(r => r.json())
      .then(res => setUsers(res.data || []));
  }, []);
  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}

// Fix 3: optional chaining as a guard
function List({ items }) {
  return <ul>{items?.map(i => <li key={i.id}>{i.name}</li>)}</ul>;
}

// Fix 4: Array.isArray check for defensive rendering
return <ul>{(Array.isArray(items) ? items : []).map(i => <li key={i.id}>{i.name}</li>)}</ul>;`,
    steps: [
      "Read the stack trace - it names the component and the exact .map() call",
      "Find the variable being mapped - check where it comes from (useState, props, API response)",
      "If it is state, initialize with useState([]) not useState()",
      "If it comes from an API, log the response: console.log(await res.json()) - it may be an object, not an array",
      "Use optional chaining as a guard: items?.map(...)",
      "Use Array.isArray(items) before map for defensive rendering"
    ],
    faqs: [
      {q: "Why does it work sometimes and crash other times?", a: "On the first render, state is undefined. After useEffect fetches data, it works. If the API call fails or returns slowly, you see the crash. Initializing useState([]) makes the first render safe."},
      {q: "What is the difference between undefined and null here?", a: "Both throw 'Cannot read properties of undefined/null'. Optional chaining (items?.map) handles both. Array.isArray returns false for both, so the defensive pattern handles both."},
      {q: "Should I use optional chaining or Array.isArray?", a: "Optional chaining is a quick guard for render-time safety. Array.isArray is stronger - it catches the case where the API returns an object. Use both: {Array.isArray(items) && items.map(...)}."},
      {q: "How do I debug what the API actually returns?", a: "Add console.log before setState: fetch(...).then(r => r.json()).then(res => { console.log(res); setUsers(res.data || []); }). Open DevTools console and check the shape of the response."},
      {q: "Can this error happen even with TypeScript?", a: "Yes if you use any or suppress strict null checks. In strict TypeScript, useState<Item[]>([]) catches this at compile time - undefined is not assignable to Item[]. Type your state explicitly."}
    ],
    related: ['objects-are-not-valid-as-react-child', 'each-child-in-list-unique-key-prop'],
    deepDive: [
      {
        heading: 'The first-render problem: state is undefined',
        blocks: [
          `When a component renders for the first time, useEffect has not run yet. So if you call useState() with no argument, the value is undefined on first render - and any .map() call crashes.`,
          `Fix: useState([]) - an empty array is safe to map over. The component renders an empty list, useEffect fetches data, and the list populates. This is the standard React pattern.`
        ]
      },
      {
        heading: 'API response shapes: array vs object',
        blocks: [
          `A common cause: the API returns { data: [...], meta: {...} } but your code calls .map() on the top-level object. Objects do not have .map(). Log the response to see its shape.`,
          `Fix: setUsers(res.data || []) to unwrap. If the API shape can vary (some endpoints return array, some return object), write a small helper: const asArray = v => Array.isArray(v) ? v : (v?.data || []);.`
        ]
      },
      {
        heading: 'Optional chaining vs Array.isArray',
        blocks: [
          `Optional chaining (items?.map(...)) returns undefined if items is undefined or null - the render does not crash, but you also get no output. Good for a quick fix, but hides the underlying bug.`,
          `Array.isArray(items) is a stronger check: it verifies items is actually an array. Use it when the source could return a non-array (API object, string, number). The pattern: {(Array.isArray(items) ? items : []).map(...)}.`
        ]
      },
      {
        heading: 'TypeScript types prevent this at compile time',
        blocks: [
          `In strict TypeScript, useState<Item[]>([]) means users is always Item[], never undefined. Calling users.map() is type-safe. If the compiler says 'object possibly undefined', that is the bug surfacing at build time - not runtime.`,
          `For API responses, type the shape: interface ApiResponse { data: Item[] }. Then setUsers(res.data). TypeScript catches mismatches. If the API shape is unknown, use unknown and validate with a type guard before mapping.`
        ]
      }
    ],
    searchKeywords: ["cannot read properties of undefined reading map", "react map undefined", "react cannot read properties of undefined", "react map is not a function", "react undefined map fix"]
  },
  {
    slug: 'hydration-failed-initial-ui-does-not-match',
    title: "Fix React: Hydration failed because the initial UI does not match",
    exactMessage: "Hydration failed because the initial UI does not match what was rendered on the server.",
    metaTitle: "Fix React Hydration Failed: Initial UI Does Not Match",
    metaDescription: "Fix React 'Hydration failed' in Next.js. See how Date, window, random values and invalid HTML nesting cause SSR mismatch with real code fixes.",
    shortAnswer: "Hydration failed means the HTML your server rendered does not match the HTML the client rendered on first paint. React cannot reconcile them, so it throws. The common causes are Date/time values, window or localStorage access, Math.random(), and invalid HTML nesting (like div inside p). Fix by moving browser-only code into useEffect, using suppressHydrationWarning on dynamic text, and fixing the invalid HTML.",
    cause: "In Next.js and any SSR framework, the server renders HTML first. When the client loads, React hydrates the static HTML by attaching event handlers and comparing against the client's first render. If the outputs differ - a timestamp that changes between server and client, a random ID, a localStorage read that is empty on server - React throws a hydration error. Invalid HTML nesting (for example <div> inside <p>, or <a> inside <a>) also triggers it because the browser's parser produces different DOM than what the server sent.",
    badCode: `// Wrong 1: Date rendered directly (server vs client mismatch)
export default function Page() {
  return <p>Rendered at {new Date().toISOString()}</p>;
}

// Wrong 2: window accessed during render
export default function Page() {
  const theme = window.localStorage.getItem('theme');
  return <div className={theme}>Hello</div>;
}

// Wrong 3: random value in render
export default function Page() {
  return <p>Your ID: {Math.random()}</p>;
}

// Wrong 4: invalid HTML nesting
function Card() {
  return (
    <p>
      <div>Title</div>
      <span>Body</span>
    </p>
  );
  // <div> inside <p> is invalid - browser parser may close <p> early
}`,
    goodCode: `// Fix 1: render time after mount (useEffect)
import { useEffect, useState } from 'react';
export default function Page() {
  const [time, setTime] = useState(null);
  useEffect(() => {
    setTime(new Date().toISOString());
  }, []);
  return <p>{time ? 'Rendered at ' + time : 'Loading...'}</p>;
}

// Fix 2: read browser APIs inside useEffect
export default function Page() {
  const [theme, setTheme] = useState('light');
  useEffect(() => {
    setTheme(window.localStorage.getItem('theme') || 'light');
  }, []);
  return <div className={theme}>Hello</div>;
}

// Fix 3: use useId for stable IDs (no random)
import { useId } from 'react';
export default function Page() {
  const id = useId(); // stable across server and client
  return <p>Your ID: {id}</p>;
}

// Fix 4: valid HTML
function Card() {
  return (
    <div>
      <span>Title</span>
      <div>Body</div>
    </div>
  );
}

// Fix 5: suppressHydrationWarning for known dynamic text
return <p suppressHydrationWarning>{new Date().toLocaleString()}</p>;`,
    steps: [
      "Read the error - it names the component and the mismatched HTML element (e.g. <p> vs <div>)",
      "Search the component for: new Date(), Math.random(), Date.now(), window.*, localStorage, navigator",
      "Move browser-only values into useEffect - they only run on the client",
      "Check for invalid HTML nesting: <div> inside <p>, <a> inside <a>, <table> missing <tbody>, etc.",
      "Use useId() instead of Math.random() for stable IDs across server and client",
      "For genuinely dynamic text (timestamps, user-relative values), add suppressHydrationWarning on the wrapper"
    ],
    faqs: [
      {q: "Why does hydration only fail in production?", a: "In development, React re-renders the whole tree on mismatch and shows a detailed warning. In production, React only logs the error and tries to fix it silently. Check the browser console in production - the error is still there."},
      {q: "Can I disable hydration for a component?", a: "Yes - dynamic import with ssr: false in Next.js: const Comp = dynamic(() => import('./Comp'), { ssr: false });. The component only renders on the client. Use sparingly - it loses SSR benefits."},
      {q: "What does suppressHydrationWarning do?", a: "It tells React to ignore the mismatch for that element's text content. Only use it for text that is known to be client-only (timestamps, locale strings). Do not use it to hide real HTML bugs."},
      {q: "Why does <div> inside <p> cause hydration mismatch?", a: "The HTML parser closes <p> when it sees a block element like <div>. The server sends <p><div>...</div></p>, but the browser parses it as <p></p><div>...</div>. The DOM differs from the server HTML, causing mismatch."},
      {q: "How do I debug which element mismatched?", a: "Open the browser console - React prints both the server HTML and the client HTML for the mismatched element. In Next.js, check the .next/build cache. The diff is usually visible in the console output."}
    ],
    related: ['invalid-hook-call', 'objects-are-not-valid-as-react-child'],
    deepDive: [
      {
        heading: 'The 4 causes of hydration mismatch',
        blocks: [
          `Server and client rendering must produce identical HTML for the same component. Any difference triggers the error. The four common patterns are: date/time (new Date, Date.now), random values (Math.random), browser-only APIs (window, localStorage, navigator), and invalid HTML nesting.`,
          `Search your component for those four. If you find new Date() or Math.random() in the render body - that is the bug. Move it to useEffect or use a stable replacement like useId().`
        ]
      },
      {
        heading: 'Moving browser-only code to useEffect',
        blocks: [
          `useEffect only runs on the client after hydration. So any value that depends on the browser - localStorage, window.innerWidth, navigator.userAgent - should be read inside useEffect, not during render.`,
          `Pattern: const [value, setValue] = useState(null); useEffect(() => { setValue(readFromBrowser()); }, []);. The server renders null (safe), the client fills the value after mount. The initial HTML matches - no mismatch.`
        ]
      },
      {
        heading: 'Invalid HTML nesting: the parser gotcha',
        blocks: [
          `The HTML parser has strict rules: <p> cannot contain <div>, <table>, <ul>; <a> cannot contain <a>; <table> needs <tbody> if using <tr> directly. When the server sends one structure and the browser parser produces another, hydration fails.`,
          `Fix: replace the invalid nesting. Use <span> or <div> instead of <p> for wrapping containers. Use <tbody> in tables. Use <button> instead of <a> for actions. Validate with an HTML validator if the cause is not obvious.`
        ]
      },
      {
        heading: 'When to use suppressHydrationWarning',
        blocks: [
          `suppressHydrationWarning tells React "this element's text will intentionally differ between server and client - do not error". Use it for timestamps, relative times ("2 minutes ago"), and locale-specific strings.`,
          `Do not use it as a general fix - it hides real bugs. If you have a large mismatch, the cause is likely invalid HTML or a browser API in render. Fix the root cause; suppress only the known-dynamic text.`
        ]
      }
    ],
    searchKeywords: ["hydration failed", "react hydration failed initial ui does not match", "nextjs hydration error", "react hydration mismatch", "suppressHydrationWarning"]
  },
  {
    slug: 'invalid-hook-call',
    title: "Fix React: Invalid hook call",
    exactMessage: "Error: Invalid hook call. Hooks can only be called inside of the body of a function component.",
    metaTitle: "Fix React Invalid Hook Call Error",
    metaDescription: "Fix React 'Invalid hook call'. Stop the crash from hooks outside components, conditional hooks, duplicate React versions and broken custom hooks with real code.",
    shortAnswer: "React 'Invalid hook call' means a hook (useState, useEffect, etc.) was called somewhere React does not allow: outside a function component, inside a regular function or class, inside a conditional statement, or from a different copy of React. The fix is to move the hook to the top level of a function component or a custom hook, remove conditionals around it, and verify only one copy of React is installed.",
    cause: "React hooks require a strict calling context. They only work at the top level of a function component (or another custom hook) - not in event handlers, not in class methods, not inside if/for/while statements, not in a nested function. A second cause is having two copies of React in the bundle (usually a monorepo or a linked dependency) - the hook call uses React's internal state, which is not shared between copies. A third cause is calling a hook outside React (like in a plain JavaScript file). The error message names the hook and the component - read both.",
    badCode: `// Wrong 1: hook outside a component
function getCount() {
  const [count, setCount] = useState(0); // not a component
  return count;
}

// Wrong 2: hook in a condition
function App({ isLoggedIn }) {
  if (isLoggedIn) {
    const [user, setUser] = useState(null); // conditional hook
  }
  return <div>...</div>;
}

// Wrong 3: hook in a class component
class MyComponent extends React.Component {
  render() {
    const [x] = useState(0); // hooks not allowed in classes
    return <div>{x}</div>;
  }
}

// Wrong 4: duplicate React in node_modules
// npm ls react shows two versions
// The hook call uses one copy's state; the component uses another`,
    goodCode: `// Fix 1: move hook to the top of a function component
function App() {
  const [count, setCount] = useState(0);
  return <div>{count}</div>;
}

// Fix 2: remove the condition
function App({ isLoggedIn }) {
  const [user, setUser] = useState(null); // always called
  return <div>{isLoggedIn ? user : 'Not logged in'}</div>;
}

// Fix 3: convert class to function component
function MyComponent() {
  const [x, setX] = useState(0);
  return <div>{x}</div>;
}

// Fix 4: dedupe React in a monorepo
// Root package.json:
// "resolutions": { "react": "18.2.0", "react-dom": "18.2.0" }
// Or npm dedupe; check with npm ls react

// Fix 5: custom hooks must start with use and only call hooks at top level
function useCounter() {
  const [count, setCount] = useState(0);
  return { count, setCount };
}`,
    steps: [
      "Read the error - it names the hook (useState, useEffect) and the component or file",
      "Check if the hook is at the top level of a function component (not inside if/for/while/class)",
      "If it is in a helper function, rename the function to useXxx and call the hook at the top level",
      "Run npm ls react - if you see two versions, dedupe them (npm dedupe, yarn resolutions)",
      "Check for React duplicated via a linked package or monorepo - use a peerDependency, not a dependency",
      "Verify the file extension - .jsx/.tsx, not .js, if JSX is used"
    ],
    faqs: [
      {q: "Why does it work in one component and not another?", a: "Because hooks can only be called from a function component or custom hook. A plain JS function or class method does not have the hook context. Move the hook call to a component top level."},
      {q: "What are the rules of hooks?", a: "Two rules: (1) only call hooks at the top level - not inside conditionals, loops, or nested functions; (2) only call hooks from function components or custom hooks (function names starting with use)."},
      {q: "How do I find duplicate React?", a: "Run npm ls react in your project root. If you see more than one version, that is the cause. Fix: npm dedupe, add resolutions in package.json, or check that all packages use React as peerDependency."},
      {q: "Can I call a hook from an event handler?", a: "No. Event handlers are not components - they run on user interaction, not during render. Put the hook at the top of the component, use the state in the handler."},
      {q: "What is a custom hook?", a: "A function whose name starts with use that calls other hooks at the top level. It must be called from a component or another custom hook. Example: function useAuth() { const [user, setUser] = useState(null); return { user, setUser }; }."}
    ],
    related: ['react-hooks-called-conditionally', 'react-dom-render-not-supported-react-18'],
    deepDive: [
      {
        heading: 'The two rules of hooks',
        blocks: [
          `Rule 1: only call hooks at the top level. Not inside if, for, while, or nested functions. React tracks hooks by call order, so conditional calls break the order.`,
          `Rule 2: only call hooks from function components or custom hooks. A regular function or class method cannot call useState. The error message names the hook - useState, useEffect - and the line that called it.`
        ]
      },
      {
        heading: 'Duplicate React: the monorepo classic',
        blocks: [
          `When a monorepo or linked package installs its own React copy, the hook runs with one React's internal state, but the component was rendered by the other. Result: invalid hook call.`,
          `Run npm ls react to see all versions. Fix with npm dedupe, add resolutions in package.json (yarn) or overrides (npm), and ensure libraries use React as peerDependency not dependency.`
        ]
      },
      {
        heading: 'Custom hooks: use + top-level',
        blocks: [
          `A custom hook is just a function whose name starts with use and calls other hooks at the top level. Example: useAuth, useWindowSize, useLocalStorage.`,
          `Custom hooks can call other hooks, but they must follow the same rules - no conditionals, no nested functions. If the custom hook is called outside a component, you get invalid hook call.`
        ]
      },
      {
        heading: 'ESLint plugin: react-hooks/rules-of-hooks',
        blocks: [
          `The react-hooks/rules-of-hooks ESLint rule catches these bugs before runtime. It flags hooks called conditionally, outside components, or in loops.`,
          `Install: npm install -D eslint-plugin-react-hooks. Add to .eslintrc: "plugins": ["react-hooks"], "rules": {"react-hooks/rules-of-hooks": "error"}. CI catches the mistake at PR time.`
        ]
      }
    ],
    searchKeywords: ["invalid hook call", "react invalid hook call", "react hooks can only be called inside body of function component", "react duplicate react", "react hooks rules"]
  },
  {
    slug: 'each-child-in-list-unique-key-prop',
    title: "Fix React: Each child in a list should have a unique key prop",
    exactMessage: "Warning: Each child in a list should have a unique 'key' prop.",
    metaTitle: "Fix React Each Child in a List Should Have a Unique Key Prop",
    metaDescription: "Fix React 'Each child in a list should have a unique key prop' warning. Use stable IDs from data, avoid array index, and understand reconciliation with real code.",
    shortAnswer: "React warns that a list (.map) is missing the key prop on each child. Keys tell React which items are the same across renders, so it can update efficiently. Fix by giving each rendered item a stable, unique ID from your data (item.id, item.slug) - not the array index, which breaks on reorder. If no ID exists, generate one once at data creation time, not inside render.",
    cause: "When you render a list with .map, React needs to track each item across renders. Without a key, React falls back to array index - which means when the list order changes, React updates the wrong DOM nodes. This is why the warning appears. In React 18+, the warning is strict because reordered lists without keys cause visible bugs. Keys are also used for reconciliation: they let React preserve state (input focus, scroll position) for items that stay the same. Wrong key = lost state. Using index as key is only OK if the list never reorders, sorts, filters, or has items added/removed.",
    badCode: `// Wrong 1: no key at all
function List({ items }) {
  return (
    <ul>
      {items.map(item => (
        <li>{item.name}</li>  // no key
      ))}
    </ul>
  );
}

// Wrong 2: index as key for reorderable list
function SortableList({ items }) {
  return (
    <ul>
      {items.map((item, index) => (
        <li key={index}>{item.name}</li>  // breaks on reorder
      ))}
    </ul>
  );
}

// Wrong 3: random key inside render (new key each render)
function List({ items }) {
  return (
    <ul>
      {items.map(item => (
        <li key={Math.random()}>{item.name}</li>  // remounts every render
      ))}
    </ul>
  );
}

// Wrong 4: duplicate keys
{items.map(item => (
  <li key={item.category}>{item.name}</li>  // two items in same category
))}`,
    goodCode: `// Fix 1: use a stable unique ID from data
function List({ items }) {
  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>{item.name}</li>
      ))}
    </ul>
  );
}

// Fix 2: composite key if no single ID exists
{items.map(item => (
  <li key={item.userId + '-' + item.date}>{item.name}</li>
))}

// Fix 3: index is OK for static, never-reordered lists
const STATIC_LINKS = ['Home', 'About', 'Contact'];
{STATIC_LINKS.map((label, i) => (
  <li key={i}>{label}</li>
))}

// Fix 4: generate keys once when creating data (not in render)
const itemsWithIds = rawItems.map((item, i) => ({
  ...item,
  key: item.id || 'item-' + i,
}));

// Fix 5: useId for a single component ID if truly needed
import { useId } from 'react';
function Wrapper() {
  const id = useId();
  return <div id={id}>...</div>;
}`,
    steps: [
      "Find the .map() call that is missing a key - the warning names the component",
      "Check if your data has a unique field: item.id, item.slug, item.uuid",
      "If it does, use that: key={item.id}",
      "If it does not, generate a stable key once at data creation - not inside render",
      "Never use Math.random() as key - it remounts every item every render",
      "Use index only for truly static lists that never reorder - otherwise it breaks state"
    ],
    faqs: [
      {q: "Why does React need a key?", a: "Keys tell React which items are the same across renders. Without keys, React uses array index - so when the list reorders, React updates the wrong DOM nodes and loses state (input focus, scroll position)."},
      {q: "Is index as key ever OK?", a: "Only for truly static lists that never reorder, filter, or add/remove items. For anything else - especially sortable, filterable, or user-editable lists - use a stable ID. Index keys cause input state to jump to the wrong row after reorder."},
      {q: "What if my data has no ID?", a: "Generate one once at creation time: items.map((item, i) => ({...item, id: item.id ?? 'item-' + i})). Do not use Math.random() - it changes every render, causing remount."},
      {q: "What is a composite key?", a: "Concatenating two fields: key={item.userId + '-' + item.date}. Useful when no single field is unique. The combination must be unique across the list."},
      {q: "Does this warning cause bugs?", a: "No - React falls back to index internally, so the app runs. But state bugs appear (input focus jumps, animations break) on reorder, and React may not warn again. Fix it while it is a warning."}
    ],
    related: ['cannot-read-properties-of-undefined-reading-map', 'objects-are-not-valid-as-react-child'],
    deepDive: [
      {
        heading: 'What keys actually do: reconciliation',
        blocks: [
          `React diffs the old virtual DOM against the new one. For list items, it compares keys. If a key stays the same, React reuses the existing DOM node - preserving input value, focus, and scroll position. If the key changes, React unmounts and remounts the node - losing state.`,
          `With index keys, reordering [A, B, C] to [B, A, C] means the key for B changes from 1 to 0. React unmounts B and remounts it in position 0 - losing any input state B had. With ID keys, B keeps key="B", React just moves the node.`
        ]
      },
      {
        heading: 'Why Math.random() as key is a bug',
        blocks: [
          `A random key changes every render. React sees a completely new set of keys, unmounts every item, and remounts them - losing all state, breaking animations, and causing performance issues.`,
          `Never use Math.random(), Date.now(), or any value that changes between renders as a key. The key must be stable for the lifetime of the item - derive it from the item's data.`
        ]
      },
      {
        heading: 'Index keys vs ID keys: the reorder test',
        blocks: [
          `Take a list with inputs: [A, B, C]. Type "hello" into B's input. Now reorder to [B, A, C]. With index keys, the input text "hello" jumps to A - because React only saw the same keys 0, 1, 2 with different content.`,
          `With ID keys, React sees B's node was moved - the text stays with B. This is the most visible consequence of using index keys. If your list can reorder, use IDs.`
        ]
      },
      {
        heading: 'Generating keys when data has no ID',
        blocks: [
          `If your data does not have an ID (e.g. CSV import, external API), generate one at load time: const itemsWithKeys = raw.map((item, i) => ({ ...item, key: item.id ?? 'item-' + i }));. The key is now stable for the item's lifetime in this session.`,
          `For persistent data, save the generated key with the row. For ephemeral data (a fetched list), a session-stable key is enough. Just do not recompute it on every render.`
        ]
      }
    ],
    searchKeywords: ["each child in a list should have a unique key prop", "react key prop", "react list key warning", "react key map", "react key index"]
  },
  {
    slug: 'too-many-renders-react-limits-number-of-renders',
    title: "Fix React: Too many re-renders. React limits the number of renders to prevent an infinite loop.",
    exactMessage: "Too many re-renders. React limits the number of renders to prevent an infinite loop.",
    metaTitle: "Fix React Too Many Re-renders Error (Infinite Loop)",
    metaDescription: "Fix React 'Too many re-renders'. Stop the infinite loop from setState in render, bad useEffect deps or object dependencies with real code fixes.",
    shortAnswer: "React 'Too many re-renders' means a component is calling setState on every render, creating an infinite loop. The most common cause is calling a state setter directly in the component body (not inside an event handler or useEffect). Other causes: a useEffect with no dependency array that calls setState, or a useEffect whose dependency array includes an object or array that changes every render.",
    cause: "React re-renders a component when its state or props change. If setState is called during the render phase - not inside an event handler, useEffect, or callback - it triggers another render immediately, which calls setState again, and React detects the loop after ~50 nested renders and throws this error. The same pattern happens when a useEffect runs on every render (no dep array, or an object/array in deps that is a new reference each render) and calls setState inside. A third cause is calling a state setter inside the component body as part of an expression, like onClick={setOpen(true)} instead of onClick={() => setOpen(true)}.",
    badCode: `// Wrong 1: setState directly in the render body
function Counter() {
  const [count, setCount] = useState(0);
  setCount(count + 1); // runs on every render -> infinite loop
  return <div>{count}</div>;
}

// Wrong 2: useEffect without deps that always setState
function FetchData() {
  const [data, setData] = useState(null);
  useEffect(() => {
    fetch('/api/data').then(r => r.json()).then(setData);
  }); // no dep array -> runs after every render
  return <pre>{JSON.stringify(data)}</pre>;
}

// Wrong 3: onClick calls the setter immediately
<button onClick={setOpen(true)}>Open</button>
// setOpen(true) runs during render, not on click

// Wrong 4: object literal in deps
function Profile() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    setUser({ name: 'Samrat' });
  }, [{ name: 'Samrat' }]); // new object every render -> loop
  return <div>{user?.name}</div>;
}`,
    goodCode: `// Fix 1: setState inside an event handler, not render
function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}

// Fix 2: useEffect with an empty dependency array
function FetchData() {
  const [data, setData] = useState(null);
  useEffect(() => {
    fetch('/api/data').then(r => r.json()).then(setData);
  }, []); // run once on mount
  return <pre>{JSON.stringify(data)}</pre>;
}

// Fix 3: wrap the call in an arrow function
<button onClick={() => setOpen(true)}>Open</button>

// Fix 4: use a primitive in deps, or useMemo
function Profile() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    setUser({ name: 'Samrat' });
  }, []); // no object in deps
  return <div>{user?.name}</div>;
}`,
    steps: [
      "Read the error stack - it points to the component and the line that called setState repeatedly",
      "Search for setState calls in the render body (not inside useEffect, event handlers, or callbacks)",
      "Check every useEffect - does the dep array include an object, array, or function that is recreated on each render?",
      "If a useEffect has no dep array and calls setState, add [] or the correct primitives",
      "Check event handlers: onClick={setOpen(true)} calls setOpen during render; fix to onClick={() => setOpen(true)}",
      "Use functional updates: setCount(c => c + 1) instead of setCount(count + 1)"
    ],
    faqs: [
      {q: "What is the difference between 'Too many re-renders' and 'Maximum update depth exceeded'?", a: "Both are infinite-loop errors. 'Too many re-renders' is thrown when setState is called in the render body or in an effect that runs on every render. 'Maximum update depth exceeded' is thrown when a component calls setState in componentWillUpdate or componentDidUpdate (class components). The fix is the same: move setState out of the render phase."},
      {q: "Why does onClick={setOpen(true)} cause this error?", a: "It calls setOpen(true) immediately during render - not when the button is clicked. The result is a new state value on every render, which triggers another render, and so on. Wrap it: onClick={() => setOpen(true)}."},
      {q: "How do I know which component is looping?", a: "React DevTools Profiler shows render counts. Record a render and sort by render count - the looping component has hundreds or thousands of renders. The error stack also names the component and line."},
      {q: "Can useEffect without deps cause this?", a: "Yes, if the effect calls setState. The effect runs after every render; setState triggers a render; the effect runs again. Add a dependency array or move setState out of the effect."},
      {q: "What if I need to set state on mount?", a: "Use useEffect with an empty dependency array: useEffect(() => { setState(value); }, []). It runs once after the first render. Do not call setState in the component body."}
    ],
    related: ['maximum-update-depth-exceeded', 'cannot-update-component-while-rendering-different-component'],
    deepDive: [
      {
        heading: 'Reading the stack trace: which line is looping',
        blocks: [
          `The error stack points to the component name and the exact line where setState was called. In development, React also logs the number of renders - a component with 50+ renders is the culprit.`,
          `In React DevTools Profiler, record a render and sort by render count. The looping component is always at the top. Alternatively, enable "Highlight updates when components render" in DevTools settings - the looping component flashes constantly.`
        ]
      },
      {
        heading: 'The onClick={() => setOpen(true)} mistake',
        blocks: [
          `Writing onClick={setOpen(true)} calls setOpen(true) immediately during render - not on click. This is a very common cause of "Too many re-renders".`,
          `The fix is to wrap it in an arrow function: onClick={() => setOpen(true)}. The arrow function is created during render but not executed until the click. Same for onChange={setValue(e.target.value)} -> onChange={(e) => setValue(e.target.value)}.`
        ]
      },
      {
        heading: 'Object dependencies: why useEffect loops',
        blocks: [
          `React compares useEffect dependencies with Object.is (reference equality). An object literal is a new reference every render, so the effect runs every render. If it calls setState, you get an infinite loop.`,
          `Fix: use primitives in deps ([user.id, user.name]), or wrap the object in useMemo so its reference is stable, or remove the object from deps if the effect does not need it.`
        ]
      },
      {
        heading: 'Functional updates avoid stale closures',
        blocks: [
          `setCount(count + 1) captures count at the time the handler was created. If count is in the dependency array, every state change re-runs the effect.`,
          `Functional updates - setCount(c => c + 1) - receive the current value and do not need count in the dependency array. Use them when the new state depends on the old state.`
        ]
      }
    ],
    searchKeywords: ["too many re-renders", "react too many re-renders", "react infinite loop", "react setState in render", "react limits number of renders"]
  },
  {
    slug: 'objects-are-not-valid-as-react-child',
    title: "Fix React: Objects are not valid as a React child",
    exactMessage: "Objects are not valid as a React child (found: object with keys {name}). If you meant to render a collection of children, use an array instead.",
    metaTitle: "Fix React Objects Are Not Valid as a React Child",
    metaDescription: "Fix React 'Objects are not valid as a React child'. Stop the crash from API objects, Date objects and mis-shaped data with real code fixes.",
    shortAnswer: "React 'Objects are not valid as a React child' means you are trying to render a JavaScript object directly in JSX. React can render strings, numbers, elements, and arrays of those - but not plain objects. The fix is to render a property of the object (user.name), convert it to a string (JSON.stringify), or map over an array of objects to render each one.",
    cause: "React's JSX rendering can display text (string, number), null/undefined (renders nothing), a React element, or an array of these. A plain object - like { name: 'Samrat' } or a Date - is not a valid child. The error message shows the object's keys, which helps you identify it. Common sources: an API response that is an object (not an array), a Date object rendered directly, a state variable initialized with an object and rendered before it loads, or a spread operator creating an object where an array was expected.",
    badCode: `// Wrong 1: rendering an object directly
function Profile() {
  const user = { name: 'Samrat', age: 30 };
  return <div>{user}</div>;
  // Objects are not valid as a React child (found: object with keys {name, age})
}

// Wrong 2: API returns an object, not an array
function UserList() {
  const [users, setUsers] = useState(null);
  useEffect(() => {
    fetch('/api/users').then(r => r.json()).then(setUsers);
  }, []);
  return <div>{users}</div>; // users is an object, not an array
}

// Wrong 3: Date object rendered directly
function Clock() {
  return <p>{new Date()}</p>;
  // Date is an object, not a string
}

// Wrong 4: spreading an object where an array is expected
const obj = { a: 1, b: 2 };
return <div>{...obj}</div>; // spread creates an object child`,
    goodCode: `// Fix 1: render a property of the object
function Profile() {
  const user = { name: 'Samrat', age: 30 };
  return <div>{user.name} - {user.age}</div>;
}

// Fix 2: map over an array of objects
function UserList() {
  const [users, setUsers] = useState([]);
  useEffect(() => {
    fetch('/api/users').then(r => r.json()).then(setUsers);
  }, []);
  return (
    <ul>
      {users.map(u => <li key={u.id}>{u.name}</li>)}
    </ul>
  );
}

// Fix 3: convert Date to a string
function Clock() {
  return <p>{new Date().toLocaleString()}</p>;
}

// Fix 4: use Object.values() when the shape is an object of items
const obj = { a: { name: 'A' }, b: { name: 'B' } };
return <ul>{Object.values(obj).map(item => <li key={item.name}>{item.name}</li>)}</ul>;

// Fix 5: JSON.stringify for debugging an object
return <pre>{JSON.stringify(users, null, 2)}</pre>;`,
    steps: [
      "Read the error - it names the object's keys (e.g. {name, age}), which identifies the object",
      "Find the JSX expression that renders the object directly - often a variable from state or props",
      "Render a property of the object instead of the whole object: user.name, item.title",
      "If the object comes from an API, check whether you expected an array (map over it) or an object (render its properties)",
      "For Date objects, call .toLocaleString() or .toISOString() before rendering",
      "Use Object.values() to turn an object of items into an array before mapping"
    ],
    faqs: [
      {q: "What types can React render?", a: "React can render strings, numbers, null, undefined, booleans (which render nothing), React elements, and arrays of these. Objects, functions, and symbols are not valid children."},
      {q: "Why does the error say 'found: object with keys {name}'?", a: "React shows the object's keys to help you identify which object is being rendered. If it shows {name, age}, the object has those properties - look for the variable that holds it."},
      {q: "Can I render an object as JSON?", a: "Yes - JSON.stringify(user) or JSON.stringify(user, null, 2) inside a <pre> tag. Useful for debugging, but not for production UI."},
      {q: "What about arrays of objects?", a: "Arrays are valid children, but each element must be a valid child. An array of objects is not valid. Map over the array to render each object's properties: users.map(u => <li key={u.id}>{u.name}</li>)."},
      {q: "Why does my API data cause this error?", a: "APIs often return an object like { data: [...], meta: {...} }. If you pass the top-level object to JSX, React sees an object. Unwrap it: users.map(...) or users.data.map(...)."}
    ],
    related: ['cannot-read-properties-of-undefined-reading-map', 'each-child-in-list-unique-key-prop'],
    deepDive: [
      {
        heading: 'The object keys hint: read it carefully',
        blocks: [
          `The error message includes "found: object with keys {name, age}" - that is the exact set of keys React saw. Search your component for an object with those keys. It is usually a state variable or a prop.`,
          `If the keys are {data, status}, it is likely an API response wrapper. If the keys are {$$typeof, type, ...}, it is a React element (should be valid) - check for an accidental object spread.`
        ]
      },
      {
        heading: 'API response shapes: array vs object',
        blocks: [
          `A common cause: the API returns { data: [...] } but the component renders {response}. React sees an object with key data. The fix is to unwrap: response.data.map(...).`,
          `Log the response to see its shape: console.log(res). If it is an array, map over it. If it is an object, render its properties or unwrap the nested array.`
        ]
      },
      {
        heading: 'Date objects: the hidden object child',
        blocks: [
          `new Date() is an object. Rendering it directly triggers this error. Always convert: new Date().toLocaleString(), .toISOString(), or .getFullYear().`,
          `Same for other built-in objects: Map, Set, RegExp. Convert them to arrays (Array.from(map)) or strings before rendering.`
        ]
      },
      {
        heading: 'Object.values() for object-shaped collections',
        blocks: [
          `If your data is an object of items like { a: { name: 'A' }, b: { name: 'B' } }, Object.values(obj) returns an array of the values, which you can map over.`,
          `For key-value pairs, Object.entries(obj) returns [key, value] tuples. Use it when you need both the key and the value in the render.`
        ]
      }
    ],
    searchKeywords: ["objects are not valid as a react child", "react object child", "react error 31", "react object with keys", "react render object"]
  },
  {
    slug: 'cannot-update-component-while-rendering-different-component',
    title: "Fix React: Cannot update a component while rendering a different component",
    exactMessage: "Cannot update a component (`App`) while rendering a different component (`Child`). To locate the bad setState() call inside `Child`, follow the stack trace as described in https://reactjs.org/link/setstate-in-render",
    metaTitle: "Fix React Cannot Update Component While Rendering",
    metaDescription: "Fix React 'Cannot update a component while rendering'. Stop calling parent setState from a child render phase with real code and useEffect patterns.",
    shortAnswer: "This warning means a component is calling another component's state setter during its own render. The most common pattern is a child component calling a parent's setState inside its render body or JSX - for example, when a route guard redirects and calls setLoginModalShow(true) during render. React forbids this because it causes unpredictable render order and extra renders. Fix by moving the setState call into useEffect or an event handler.",
    cause: "React renders components in a tree, top-down. Calling a parent's setState from a child's render phase interrupts the parent's render, which is already in progress. React warns to prevent unpredictable behavior. The stack trace names both components - the one being rendered (Child) and the one whose state is being updated (App). Common causes: calling a prop setter inside a child's render body, calling setState during a render-time conditional (if (isLoggedIn) setShowModal(true)), or a library that updates state during render.",
    badCode: `// Wrong 1: child calls parent setState during render
function Child({ setParentValue }) {
  setParentValue('hello'); // runs on every render -> warning
  return <div>Child</div>;
}

// Wrong 2: route guard redirects and calls parent setter during render
function PrivateRoute({ isAuthorized, setLoginModalShow }) {
  if (!isAuthorized) {
    setLoginModalShow(true); // called during render, not in effect
    return null;
  }
  return <Outlet />;
}

// Wrong 3: conditional setState in render body
function Child({ isLoggedIn, setShowModal }) {
  if (isLoggedIn) {
    setShowModal(true); // runs during render
  }
  return <div>...</div>;
}`,
    goodCode: `// Fix 1: move setState into useEffect
function Child({ setParentValue }) {
  useEffect(() => {
    setParentValue('hello');
  }, [setParentValue]);
  return <div>Child</div>;
}

// Fix 2: route guard - redirect inside useEffect
function PrivateRoute({ isAuthorized, setLoginModalShow }) {
  useEffect(() => {
    if (!isAuthorized) {
      setLoginModalShow(true);
    }
  }, [isAuthorized, setLoginModalShow]);
  return isAuthorized ? <Outlet /> : null;
}

// Fix 3: conditional setState - move into useEffect
function Child({ isLoggedIn, setShowModal }) {
  useEffect(() => {
    if (isLoggedIn) {
      setShowModal(true);
    }
  }, [isLoggedIn, setShowModal]);
  return <div>...</div>;
}

// Fix 4: if the update is a response to an event, call it in the handler
function Child({ setParentValue }) {
  const handleClick = () => setParentValue('hello');
  return <button onClick={handleClick}>Click</button>;
}`,
    steps: [
      "Read the warning - it names the component being rendered (Child) and the component whose state is updated (App)",
      "Search the Child component for setState calls inside the render body or JSX (not inside useEffect, event handlers, or callbacks)",
      "Move the setState call into a useEffect with the correct dependencies",
      "If the setState is a response to a user event, move it into the event handler",
      "Check third-party components - some libraries call setState during render; upgrade or wrap them",
      "Use the stack trace to find the exact line in Child that called the parent setter"
    ],
    faqs: [
      {q: "Is this a warning or an error?", a: "In React 18+ it is a warning (console.error). The app may still work, but it indicates a render-phase update that can cause unpredictable behavior and extra renders. Treat it as a bug."},
      {q: "Why does my route guard trigger this warning?", a: "A route guard often calls setLoginModalShow(true) or navigate() during render when authorization fails. Move that logic into useEffect - the effect runs after render, which is safe."},
      {q: "What is a render-phase update?", a: "An update to state that happens while React is rendering a component. It is only allowed on the same component that is being rendered, and only with the same setState function from that component's own useState. Updating another component's state during render is forbidden."},
      {q: "Can I ignore this warning?", a: "No - it can cause stale closures, double renders, and in React 18 concurrent mode, unpredictable UI. Fix it by moving the setState to useEffect or an event handler."},
      {q: "How do I find the exact line?", a: "The warning includes a component stack trace. In development, React logs the stack of the setState call. Read it from bottom to top to find the Child component and the line that called the setter."}
    ],
    related: ['too-many-renders-react-limits-number-of-renders', 'maximum-update-depth-exceeded'],
    deepDive: [
      {
        heading: 'The route guard anti-pattern',
        blocks: [
          `A common pattern: a PrivateRoute component checks isAuthorized and calls setLoginModalShow(true) or navigate('/login') during render. This triggers the warning because it updates App's state while PrivateRoute is rendering.`,
          `Fix: move the redirect logic into useEffect. useEffect runs after the render is committed, so updating state there is safe. The dependencies should include isAuthorized and the setter.`
        ]
      },
      {
        heading: 'Why React forbids cross-component render updates',
        blocks: [
          `React renders components top-down. If a child updates the parent's state during render, the parent must re-render before it finishes rendering - which React does not support. It can cause the parent to see inconsistent state.`,
          `The rule: a component can only update its own state during render (with the setState from its own useState). It cannot update a parent's or sibling's state. That must happen in an event handler or effect.`
        ]
      },
      {
        heading: 'Third-party libraries that trigger this warning',
        blocks: [
          `Some libraries call setState during render internally - for example, older versions of certain UI libraries or state management tools. The warning points to the library component, not your code.`,
          `Fix: upgrade the library to a version that supports React 18. If no fix is available, consider wrapping the component in a boundary or replacing it. Check the library's GitHub issues for this warning.`
        ]
      },
      {
        heading: 'Event handlers vs effects: when to use which',
        blocks: [
          `If the setState is a response to a user action (click, submit, change), it belongs in the event handler - not in render. Event handlers run after the user interacts, which is safe.`,
          `If the setState is a side effect of a render (data fetching, subscription, logging), it belongs in useEffect. Effects run after the render is committed, so they can safely update state.`
        ]
      }
    ],
    searchKeywords: ["cannot update a component while rendering a different component", "react setState in render", "react warning update while rendering", "react cross component update", "react useEffect setState warning"]
  },
  {
    slug: 'reactdom-render-not-supported-react-18',
    title: "Fix React: ReactDOM.render is no longer supported in React 18",
    exactMessage: "Warning: ReactDOM.render is no longer supported in React 18. Use createRoot instead. Until you switch to the new API, your app will behave as if it's running React 17.",
    metaTitle: "Fix ReactDOM.render Not Supported in React 18",
    metaDescription: "Fix React 'ReactDOM.render is no longer supported in React 18'. Switch to createRoot, update index.js and check third-party libraries with real code.",
    shortAnswer: "React 18 removed the old ReactDOM.render API and replaced it with createRoot. If your app or a third-party library still calls ReactDOM.render, you see this warning. Fix your own index.js by using ReactDOM.createRoot. If the warning comes from a library, upgrade that library to a React 18-compatible version.",
    cause: "React 18 introduced a new root API - createRoot - and deprecated ReactDOM.render. The old API still works but puts the app in React 17 compatibility mode (no concurrent features). The warning is shown once per root. Common sources: old index.js files created with Create React App before React 18, third-party libraries that have not been updated (like old UI kits or routing libraries), and tutorials that use the old API.",
    badCode: `// Wrong: old React 18 setup in index.js
import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';

ReactDOM.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
  document.getElementById('root')
);

// Wrong: third-party library still using ReactDOM.render
// This warning appears even if your own code uses createRoot
// The library's internal code calls the deprecated API`,
    goodCode: `// Fix: React 18 createRoot API
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

const container = document.getElementById('root');
const root = createRoot(container);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Fix for third-party libraries:
// 1. Upgrade the library to the latest version
// 2. Check the library's package.json peerDependencies for React 18 support
// 3. If no fix, search for an alternative or wrap the component

// Verify React version:
// package.json: "react": "^18.0.0", "react-dom": "^18.0.0"
// npm ls react react-dom`,
    steps: [
      "Check your index.js / main.jsx - is it using ReactDOM.render?",
      "Replace with createRoot: import { createRoot } from 'react-dom/client';",
      "Create the root: const root = createRoot(document.getElementById('root')); root.render(<App />);",
      "If the warning persists, a third-party library is calling the old API - check its version and upgrade",
      "Verify react and react-dom versions match (npm ls react react-dom)",
      "For libraries with no React 18 support, look for a fork or alternative"
    ],
    faqs: [
      {q: "What is the difference between ReactDOM.render and createRoot?", a: "createRoot is the new React 18 API that enables concurrent features. ReactDOM.render is the legacy API that puts the app in React 17 compatibility mode. Both render the app, but createRoot is required for React 18 features."},
      {q: "Do I need to change anything else besides index.js?", a: "No - createRoot is a drop-in replacement for the root render. Your components work as before. But to use concurrent features (startTransition, useDeferredValue), you need createRoot."},
      {q: "Why does the warning appear even after I updated index.js?", a: "A third-party library is calling ReactDOM.render internally. Check the warning's stack trace for the library name. Upgrade that library to a React 18-compatible version."},
      {q: "Can I ignore this warning?", a: "The app still works in React 17 mode. But you lose concurrent features and may see other warnings. For production apps, switch to createRoot - it is a one-line change."},
      {q: "How do I check if a library is React 18 compatible?", a: "Check the library's package.json peerDependencies - it should include react >=18. Or search the library's changelog for 'React 18 support'. If unsure, test with createRoot and see if the warning disappears."}
    ],
    related: ['invalid-hook-call', 'module-not-found-cant-resolve-react'],
    deepDive: [
      {
        heading: 'The one-line fix in index.js',
        blocks: [
          `Old: ReactDOM.render(<App />, document.getElementById('root')). New: const root = createRoot(document.getElementById('root')); root.render(<App />). The import changes from 'react-dom' to 'react-dom/client'.`,
          `This is the official migration path. React 18.3 also adds deprecation warnings for other removed APIs - clean those up before upgrading to React 19.`
        ]
      },
      {
        heading: 'Third-party libraries: the hidden source',
        blocks: [
          `If your index.js uses createRoot but the warning still appears, a library is calling ReactDOM.render internally. The stack trace in the warning points to the library file - look for node_modules/library-name in the trace.`,
          `Check the library's version and its peerDependencies. Upgrade to the latest version. If the library is abandoned, search for a maintained fork or an alternative.`
        ]
      },
      {
        heading: 'React 18.3: the deprecation warning release',
        blocks: [
          `React 18.3 is identical to 18.2 in features but adds deprecation warnings for APIs that will be removed in React 19. Use it as a preparation step - run your app, fix all warnings, then upgrade.`,
          `Common warnings in 18.3: ReactDOM.render, unmountComponentAtNode, and other legacy APIs. Clearing them before React 19 avoids surprises.`
        ]
      },
      {
        heading: 'Verifying your React version',
        blocks: [
          `Run npm ls react react-dom to see the installed versions. If they differ (e.g. react 18 and react-dom 17), you have a version mismatch - update both to the same major.`,
          `Check package.json: "react": "^18.0.0" and "react-dom": "^18.0.0". If react-dom is missing, install it - it provides the createRoot API.`
        ]
      }
    ],
    searchKeywords: ["reactdom render is no longer supported", "react 18 createroot", "reactdom.render deprecated", "react 18 migration", "createroot react"]
  },
  {
    slug: 'module-not-found-cant-resolve-react',
    title: "Fix React: Module not found: Can't resolve 'react' (or any module)",
    exactMessage: "Module not found: Can't resolve 'react' in '/path/to/your/project/src'",
    metaTitle: "Fix React Module Not Found: Can't Resolve 'react'",
    metaDescription: "Fix React 'Module not found: Can't resolve'. Install missing dependencies, fix import paths, check node_modules and peerDependencies with real commands.",
    shortAnswer: "React 'Module not found: Can't resolve react' means the bundler (Webpack, Vite, or Create React App) could not find the module you imported. The module is either not installed, not in package.json, installed in a different node_modules, or imported with the wrong path. Fix by installing the package, checking the import path, or running npm install from the correct directory.",
    cause: "The bundler resolves imports by searching node_modules. If the package is missing, it throws this error. Common causes: the package was never installed (npm install react), it was installed but not saved to package.json (missing --save), node_modules is corrupted or incomplete, the import path is wrong (import from 'react' vs a relative path), the file is outside the project root, or a monorepo has the package in a different workspace. Case sensitivity on Linux also matters - 'React' is not the same as 'react'.",
    badCode: `// Wrong 1: react not installed
import React from 'react';
// Module not found: Can't resolve 'react'

// Wrong 2: package installed but not in package.json
// npm install react (without --save) in older npm
// package.json has no react dependency

// Wrong 3: wrong import path
import Button from 'components/Button';
// should be './components/Button' or '@/components/Button'

// Wrong 4: case mismatch on Linux
import React from 'React'; // should be 'react'

// Wrong 5: running from the wrong directory
// cd /wrong/path && npm start
// node_modules is in the project root, not here`,
    goodCode: `// Fix 1: install the missing package
npm install react react-dom
npm install react-router-dom  // if the missing module is react-router-dom

// Fix 2: check package.json has the dependency
// package.json:
// "dependencies": {
//   "react": "^18.2.0",
//   "react-dom": "^18.2.0"
// }

// Fix 3: correct the import path
import Button from './components/Button';
import Button from '@/components/Button'; // if using path alias

// Fix 4: use lowercase for package names
import React from 'react';

// Fix 5: run from the project root
cd /path/to/project
npm install
npm start

// Fix 6: clean and reinstall
rm -rf node_modules package-lock.json
npm install

// Fix 7: check for multiple react versions
npm ls react react-dom`,
    steps: [
      "Read the error - it names the missing module (react, react-router-dom, etc.)",
      "Run npm install <module-name> in the project root",
      "Check package.json - is the module in dependencies? If not, npm install --save it",
      "Verify the import path - relative paths need ./ or ../; alias paths need the alias configured",
      "Run from the project root (where package.json and node_modules are)",
      "If the module is installed but still missing, delete node_modules and package-lock.json, then npm install",
      "For monorepos, check that the package is installed in the right workspace"
    ],
    faqs: [
      {q: "Why does 'Module not found' happen after npm install?", a: "The install may have failed, or you installed in a different directory. Check the terminal for errors, run npm ls <package> to see if it is installed, and ensure you are in the project root."},
      {q: "What is the difference between a relative import and a package import?", a: "Relative: import Button from './Button' - looks for a file in the same directory. Package: import React from 'react' - looks in node_modules. Mixing them causes errors."},
      {q: "Why does it work on Windows but fail on Linux?", a: "Linux is case-sensitive. 'React' and 'react' are different. Use the exact package name from npm. Also check file paths - './Components' vs './components'."},
      {q: "How do I fix 'Can't resolve react-router-dom'?", a: "Install it: npm install react-router-dom. Check package.json has it. If it is installed, check the import path and the version compatibility with React."},
      {q: "What about peerDependencies in a monorepo?", a: "If a workspace package lists react as a peerDependency but not a dependency, the bundler may not resolve it. Add react to the workspace root's dependencies, or run npm install from the root."}
    ],
    related: ['reactdom-render-not-supported-react-18', 'invalid-hook-call'],
    deepDive: [
      {
        heading: 'npm ls: the first diagnostic command',
        blocks: [
          `Run npm ls react react-dom to see the installed versions. If it shows "missing" or "invalid", the package is not installed correctly. If it shows multiple versions (e.g. 17 and 18), you have a dedupe problem.`,
          `For a specific missing module, run npm ls <module-name>. If it is not listed, install it: npm install <module-name>. If it is listed but the bundler cannot find it, the issue is the import path or the working directory.`
        ]
      },
      {
        heading: 'Relative vs package imports: the path mistake',
        blocks: [
          `import React from 'react' - package import. import Button from './Button' - relative import. import Button from 'components/Button' - this is neither, unless you configured a path alias.`,
          `If you use a path alias (like @/components), check the bundler config (vite.config.js, jsconfig.json, tsconfig.json). Without the alias, the bundler looks for a package named 'components' in node_modules - which does not exist.`
        ]
      },
      {
        heading: 'Cleaning node_modules: the reset that fixes most cases',
        blocks: [
          `Corrupted or partially installed node_modules is a common cause. Delete node_modules and package-lock.json, then run npm install. This reinstalls everything from package.json.`,
          `On Windows: rmdir /s /q node_modules && del package-lock.json. On macOS/Linux: rm -rf node_modules package-lock.json. Then npm install. If the error persists, check package.json for the dependency.`
        ]
      },
      {
        heading: 'Monorepo and workspace issues',
        blocks: [
          `In a monorepo, a package may be installed in the root node_modules but the app runs in a subfolder. The bundler resolves from the app's directory, which may not see the root node_modules.`,
          `Fix: install the dependency in the app's workspace (npm install -w apps/web react), or hoist it to the root. Check the workspace configuration in package.json (workspaces field).`
        ]
      }
    ],
    searchKeywords: ["module not found can't resolve react", "react module not found", "can't resolve react", "react missing dependency", "npm module not found react"]
  },
  {
    slug: 'unexpected-token-in-react',
    title: "Fix React: Unexpected token '<' (JSX Parse Error)",
    exactMessage: "SyntaxError: Unexpected token '<'",
    metaTitle: "Fix React Unexpected Token '<' JSX Parse Error",
    metaDescription: "Fix React 'Unexpected token <'. Solve JSX parse errors from .js files, missing presets, wrong import paths and webpack config with real fixes.",
    shortAnswer: "React 'Unexpected token <' means the bundler is trying to parse JSX but the file is being treated as plain JavaScript. The top causes are: a .js file containing JSX instead of .jsx, a missing Babel or Vite React preset, the wrong loader in webpack, or a <script> pointing at a raw .jsx file. Fix by renaming to .jsx/.tsx, enabling the JSX transform, or checking the bundler config.",
    cause: "JSX is not valid JavaScript - a browser or a bundler without a JSX transform sees `<div />` as a syntax error at the `<` character. When a bundler (Vite, Webpack, Create React App) processes a file, it needs to know to apply the JSX transform. Common failure points: the file has a .js extension and the bundler does not apply JSX transform to .js by default (Vite requires .jsx or @vitejs/plugin-react); TypeScript is configured without jsx: react-jsx; a Babel preset is missing; or you are importing a .jsx file from a script tag in plain HTML without the bundler.",
    badCode: `// Wrong 1: JSX in a .js file (Vite treats .js as plain JS)
// src/App.js
function App() {
  return <div>Hello</div>;  // SyntaxError: Unexpected token '<'
}

// Wrong 2: Vite missing React plugin
// vite.config.js
import { defineConfig } from 'vite';
export default defineConfig({});  // no react plugin -> JSX not transformed

// Wrong 3: <script> loading raw JSX in HTML
<script src="app.jsx"></script>
// Browser parses app.jsx as plain JS -> Unexpected token '<'

// Wrong 4: tsconfig missing jsx setting
// tsconfig.json
{
  "compilerOptions": {}  // no "jsx": "react-jsx"
}

// Wrong 5: import path points at a .jsx file inside node_modules
import Foo from 'my-pkg/Foo.jsx';  // pkg ships untransformed JSX`,
    goodCode: `// Fix 1: rename to .jsx or .tsx (Vite + CRA)
// src/App.jsx
function App() {
  return <div>Hello</div>;
}

// Fix 2: install and configure the Vite React plugin
// npm install -D @vitejs/plugin-react
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()] });

// Fix 3: never ship raw JSX to the browser - use a bundler
// Build with Vite/CRA, ship the dist/ output to <script>

// Fix 4: tsconfig jsx setting
// tsconfig.json
{
  "compilerOptions": {
    "jsx": "react-jsx"
  }
}

// Fix 5: for packages that ship JSX, configure the bundler to transform
// Vite: add the package to optimizeDeps.exclude or configure resolve
// Webpack: add babel-loader for the package with include: /node_modules\\/my-pkg/

// Fix 6: if importing .jsx directly, use explicit extension in Vite
import Foo from './Foo.jsx';`,
    steps: [
      "Read the stack trace - it names the file and the line with the < token",
      "Check the file extension - .jsx or .tsx for React components, not .js",
      "For Vite: confirm @vitejs/plugin-react is installed and in vite.config.js plugins array",
      "For TypeScript: confirm tsconfig.json has jsx: react-jsx or jsx: react",
      "Check the HTML - never point a <script src> at a raw .jsx file",
      "For third-party packages that ship JSX, add them to the bundler's transform config"
    ],
    faqs: [
      {q: "Why does 'Unexpected token <' only happen in production build?", a: "Development uses the dev server which often transforms JSX on the fly. The production build (vite build / react-scripts build) runs the bundler's full pipeline - if the JSX transform is missing or misconfigured, the error surfaces only at build time."},
      {q: "Do I need to rename every .js file to .jsx?", a: "Only files that contain JSX. A file with pure JavaScript (helper functions, utilities) can stay .js. Vite and CRA treat .jsx as JSX-enabled and .js as plain JS by default."},
      {q: "How do I fix it in Create React App?", a: "CRA handles JSX transform automatically for files inside src/. If you see this error, check that the file is inside src/ and uses the correct extension. For files outside src/, CRA may not transform them."},
      {q: "What about webpack? I set up the loader myself.", a: "Ensure babel-loader (or swc-loader) runs on your .jsx/.js files. The test regex in module.rules must include .jsx, and babel-loader needs @babel/preset-react in its presets."},
      {q: "Can 'Unexpected token <' come from an HTML file?", a: "Yes - if you try to import an .html file (like import html from './page.html'), webpack tries to parse it as JS and the leading < fails. Configure a loader (html-loader) for .html files."}
    ],
    related: ['module-not-found-cant-resolve-react', 'objects-are-not-valid-as-react-child'],
    deepDive: [
      {
        heading: 'Vite vs CRA vs Webpack: where the transform lives',
        blocks: [
          `Vite: JSX transform comes from @vitejs/plugin-react. Add it to vite.config.js plugins. Vite only applies it to .jsx/.tsx by default - .js files with JSX fail.`,
          `Create React App: transform is built-in for files under src/. If you add files outside src/, CRA may not transform them. Webpack: you need babel-loader or swc-loader in module.rules with a test that matches .jsx.`
        ]
      },
      {
        heading: 'TypeScript: the jsx compiler option',
        blocks: [
          `In tsconfig.json, compilerOptions.jsx must be "react-jsx" (React 17+ automatic runtime) or "react" (classic runtime). Without it, TSX files are parsed as plain TS and the < is a syntax error.`,
          `Also check "jsxImportSource" if you use a non-React JSX runtime (Preact, Solid). Wrong value causes the same error even when the syntax is valid.`
        ]
      },
      {
        heading: 'The raw <script src="app.jsx"> mistake',
        blocks: [
          `Browsers do not understand JSX. If your index.html has <script src="app.jsx"></script>, the browser downloads the file and tries to parse <div> as JavaScript - instant Unexpected token.`,
          `The fix is to run a bundler: Vite, CRA, or Webpack builds dist/bundle.js. The HTML loads that bundle, not the source .jsx. This is the standard React project setup.`
        ]
      },
      {
        heading: 'Third-party packages that ship JSX',
        blocks: [
          `Some npm packages publish .jsx or .tsx source (usually a bug or intentional for tree-shaking). If your bundler does not transform node_modules, the import fails with Unexpected token <.`,
          `Vite: add the package to optimizeDeps.exclude and configure esbuild's loader for it. Webpack: add a rule with include: /node_modules\\/package-name/ and babel-loader. Usually, upgrading the package fixes it.`
        ]
      }
    ],
    searchKeywords: ["unexpected token in react", "unexpected token <", "react jsx parse error", "react syntax error <", "vite jsx unexpected token"]
  },
  {
    slug: 'rendered-more-hooks-than-during-previous-render',
    title: "Fix React: Rendered more hooks than during the previous render",
    exactMessage: "Error: Rendered more hooks than during the previous render.",
    metaTitle: "Fix React Rendered More Hooks Than Previous Render",
    metaDescription: "Fix React 'Rendered more hooks than during the previous render'. Stop the crash from conditional hooks, early returns and loops with real code patterns.",
    shortAnswer: "React 'Rendered more hooks than during the previous render' means a hook was called conditionally - the component ran more hooks on this render than on the last one. Hooks must be called in the same order every render. The fix is to move all hooks to the top level of the component, before any early return, and remove conditions around them.",
    cause: "React tracks hooks by call order, not by name. Every render must call the same hooks in the same sequence. If a hook is inside an if, for, while, or after a conditional return, React sees a different hook count on the next render and throws this error. The error message usually shows both counts (e.g. '7 hooks before, 5 hooks now') - the difference is the number of hooks that were skipped. Common patterns: early return before a hook, hook inside a conditional block, hook inside a loop, or hook inside a callback that is sometimes called.",
    badCode: `// Wrong 1: early return before a hook
function User({ user }) {
  if (!user) return null;  // early return
  const [name, setName] = useState(user.name);  // hook after conditional return
  return <div>{name}</div>;
}

// Wrong 2: hook inside an if
function App({ isLoggedIn }) {
  if (isLoggedIn) {
    const [user, setUser] = useState(null);  // conditional hook
  }
  return <div>...</div>;
}

// Wrong 3: hook inside a loop
function List({ items }) {
  const results = [];
  for (const item of items) {
    const [value] = useState(item);  // hook inside loop - varies by items.length
    results.push(value);
  }
  return <ul>{results.map((v, i) => <li key={i}>{v}</li>)}</ul>;
}

// Wrong 4: hook in a nested function only called sometimes
function App({ cond }) {
  if (cond) {
    const helper = () => { useState(0); };  // hook in nested fn
    helper();
  }
  return <div />;
}`,
    goodCode: `// Fix 1: call all hooks before the early return
function User({ user }) {
  const [name, setName] = useState(user?.name || '');
  if (!user) return null;
  return <div>{name}</div>;
}

// Fix 2: move the hook outside the condition
function App({ isLoggedIn }) {
  const [user, setUser] = useState(null);
  if (isLoggedIn) {
    // use the state here, do not call hooks
  }
  return <div>...</div>;
}

// Fix 3: hooks go at the top, map after
function List({ items }) {
  const [selected, setSelected] = useState(null);
  return (
    <ul>
      {items.map(item => (
        <li key={item.id} onClick={() => setSelected(item.id)}>
          {item.name}
        </li>
      ))}
    </ul>
  );
}

// Fix 4: if you need per-item state, extract a component
function ListItem({ item }) {
  const [value] = useState(item);
  return <li>{value}</li>;
}
function List({ items }) {
  return <ul>{items.map(i => <ListItem key={i.id} item={i} />)}</ul>;
}`,
    steps: [
      "Read the error - it states how many hooks ran before and how many now (e.g. 7 vs 5)",
      "Search the component for hooks (useState, useEffect, useMemo, useContext, useRef, useReducer) that are not at the top level",
      "Move every hook to the top of the component - before any if, for, while, or early return",
      "If a hook was inside a condition, lift it out and use the condition inside the hook or in the JSX",
      "If you need per-item state, extract the item into its own component and call the hook there",
      "Use ESLint react-hooks/rules-of-hooks to catch this at commit time"
    ],
    faqs: [
      {q: "Why can't hooks be conditional?", a: "React tracks hooks by call order. If the order changes between renders, React assigns state to the wrong hook. Conditional calls break the order - so hooks must be called in the same sequence every render."},
      {q: "What is an 'early return' and why does it break hooks?", a: "return null before a hook means the hook does not run on the render where the condition is false. The next render runs the hook - but React sees a different hook count. Call all hooks first, then do the conditional return."},
      {q: "How do I call a hook inside a loop?", a: "You do not. Extract the loop body into a child component and call the hook there. Each child gets its own hook state - React can handle that."},
      {q: "What if I only need the hook sometimes?", a: "Call it always. If the value is unused, it is cheap. A conditional hook is never the right fix - the rule exists to keep state consistent."},
      {q: "Does this apply to custom hooks too?", a: "Yes. Custom hooks follow the same rules. They must be called at the top level of a component or another custom hook, never conditionally."}
    ],
    related: ['invalid-hook-call', 'maximum-update-depth-exceeded'],
    deepDive: [
      {
        heading: 'Reading the hook count: 7 before, 5 now',
        blocks: [
          `The error message usually includes the count difference: "Rendered more hooks than during the previous render". In React 18 development mode, it also shows the call order. If you see a jump from 5 to 7, two hooks were skipped on the previous render - look for a conditional return or if-block that wrapped them.`,
          `The count difference is the number of hooks behind a condition. If 5 hooks ran before and 7 now, the previous render took an early return that skipped 2 hooks - find that branch and move the hooks above it.`
        ]
      },
      {
        heading: 'The early return trap',
        blocks: [
          `A very common pattern: if (!data) return null; followed by useEffect that fetches data. The first render (data null) skips the effect. The second render runs the effect - hook count changes - error.`,
          `Fix: put all hooks first, then the return. The effect runs on every render (its deps control when it fetches). The return null still works - it just happens after all hooks have run.`
        ]
      },
      {
        heading: 'Per-item state: extract a child component',
        blocks: [
          `If you need per-item state (open/closed, hover, local input), do not call hooks in a loop. Extract a component: the child runs its own hooks, the parent maps over items.`,
          `The child component handles its own state independently - React supports that. The list itself only maps. This is the idiomatic pattern for per-item state.`
        ]
      },
      {
        heading: 'ESLint plugin catches this at PR time',
        blocks: [
          `The react-hooks/rules-of-hooks ESLint rule flags any hook that is conditional, in a loop, or outside a component. Install: npm install -D eslint-plugin-react-hooks. Configure: "plugins": ["react-hooks"], "rules": {"react-hooks/rules-of-hooks": "error"}.`,
          `Enable it in your CI pipeline - the error is caught at PR time instead of at runtime in production. This is the single most valuable React ESLint rule.`
        ]
      }
    ],
    searchKeywords: ["rendered more hooks than during previous render", "react hooks count error", "react conditional hook", "react hooks rules", "react early return hook error"]
  },
  {
    slug: 'cannot-destructure-property-of-undefined',
    title: "Fix React: Cannot destructure property of 'undefined'",
    exactMessage: "TypeError: Cannot destructure property 'data' of 'undefined' as it is undefined.",
    metaTitle: "Fix React Cannot Destructure Property of Undefined",
    metaDescription: "Fix React 'Cannot destructure property of undefined'. Stop crashes from async data, missing context and API responses with default values and optional chaining.",
    shortAnswer: "React 'Cannot destructure property of undefined' means you tried to unpack a variable that is undefined - for example const { data } = response when response is undefined. The causes: state or prop initialized as undefined, an API call that has not resolved yet, a context value that was not wrapped in a Provider, or a hook returning undefined. Fix with default values, optional chaining, or conditional rendering.",
    cause: "Destructuring is strict - const { data } = obj reads obj.data immediately. If obj is undefined, JavaScript throws this TypeError before any check can run. In React the common triggers are: useState() with no initial value (state is undefined on first render), useContext() outside the Provider (returns the default - often undefined), a custom hook that returns undefined on error, an API response destructured before the data arrives, or props that were not passed. The error message names the exact property - that is your clue to the source.",
    badCode: `// Wrong 1: state initialized as undefined
function User() {
  const [user, setUser] = useState();  // undefined
  const { name } = user;  // crash on first render
  return <div>{name}</div>;
}

// Wrong 2: useContext outside a Provider
const UserContext = createContext();  // default is undefined
function Child() {
  const { name } = useContext(UserContext);  // undefined -> crash
  return <div>{name}</div>;
}

// Wrong 3: API response destructured before it arrives
function Profile() {
  const [response, setResponse] = useState(null);
  useEffect(() => {
    fetch('/api/me').then(r => r.json()).then(setResponse);
  }, []);
  const { email } = response;  // response is null on first render
  return <div>{email}</div>;
}

// Wrong 4: prop not passed
function Card({ user }) {
  const { name } = user;  // user undefined if not passed
  return <div>{name}</div>;
}
<Card />;  // no user prop -> crash`,
    goodCode: `// Fix 1: default value in useState
function User() {
  const [user, setUser] = useState({ name: '' });
  const { name } = user;
  return <div>{name}</div>;
}

// Fix 2: useContext with a typed default
const UserContext = createContext({ name: '', email: '' });
function Child() {
  const { name } = useContext(UserContext);  // safe default
  return <div>{name}</div>;
}

// Fix 3: conditional destructuring / optional chaining
function Profile() {
  const [response, setResponse] = useState(null);
  useEffect(() => {
    fetch('/api/me').then(r => r.json()).then(setResponse);
  }, []);
  const email = response?.email;  // undefined if response is null
  return <div>{email ?? 'Loading...'}</div>;
}

// Fix 4: default prop value
function Card({ user = { name: '' } }) {
  const { name } = user;
  return <div>{name}</div>;
}

// Fix 5: guard before destructuring
function Profile() {
  const [response, setResponse] = useState(null);
  if (!response) return <div>Loading...</div>;
  const { email } = response;
  return <div>{email}</div>;
}`,
    steps: [
      "Read the error - it names the property being destructured (e.g. 'data' or 'name')",
      "Find the destructuring line - const { X } = Y - and identify Y",
      "Check how Y was created: useState() with no default, useContext outside Provider, API data before load, or a missing prop",
      "Add a default value: useState({ data: null }) or a default prop user = {}",
      "Or use optional chaining: const data = response?.data - no throw, undefined if missing",
      "Or guard: if (!response) return <Loading />; before the destructuring"
    ],
    faqs: [
      {q: "What is the difference between destructuring undefined and null?", a: "Both throw the same error - 'Cannot destructure property of undefined' or of null. JavaScript does not coerce either. Use optional chaining (obj?.prop) or a default value (obj = {}) to handle both."},
      {q: "Why does it work after a re-render?", a: "On first render, the state or API data is undefined/null. After the effect runs and setState fires, the component re-renders with data - so the second render works. But the first render already crashed. Add a default or guard."},
      {q: "How do I fix useContext outside Provider?", a: "Give the context a typed default: createContext({ name: '', email: '' }). Then useContext returns that default instead of undefined. Or check that the component is inside the Provider."},
      {q: "Can I use optional chaining with destructuring?", a: "Not directly - const { data } = obj?.data does not work if obj is undefined. Instead do const data = obj?.data or const { data } = obj ?? {}. The second destructures an empty object - data is undefined, no crash."},
      {q: "Why does my custom hook return undefined?", a: "A custom hook that catches errors or has a loading state may return undefined early. Check the hook - or wrap the return in the component: const data = useData() ?? {}. Better: fix the hook to always return a consistent shape."}
    ],
    related: ['cannot-read-properties-of-undefined-reading-map', 'objects-are-not-valid-as-react-child'],
    deepDive: [
      {
        heading: 'Finding the undefined source',
        blocks: [
          `Read the error message - it names the property (e.g. 'data', 'name', 'email') and the destructuring line. Find that line and look up the variable being destructured.`,
          `The stack trace shows the component and the render path. The variable is usually: a state value with no initial value, a context value from a Provider that is missing, a prop that was not passed, or an API response before it loaded.`
        ]
      },
      {
        heading: 'The async data pattern: guard before destructuring',
        blocks: [
          `If the data comes from an API, the first render has null or undefined. Destructuring immediately crashes. The fix is to guard before destructuring: if (!data) return <Loading />; or use optional chaining: const email = data?.email;.`,
          `Better still: initialize state with the right shape - useState({ email: '' }) - so the first render is safe. The API response overwrites it. No guard needed in the render body.`
        ]
      },
      {
        heading: 'useContext: the missing Provider problem',
        blocks: [
          `useContext returns the context default when no Provider wraps the component. If the default is undefined (which is what createContext() gives), destructuring it crashes.`,
          `Fix 1: pass a typed default to createContext - createContext({ name: '', email: '' }). Fix 2: check that the component is actually rendered inside a <UserContext.Provider value={...}>. Fix 3: use a custom hook that throws a clear error: function useUser() { const ctx = useContext(UserContext); if (!ctx) throw new Error('useUser must be used inside UserProvider'); return ctx; }.`
        ]
      },
      {
        heading: 'Optional chaining vs default value: which to use',
        blocks: [
          `Optional chaining (obj?.prop) returns undefined if obj is null/undefined. Useful for reading - but if you destructure, you still need a default.`,
          `Default value (const { prop } = obj ?? {}) destructures an empty object - prop is undefined, no crash. Use it when you need the destructured variable. Use optional chaining when you only need one property and want undefined as fallback.`
        ]
      }
    ],
    searchKeywords: ["cannot destructure property of undefined", "react destructuring undefined", "cannot destructure property data of undefined", "react usecontext undefined", "react destructure error"]
  },
  {
    slug: 'cors-error-react-fetch',
    title: "Fix React: CORS error when calling an API",
    exactMessage: "Access to fetch at 'https://api.example.com/data' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.",
    metaTitle: "Fix React CORS Error When Calling API",
    metaDescription: "Fix React CORS error in fetch/axios. Configure the backend, add a proxy in dev and understand why CORS is a server problem, with real code examples.",
    shortAnswer: "CORS is a browser security feature - not a React bug. The browser blocks a cross-origin request if the server does not send an Access-Control-Allow-Origin header. Fix it on the server: add the header for your React origin. In development, use Vite or CRA's proxy so the request looks same-origin. In production, configure the API server to allow your frontend domain.",
    cause: "Browsers enforce the Same-Origin Policy for fetch/XHR. When React on localhost:3000 calls an API on localhost:5000 (or any different domain, port, or protocol), the request is cross-origin. The browser sends a preflight OPTIONS request first; if the server does not respond with the correct CORS headers (Access-Control-Allow-Origin, Access-Control-Allow-Methods, Access-Control-Allow-Headers), the browser blocks the actual request and shows this error. The request never reaches the server - it is blocked client-side. Fixing it requires the server to opt in by sending the headers.",
    badCode: `// Wrong 1: React tries to call a cross-origin API directly
fetch('http://localhost:5000/api/data')
  .then(r => r.json())
  .then(data => console.log(data))
  .catch(err => console.log(err));
// Browser console:
// Access to fetch at 'http://localhost:5000/api/data' from origin
// 'http://localhost:3000' has been blocked by CORS policy

// Wrong 2: axios with no proxy
axios.get('http://localhost:5000/api/data');
// same CORS error

// Wrong 3: production API not allowing the frontend origin
fetch('https://api.mydomain.com/data');
// if api.mydomain.com does not send Access-Control-Allow-Origin: https://app.mydomain.com,
// browser blocks it`,
    goodCode: `// Fix 1: server sends CORS headers (Express example)
// server.js
const cors = require('cors');
app.use(cors({ origin: 'http://localhost:3000' }));
// or for production:
app.use(cors({ origin: ['https://app.mydomain.com'] }));

// Fix 2: Vite dev proxy (development only)
// vite.config.js
export default {
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
};
// Then call fetch('/api/data') - browser sees same-origin

// Fix 3: CRA proxy (Create React App)
// package.json
{
  "proxy": "http://localhost:5000"
}
// fetch('/api/data') -> CRA dev server proxies to :5000

// Fix 4: production - configure backend
// Express with CORS:
app.use(cors({
  origin: 'https://app.mydomain.com',
  credentials: true
}));

// Fix 5: for preflight, ensure OPTIONS returns the headers
app.options('*', cors());  // or the cors middleware handles it

// Verify: curl -H "Origin: http://localhost:3000" -I http://localhost:5000/api/data`,
    steps: [
      "Open the browser DevTools console - the CORS error names the blocked origin and the missing header",
      "Check the Network tab - is the request OPTIONS (preflight) or the actual GET/POST?",
      "Fix the server: add Access-Control-Allow-Origin for your frontend origin",
      "For local dev, use a proxy (Vite server.proxy, CRA package.json proxy) so the request is same-origin",
      "Verify the server response with curl: curl -I -H 'Origin: http://localhost:3000' http://localhost:5000/api/data - look for Access-Control-Allow-Origin",
      "For credentials (cookies), the server must also send Access-Control-Allow-Credentials: true and the origin cannot be '*'"
    ],
    faqs: [
      {q: "Is CORS a React bug?", a: "No - CORS is enforced by the browser. React is just making a fetch/axios call. The fix is always on the server: send the correct headers. React cannot bypass CORS."},
      {q: "Why does my request work in Postman but fail in the browser?", a: "Postman is not a browser and does not enforce CORS. The browser sends a preflight OPTIONS and checks the response headers. If the server does not send Access-Control-Allow-Origin, the browser blocks the request."},
      {q: "Do I need a proxy in production?", a: "No - in production, the frontend and API should either be same-origin (served from the same domain via a reverse proxy) or the API server must send CORS headers for the frontend domain. Dev proxies are only for local development."},
      {q: "Why does CORS fail with credentials: 'include'?", a: "When you send cookies or Authorization headers, the server must send Access-Control-Allow-Credentials: true AND a specific origin (not '*'). Wildcard origin cannot be combined with credentials - the browser rejects it."},
      {q: "How do I allow multiple origins?", a: "In Express cors: cors({ origin: ['https://a.com', 'https://b.com'] }). In Nginx: add_header Access-Control-Allow-Origin $http_origin; with a map. In Nginx/Cloudflare, use a dynamic origin check instead of a wildcard."}
    ],
    related: ['cannot-read-properties-of-undefined-reading-map', 'hydration-failed-initial-ui-does-not-match'],
    deepDive: [
      {
        heading: 'Why the request never reaches the server',
        blocks: [
          `CORS is enforced by the browser before the request is sent. For non-simple requests (custom headers, non-GET, credentials), the browser sends a preflight OPTIONS. If the preflight response lacks the right headers, the actual request is never sent.`,
          `This is why the server logs show no request - the browser blocked it. Fix the server response headers; do not try to fix it in React.`
        ]
      },
      {
        heading: 'Dev proxy: the localhost fix',
        blocks: [
          `In development, you run React on :3000 and the API on :5000. The cross-origin request triggers CORS. The fix is a dev proxy - the React dev server forwards /api to :5000, so the browser sees a same-origin request.`,
          `Vite: server.proxy in vite.config.js. CRA: proxy in package.json. Next.js: rewrites in next.config.js. Each handles the proxy internally - no CORS headers needed on the API for dev.`
        ]
      },
      {
        heading: 'Production: the API server must allow your origin',
        blocks: [
          `In production, the frontend is at app.mydomain.com and the API at api.mydomain.com. They are different origins (different subdomain). The API must send Access-Control-Allow-Origin: https://app.mydomain.com.`,
          `Express: app.use(cors({ origin: 'https://app.mydomain.com' })). Nginx: add_header. API Gateway / CloudFront: configure CORS at the edge. Spring: @CrossOrigin or a global CorsConfigurationSource.`
        ]
      },
      {
        heading: 'Credentials and wildcards do not mix',
        blocks: [
          `When the request includes cookies (credentials: 'include') or Authorization headers, the server cannot respond with Access-Control-Allow-Origin: *. The browser rejects the wildcard.`,
          `Instead, the server must echo the specific origin: Access-Control-Allow-Origin: https://app.mydomain.com and Access-Control-Allow-Credentials: true. In Express: cors({ origin: 'https://app.mydomain.com', credentials: true }).`
        ]
      }
    ],
    searchKeywords: ["react cors error", "cors error react fetch", "react cors policy", "access-control-allow-origin react", "react axios cors error"]
  },
  {
    slug: 'cannot-find-module-react-scripts',
    title: "Fix React: Cannot find module 'react-scripts'",
    exactMessage: "Cannot find module 'react-scripts'\nRequire stack:\n- /path/to/project/node_modules/react-scripts/scripts/start.js",
    metaTitle: "Fix React Cannot Find Module 'react-scripts'",
    metaDescription: "Fix React 'Cannot find module react-scripts'. Reinstall react-scripts, fix package.json, clear node_modules and check Node version with real commands.",
    shortAnswer: "React 'Cannot find module react-scripts' means Create React App's build tool is missing from node_modules. The package was not installed, was deleted, or is installed in a different location. Fix by running npm install react-scripts (or npm install if it is in package.json), deleting node_modules and reinstalling, or running from the correct project directory.",
    cause: "Create React App projects depend on the react-scripts package for the start, build and test commands. When you run npm start, it invokes node_modules/.bin/react-scripts. If react-scripts is missing from node_modules (not installed, corrupted install, deleted, or installed in a parent directory with a wrong package.json), Node cannot find it. Common causes: running npm start from a directory that does not contain package.json, the package was never installed (a fresh clone without npm install), a version mismatch in package.json, or node_modules was manually modified.",
    badCode: `# Wrong 1: fresh clone, never ran npm install
$ git clone repo && cd repo
$ npm start
# Cannot find module 'react-scripts'
# (node_modules is empty)

# Wrong 2: running from the wrong directory
$ cd /home/user
$ npm start
# Cannot find module 'react-scripts'
# (package.json is in /home/user/my-app)

# Wrong 3: package.json has react-scripts but node_modules is corrupt
$ rm -rf node_modules  # deleted node_modules but did not reinstall
$ npm start
# Cannot find module 'react-scripts'

# Wrong 4: react-scripts is a dependency, but it was installed in a
# different node_modules (e.g. a monorepo root)
$ npm ls react-scripts
# shows react-scripts@5.0.1 (missing in local project)

# Wrong 5: package.json missing react-scripts entirely
# package.json:
{
  "dependencies": {
    "react": "^18.2.0"
    // no react-scripts!
  }
}`,
    goodCode: `# Fix 1: install dependencies in the project root
$ cd /path/to/project  # where package.json lives
$ npm install
$ npm start

# Fix 2: install react-scripts explicitly
$ npm install react-scripts

# Fix 3: verify the package is in package.json
# package.json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-scripts": "5.0.1"
  }
}

# Fix 4: clean reinstall (fixes corrupted node_modules)
$ rm -rf node_modules package-lock.json
$ npm install
$ npm start

# Fix 5: verify the package is installed
$ npm ls react-scripts
# should show react-scripts@5.0.1

# Fix 6: check Node version compatibility
# CRA 5 needs Node 14 or higher
$ node --version

# Fix 7: run with the explicit bin path (last resort)
$ ./node_modules/.bin/react-scripts start`,
    steps: [
      "Confirm you are in the project root: ls package.json should show it",
      "Run npm install - if node_modules is missing, this installs everything from package.json",
      "If react-scripts is not in package.json, add it: npm install react-scripts",
      "If install succeeds but npm start still fails, check npm ls react-scripts - it should show the version",
      "Clean reinstall: rm -rf node_modules package-lock.json && npm install",
      "Check Node version - CRA 5 needs Node 14+. Run node --version",
      "For a monorepo, confirm the package is installed in the app's workspace, not only the root"
    ],
    faqs: [
      {q: "Why does react-scripts keep disappearing after npm install?", a: "Check .gitignore - if node_modules is ignored (correct), but also check that package.json has react-scripts in dependencies. If npm install removes it, the dependency is missing from package.json."},
      {q: "What is react-scripts and why is it needed?", a: "react-scripts is the Create React App build tool. It provides the start, build, test and eject commands. It is a dependency of every CRA project - without it, npm start cannot run."},
      {q: "Should I switch to Vite instead?", a: "For new projects, yes - Vite is faster and has less baggage. For existing CRA projects, staying on CRA is fine until you have time to migrate. The react-scripts missing error is fixable in 30 seconds with npm install."},
      {q: "Why does the error mention a Require stack?", a: "Node shows the full path of the file trying to require react-scripts. This confirms Node is looking in the project directory, not a global location. The path tells you which package.json the install should target."},
      {q: "Can I install react-scripts globally?", a: "No - react-scripts must be a local dependency of the project. Global installs do not work for CRA projects. Use npm install (local). The .bin/react-scripts is resolved from node_modules."}
    ],
    related: ['module-not-found-cant-resolve-react', 'unexpected-token-in-react'],
    deepDive: [
      {
        heading: 'npm ls react-scripts: the diagnostic',
        blocks: [
          `Run npm ls react-scripts. If it shows "empty" or "missing", the package is not installed in the current node_modules. If it shows a version (e.g. react-scripts@5.0.1), the package is there - the problem is something else (wrong directory, corrupted .bin).`,
          `Also check where you are running npm start: pwd should be the project root. If package.json is in a subfolder (my-app/), cd into it first. This is a very common mistake.`
        ]
      },
      {
        heading: 'CRA 5 and Node version: the silent failure',
        blocks: [
          `Create React App 5 requires Node 14 or higher. On older Node, npm install may appear to succeed but react-scripts fails at runtime. Run node --version - if it is below 14, upgrade with nvm or the official installer.`,
          `Also check for multiple Node installations (nvm, system Node, Homebrew Node). The npm you run and the node that runs react-scripts must be the same major version. nvm use 20 makes both consistent.`
        ]
      },
      {
        heading: 'The monorepo: react-scripts installed at the root',
        blocks: [
          `In a monorepo, npm install at the root hoists react-scripts to the root node_modules. If the app's package.json also lists react-scripts, npm may put it in the app's node_modules. The wrong setup: react-scripts only at root, app has no local link.`,
          `Fix: cd into the app's directory and run npm install - react-scripts gets installed in the app's node_modules. Or use npm workspaces properly: root has workspaces: ['apps/*'], npm install from root handles all. Verify with npm ls react-scripts from the app directory.`
        ]
      },
      {
        heading: 'Last resort: run the binary directly',
        blocks: [
          `If npm start fails but node_modules/react-scripts exists, run ./node_modules/.bin/react-scripts start. This bypasses npm script resolution and runs the binary directly. If this works, the npm start script in package.json is pointing at the wrong command.`,
          `Check package.json scripts: "start": "react-scripts start". If the script is missing or has a typo, fix it. Running the binary directly is a diagnostic - fix the package.json script for the real fix.`
        ]
      }
    ],
    searchKeywords: ["cannot find module react-scripts", "react-scripts missing", "react-scripts error", "create react app react-scripts", "npm start react-scripts error"]
  }
];,
  {
    slug: 'setstate-unmounted-component-warning',
    title: "Fix React: Can't perform a state update on an unmounted component",
    exactMessage: "Warning: Can't perform a React state update on an unmounted component. This is a no-op, but it indicates a memory leak in your application. To fix, cancel all subscriptions and asynchronous tasks in a useEffect cleanup function.",
    metaTitle: "Fix React State Update on Unmounted Component Warning",
    metaDescription: "Fix React 'Can't perform a state update on an unmounted component'. Stop the warning from async fetch, setTimeout and subscriptions with useEffect cleanup.",
    shortAnswer: "This warning means an async operation (fetch, setTimeout, subscription) called setState after the component was unmounted - so the setState went nowhere. It usually points to a memory leak. Fix it by cancelling the async task in a useEffect cleanup: use AbortController for fetch, clearTimeout for timers, and a 'cancelled' flag for promises. In React 18 the warning was removed but the underlying bug still exists.",
    cause: "When you start a fetch in useEffect and the component unmounts before the response arrives, the .then(setState) still runs - but the component is gone. React detects the state update on an unmounted component and warns. Same for setTimeout, setInterval, and WebSocket/EventSource subscriptions. The root cause is missing cleanup: useEffect returns a function that React calls on unmount - that is where you cancel the operation. React 18 removed the warning (because StrictMode double-mounts made it noisy) but the bug still happens: wasted network, race conditions, and memory leaks.",
    badCode: `// Wrong 1: fetch without cleanup - component can unmount mid-request
function Profile() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    fetch('/api/user')
      .then(r => r.json())
      .then(setUser);  // runs after unmount if user navigated away
  }, []);
  return <div>{user?.name}</div>;
}

// Wrong 2: setTimeout without clearTimeout
function Toast({ message }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    setTimeout(() => setVisible(false), 3000);  // leaks if unmounted
  }, []);
  return visible ? <div>{message}</div> : null;
}

// Wrong 3: setInterval without clearInterval
function Timer() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    setInterval(() => setTick(t => t + 1), 1000);  // keeps running
  }, []);
  return <div>{tick}</div>;
}

// Wrong 4: subscription without unsubscribe
function Chat() {
  useEffect(() => {
    socket.on('message', msg => setMessages(prev => [...prev, msg]));
  }, []);  // no cleanup -> listener leaks
  return <div>...</div>;
}`,
    goodCode: `// Fix 1: AbortController for fetch
function Profile() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/user', { signal: controller.signal })
      .then(r => r.json())
      .then(setUser)
      .catch(err => {
        if (err.name !== 'AbortError') console.error(err);
      });
    return () => controller.abort();  // cleanup on unmount
  }, []);
  return <div>{user?.name}</div>;
}

// Fix 2: clearTimeout in cleanup
function Toast({ message }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setVisible(false), 3000);
    return () => clearTimeout(id);
  }, []);
  return visible ? <div>{message}</div> : null;
}

// Fix 3: clearInterval in cleanup
function Timer() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return <div>{tick}</div>;
}

// Fix 4: remove listener in cleanup
function Chat() {
  useEffect(() => {
    const handler = msg => setMessages(prev => [...prev, msg]);
    socket.on('message', handler);
    return () => socket.off('message', handler);
  }, []);
  return <div>...</div>;
}`,
    steps: [
      "Read the warning - it names the component that called setState after unmount",
      "Search that component for useEffect hooks that start async work: fetch, axios, setTimeout, setInterval, subscriptions",
      "For fetch: use AbortController - return () => controller.abort() from the effect",
      "For setTimeout/setInterval: store the id and clear it in the cleanup function",
      "For event listeners/subscriptions: remove the listener in the cleanup - return () => socket.off('message', handler)",
      "Alternatively use a 'cancelled' flag: let cancelled = false; ... if (!cancelled) setState(...); return () => { cancelled = true; }"
    ],
    faqs: [
      {q: "Why did React 18 remove this warning?", a: "React 18 StrictMode intentionally double-mounts components in development, which triggered the warning on healthy code. React removed the warning to reduce noise, but the underlying bug - setState after unmount - still exists. Fix it for correctness."},
      {q: "What is an AbortController and how does it help?", a: "AbortController is a browser API for cancelling fetch. Create a controller, pass signal to fetch, and call controller.abort() in the cleanup. The fetch rejects with AbortError - no setState runs."},
      {q: "Do I need cleanup for every useEffect?", a: "Only if the effect starts an operation that can outlive the component - fetch, timers, subscriptions, event listeners. A pure effect (e.g. setting document.title) does not need cleanup."},
      {q: "Why is this called a memory leak?", a: "The async operation (fetch request, timer, socket listener) stays alive in memory after the component unmounts. If it holds a reference to the component's setState, the component cannot be garbage-collected. Without cleanup it leaks."},
      {q: "What is the 'cancelled flag' pattern?", a: "A simpler alternative to AbortController: let cancelled = false; async fetch -> if (!cancelled) setState(); cleanup: return () => { cancelled = true; }. The fetch still resolves but setState is skipped. Use AbortController when you also want to cancel the network request."}
    ],
    related: ['cannot-read-properties-of-undefined-reading-map', 'cors-error-react-fetch'],
    deepDive: [
      {
        heading: 'AbortController: the modern fix for fetch',
        blocks: [
          `AbortController is the standard way to cancel a fetch. Create a controller, pass its signal to fetch, and call controller.abort() in the useEffect cleanup. The fetch promise rejects with AbortError - no setState runs.`,
          `In the catch handler, check the error name: if (err.name !== 'AbortError') - so you only log real errors. This pattern works in React 18+, Next.js, Remix - anywhere useEffect runs.`
        ]
      },
      {
        heading: 'Timers and subscriptions: clear on unmount',
        blocks: [
          `setTimeout and setInterval return an id. Store it and clear it in the cleanup: const id = setTimeout(...); return () => clearTimeout(id). Same for setInterval with clearInterval.`,
          `For subscriptions (WebSocket, EventSource, custom event emitters), the cleanup must remove the listener: return () => socket.off('message', handler). Without this, the listener accumulates on every mount and leaks.`
        ]
      },
      {
        heading: 'The cancelled flag: simple alternative',
        blocks: [
          `When you do not need to cancel the network request itself (just want to skip setState), use a flag: let cancelled = false; async work -> if (!cancelled) setState(...); cleanup: return () => { cancelled = true; };`,
          `This is a plain variable in the effect closure. On unmount, cleanup sets cancelled = true. The pending promise still resolves, but the if (!cancelled) check prevents setState. Simpler than AbortController but does not free network resources.`
        ]
      },
      {
        heading: 'Why StrictMode double-mount exposed it',
        blocks: [
          `React 18 StrictMode mounts, unmounts, and remounts every component in development to surface effects that are not idempotent. An effect without cleanup runs twice - the first run's async work completes after the "unmount" and calls setState on a gone component.`,
          `This is exactly why the warning existed and why React 18 removed it (too noisy). But the fix is still correct: cleanup everything. StrictMode is a reminder, not a bug.`
        ]
      }
    ],
    searchKeywords: ["can't perform a react state update on an unmounted component", "react unmounted component warning", "react memory leak warning", "react setState after unmount", "react cleanup useEffect"]
  },
  {
    slug: 'useeffect-not-exported-from-react',
    title: "Fix React: 'useEffect' is not exported from 'react'",
    exactMessage: "Attempted import error: 'useEffect' is not exported from 'react'.",
    metaTitle: "Fix React useEffect Is Not Exported from React",
    metaDescription: "Fix React 'useEffect is not exported from react'. Correct the import, check React version, fix duplicate React and mismatched react-dom versions with real fixes.",
    shortAnswer: "React 'useEffect is not exported from react' means your import statement or your installed React version is wrong. Hooks were introduced in React 16.8. The fix is: import useEffect from 'react' (not a subpath), confirm React is version 16.8 or higher, and check that only one copy of React is installed. If you see it in a build but not in dev, it is a duplicate React or version mismatch.",
    cause: "React exports all hooks (useState, useEffect, useCallback, useMemo, useRef, useContext, useReducer) from the main 'react' package. If your import is import { useEffect } from 'react/useEffect' or from a different path, the bundler cannot resolve it. Another cause: your package.json has React 16.7 or earlier - hooks do not exist there. A third: two versions of React installed (React 17 and 18) - one version does not export the hook your code needs. The error is thrown at build time by the bundler.",
    badCode: `// Wrong 1: importing from wrong path
import { useEffect } from 'react/useEffect';
// Attempted import error: 'useEffect' is not exported from 'react/useEffect'

// Wrong 2: React 16.7 (hooks not yet stable)
// package.json
{
  "dependencies": {
    "react": "^16.7.0",  // hooks are experimental here
    "react-dom": "^16.7.0"
  }
}
// import { useEffect } from 'react';  // not exported

// Wrong 3: typo in the name
import { useEffects } from 'react';  // plural - not exported

// Wrong 4: duplicate React versions
// npm ls react
// react@18.2.0
// react@17.0.2 (from a library's dependency)
// -> one copy does not export newer hooks

// Wrong 5: mixing react and react-dom
// react@18.2.0 installed, react-dom@17.0.2
// some hooks re-exported through react-dom fail`,
    goodCode: `// Fix 1: import from the main 'react' package
import { useEffect, useState } from 'react';

// Fix 2: upgrade React to 16.8 or higher
// package.json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  }
}
// then: rm -rf node_modules package-lock.json && npm install

// Fix 3: check the exact export name (no plural)
import { useEffect } from 'react';  // correct
// not useEffects, not useEffectHook

// Fix 4: dedupe React in a monorepo
// package.json (root)
{
  "resolutions": { "react": "18.2.0", "react-dom": "18.2.0" }
}
// or: npm dedupe
// verify: npm ls react react-dom

// Fix 5: match react and react-dom versions
// package.json
{
  "dependencies": {
    "react": "18.2.0",
    "react-dom": "18.2.0"  // same version
  }
}

// Fix 6: verify React version
// node -e "console.log(require('react/package.json').version)"
// should print 16.8+ or 17.x or 18.x`,
    steps: [
      "Check the import statement: import { useEffect } from 'react' - not a subpath, not a typo",
      "Check React version in package.json - must be 16.8 or higher for hooks",
      "Run npm ls react react-dom - if you see multiple versions, dedupe or pin them",
      "Ensure react and react-dom are the same version",
      "Delete node_modules and package-lock.json, then npm install to get a clean state",
      "For libraries with react as a dependency, change them to use peerDependencies or upgrade the library"
    ],
    faqs: [
      {q: "Which React version introduced hooks?", a: "React 16.8.0 (February 2019) introduced useState, useEffect, useContext, and the other hooks. Earlier versions (16.7 and below) have experimental hooks that are not exported from 'react'."},
      {q: "Why does it work in dev but fail in build?", a: "Development mode often has less strict resolution. Production build runs the bundler's full pipeline - duplicate React or a react/react-dom version mismatch surfaces at build time. Run npm ls react react-dom and check for duplicates."},
      {q: "What does 'is not exported from' mean?", a: "The bundler (Webpack, Vite, Rollup) tried to import a named export from 'react' but the package does not export it. The package's exports are fixed - the import statement is wrong or the wrong version is installed."},
      {q: "Can I have two versions of React in a project?", a: "Technically yes but it breaks hooks. A component rendered by React 17 cannot use hooks from React 18. Always dedupe to one version - use resolutions (yarn) or overrides (npm) in the root package.json."},
      {q: "What is the difference between dependencies and peerDependencies for react?", a: "If a library lists react in dependencies, npm installs a nested copy - a duplicate. Libraries should list react in peerDependencies so the app's copy is used. If a library does not, dedupe or use resolutions."}
    ],
    related: ['invalid-hook-call', 'module-not-found-cant-resolve-react'],
    deepDive: [
      {
        heading: 'npm ls react: find the duplicate',
        blocks: [
          `Run npm ls react react-dom. If you see two versions (e.g. 17 and 18), that is the cause - the bundler picked one, and some imports fail. npm dedupe or yarn resolutions fix it.`,
          `In a monorepo, packages may each have their own react copy. Use npm dedupe at the root, or add "overrides": { "react": "18.2.0" } (npm 8+) or "resolutions": { "react": "18.2.0" } (yarn) to force a single version.`
        ]
      },
      {
        heading: 'react and react-dom must match versions',
        blocks: [
          `If react@18.2.0 is installed but react-dom@17.0.2, hooks from react may work but rendering APIs differ. The bundler resolves 'react' and 'react-dom' separately - mismatch causes weird errors.`,
          `Pin both to the same version in package.json: "react": "18.2.0", "react-dom": "18.2.0". Then npm install. Check with npm ls react react-dom - both should show the same version.`
        ]
      },
      {
        heading: 'The "Attempted import error" vs "Module not found" difference',
        blocks: [
          `"Attempted import error: 'useEffect' is not exported from 'react'" - the package exists, but the named export does not. Wrong import name, or the package is an older version that does not export it.`,
          `"Module not found: Can't resolve 'react'" - the package itself is missing. Not installed, or the bundler cannot find node_modules. That is a different fix - install the package.`
        ]
      },
      {
        heading: 'When hooks are not available: upgrade path',
        blocks: [
          `If you are on React 16.6 or earlier, hooks are not exported at all. Upgrade: npm install react@latest react-dom@latest. Then update your code - React 16.8+ has hooks.`,
          `For class components that cannot be migrated immediately, keep them - but hooks must come from a React 16.8+ install. You can mix class and function components in the same app as long as the React version supports hooks.`
        ]
      }
    ],
    searchKeywords: ["useeffect is not exported from react", "react useeffect import error", "attempted import error useeffect", "react hooks not exported", "react duplicate version hooks"]
  },
  {
    slug: 'cannot-read-property-then-of-undefined',
    title: "Fix React: Cannot read property 'then' of undefined",
    exactMessage: "Uncaught TypeError: Cannot read property 'then' of undefined",
    metaTitle: "Fix React Cannot Read Property 'then' of Undefined",
    metaDescription: "Fix React 'Cannot read property then of undefined'. Stop the crash from functions that do not return a Promise, missing returns and wrong fetch setup.",
    shortAnswer: "React 'Cannot read property then of undefined' means you called .then() on a value that is undefined - the function you thought returns a Promise does not. Common causes: a fetch wrapper that does not return the fetch call, an async function whose result you assigned to a variable but forgot to return, or axios called without importing it. Fix by adding the missing return, or confirming the function actually returns a Promise.",
    cause: "Promise.prototype.then only exists on Promise objects. If you write something.then(...) and something is undefined (or null, or a non-Promise), JavaScript throws this TypeError. In React the usual cases are: a helper function that forgets to return fetch (e.g. function getUser() { fetch('/api/user'); } - returns undefined), a conditional that sometimes skips the return, or calling .then on the result of an async function without awaiting (you get a Promise, but calling .then on a Promise inside another async is fine - the problem is when a function returns undefined). The error names the file and line, which points at the specific .then() call.",
    badCode: `// Wrong 1: helper does not return the fetch
function getUser() {
  fetch('/api/user');  // missing return
}
getUser().then(res => res.json());  // getUser() is undefined

// Wrong 2: async function that does not return a promise
async function fetchData() {
  const res = await fetch('/api/data');
  const data = await res.json();
  // forgot: return data;
}
fetchData().then(data => console.log(data));  // fetchData() returns undefined

// Wrong 3: conditional that skips return
function getConfig(env) {
  if (env === 'prod') {
    return fetch('/api/config');
  }
  // no else - returns undefined for other envs
}
getConfig('dev').then(...);  // undefined.then

// Wrong 4: calling .then on axios without awaiting
import axios from 'axios';  // if missing: axios is undefined
axios.get('/api/data').then(...);
// If axios import is missing (undefined), axios.get -> crash
// Similar: wrong import path -> axios is undefined`,
    goodCode: `// Fix 1: return the fetch promise
function getUser() {
  return fetch('/api/user');  // return the Promise
}
getUser().then(res => res.json());

// Fix 2: async function must return a value
async function fetchData() {
  const res = await fetch('/api/data');
  const data = await res.json();
  return data;  // return the result
}
fetchData().then(data => console.log(data));

// Fix 3: handle every branch
function getConfig(env) {
  if (env === 'prod') {
    return fetch('/api/config');
  }
  return fetch('/api/config-dev');  // always return a Promise
}
getConfig('dev').then(...);

// Fix 4: verify imports
import axios from 'axios';  // check the package is installed
axios.get('/api/data').then(...);

// Fix 5: optional guard for nullable returns
const result = getConfig('dev');
if (result && typeof result.then === 'function') {
  result.then(...);
}`,
    steps: [
      "Read the stack trace - it points to the .then() call that failed",
      "Find the function or expression whose result you called .then on",
      "Open that function - check if it returns a Promise on every branch",
      "Add the missing return statement (return fetch(...))",
      "For async functions, verify you return the result (return data, not just const data = ...)",
      "Check the imports - is the function (axios, fetch) actually imported and defined?"
    ],
    faqs: [
      {q: "What is a Promise and why does .then need one?", a: "A Promise is an object representing an async operation. .then() is a method on Promise. If the value is not a Promise, it does not have .then - calling it throws. Functions that use async work must return a Promise for callers to chain .then()."},
      {q: "Why does async function return undefined?", a: "An async function without a return statement returns undefined (wrapped in a resolved Promise). If you assigned the result to a variable but did not return it, the caller gets undefined - not a Promise. Add return data."},
      {q: "Can I call .then on a non-Promise value?", a: "No - JavaScript throws. If you have a value that might be a Promise or not, check with typeof value?.then === 'function' before calling."},
      {q: "What is the difference between async/await and .then()?", a: "Both handle Promises. async/await is syntactic sugar over .then. You cannot mix: an async function returns a Promise, so you call it with await or .then. If the caller expects a Promise and gets undefined, that is this error."},
      {q: "How do I know if my function returns a Promise?", a: "Check its definition. return fetch(...) returns a Promise. return someValue (non-Promise) does not. async function always returns a Promise (resolved with the return value). Use console.log(typeof result) to verify at runtime."}
    ],
    related: ['cannot-read-properties-of-undefined-reading-map', 'setstate-unmounted-component-warning'],
    deepDive: [
      {
        heading: 'The forgotten return: the top cause',
        blocks: [
          `function getUser() { fetch('/api/user'); } - the fetch is called but the Promise is not returned. getUser() evaluates to undefined. Then .then on undefined throws.`,
          `Fix: return fetch('/api/user'). This is the most common cause of this error - a single missing return keyword. The error message and stack trace point to the .then line; trace the function call back to see which function returned undefined.`
        ]
      },
      {
        heading: 'Async functions: returning the result',
        blocks: [
          `async function fetchData() { const data = await res.json(); } - the function is async but has no return statement. The function returns a Promise that resolves to undefined. The caller does fetchData().then(data => ...) - data is undefined.`,
          `Fix: return data. The function still returns a Promise (async wraps the return). The caller receives a Promise that resolves to the data. Without return, the Promise resolves to undefined - and the .then callback runs with undefined.`
        ]
      },
      {
        heading: 'Conditional returns: every branch must return',
        blocks: [
          `if (env === 'prod') return fetch('/api/config'); - for any env other than 'prod', the function returns undefined. getConfig('dev').then() throws.`,
          `Fix: return a Promise on every branch. Either add an else, or use return fetch('/api/config-' + env) with a fallback. Every code path must return a Promise if the caller expects .then to work.`
        ]
      },
      {
        heading: 'axios not imported: undefined axios',
        blocks: [
          `If you forget import axios from 'axios', then axios is undefined. axios.get(...) throws - but the error message is different ("Cannot read property 'get' of undefined"). The .then error specifically happens when the function exists but returns undefined.`,
          `Check the stack trace: if it points to the .then line, the function before it returned undefined. If it points to axios.get, axios is undefined (missing import). The two errors look similar but have different fixes.`
        ]
      }
    ],
    searchKeywords: ["cannot read property then of undefined", "react then of undefined", "react promise then error", "async function returns undefined", "fetch then undefined react"]
  },
  {
    slug: 'no-routes-matched-location',
    title: "Fix React Router: No routes matched location",
    exactMessage: "No routes matched location \"/dashboard\"",
    metaTitle: "Fix React Router No Routes Matched Location",
    metaDescription: "Fix React Router 'No routes matched location'. Check the path, add wildcard routes, fix trailing slashes, base paths and nested routes with real code.",
    shortAnswer: "React Router 'No routes matched location' means the current URL does not match any <Route> path in your router config. The fix is to add the missing route, use a wildcard <Route path=\"*\" element={<NotFound />} /> for unknown paths, or fix the URL - trailing slash, leading slash, base path (subdomain), or case. In React Router v6, check that paths are exact and that nested routes are declared inside the parent <Route>.",
    cause: "React Router matches the current location.pathname against the Route paths in order. If no path matches, it renders nothing (or throws in v6.4+ with the data router). Common causes: the route was never declared, the path has a typo (dash vs underscore), the URL has a trailing slash but the route does not (or vice versa), the path is relative to a parent <Route> that is not matching, or you are using an older version where Switch/Redirect affect matching. In React Router v6.4+ with createBrowserRouter, the error message is thrown in the console and the app shows a blank screen unless you have an errorElement.",
    badCode: `// Wrong 1: route never declared
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/about" element={<About />} />
  // user visits /dashboard -> no match
</Routes>

// Wrong 2: typo in the path
<Route path="/dashbord" element={<Dashboard />} />
// URL is /dashboard - does not match

// Wrong 3: trailing slash mismatch
<Route path="/dashboard/" element={<Dashboard />} />
// user visits /dashboard - does not match (or vice versa)

// Wrong 4: nested route declared outside parent
<Route path="/dashboard" element={<Dashboard />} />
<Route path="/dashboard/settings" element={<Settings />} />
// v6 nests: /dashboard/settings should be a child of /dashboard

// Wrong 5: base path not configured
// App is served at /app/ but router base is not set
// visiting /app/dashboard -> no match`,
    goodCode: `// Fix 1: declare the missing route
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/about" element={<About />} />
  <Route path="/dashboard" element={<Dashboard />} />
  <Route path="*" element={<NotFound />} />  // wildcard for unknowns
</Routes>

// Fix 2: fix the typo
<Route path="/dashboard" element={<Dashboard />} />

// Fix 3: pick one convention - no trailing slash
<Route path="/dashboard" element={<Dashboard />} />
// (React Router treats /dashboard and /dashboard/ as different)

// Fix 4: nested routes inside parent
<Route path="/dashboard" element={<Dashboard />}>
  <Route path="settings" element={<Settings />} />
</Route>
// /dashboard/settings renders Settings inside Dashboard's Outlet

// Fix 5: configure base path
<BrowserRouter basename="/app">
  <App />
</BrowserRouter>
// routes match after /app

// Fix 6: errorElement in data router (v6.4+)
const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '*', element: <NotFound /> }
]);`,
    steps: [
      "Open React DevTools or add a console log of location.pathname - confirm the exact URL",
      "Compare the URL with your <Route path> declarations - check for typos, trailing slash, case",
      "Add a wildcard route: <Route path=\"*\" element={<NotFound />} /> to catch unknown paths",
      "In React Router v6, nested routes are children of the parent - move routes inside the parent",
      "Check the basename prop on <BrowserRouter> if the app is under a subpath",
      "For createBrowserRouter (v6.4+), add a wildcard route in the root routes array"
    ],
    faqs: [
      {q: "What is the wildcard route in React Router?", a: "A route with path=\"*\" matches any path that earlier routes do not. Use it as the last route to render a 404 page: <Route path=\"*\" element={<NotFound />} />. Without it, unknown URLs render nothing."},
      {q: "Why does it happen only in production?", a: "Production may have a different base path (subfolder deploy) or a server rewrite that strips parts of the URL. Check the basename prop and the server config (nginx, Vercel redirects)."},
      {q: "Do trailing slashes matter in React Router v6?", a: "Yes - v6 treats /dashboard and /dashboard/ as different by default. Pick one convention (usually no trailing slash) and be consistent. Server redirects may add a trailing slash that breaks matching."},
      {q: "What is the difference between v5 and v6 routing?", a: "v5 uses <Switch> with exact and component; v6 uses <Routes> with element and automatic nesting. Nested routes in v6 are children of the parent <Route> - in v5 they were separate. The error message in v6 with data router is more informative."},
      {q: "How do I fix it for nested routes?", a: "In v6, nested routes are children: <Route path=\"/dashboard\" element={<Dashboard />}><Route path=\"settings\" element={<Settings />} /></Route>. The child path is relative - no leading slash. The parent must render <Outlet />."}
    ],
    related: ['switch-not-exported-react-router-dom', 'module-not-found-cant-resolve-react'],
    deepDive: [
      {
        heading: 'The wildcard route: your safety net',
        blocks: [
          `Add <Route path="*" element={<NotFound />} /> as the last route. Any URL that does not match earlier routes renders NotFound - users see a message instead of a blank screen.`,
          `In React Router v6.4+ with createBrowserRouter, add the wildcard to the routes array: { path: '*', element: <NotFound /> }. The data router throws a console error without it; the wildcard turns that into a friendly 404.`
        ]
      },
      {
        heading: 'Nested routes: children inside the parent',
        blocks: [
          `In v6, nested routes are children of the parent Route. <Route path="/dashboard" element={<Dashboard />}><Route path="settings" element={<Settings />} /></Route>. The child path is relative - no leading slash.`,
          `The parent component must render an <Outlet /> where the child should appear. Without Outlet, the child route matches but renders nothing - which looks like "no match" but is a layout bug.`
        ]
      },
      {
        heading: 'Trailing slash and base path gotchas',
        blocks: [
          `React Router v6 distinguishes /dashboard from /dashboard/. A server redirect or a link with a trailing slash can break matching. Pick one convention - no trailing slash - and make sure links and redirects follow it.`,
          `If the app is served under a subpath (/app/), configure the basename: <BrowserRouter basename="/app">. Without it, React Router sees /app/dashboard and no route matches. Check the build's publicPath too.`
        ]
      },
      {
        heading: 'Debugging with location.pathname',
        blocks: [
          `Add a console.log in a top-level component: console.log('path:', window.location.pathname, 'search:', window.location.search). Compare with the route paths.`,
          `If the pathname is /dashboard but the route is /Dashboard (capital D), that is your bug - paths are case-sensitive. If the pathname has a query (?tab=settings), that does not affect matching - path only.`
        ]
      }
    ],
    searchKeywords: ["no routes matched location", "react router no routes matched", "react router 404", "react router path mismatch", "react router wildcard route"]
  },
  {
    slug: 'switch-not-exported-react-router-dom',
    title: "Fix React Router: 'Switch' is not exported from 'react-router-dom'",
    exactMessage: "Attempted import error: 'Switch' is not exported from 'react-router-dom'.",
    metaTitle: "Fix React Router Switch Not Exported (v5 to v6)",
    metaDescription: "Fix React Router 'Switch is not exported'. Migrate from v5 Switch to v6 Routes, update Redirect to Navigate, and fix useHistory to useNavigate with real code.",
    shortAnswer: "React Router 'Switch is not exported from react-router-dom' means you are using React Router v5 code with React Router v6 installed. In v6, Switch was replaced by Routes, Redirect by Navigate, useHistory by useNavigate, and component prop by element. The fix: update the imports and rewrite the routes using v6 syntax - <Routes> with <Route path=... element={...} />.",
    cause: "React Router v6 (released 2021) is a breaking redesign. It renamed <Switch> to <Routes>, <Redirect> to <Navigate>, changed component to element, replaced useHistory with useNavigate, and made nested routes children of the parent <Route>. If a tutorial or older code imports Switch, Redirect, useHistory, or uses component={} in a v6 project, the bundler throws 'not exported'. Other v5 APIs removed in v6: withRouter (use hooks), <Route exact> (v6 routes are exact by default), and the render prop (use element).",
    badCode: `// Wrong 1: v5 Switch in v6
import { Switch, Route } from 'react-router-dom';
<Switch>
  <Route path="/" component={Home} exact />
  <Route path="/about" component={About} />
</Switch>;
// Switch is not exported from 'react-router-dom'

// Wrong 2: Redirect in v6
import { Redirect } from 'react-router-dom';
<Redirect to="/login" />;
// Redirect is not exported

// Wrong 3: useHistory in v6
import { useHistory } from 'react-router-dom';
const history = useHistory();
history.push('/dashboard');
// useHistory is not exported

// Wrong 4: component prop in v6
<Route path="/about" component={About} />
// v6 expects element, not component

// Wrong 5: withRouter removed
import { withRouter } from 'react-router-dom';
export default withRouter(MyComponent);
// withRouter is not exported`,
    goodCode: `// Fix 1: Routes and element in v6
import { Routes, Route } from 'react-router-dom';
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/about" element={<About />} />
</Routes>;

// Fix 2: Navigate instead of Redirect
import { Navigate } from 'react-router-dom';
<Navigate to="/login" replace />;

// Fix 3: useNavigate instead of useHistory
import { useNavigate } from 'react-router-dom';
const navigate = useNavigate();
navigate('/dashboard');
// with state: navigate('/dashboard', { state: { from: 'home' } });
// with replace: navigate('/login', { replace: true });

// Fix 4: element with JSX, not component
<Route path="/about" element={<About />} />

// Fix 5: use hooks instead of withRouter
import { useNavigate, useParams, useLocation } from 'react-router-dom';
function MyComponent() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  // use them directly - no HOC needed
}

// Fix 6: exact is the default in v6
<Route path="/" element={<Home />} />
// no need for exact - v6 routes match exactly by default
// for prefix matching use a wildcard: path="/dashboard/*"`,
    steps: [
      "Check the react-router-dom version: npm ls react-router-dom - if it is 6.x, you are on v6",
      "Replace import { Switch } with import { Routes } - and <Switch> with <Routes>",
      "Replace component={X} with element={<X />} - note the JSX angle brackets",
      "Replace <Redirect to='...' /> with <Navigate to='...' replace />",
      "Replace useHistory with useNavigate - history.push('/x') becomes navigate('/x')",
      "Remove withRouter HOCs - use useNavigate, useParams, useLocation hooks directly"
    ],
    faqs: [
      {q: "What is the difference between Switch and Routes?", a: "Switch (v5) rendered the first matching route and is replaced by Routes (v6). Routes uses element instead of component, and nested routes are children of the parent. Functionally similar - just new names and syntax."},
      {q: "Why was withRouter removed?", a: "withRouter was a HOC that injected history, location and match props. In v6, hooks (useNavigate, useLocation, useParams) provide the same data without wrapping the component. Hooks are simpler and work in function components."},
      {q: "How do I handle exact matching in v6?", a: "v6 matches exactly by default - no exact prop needed. For prefix matching (a parent route with children), add a wildcard: path=\"/dashboard/*\". The exact prop does nothing in v6."},
      {q: "What is the replacement for Redirect?", a: "Navigate. <Navigate to=\"/login\" replace /> - the replace prop replaces the current history entry (equivalent to v5 Redirect). Without replace, it pushes a new entry."},
      {q: "Should I downgrade to v5 instead of migrating?", a: "Only for very old codebases. v6 is stable, well-supported, and has the new data router (v6.4+). Migrating is a one-time cost; downgrading means missing bug fixes and features. For a new project, always use v6."}
    ],
    related: ['no-routes-matched-location', 'module-not-found-cant-resolve-react'],
    deepDive: [
      {
        heading: 'The v5 to v6 migration checklist',
        blocks: [
          `Switch to Routes. Redirect to Navigate. useHistory to useNavigate. component={X} to element={<X />}. withRouter removed - use hooks. <Route exact> removed - v6 matches exactly by default.`,
          `Read the official v6 migration guide: reactrouter.com/en/main/upgrading/v5. It lists every renamed API and the recommended change. Most apps migrate in a few hours.`
        ]
      },
      {
        heading: 'component vs element: why the JSX brackets matter',
        blocks: [
          `v5: component={About} - React Router renders <About /> internally. v6: element={<About />} - you pass the JSX element directly. The brackets create the element; React Router renders it.`,
          `If you pass element={About} (without brackets), React Router tries to render a component function - which may work but loses props injection. Always use element={<About />} for consistency.`
        ]
      },
      {
        heading: 'useNavigate: push vs replace',
        blocks: [
          `v5: history.push('/dashboard') - adds to history. v6: navigate('/dashboard') - same default. history.replace('/dashboard') becomes navigate('/dashboard', { replace: true }).`,
          `To pass state: navigate('/dashboard', { state: { from: 'home' } }). The target reads it with useLocation().state. Same as v5 location.state.`
        ]
      },
      {
        heading: 'Nested routes: children in v6',
        blocks: [
          `v5 nested routes were independent - each <Route> matched the full path. v6 nested routes are children of the parent <Route>, and the child path is relative.`,
          `v5: <Route path="/dashboard" component={Dashboard} /><Route path="/dashboard/settings" component={Settings} />. v6: <Route path="/dashboard" element={<Dashboard />}><Route path="settings" element={<Settings />} /></Route>. The parent must render <Outlet />.`
        ]
      }
    ],
    searchKeywords: ["switch is not exported from react-router-dom", "react router v6 migration", "react router switch routes", "usehistory not exported", "react router v5 to v6"]
  }

];
