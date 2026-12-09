export interface PythonError {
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
  searchKeywords?: string[]; // <-- Added this to fix TypeScript error
}

export const pythonErrors: PythonError[] = [
  {
    slug: 'typeerror-can-only-concatenate-str-not-int-to-str',
    title: "TypeError: can only concatenate str (not \"int\") to str - Fix",
    exactMessage: `TypeError: can only concatenate str (not "int") to str`,
    metaTitle: "TypeError: can only concatenate str (not int/float) to str - Fix",
    metaDescription: "Fix 'TypeError: can only concatenate str' in Python. Covers int, float, and list errors. Paste your traceback to get an instant AI fix.",
    shortAnswer: "This TypeError occurs when you use the + operator between a string and a non-string (like an integer, float, or list). Python does not auto-convert types, so you must wrap the non-string with str(), or use an f-string.",
    cause: "Python's + operator behaves differently for strings (concatenation) and numbers (addition). Mixing a string with an integer, float, or list raises a TypeError because Python refuses to guess your intent.",
    badCode: `# Example 1: String + Integer\ntotal = "Total: " + 100\n\n# Example 2: String + Float\nprice = "Cost: " + 99.99\n\n# Example 3: String + List\nitems = "Items: " + ["apple", "banana"]`,
    goodCode: `# Fix for Integer\nprint("Total: " + str(100))\n# or use f-string:\nprint(f"Total: {100}")\n\n# Fix for Float\nprint(f"Cost: {99.99}")\n\n# Fix for List (join items)\nprint("Items: " + ", ".join(["apple", "banana"]))`,
    steps: [
      "Find the line causing the error in your traceback",
      "Check the variable types using print(type(variable_name))",
      "If adding an int or float to a string, use an f-string (e.g., f'Total: {value}')",
      "If adding a list to a string, use the .join() method to convert the list to a string first"
    ],
    faqs: [
      { q: "Why does Python not auto-convert int to str?", a: "Python is strongly typed by design. Auto-conversion hides bugs, so Python forces you to be explicit." },
      { q: "How do I fix 'not float to str'?", a: "Exactly the same way as int. Use str(99.99) or f'Cost: {99.99}'." },
      { q: "How do I fix 'not list to str'?", a: "You cannot add a list directly to a string. Use '.join(list_name)' if it contains strings, or convert the list using str(list_name)." }
    ],
    related: ['nameerror-name-is-not-defined', 'attributeerror-nonetype-object-has-no-attribute'],
    searchKeywords: ["can only concatenate str not int", "can only concatenate str not float", "can only concatenate str not list", "typeerror python fix"]
  },
  {
    slug: 'modulenotfounderror-no-module-named',
    title: "Fix: ModuleNotFoundError: No module named 'X'",
    exactMessage: `ModuleNotFoundError: No module named 'requests'`,
    metaTitle: "Fix ModuleNotFoundError: No module named — Python",
    metaDescription: "Fix ModuleNotFoundError: No module named in Python. Cause, pip install steps, virtual environment check, and code examples. Free AI fixer.",
    shortAnswer: "ModuleNotFoundError means Python cannot find the package you tried to import. The three common causes are: the package is not installed, you are in a different virtual environment, or the module name is misspelled.",
    cause: "When Python executes import X, it searches sys.path for a matching package. If none exists — because pip install was never run, or the active virtualenv is different from the one you installed into — Python raises ModuleNotFoundError. On rare occasions the package exists but is named differently from the import statement.",
    badCode: `import requests\n# ModuleNotFoundError: No module named 'requests'`,
    goodCode: `# Step 1: install the package\n# pip install requests\n\n# Step 2: verify it is available\nimport requests\nprint(requests.__version__)`,
    steps: [
      "Run pip list | grep <package> to confirm it is installed in the current environment",
      "If missing, run pip install <package> — the name you pip install may differ from the import name (e.g. pip install pillow, import PIL)",
      "Check which Python you are using: which python and which pip must point to the same virtualenv",
      "Restart your terminal or IDE so the PATH changes take effect"
    ],
    faqs: [
      { q: "Why does pip install succeed but import still fails?", a: "You likely installed into a different Python interpreter. Run python -m pip install <package> so pip uses the same Python that runs your script." },
      { q: "Does this happen in Docker?", a: "Yes. If your Dockerfile installs the package in one layer and runs your script in another Python image, the import fails. Install and run in the same image." },
      { q: "What about relative imports?", a: "The error message differs — 'attempted relative import with no known parent package' — usually fixed by running as a module: python -m package.module." }
    ],
    related: ['importerror-cannot-import-name', 'typeerror-can-only-concatenate-str-not-int-to-str']
  },
  {
    slug: 'attributeerror-nonetype-object-has-no-attribute',
    title: "AttributeError: 'NoneType' object has no attribute - Fix",
    exactMessage: `AttributeError: 'NoneType' object has no attribute 'append'`,
    metaTitle: "AttributeError: 'NoneType' object has no attribute - Fix",
    metaDescription: "Fix AttributeError: 'NoneType' object has no attribute in Python. Find out why the value is None and the right fix. Free AI error fixer.",
    shortAnswer: "This AttributeError means you are calling a method or property on a value that is None. Find out why the variable became None — usually a failed lookup, a function without a return statement, or an uninitialized attribute — rather than masking it with a default.",
    cause: "None is Python's null value. It has no methods, so calling anything on it raises AttributeError. The root cause is almost always upstream: my_list.sort() returns None, dict.get() returns None when the key is missing, a function without an explicit return returns None, or an object was never initialized.",
    badCode: `result = [3, 1, 2].sort()\nresult.append(4)\n# AttributeError: 'NoneType' object has no attribute 'append'`,
    goodCode: `my_list = [3, 1, 2]\nmy_list.sort()          # sorts in place, returns None\nmy_list.append(4)       # call on the list, not the return value\n\n# Or use the built-in sorted() which returns a new list\nresult = sorted([3, 1, 2])\nresult.append(4)`,
    steps: [
      "Find the exact line in the traceback and identify which variable is None",
      "Trace the variable back to where it was assigned — add print(type(x)) before the failing line",
      "Check if a function that 'should' return a value is missing a return statement",
      "If you want a default, consider raising a clearer error instead of using getattr(obj, 'x', None) which hides the bug"
    ],
    faqs: [
      { q: "Should I use getattr(obj, 'x', None) to fix this?", a: "No. That hides the real bug. Fix the upstream issue — usually a None value where you expected an object — instead of masking it." },
      { q: "How do I know which value is None?", a: "Read the traceback: the last line points to the failing expression. Add print(type(x), repr(x)) just before that line to see which variable is None." },
      { q: "What if my API returns None?", a: "APIs often return None on failure or missing fields. Check the response for None before using it, and raise a specific exception if it should always be present." }
    ],
    related: ['typeerror-can-only-concatenate-str-not-int-to-str', 'keyerror']
  },
  {
    slug: 'nameerror-name-is-not-defined',
    title: "Fix: NameError: name 'X' is not defined",
    exactMessage: `NameError: name 'x' is not defined`,
    metaTitle: "Fix NameError: name is not defined — Python",
    metaDescription: "Fix NameError: name 'x' is not defined in Python. Cause, common scenarios (typos, scope, order of definitions) and working fixes. Free AI tool.",
    shortAnswer: "NameError means Python cannot find a variable or function name in the current scope. The most common causes are a typo, using a variable before it is defined, or referencing an outer-scope name that is not accessible inside a function.",
    cause: "Python resolves names at runtime, not at compile time. When it evaluates an expression that refers to x, it looks in the local scope, then enclosing scopes, then module globals, then built-ins. If none contain x, it raises NameError. This differs from C++ or Java where undeclared variables fail at compile time.",
    badCode: `print(usename)\n# NameError: name 'usename' is not defined`,
    goodCode: `username = "samrat"\nprint(username)\n\n# In a function, declare global explicitly if you must modify it\ndef update():\n    global username\n    username = "new"`,
    steps: [
      "Check the exact variable name — typos like 'usename' instead of 'username' are the top cause",
      "Verify the variable is assigned BEFORE the line that uses it",
      "If inside a function, confirm the name is accessible (local, enclosing, global, or passed as argument)",
      "If modifying a global inside a function, use the global keyword, or better, return the new value"
    ],
    faqs: [
      { q: "What is the difference between NameError and UnboundLocalError?", a: "UnboundLocalError occurs when a variable is assigned somewhere inside a function but used before that assignment. NameError occurs when the name does not exist in any scope." },
      { q: "Why does it work in REPL but not in a script?", a: "REPL preserves state between lines. In a script, code runs top to bottom — a variable must be defined before use." },
      { q: "How do I access a global variable inside a function?", a: "Just read it — reading is automatic. To assign, use global x. Better still, pass the value as a function argument and return the new value." }
    ],
    related: ['typeerror-can-only-concatenate-str-not-int-to-str', 'attributeerror-nonetype-object-has-no-attribute']
  },
  {
    slug: 'indentationerror-unexpected-indent',
    title: "Fix: IndentationError: unexpected indent",
    exactMessage: `IndentationError: unexpected indent`,
    metaTitle: "Fix IndentationError: unexpected indent — Python",
    metaDescription: "Fix IndentationError: unexpected indent in Python. Cause, mixed tabs and spaces, and how to fix consistently. Free AI Python fixer.",
    shortAnswer: "IndentationError: unexpected indent means a line has more leading whitespace than Python expects at that point. This almost always happens when you mix tabs and spaces, or when you accidentally indent a line that should be at the top level.",
    cause: "Python uses indentation to delimit code blocks — no curly braces. If a line is indented without being inside a block (after if:, def:, for:, etc.), Python raises IndentationError. Mixing tabs (\\t) and spaces is the most common trigger because the two look identical but count differently.",
    badCode: `def greet():\n    print("hello")\n        print("extra indent")\n# IndentationError: unexpected indent`,
    goodCode: `def greet():\n    print("hello")\n    print("still inside function")`,
    steps: [
      "Open the file in an editor that shows whitespace characters (VS Code: View → Render Whitespace)",
      "Convert all tabs to 4 spaces (or all spaces to tabs — but be consistent)",
      "Ensure the failing line is at the same indent level as its siblings",
      "In VS Code, use 'Convert Indentation to Spaces' from the command palette"
    ],
    faqs: [
      { q: "Why does Python not allow mixed tabs and spaces?", a: "In Python 3 (since 3.0), mixing tabs and spaces raises TabError, a subclass of IndentationError. Python 2 was lenient but inconsistent across editors — Python 3 forbids it." },
      { q: "What is the standard indent size?", a: "PEP 8 recommends 4 spaces per indent level. Never use tabs in Python 3." },
      { q: "My code looks fine — how do I find the bad indent?", a: "Use cat -A file.py or a whitespace-visible editor. The bad line will show ^I (tab) or an extra 4-space block." }
    ],
    related: ['syntaxerror-invalid-syntax', 'nameerror-name-is-not-defined']
  },
  {
    slug: 'indexerror-list-index-out-of-range',
    title: "Fix: IndexError: list index out of range",
    exactMessage: `IndexError: list index out of range`,
    metaTitle: "Fix IndexError: list index out of range — Python",
    metaDescription: "Fix IndexError: list index out of range in Python. Covers list, string, tuple, and Pandas index errors.",
    shortAnswer: "IndexError: list index out of range means you accessed an element at a position that does not exist. Lists are 0-indexed, so a list with 3 elements has valid indices 0, 1, and 2 — accessing index 3 raises IndexError.",
    cause: "When you write my_list[i], Python checks that 0 <= i < len(my_list). If i is equal to or greater than the list length, it raises IndexError. In Pandas, 'single positional indexer is out-of-bounds' is a similar error.",
    badCode: `items = [10, 20, 30]\nprint(items[3])\n# IndexError: list index out of range`,
    goodCode: `items = [10, 20, 30]\n\n# Check before accessing\nif len(items) > 3:\n    print(items[3])\n\n# Or use safe access\ndef safe_get(lst, i, default=None):\n    return lst[i] if 0 <= i < len(lst) else default`,
    steps: [
      "Print len(your_list) right before the failing line to see the real size",
      "For Pandas, use .iloc[] for positional indexing and .loc[] for label indexing",
      "If the list comes from an API, verify the count first",
      "For 'last element' access, use my_list[-1] which is safe when the list is non-empty"
    ],
    faqs: [
      { q: "What is 'string index out of range'?", a: "Same concept. A string of length 3 has indices 0, 1, 2. Accessing index 3 raises IndexError." },
      { q: "What is 'tuple index out of range'?", a: "Tuples are immutable lists. The same 0-indexing rules apply." },
      { q: "What is 'single positional indexer is out-of-bounds'?", a: "This is a Pandas error. You are likely using .iloc[] with an index that is larger than the DataFrame." }
    ],
    related: ['keyerror', 'attributeerror-nonetype-object-has-no-attribute'],
    searchKeywords: ["indexerror list index out of range", "list assignment index out of range", "string index out of range", "single positional indexer is out-of-bounds"]
  },
  {
    slug: 'keyerror',
    title: "Fix: KeyError when accessing a dictionary key",
    exactMessage: `KeyError: 'username'`,
    metaTitle: "Fix KeyError in Python dict — Cause and Fix",
    metaDescription: "Fix KeyError in Python. Cause, dict.get() pattern, and safe access examples. Free AI Python fixer for KeyError.",
    shortAnswer: "KeyError means you tried to access a dictionary key that does not exist. Use dict.get(key, default) if the key is optional, or check 'key in dict' first if you need to distinguish missing from present-but-None.",
    cause: "Dictionaries raise KeyError when the key is not present, unlike lists which raise IndexError. This is intentional: silent None returns would hide bugs. Keys are case-sensitive and must match exactly — 'Username' and 'username' are different keys.",
    badCode: `user = {"name": "samrat"}\nprint(user["username"])\n# KeyError: 'username'`,
    goodCode: `user = {"name": "samrat"}\n\n# Option 1: .get() with default\nprint(user.get("username", "guest"))\n\n# Option 2: check first (when you need to distinguish missing)\nif "username" in user:\n    print(user["username"])\nelse:\n    print("no username key")\n\n# Option 3: defaultdict\nfrom collections import defaultdict\ncounts = defaultdict(int)\ncounts["missing"] += 1  # works, defaults to 0`,
    steps: [
      "Print list(your_dict.keys()) to see the actual keys",
      "Check for case mismatch — keys are case-sensitive",
      "Use .get(key, default) for optional keys",
      "For nested dicts, chain .get() carefully or use try/except KeyError"
    ],
    faqs: [
      { q: "What is the difference between .get() and []?", a: "[] raises KeyError if the key is missing. .get() returns None (or a specified default). Use [] when the key must exist, .get() when it may not." },
      { q: "How do I safely access nested keys?", a: "Use functools.reduce with .get, or write a helper. In Python 3.11+, try the new sqlite3-style access patterns or use a small recursion." },
      { q: "Why not use setdefault?", a: "setdefault mutates the dict, which can surprise you. .get() is read-only. Prefer .get() unless you specifically want to insert a default." }
    ],
    related: ['indexerror-list-index-out-of-range', 'attributeerror-nonetype-object-has-no-attribute']
  },
  {
    slug: 'importerror-cannot-import-name',
    title: "ImportError: cannot import name - Fix",
    exactMessage: `ImportError: cannot import name 'ParameterSource' from 'click.core'`,
    metaTitle: "ImportError: cannot import name from module - Fix",
    metaDescription: "Fix ImportError: cannot import name in Python. Covers circular imports, click library version issues, and step-by-step resolution.",
    shortAnswer: "ImportError: cannot import name X means Python found the module Y but could not find the name X inside it. The usual causes are a typo, a circular import, or a library version mismatch.",
    cause: "Python first locates the module Y, then looks up X as an attribute. If X is missing — because of a typo, a circular import, or X lives in a submodule — it raises ImportError. Example: 'ParameterSource' from click.core often happens due to a version mismatch between click and Flask.",
    badCode: `from click.core import ParameterSource\n# ImportError: cannot import name 'ParameterSource'`,
    goodCode: `# Check: is it a version mismatch?\n# pip install --upgrade click\n\n# Or if it is in a submodule:\nfrom mymodule.utils import foo`,
    steps: [
      "Open the target module and confirm the name is spelled exactly the same",
      "If you get 'cannot import name X from click.core', try updating the library (pip install --upgrade click)",
      "Look for circular imports: module A imports from B, and B imports from A",
      "Print the module's dir() at import time to see what is available"
    ],
    faqs: [
      { q: "How do I fix circular imports?", a: "Move the shared code to a third module both can import, or defer the import inside a function." },
      { q: "Why does it work in one file but not another?", a: "sys.path differs between files. Use absolute imports from the project root." }
    ],
    related: ['modulenotfounderror-no-module-named', 'nameerror-name-is-not-defined'],
    searchKeywords: ["importerror cannot import name", "cannot import name parametersource from click core", "python circular import", "click version error"]
  },
  {
    slug: 'valueerror-too-many-values-to-unpack',
    title: "ValueError: too many values to unpack (expected 2) - Fix",
    exactMessage: `ValueError: too many values to unpack (expected 2)`,
    metaTitle: "ValueError: too many values to unpack (expected 2) - Fix",
    metaDescription: "Fix ValueError: too many values to unpack in Python. Covers star expressions, expected 2, and not enough values errors.",
    shortAnswer: "ValueError: too many values to unpack occurs when the right side of an unpacking assignment yields more items than the left side expects. Fix by adjusting the number of targets, using *rest to capture extras, or indexing the iterable directly.",
    cause: "Python's tuple unpacking is strict: a, b = iterable requires exactly two values. If iterable has three or more items, it raises this ValueError.",
    badCode: `a, b = (1, 2, 3)\n# ValueError: too many values to unpack (expected 2)`,
    goodCode: `# Option 1: match the count\na, b, c = (1, 2, 3)\n\n# Option 2: star to capture extras\na, b, *rest = (1, 2, 3, 4, 5)\n\n# Option 3: index the items you want\nitems = (1, 2, 3)\na, b = items[0], items[1]`,
    steps: [
      "Print the right side's length or type before the assignment",
      "If a function returns more items than expected, either unpack all of them or index one",
      "Use *rest to accept extras without erroring",
      "If iterating a list of dicts, remember the dict itself is one item, not each key"
    ],
    faqs: [
      { q: "What does *rest do?", a: "*rest captures the remaining items as a list. a, *rest = [1,2,3,4] gives a=1, rest=[2,3,4]." },
      { q: "What is 'not enough values to unpack'?", a: "The opposite error — the iterable has fewer items than the targets expect." }
    ],
    related: ['indexerror-list-index-out-of-range', 'typeerror-can-only-concatenate-str-not-int-to-str'],
    searchKeywords: ["too many values to unpack", "expected 2", "not enough values to unpack", "unpack python error"]
  },
  {
    slug: 'syntaxerror-invalid-syntax',
    title: "SyntaxError: invalid syntax - Fix",
    exactMessage: `SyntaxError: invalid syntax`,
    metaTitle: "SyntaxError: invalid syntax in Python (Line -1) - Fix",
    metaDescription: "Fix SyntaxError: invalid syntax in Python. Covers missing colons, mismatched parentheses, and syntaxerror on line -1.",
    shortAnswer: "SyntaxError: invalid syntax means Python could not parse your code at all. The most common causes are a missing colon after if/for/def/class, mismatched brackets, or using = instead of == for comparison.",
    cause: "Unlike runtime errors, SyntaxError happens before any code runs. The error message often points to the line after the real problem. If you see 'syntaxerror on line -1', it usually means an unclosed bracket or quote.",
    badCode: `if x > 0\n    print("positive")\n# SyntaxError: invalid syntax`,
    goodCode: `if x > 0:\n    print("positive")`,
    steps: [
      "Read the line number in the error — the real problem is often one line above",
      "Check for missing colons after if, else, for, while, def, class, try, except",
      "Verify matching brackets: (), [], {} — count each pair",
      "If you see 'line -1', search for an unclosed string or parenthesis"
    ],
    faqs: [
      { q: "Why does the error point to the wrong line?", a: "Python's parser fails when it sees something unexpected, which is often one line after the real mistake." },
      { q: "What does 'syntaxerror on line -1' mean?", a: "It usually means a bracket or quote was opened but never closed, so the parser reached the end of the file while expecting more." }
    ],
    related: ['indentationerror-unexpected-indent', 'nameerror-name-is-not-defined'],
    searchKeywords: ["syntaxerror invalid syntax", "syntaxerror on line -1", "invalid syntax python", "python missing colon"]
  },
  {
    slug: 'filenotfounderror-no-such-file-or-directory',
    title: "FileNotFoundError: No such file or directory - Fix",
    exactMessage: `FileNotFoundError: [Errno 2] No such file or directory: 'data.csv'`,
    metaTitle: "FileNotFoundError: No such file or directory - Fix",
    metaDescription: "Fix FileNotFoundError in Python. Covers relative vs absolute paths, os.getcwd(), pathlib, and Windows backslash issues. Free AI fixer.",
    shortAnswer: "FileNotFoundError means Python's open() could not find the file at the path you specified. The most common cause is a relative path that resolves against the current working directory, not the script's folder.",
    cause: "open('data.csv') resolves against os.getcwd(). So a file next to your script still fails if you run the script from another directory. Absolute paths or pathlib.Path(__file__).parent both avoid this trap.",
    badCode: `with open('data.csv') as f:\n    print(f.read())\n# FileNotFoundError: [Errno 2] ... 'data.csv'`,
    goodCode: `from pathlib import Path\n\n# Resolve relative to the script, not the working directory\nhere = Path(__file__).parent\nwith open(here / 'data.csv') as f:\n    print(f.read())`,
    steps: [
      "Print os.getcwd() to see the actual working directory",
      "Print os.listdir() to confirm the file's location",
      "Use pathlib.Path(__file__).parent to anchor paths to the script file",
      "Avoid hardcoded paths; use environment variables or config files for portability"
    ],
    faqs: [
      { q: "Why does it work in terminal but not in an IDE?", a: "The terminal and the IDE set different working directories. Use absolute paths or pathlib to fix." },
      { q: "How do I fix this in Docker?", a: "Copy the data file into the image with COPY in the Dockerfile." },
      { q: "Should I use os.path or pathlib?", a: "pathlib. It is more readable, cross-platform, and available since Python 3.4." }
    ],
    related: ['modulenotfounderror-no-module-named', 'importerror-cannot-import-name'],
    searchKeywords: ["filenotfounderror", "no such file or directory python", "python file not found", "open file python error"]
  },
  {
    slug: 'zerodivisionerror-division-by-zero',
    title: "Fix: ZeroDivisionError: division by zero",
    exactMessage: `ZeroDivisionError: division by zero`,
    metaTitle: "Fix ZeroDivisionError: division by zero — Python",
    metaDescription: "Fix ZeroDivisionError in Python. Cause, safe-division pattern, and working examples. Free AI Python fixer.",
    shortAnswer: "ZeroDivisionError occurs when you divide by a number that evaluates to zero. Guard the divisor with an if check, or wrap the division in try/except, or use math.isclose to treat near-zero values as zero.",
    cause: "Python raises ZeroDivisionError whenever the denominator of /, //, or % is zero. Unlike some languages that return inf or NaN, Python raises because silent inf propagates and creates harder-to-find bugs downstream.",
    badCode: `total = 100\ncount = 0\navg = total / count\n# ZeroDivisionError: division by zero`,
    goodCode: `total = 100\ncount = 0\navg = total / count if count else 0\n\n# Or raise a clearer error\ndef safe_div(a, b):\n    if b == 0:\n        raise ValueError("Cannot divide by zero")\n    return a / b`,
    steps: [
      "Trace back to find where the zero divisor came from",
      "Guard the division with 'if divisor != 0'",
      "Decide what the result should be when the divisor is zero (0, None, exception, or inf)",
      "For floats, use math.isclose(divisor, 0.0) to treat near-zero values the same"
    ],
    faqs: [
      { q: "What is the difference between /, //, and %?", a: "All three raise ZeroDivisionError with a zero divisor. / is true division, // floor division, % modulo. None returns inf silently." },
      { q: "Can I make it return inf like NumPy?", a: "Use numpy.divide with errstate ignored, or add a small epsilon. Python's built-in numbers never silently return inf — this is deliberate." },
      { q: "What about modulo by zero?", a: "Same error. 5 % 0 raises ZeroDivisionError. Common in hashing and cyclic-index code — guard with if n:" }
    ],
    related: ['valueerror-too-many-values-to-unpack', 'typeerror-can-only-concatenate-str-not-int-to-str']
  },
  {
    slug: 'valueerror-not-enough-values-to-unpack',
    title: "Fix: ValueError: not enough values to unpack",
    exactMessage: `ValueError: not enough values to unpack (expected 2, got 1)`,
    metaTitle: "Fix ValueError: not enough values to unpack in Python",
    metaDescription: "Fix 'ValueError: not enough values to unpack' in Python. Learn why this happens and how to fix it with code examples.",
    shortAnswer: "This error occurs when you try to assign fewer values from an iterable (like a list or tuple) to more variables than it contains. For example, trying to unpack a list with 1 item into 2 variables.",
    cause: "Python requires the number of variables on the left side of the = sign to exactly match the number of items in the iterable on the right side. If the iterable returns fewer items than expected (e.g., a function returns 1 item instead of 2), this error is raised.",
    badCode: `my_list = [1]\na, b = my_list\n# ValueError: not enough values to unpack (expected 2, got 1)`,
    goodCode: `my_list = [1, 2]\na, b = my_list\n\n# Or, if the list size varies, use a default or check length:\nif len(my_list) == 2:\n    a, b = my_list`,
    steps: [
      "Check the length of the iterable before unpacking it using len().",
      "Ensure the function returning the data is actually returning the number of items you expect.",
      "If unpacking a string, remember that spaces count as characters.",
      "If you are unpacking a dictionary, use .items() to get keys and values together."
    ],
    faqs: [
      { q: "Why does this happen with a string?", a: "Strings are iterables. If you do a, b = 'hello', Python tries to unpack 5 characters into 2 variables, which fails." },
      { q: "What if the list has more items than variables?", a: "You will get 'too many values to unpack'. You can use the * (star) operator to catch the rest: a, *b = [1, 2, 3]." }
    ],
    related: ['valueerror-too-many-values-to-unpack', 'indexerror-list-index-out-of-range'],
    searchKeywords: ["not enough values to unpack", "not enough values to unpack expected 2", "python unpack error"]
  },
  {
    slug: 'attributeerror-nonetype-object-has-no-attribute-group',
    title: "Fix: AttributeError: 'NoneType' object has no attribute 'group'",
    exactMessage: `AttributeError: 'NoneType' object has no attribute 'group'`,
    metaTitle: "Fix 'NoneType' object has no attribute 'group' — Python Regex",
    metaDescription: "Fix AttributeError: 'NoneType' object has no attribute 'group'. This common Python Regex error happens when re.match() or re.search() returns None.",
    shortAnswer: "This error happens when you use the .group() method on a Regular Expression match object, but the pattern didn't actually match anything. When re.search() or re.match() fail, they return None, and None has no .group() method.",
    cause: "The re.search() function scans through a string looking for the first location where the regex pattern produces a match. If it doesn't find a match, it returns None. Trying to call .group() on None throws this AttributeError.",
    badCode: `import re\ntext = "The price is $50"\nmatch = re.search(r'€(\d+)', text) # Looking for Euro sign\nprint(match.group(1))\n# AttributeError: 'NoneType' object has no attribute 'group'`,
    goodCode: `import re\ntext = "The price is $50"\nmatch = re.search(r'€(\d+)', text)\n\n# Always check if match is not None before calling .group()\nif match:\n    print(match.group(1))\nelse:\n    print("No match found")`,
    steps: [
      "Check if the regex pattern is actually present in the string you are searching.",
      "Add an if statement to verify the match object is not None before calling .group().",
      "Test your regex pattern on a site like regex101.com to ensure it matches correctly.",
      "Make sure you are using the right function: re.search() looks anywhere in the string, while re.match() only looks at the beginning."
    ],
    faqs: [
      { q: "What does re.search() return if there is no match?", a: "It returns None. That is why you must always wrap it in an if-statement." },
      { q: "How do I fix this quickly?", a: "Instead of match.group(), use match.group() if match else None." }
    ],
    related: ['attributeerror-nonetype-object-has-no-attribute', 'indexerror-list-index-out-of-range'],
    searchKeywords: ["nonetype object has no attribute group", "python regex match none", "re.search group error"]
  },

  {
    slug: 'modulenotfounderror-no-module-named-cv2',
    title: "ModuleNotFoundError: No module named 'cv2' (Fix)",
    exactMessage: `ModuleNotFoundError: No module named 'cv2'`,
    metaTitle: "No module named 'cv2': Fix with pip install opencv-python",
    metaDescription: "Fix ModuleNotFoundError: No module named 'cv2'. The package is opencv-python, not cv2. Install it with pip and check your virtualenv and interpreter.",
    shortAnswer: "This error happens because the Python package for OpenCV is named 'opencv-python', not 'cv2'. To fix it, run `pip install opencv-python` and ensure you are using the correct Python environment.",
    cause: "When you run `pip install cv2`, pip looks for a package named exactly 'cv2'. However, the official OpenCV package on PyPI is registered as 'opencv-python', which provides the `cv2` module when imported in Python.",
    badCode: `# Wrong installation command in terminal\npip install cv2\n\n# This results in:\n# ERROR: Could not find a version that satisfies the requirement cv2`,
    goodCode: `# Correct installation command\npip install opencv-python\n\n# In your Python code, import it as cv2:\nimport cv2\nprint(cv2.__version__)`,
    steps: [
      "Uninstall the wrong package if you somehow installed a fake one: pip uninstall cv2",
      "Install the official package: pip install opencv-python",
      "If you need GUI features (like cv2.imshow), install the full version: pip install opencv-contrib-python",
      "Ensure your IDE (like VS Code or PyCharm) is using the same virtual environment where you installed the package"
    ],
    faqs: [
      { q: "Why does 'import cv2' work but 'pip install cv2' fails?", a: "The import name (cv2) and the package name on PyPI (opencv-python) are different. Python finds the cv2 module inside the opencv-python package." },
      { q: "I installed opencv-python but still get the error in Jupyter Notebook.", a: "Jupyter often uses a different Python kernel than your terminal. Run `!pip install opencv-python` directly inside a notebook cell to fix it." },
      { q: "What is the difference between opencv-python and opencv-contrib-python?", a: "opencv-python includes the main modules. opencv-contrib-python includes extra modules (like patented algorithms and SIFT/SURF) but is slightly heavier." }
    ],
    related: ['modulenotfounderror-no-module-named', 'modulenotfounderror-no-module-named-sklearn'],
    searchKeywords: ["no module named cv2", "pip install cv2 error", "opencv python import error", "cv2 module not found"]
  },
  {
    slug: 'modulenotfounderror-no-module-named-sklearn',
    title: "ModuleNotFoundError: No module named 'sklearn' (Fix)",
    exactMessage: `ModuleNotFoundError: No module named 'sklearn'`,
    metaTitle: "No module named 'sklearn': Fix with pip install scikit-learn",
    metaDescription: "Fix ModuleNotFoundError: No module named 'sklearn'. Install scikit-learn, not sklearn, and make sure pip uses the same Python as your project.",
    shortAnswer: "This error occurs because the package name is 'scikit-learn', not 'sklearn'. The import name is `sklearn`, but to install it, you must run `pip install scikit-learn`.",
    cause: "Similar to cv2, scikit-learn uses a different package name for installation. Running `pip install sklearn` installs a deprecated dummy package, which does not contain the actual machine learning algorithms.",
    badCode: `# Wrong installation command\npip install sklearn\n\n# This installs a dummy package and raises a DeprecationWarning.`,
    goodCode: `# Correct installation command\npip install scikit-learn\n\n# In Python, import it like this:\nfrom sklearn.ensemble import RandomForestClassifier`,
    steps: [
      "Uninstall the dummy package: pip uninstall sklearn",
      "Install the real package: pip install scikit-learn",
      "Verify the installation: python -c \"import sklearn; print(sklearn.__version__)\"",
      "If using Anaconda, use: conda install scikit-learn"
    ],
    faqs: [
      { q: "Why did pip install sklearn give a warning?", a: "The 'sklearn' package on PyPI is a deprecated stub. The maintainers created it to tell users to install 'scikit-learn' instead." },
      { q: "How do I know if scikit-learn is installed?", a: "Run `pip show scikit-learn` in your terminal. It will show the version and location of the package." },
      { q: "Does scikit-learn require NumPy?", a: "Yes, scikit-learn heavily depends on NumPy and SciPy. When you install scikit-learn, pip will automatically install these dependencies." }
    ],
    related: ['modulenotfounderror-no-module-named', 'modulenotfounderror-no-module-named-pandas'],
    searchKeywords: ["no module named sklearn", "pip install scikit-learn", "sklearn module not found", "python machine learning error"]
  },
  {
    slug: 'modulenotfounderror-no-module-named-pil',
    title: "ModuleNotFoundError: No module named 'PIL' (Fix)",
    exactMessage: `ModuleNotFoundError: No module named 'PIL'`,
    metaTitle: "No module named 'PIL': Fix with pip install pillow",
    metaDescription: "Fix ModuleNotFoundError: No module named 'PIL'. PIL is provided by the Pillow package. Install it with pip and verify your Python environment.",
    shortAnswer: "PIL (Python Imaging Library) is an old, unmaintained library. It has been replaced by 'Pillow'. To fix this, run `pip install Pillow` and continue importing it as `PIL`.",
    cause: "Pillow is a fork of PIL that is actively maintained. Even though you install 'Pillow', you still use the import statement `from PIL import Image` to use it.",
    badCode: `# Wrong installation\npip install PIL\n# Raises: Could not find a version that satisfies the requirement PIL`,
    goodCode: `# Correct installation\npip install Pillow\n\n# Import remains the same:\nfrom PIL import Image\nimg = Image.open('photo.jpg')`,
    steps: [
      "Install the Pillow package: pip install Pillow",
      "If you have an old PIL installed, uninstall it first: pip uninstall PIL",
      "Check if you are using the right Python version (Pillow supports Python 3.8+)",
      "In Jupyter, remember to restart the kernel after installing"
    ],
    faqs: [
      { q: "Is Pillow the same as PIL?", a: "Pillow is a modern, maintained fork of PIL. It provides the same basic functionality but supports newer Python versions and image formats." },
      { q: "Why do I still import 'PIL'?", a: "The maintainers kept the module name 'PIL' for backward compatibility, so old code wouldn't break when they created Pillow." },
      { q: "What if I get a 'decoder jpeg not available' error?", a: "You might need to install system-level JPEG libraries first. On Ubuntu: `sudo apt-get install libjpeg-dev zlib1g-dev`." }
    ],
    related: ['modulenotfounderror-no-module-named', 'modulenotfounderror-no-module-named-tensorflow'],
    searchKeywords: ["no module named PIL", "pip install pillow", "python image library error", "PIL module not found"]
  },
  {
    slug: 'modulenotfounderror-no-module-named-yaml',
    title: "ModuleNotFoundError: No module named 'yaml' (Fix)",
    exactMessage: `ModuleNotFoundError: No module named 'yaml'`,
    metaTitle: "No module named 'yaml': Fix with pip install pyyaml",
    metaDescription: "Fix ModuleNotFoundError: No module named 'yaml'. Install PyYAML with pip and learn why the import name and the package name are different.",
    shortAnswer: "The import name is 'yaml', but the package name on PyPI is 'PyYAML'. To fix this, run `pip install PyYAML`.",
    cause: "Python uses case-sensitive naming. The package is distributed as 'PyYAML', but once installed, it exposes the 'yaml' module. Running `pip install yaml` might install an unrelated package.",
    badCode: `# Wrong installation\npip install yaml\n# Might install a different, unrelated package`,
    goodCode: `# Correct installation\npip install PyYAML\n\n# Import:\nimport yaml\n\ndata = yaml.safe_load("key: value")`,
    steps: [
      "Uninstall the wrong package: pip uninstall yaml",
      "Install PyYAML: pip install PyYAML",
      "Use `yaml.safe_load()` instead of `yaml.load()` for security",
      "If you are using a virtualenv, ensure it is activated"
    ],
    faqs: [
      { q: "Why is it called PyYAML?", a: "It stands for Python YAML. The 'Py' prefix is a common convention for Python wrappers around C libraries." },
      { q: "What is the difference between yaml.load and yaml.safe_load?", a: "yaml.load can execute arbitrary code if the YAML contains malicious tags. safe_load only parses basic data types." },
      { q: "Does PyYAML support Python 3.12?", a: "Yes, the latest versions of PyYAML support Python 3.8 through 3.12." }
    ],
    related: ['modulenotfounderror-no-module-named', 'modulenotfounderror-no-module-named-requests'],
    searchKeywords: ["no module named yaml", "pip install pyyaml", "python yaml import error", "yaml module not found"]
  },
  {
    slug: 'modulenotfounderror-no-module-named-bs4',
    title: "ModuleNotFoundError: No module named 'bs4' (Fix)",
    exactMessage: `ModuleNotFoundError: No module named 'bs4'`,
    metaTitle: "No module named 'bs4': Fix with pip install beautifulsoup4",
    metaDescription: "Fix ModuleNotFoundError: No module named 'bs4'. Install beautifulsoup4 with pip and check that you are using the right Python environment.",
    shortAnswer: "The module name is 'bs4', but the package name is 'beautifulsoup4'. Run `pip install beautifulsoup4` to fix it.",
    cause: "Beautiful Soup 4 uses the package name 'beautifulsoup4' on PyPI to differentiate it from older versions. The import statement remains `from bs4 import BeautifulSoup`.",
    badCode: `# Wrong installation\npip install bs4\n# Installs a dummy package`,
    goodCode: `# Correct installation\npip install beautifulsoup4\n\n# Import:\nfrom bs4 import BeautifulSoup\n\nsoup = BeautifulSoup("<p>Hello</p>", "html.parser")`,
    steps: [
      "Install beautifulsoup4: pip install beautifulsoup4",
      "If you need an HTML parser, install lxml or html5lib: pip install lxml",
      "Uninstall any dummy bs4 package: pip uninstall bs4",
      "Check your IDE's Python interpreter"
    ],
    faqs: [
      { q: "Why did pip install bs4 not work?", a: "The official package is named beautifulsoup4. While `pip install bs4` sometimes works as a wrapper, it often fails or points to an old version." },
      { q: "Do I need lxml?", a: "Not required, but lxml is much faster than the built-in html.parser. Install it with `pip install lxml`." },
      { q: "How do I parse XML with BeautifulSoup?", a: "Pass 'xml' as the second argument: `BeautifulSoup(xml_string, 'xml')`. You will need lxml installed." }
    ],
    related: ['modulenotfounderror-no-module-named', 'modulenotfounderror-no-module-named-requests'],
    searchKeywords: ["no module named bs4", "pip install beautifulsoup4", "beautifulsoup import error", "bs4 module not found"]
  },
  {
    slug: 'modulenotfounderror-no-module-named-pandas',
    title: "ModuleNotFoundError: No module named 'pandas' (Fix)",
    exactMessage: `ModuleNotFoundError: No module named 'pandas'`,
    metaTitle: "No module named 'pandas': Fixes for pip, venv, Jupyter",
    metaDescription: "ModuleNotFoundError: No module named 'pandas' means Python can't find it in the active environment. Fix it for pip, venv, Conda, VS Code and Jupyter.",
    shortAnswer: "Pandas is not installed in the current Python environment. Run `pip install pandas` or `conda install pandas` if you use Anaconda.",
    cause: "Pandas is a third-party library. If it is not installed in the exact Python environment your script is using, Python cannot find it.",
    badCode: `import pandas as pd\n# ModuleNotFoundError: No module named 'pandas'`,
    goodCode: `# Terminal:\npip install pandas\n\n# In Python:\nimport pandas as pd\nprint(pd.__version__)`,
    steps: [
      "Run `pip install pandas` in your terminal",
      "If using Anaconda: `conda install pandas`",
      "If using Jupyter: run `!pip install pandas` in a cell",
      "Check that VS Code or PyCharm is using the correct interpreter"
    ],
    faqs: [
      { q: "I installed pandas but it still fails in Jupyter.", a: "Jupyter may be using a different kernel. Run `import sys; sys.executable` to see which Python Jupyter uses." },
      { q: "Does pandas work on Python 3.12?", a: "Yes, pandas 2.1+ supports Python 3.12. Make sure you are installing a recent version." },
      { q: "Why is pandas so large?", a: "Pandas is a large library because it includes many C-extensions for fast data processing and depends on NumPy." }
    ],
    related: ['modulenotfounderror-no-module-named-numpy', 'modulenotfounderror-no-module-named'],
    searchKeywords: ["no module named pandas", "pip install pandas", "python pandas error", "pandas module not found"]
  },
  {
    slug: 'modulenotfounderror-no-module-named-numpy',
    title: "ModuleNotFoundError: No module named 'numpy' (Fix)",
    exactMessage: `ModuleNotFoundError: No module named 'numpy'`,
    metaTitle: "No module named 'numpy': Fixes for pip, venv, Jupyter",
    metaDescription: "ModuleNotFoundError: No module named 'numpy' means it isn't installed in the Python you are running. Fix it for pip, venv, Conda, VS Code and Jupyter.",
    shortAnswer: "NumPy is not installed in your current Python environment. Run `pip install numpy` to fix it.",
    cause: "NumPy is a core library for scientific computing. Many other libraries like pandas and scikit-learn depend on it. If it is missing, Python throws a ModuleNotFoundError.",
    badCode: `import numpy as np\n# ModuleNotFoundError: No module named 'numpy'`,
    goodCode: `# Terminal:\npip install numpy\n\n# In Python:\nimport numpy as np\nprint(np.__version__)`,
    steps: [
      "Run `pip install numpy`",
      "If using Anaconda: `conda install numpy`",
      "For Jupyter: `!pip install numpy`",
      "Check your IDE interpreter"
    ],
    faqs: [
      { q: "Why does numpy fail to compile on Windows?", a: "You might need Microsoft C++ Build Tools. The easiest fix is to install a pre-built wheel: `pip install numpy` usually downloads one." },
      { q: "Does numpy support Python 3.13?", a: "NumPy 2.1+ supports Python 3.13. Ensure you are using the latest version." },
      { q: "What is numpy used for?", a: "NumPy provides fast multidimensional arrays and mathematical functions, forming the backbone of data science in Python." }
    ],
    related: ['modulenotfounderror-no-module-named-pandas', 'modulenotfounderror-no-module-named'],
    searchKeywords: ["no module named numpy", "pip install numpy", "python numpy error", "numpy module not found"]
  },
  {
    slug: 'modulenotfounderror-no-module-named-requests',
    title: "ModuleNotFoundError: No module named 'requests' (Fix)",
    exactMessage: `ModuleNotFoundError: No module named 'requests'`,
    metaTitle: "No module named 'requests': Fix with pip install requests",
    metaDescription: "Fix ModuleNotFoundError: No module named 'requests'. Install it with pip, and fix the common mismatch between pip and the Python you actually run.",
    shortAnswer: "The 'requests' library is not installed. Run `pip install requests`.",
    cause: "Requests is a third-party library, not part of the standard library. If you never installed it, or installed it in a different environment, Python cannot find it.",
    badCode: `import requests\n# ModuleNotFoundError: No module named 'requests'`,
    goodCode: `# Terminal:\npip install requests\n\n# In Python:\nimport requests\nresponse = requests.get("https://api.github.com")`,
    steps: [
      "Run `pip install requests`",
      "If you get a permission error, try `pip install --user requests`",
      "In Jupyter: `!pip install requests`",
      'Verify: `python -c "import requests; print(requests.__version__)"`'
    ],
    faqs: [
      { q: "Why does requests fail in VS Code?", a: "VS Code might be using a different Python interpreter than your terminal. Click the Python version in the bottom-right corner and select the correct one." },
      { q: "Is requests part of the standard library?", a: "No. Python has `urllib`, but requests is a third-party package that is much easier to use." },
      { q: "Why is requests so popular?", a: "It provides a simple, human-friendly API for making HTTP requests, handling JSON, sessions, and authentication." }
    ],
    related: ['modulenotfounderror-no-module-named', 'importerror-cannot-import-name'],
    searchKeywords: ["no module named requests", "pip install requests", "python requests error", "requests module not found"]
  },
  {
    slug: 'modulenotfounderror-no-module-named-torch',
    title: "ModuleNotFoundError: No module named 'torch' (Fix)",
    exactMessage: `ModuleNotFoundError: No module named 'torch'`,
    metaTitle: "No module named 'torch': How to Install PyTorch and Fix It",
    metaDescription: "Fix ModuleNotFoundError: No module named 'torch'. Install PyTorch with the right pip command for your OS, Python version, and CPU or GPU setup.",
    shortAnswer: "PyTorch is not installed. The correct command depends on your OS and whether you have a GPU. Visit pytorch.org to get the exact command.",
    cause: "PyTorch is a large machine learning library. A plain `pip install torch` may fail or install the CPU-only version. You need the right wheel for your system.",
    badCode: `# This might work, but it installs the CPU version\npip install torch`,
    goodCode: `# For CPU only (Windows/Linux):\npip install torch torchvision torchaudio\n\n# For CUDA 12.1:\npip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121`,
    steps: [
      "Go to pytorch.org and use the official installation selector",
      "Copy the command for your OS and CUDA version",
      "Run it in your terminal",
      "Verify: `python -c \"import torch; print(torch.__version__)\"`"
    ],
    faqs: [
      { q: "Why is torch so large?", a: "PyTorch bundles CUDA libraries and many native extensions. The download can be several gigabytes." },
      { q: "How do I check if my GPU is being used?", a: "Run `torch.cuda.is_available()` in Python. It returns True if a compatible GPU is found." },
      { q: "Does PyTorch work on macOS?", a: "Yes. On Apple Silicon, use the MPS backend: `torch.device('mps')`." }
    ],
    related: ['modulenotfounderror-no-module-named-tensorflow', 'modulenotfounderror-no-module-named'],
    searchKeywords: ["no module named torch", "install pytorch", "torch module not found", "pytorch import error"]
  },
  {
    slug: 'modulenotfounderror-no-module-named-tensorflow',
    title: "ModuleNotFoundError: No module named 'tensorflow' (Fix)",
    exactMessage: `ModuleNotFoundError: No module named 'tensorflow'`,
    metaTitle: "No module named 'tensorflow': Fix Install Errors",
    metaDescription: "Fix ModuleNotFoundError: No module named 'tensorflow'. Install it with pip and check Python version compatibility and your active environment.",
    shortAnswer: "TensorFlow is not installed, or you installed it in a different environment. Run `pip install tensorflow` and check Python version compatibility.",
    cause: "TensorFlow is a heavy machine learning library with strict Python version requirements. If your Python version is too new or too old, pip may not find a compatible wheel.",
    badCode: `import tensorflow as tf\n# ModuleNotFoundError: No module named 'tensorflow'`,
    goodCode: `# Terminal:\npip install tensorflow\n\n# In Python:\nimport tensorflow as tf\nprint(tf.__version__)`,
    steps: [
      "Check your Python version: `python --version`",
      "TensorFlow supports Python 3.9 to 3.12",
      "Run `pip install tensorflow`",
      "For GPU support, install `tensorflow[and-cuda]`"
    ],
    faqs: [
      { q: "Why is tensorflow so large?", a: "TensorFlow bundles CUDA, cuDNN, and many native libraries. The download can exceed 500MB." },
      { q: "Does TensorFlow work on Apple Silicon?", a: "Yes, use `tensorflow-macos` and `tensorflow-metal` for GPU acceleration." },
      { q: "What is the difference between TensorFlow and Keras?", a: "Keras is a high-level API that runs on top of TensorFlow. It is included with TensorFlow 2.x." }
    ],
    related: ['modulenotfounderror-no-module-named-torch', 'modulenotfounderror-no-module-named'],
    searchKeywords: ["no module named tensorflow", "pip install tensorflow", "tensorflow module not found", "tensorflow import error"]
  },
  {
    slug: 'indexerror-tuple-index-out-of-range',
    title: "IndexError: tuple index out of range (Fix)",
    exactMessage: `IndexError: tuple index out of range`,
    metaTitle: "IndexError: tuple index out of range - Causes and Fix",
    metaDescription: "Fix IndexError: tuple index out of range. See why it happens with function return values and database rows, with working code and safe access patterns.",
    shortAnswer: "A tuple has fewer elements than the index you are trying to access. Tuples are 0-indexed, so accessing index 2 on a tuple with 2 elements raises this error.",
    cause: "This often happens when a function returns a tuple, but it returns fewer items than expected. For example, a DB query might return only one column instead of two. Another common case is accessing NumPy array dimensions like `arr.shape[2]` when the array only has 2 dimensions.",
    badCode: `t = (1, 2)\nprint(t[2])\n# IndexError: tuple index out of range`,
    goodCode: `t = (1, 2)\nif len(t) > 2:\n    print(t[2])\n\n# Or safely check:\nprint(t[2] if len(t) > 2 else None)`,
    steps: [
      "Print the length of the tuple: `len(my_tuple)`",
      "Check the function that returns the tuple. Does it always return the expected number of items?",
      "Use indexing with a safe check or try/except",
      "If unpacking, match the number of variables to the tuple length"
    ],
    faqs: [
      { q: "Why does this happen with database rows?", a: "A database query might return no rows, and `fetchone()` returns None. Or it might return fewer columns than expected." },
      { q: "How do I safely access a tuple index?", a: "Use `my_tuple[i] if i < len(my_tuple) else default`." },
      { q: "What is the difference between tuple and list?", a: "Tuples are immutable (cannot be changed after creation). Lists are mutable." }
    ],
    related: ['indexerror-list-index-out-of-range', 'indexerror-string-index-out-of-range'],
    searchKeywords: ["tuple index out of range", "python tuple error", "index error tuple", "tuple indexing error"]
  },
  {
    slug: 'indexerror-string-index-out-of-range',
    title: "IndexError: string index out of range (Fix)",
    exactMessage: `IndexError: string index out of range`,
    metaTitle: "IndexError: string index out of range - Causes and Fix",
    metaDescription: "Fix IndexError: string index out of range. Learn the off-by-one and empty-string cases, with working code and safe ways to read characters.",
    shortAnswer: "You are trying to access a character in a string using an index that is larger than the string's length. Strings are 0-indexed.",
    cause: "This often happens in loops where the index goes one step too far (`<= len(s)` instead of `< len(s)`). It is also very common when reading a file with blank lines (`line[0]`) or when a user presses Enter without typing anything (`input()[0]`).",
    badCode: `s = "hello"\nprint(s[5])\n# IndexError: string index out of range`,
    goodCode: `s = "hello"\nif len(s) > 5:\n    print(s[5])\n\n# Or use safe slicing:\nprint(s[5:6]) # Returns empty string`,
    steps: [
      "Print the string and its length before the error",
      "Check for off-by-one errors in your loops",
      "Use slicing instead of direct indexing for safe access",
      "Check if the string is empty (`len(s) == 0`)"
    ],
    faqs: [
      { q: "What is an off-by-one error?", a: "Using `<=` instead of `<` in a loop condition, causing the index to reach `len(s)` which is out of range." },
      { q: "Why does it happen with empty strings?", a: "An empty string has length 0. Trying to access `s[0]` raises IndexError." },
      { q: "How do I get the last character of a string safely?", a: "Use `s[-1]` which works for non-empty strings. Or `s[-1:]` which returns '' for empty strings." }
    ],
    related: ['indexerror-list-index-out-of-range', 'indexerror-tuple-index-out-of-range'],
    searchKeywords: ["string index out of range", "python string error", "index error string", "string indexing error"]
  },
  {
    slug: 'indexerror-list-assignment-index-out-of-range',
    title: "IndexError: list assignment index out of range (Fix)",
    exactMessage: `IndexError: list assignment index out of range`,
    metaTitle: "IndexError: list assignment index out of range - Fix",
    metaDescription: "Fix IndexError: list assignment index out of range. Learn why assigning to a missing index fails and when to use append(), insert() or a pre-sized list.",
    shortAnswer: "You are trying to assign a value to an index that does not exist in the list. Lists do not auto-expand when you assign to an out-of-range index.",
    cause: "Unlike dictionaries, lists require the index to already exist. If you want to add a new item, use `append()` or `insert()`. To assign to a specific index, the list must be long enough.",
    badCode: `my_list = []\nmy_list[0] = "hello"\n# IndexError: list assignment index out of range`,
    goodCode: `my_list = []\nmy_list.append("hello") # Add at the end\n\n# Or pre-size the list:\nmy_list = [None] * 5\nmy_list[0] = "hello"`,
    steps: [
      "Check the current length of the list",
      "Use `.append()` to add items at the end",
      "Use `.insert(index, value)` to insert at a specific position",
      "Pre-size the list if you need random access assignments"
    ],
    faqs: [
      { q: "How do I assign a value at index 5 of an empty list?", a: "You cannot do it directly. Pre-size the list: `my_list = [0] * 6` then `my_list[5] = value`." },
      { q: "What is the difference between append and insert?", a: "`append` adds to the end. `insert(i, x)` inserts at index `i` and shifts other elements right." },
      { q: "Can I use a dictionary instead?", a: "Yes, if you have sparse indexes (like 1, 100, 1000), a dictionary is much more memory-efficient." }
    ],
    related: ['indexerror-list-index-out-of-range', 'indexerror-tuple-index-out-of-range'],
    searchKeywords: ["list assignment index out of range", "python list assignment error", "list index error", "python list assignment"]
  },
  {
    slug: 'indexerror-single-positional-indexer-out-of-bounds',
    title: "IndexError: single positional indexer is out-of-bounds (pandas)",
    exactMessage: `IndexError: single positional indexer is out-of-bounds`,
    metaTitle: "pandas IndexError: single positional indexer is out-of-bounds",
    metaDescription: "Fix pandas IndexError: single positional indexer is out-of-bounds. Learn why iloc fails on empty or short DataFrames and how to check the length first.",
    shortAnswer: "You are trying to access a row in a pandas DataFrame using `.iloc[]` with an index that is larger than the DataFrame's length.",
    cause: "Pandas DataFrames are 0-indexed. If you have 5 rows, `.iloc[5]` will fail because the valid indexes are 0 to 4. If the DataFrame is empty, even `.iloc[0]` fails.",
    badCode: `import pandas as pd\ndf = pd.DataFrame({'A': [1, 2, 3]})\nprint(df.iloc[3])\n# IndexError: single positional indexer is out-of-bounds`,
    goodCode: `df = pd.DataFrame({'A': [1, 2, 3]})\nif len(df) > 3:\n    print(df.iloc[3])\n\n# Or check before access:\nprint(df.iloc[3] if len(df) > 3 else "Index out of range")`,
    steps: [
      "Check the DataFrame length: `len(df)`",
      "Remember that `.iloc[]` is 0-indexed",
      "If filtering, reset the index: `df = df.reset_index(drop=True)`",
      "If filtering, reset the index: `df = df.reset_index(drop=True)`"
    ],
    faqs: [
      { q: "What is the difference between .loc and .iloc?", a: "`.loc[]` uses labels (index names). `.iloc[]` uses positional integer indexes." },
      { q: "Why does it fail on an empty DataFrame?", a: "An empty DataFrame has 0 rows. Accessing any index raises IndexError." },
      { q: "How do I get the first row safely?", a: "Use `df.iloc[0]` only if `len(df) > 0`. Or use `df.head(1)` which returns an empty DataFrame safely." }
    ],
    related: ['indexerror-list-index-out-of-range', 'valueerror-too-many-values-to-unpack'],
    searchKeywords: ["single positional indexer is out-of-bounds", "pandas iloc error", "dataframe index error", "pandas index out of bounds"]
  },

  {
    slug: 'typeerror-nonetype-object-is-not-subscriptable',
    title: "TypeError: 'NoneType' object is not subscriptable (Fix)",
    exactMessage: `TypeError: 'NoneType' object is not subscriptable`,
    metaTitle: "TypeError: 'NoneType' object is not subscriptable - Fix",
    metaDescription: "Fix TypeError: 'NoneType' object is not subscriptable. Find which function returns None, add a check, and avoid the in-place method trap like list.sort().",
    shortAnswer: "You are trying to access an index or key (like `x[0]` or `x['name']`) on a variable that is None. This usually happens when a function returns None unexpectedly.",
    cause: "This happens because NoneType does not support indexing. A common trap is using `my_list = [3, 1, 2].sort()`. The sort() method modifies the list in-place and returns None, so `my_list` becomes None.",
    badCode: `my_list = [3, 1, 2].sort()\nprint(my_list[0])\n# TypeError: 'NoneType' object is not subscriptable`,
    goodCode: `my_list = [3, 1, 2]\nmy_list.sort()\nprint(my_list[0]) # Works!\n\n# Or use sorted() which returns a new list\nmy_sorted = sorted([3, 1, 2])`,
    steps: [
      "Find the line in the traceback and identify the variable causing the error.",
      "Add a print(type(variable)) before the failing line to confirm it is None.",
      "Check if you used an in-place method like .sort(), .append(), or .extend() incorrectly.",
      "Check if a function is missing a return statement (it returns None by default)."
    ],
    faqs: [
      { q: "What does 'subscriptable' mean?", a: "It means the object supports indexing using square brackets []. Lists, strings, and dictionaries are subscriptable. None is not." },
      { q: "How do I check if a variable is None?", a: "Use `if my_var is None:` instead of `==` for accurate comparison." }
    ],
    related: ['attributeerror-nonetype-object-has-no-attribute', 'indexerror-list-index-out-of-range'],
    searchKeywords: ["nonetype object is not subscriptable", "python none index error", "typeerror subscriptable"]
  },
  {
    slug: 'typeerror-unsupported-operand-int-and-str',
    title: "unsupported operand type(s) for +: 'int' and 'str' (Fix)",
    exactMessage: `TypeError: unsupported operand type(s) for +: 'int' and 'str'`,
    metaTitle: "unsupported operand type(s) for +: 'int' and 'str' - Fix",
    metaDescription: "Fix TypeError: unsupported operand type(s) for +: 'int' and 'str'. Convert types with int() or str(), handle input() correctly, and use f-strings.",
    shortAnswer: "You are trying to add an integer and a string using the + operator. Python cannot add different types directly.",
    cause: "This often happens when taking user input with `input()`, which always returns a string. If you try to add it to an integer, Python raises this error.",
    badCode: `age = input("Enter your age: ")\nnew_age = 5 + age\n# TypeError: unsupported operand type(s) for +: 'int' and 'str'`,
    goodCode: `age = int(input("Enter your age: "))\nnew_age = age + 5\n\n# Or use f-strings for concatenation:\nprint(f"Your age is {age}")`,
    steps: [
      "Wrap user input in `int()` or `float()` if you need a number.",
      "If you want to concatenate, wrap the number in `str()`.",
      "Use f-strings for easier formatting: `f'Score: {score}'`.",
      "Check the variable types with `print(type(var))`."
    ],
    faqs: [
      { q: "Why does input() return a string?", a: "Python treats all user input as text by default to prevent errors. You must explicitly convert it." },
      { q: "What about the '-' operator?", a: "The '-' operator only works for numbers. If you try `string - string`, you will get a similar error." }
    ],
    related: ['typeerror-can-only-concatenate-str-not-int-to-str', 'valueerror-invalid-literal-for-int-with-base-10'],
    searchKeywords: ["unsupported operand type", "int and str error", "python input error"]
  },
  {
    slug: 'typeerror-list-indices-must-be-integers',
    title: "TypeError: list indices must be integers or slices, not str",
    exactMessage: `TypeError: list indices must be integers or slices, not str`,
    metaTitle: "list indices must be integers or slices, not str - Fix",
    metaDescription: "Fix TypeError: list indices must be integers or slices, not str. Learn when a list is being treated like a dictionary, with JSON and loop examples.",
    shortAnswer: "You are trying to access a list item using a string key (like `my_list['name']`), but lists only accept integer indices (like `my_list[0]`).",
    cause: "This usually happens when parsing JSON data. You might think you have a dictionary, but the JSON actually contains a list of dictionaries.",
    badCode: `my_list = ["apple", "banana"]\nprint(my_list["name"])\n# TypeError: list indices must be integers or slices, not str`,
    goodCode: `my_list = ["apple", "banana"]\nprint(my_list[0]) # Access by integer\n\n# If you have a dictionary:\nmy_dict = {"name": "apple"}\nprint(my_dict["name"])`,
    steps: [
      "Check the type of your variable: `print(type(my_var))`",
      "If it's a list, access items using their integer position (0, 1, 2).",
      "If you meant to use a dictionary, ensure you created it with curly braces `{}`.",
      "If working with JSON, check if the data is a list of dictionaries."
    ],
    faqs: [
      { q: "What is the difference between a list and a dictionary?", a: "Lists use integer indices `[0]` for ordered items. Dictionaries use keys `['key']` for unordered data." },
      { q: "How do I access a key in a list of dictionaries?", a: "First access the dictionary by index, then the key: `my_list[0]['name']`." }
    ],
    related: ['keyerror', 'typeerror-unhashable-type-list'],
    searchKeywords: ["list indices must be integers", "python list string index", "list indices error"]
  },
  {
    slug: 'typeerror-unhashable-type-list',
    title: "TypeError: unhashable type: 'list' (Fix)",
    exactMessage: `TypeError: unhashable type: 'list'`,
    metaTitle: "TypeError: unhashable type: 'list' - Causes and Fix",
    metaDescription: "Fix TypeError: unhashable type: 'list'. Learn why lists can't be dict keys or set items and how to use tuples or frozenset instead.",
    shortAnswer: "You are trying to use a list as a dictionary key or an item in a set. Python dictionaries and sets require 'hashable' (immutable) types.",
    cause: "Lists are mutable (changeable), so Python cannot create a unique hash for them. To use a sequence as a key, you must use a tuple instead.",
    badCode: `my_dict = {}\nmy_dict[[1, 2]] = "value"\n# TypeError: unhashable type: 'list'`,
    goodCode: `my_dict = {}\nmy_dict[(1, 2)] = "value" # Use a tuple!\n\n# Or convert your list to a tuple first:\nmy_list = [1, 2]\nmy_dict[tuple(my_list)] = "value"`,
    steps: [
      "Identify where you are using a list as a key in a dict or a set.",
      "Change the list to a tuple using `tuple(my_list)`.",
            "Ensure any nested objects are also immutable."
    ],
    faqs: [
      { q: "What does 'hashable' mean?", a: "An object is hashable if it never changes during its lifetime. Integers, strings, and tuples are hashable. Lists are not." },
      { q: "Can I use a list inside a tuple?", a: "No, a tuple is only hashable if all its elements are also hashable. A tuple containing a list is not hashable." }
    ],
    related: ['keyerror', 'typeerror-list-indices-must-be-integers'],
    searchKeywords: ["unhashable type list", "python dictionary list key", "python set list error"]
  },
  {
    slug: 'recursionerror-maximum-recursion-depth-exceeded',
    title: "RecursionError: maximum recursion depth exceeded (Fix)",
    exactMessage: `RecursionError: maximum recursion depth exceeded`,
    metaTitle: "RecursionError: maximum recursion depth exceeded - Fix",
    metaDescription: "Fix RecursionError: maximum recursion depth exceeded. Find the missing base case, convert recursion to a loop, and know when sys.setrecursionlimit is safe.",
    shortAnswer: "Your recursive function is calling itself too many times without stopping. Python has a limit (usually 1000) to prevent memory crashes.",
    cause: "This happens when the 'base case' (the condition that stops the recursion) is missing, unreachable, or incorrect. It can also happen with circular references in data.",
    badCode: `def countdown(n):\n    print(n)\n    countdown(n - 1) # No base case!\n\ncountdown(5)`,
    goodCode: `def countdown(n):\n    if n <= 0: # Base case\n        return\n    print(n)\n    countdown(n - 1)\n\ncountdown(5)`,
    steps: [
      "Check your recursive function for a base case.",
      "Ensure the base case is actually reachable.",
      "Check if the arguments are changing towards the base case.",
      "If you have deep data, consider converting the recursion into a loop."
    ],
    faqs: [
      { q: "What is the default recursion limit?", a: "Python's default limit is 1000. You can change it with `import sys; sys.setrecursionlimit(2000)` but it's risky." },
      { q: "What is a stack overflow?", a: "When the call stack runs out of memory due to infinite recursion. Python prevents this by raising RecursionError early." }
    ],
    related: ['memoryerror', 'filenotfounderror-no-such-file-or-directory'],
    searchKeywords: ["recursionerror", "maximum recursion depth", "python infinite recursion"]
  },
  {
    slug: 'unicodedecodeerror-utf-8-codec-cant-decode-byte',
    title: "UnicodeDecodeError: 'utf-8' codec can't decode byte (Fix)",
    exactMessage: `UnicodeDecodeError: 'utf-8' codec can't decode byte 0xff in position 0: invalid start byte`,
    metaTitle: "UnicodeDecodeError: 'utf-8' codec can't decode byte - Fix",
    metaDescription: "Fix UnicodeDecodeError: 'utf-8' codec can't decode byte. Find the real file encoding, open files with the right encoding, and handle errors safely.",
    shortAnswer: "You are trying to read a file that is not encoded in UTF-8, or the file is corrupted. You need to specify the correct encoding when opening it.",
    cause: "Python 3 uses different default encodings based on your OS (UTF-8 on Linux/Mac, but cp1252 on Windows). If the file is encoded differently (or is UTF-16), decoding fails.",
    badCode: `with open('data.csv', 'r') as f:\n    content = f.read()\n# UnicodeDecodeError: 'utf-8' codec can't decode byte...`,
    goodCode: `# Try a different encoding\nwith open('data.csv', 'r', encoding='latin-1') as f:\n    content = f.read()\n\n# Or ignore errors (not recommended for data)\nwith open('data.csv', 'r', encoding='utf-8', errors='ignore') as f:\n    content = f.read()`,
    steps: [
      "Try opening the file with `encoding='latin-1'` or `encoding='cp1252'`.",
      "Use `chardet` library to detect the file's actual encoding.",
      "Ensure you are not trying to read a binary file (like PDF or image) as text.",
      "If reading binary, use `'rb'` mode instead of `'r'`."
    ],
    faqs: [
      { q: "What is UTF-8?", a: "UTF-8 is a variable-length character encoding that supports almost all characters and is the standard on the web." },
      { q: "How do I fix this on Windows?", a: "Windows often uses 'cp1252'. Try `encoding='cp1252'` when opening the file." }
    ],
    related: ['syntaxerror-invalid-syntax', 'jsondecodeerror-expecting-value'],
    searchKeywords: ["unicodedecodeerror", "utf-8 codec error", "python file encoding error"]
  },
  {
    slug: 'jsondecodeerror-expecting-value',
    title: "json.decoder.JSONDecodeError: Expecting value (Fix)",
    exactMessage: `json.decoder.JSONDecodeError: Expecting value: line 1 column 1 (char 0)`,
    metaTitle: "JSONDecodeError: Expecting value: line 1 column 1 - Fix",
    metaDescription: "Fix json.decoder.JSONDecodeError: Expecting value. Check for empty responses, HTML error pages and bad JSON, with working Python code.",
    shortAnswer: "You are trying to parse an empty string, or a string that is not valid JSON, using `json.loads()`.",
    cause: "This often happens when an API returns an HTML error page (like 404 or 500) instead of JSON, or when the response is completely empty.",
    badCode: `import json\nresponse = ""\ndata = json.loads(response)\n# JSONDecodeError: Expecting value: line 1 column 1 (char 0)`,
    goodCode: `import json\nresponse = ""\nif response:\n    try:\n        data = json.loads(response)\n    except json.JSONDecodeError:\n        print("Invalid JSON received")\nelse:\n    print("Empty response")`,
    steps: [
      "Print the raw response before parsing to see what you are actually receiving.",
      "Check the API status code (e.g., 404 or 500) before parsing JSON.",
      "Wrap `json.loads()` in a `try/except json.JSONDecodeError` block.",
      "Ensure the string is not empty and uses double quotes for keys (JSON requirement)."
    ],
    faqs: [
      { q: "Why does the API return HTML?", a: "If the endpoint is wrong or the server crashes, the server might return a default HTML error page instead of JSON." },
      { q: "What if the JSON starts with a single quote?", a: "JSON strictly requires double quotes for keys and strings. Single quotes are invalid JSON." }
    ],
    related: ['unicodedecodeerror-utf-8-codec-cant-decode-byte', 'modulenotfounderror-no-module-named-requests'],
    searchKeywords: ["jsondecodeerror", "expecting value line 1 column 1", "python json parse error"]
  },
  {
    slug: 'pip-externally-managed-environment',
    title: "error: externally-managed-environment (pip Fix)",
    exactMessage: `error: externally-managed-environment`,
    metaTitle: "pip error: externally-managed-environment - How to Fix",
    metaDescription: "Fix pip's error: externally-managed-environment. Use a virtual environment or pipx, and learn the risks of --break-system-packages before using it.",
    shortAnswer: "Your operating system (like Debian 12 or Ubuntu 23.04+) prevents global pip installs to protect system tools. You must use a virtual environment.",
    cause: "PEP 668 prevents pip from installing packages globally. This is because system package managers (like apt) manage Python packages, and pip interfering can break the OS.",
    badCode: `pip install requests\n# error: externally-managed-environment`,
    goodCode: `# Create a virtual environment\npython3 -m venv myenv\nsource myenv/bin/activate\npip install requests\n\n# Or use pipx for CLI tools\npipx install black`,
    steps: [
      "Create a virtual environment: `python3 -m venv venv`",
      "Activate it: `source venv/bin/activate` (Linux/Mac) or `venv\Scripts\activate` (Windows)",
      "Run pip install inside the venv.",
      "For system-wide CLI tools, use `pipx install <tool>`."
    ],
    faqs: [
      { q: "What is a virtual environment?", a: "A self-contained directory that holds a specific Python version and its own packages, isolated from the system Python." },
      { q: "Can I bypass this error?", a: "Yes, using `pip install --break-system-packages <package>`, but this is highly discouraged as it may break your OS." }
    ],
    related: ['modulenotfounderror-no-module-named', 'syntaxerror-invalid-syntax'],
    searchKeywords: ["externally-managed-environment", "pip install error ubuntu", "python venv pip"]
  }

];
