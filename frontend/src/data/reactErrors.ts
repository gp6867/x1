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
  }

];
