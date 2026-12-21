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
  }
];
