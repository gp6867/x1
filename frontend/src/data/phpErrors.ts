export interface PhpError {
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

export const phpErrors: PhpError[] = [
  {
    slug: 'php-fatal-error-allowed-memory-size-exhausted',
    title: "Fix PHP: Fatal error: Allowed memory size exhausted",
    exactMessage: "Fatal error: Allowed memory size of 134217728 bytes exhausted (tried to allocate 20480 bytes) in /path/to/file.php on line 42",
    metaTitle: "Fix PHP Allowed Memory Size Exhausted (Fatal Error)",
    metaDescription: "Fix PHP 'Allowed memory size exhausted' fatal error. Raise memory_limit in php.ini, .htaccess or wp-config.php, and find the memory leak with real commands.",
    shortAnswer: "PHP 'Allowed memory size exhausted' means a script tried to use more RAM than memory_limit allows (default 128M). Fix by raising the limit: memory_limit = 512M in php.ini, php_value memory_limit 512M in .htaccess, or define('WP_MEMORY_LIMIT', '512M') in wp-config.php for WordPress. If it keeps happening, find the leak - usually a large array, an infinite loop, or a plugin loading too much data.",
    cause: "PHP loads the entire script and its data into memory. memory_limit caps how much a single PHP process can use - default 128M in many setups, 256M or 512M recommended for WordPress. When a script allocates past the limit (a huge array, file_get_contents on a large file, an infinite loop building strings, or a plugin that loads thousands of rows), PHP aborts with this fatal error. The 'tried to allocate X bytes' part tells you how much the last allocation was - a small value near the end often means a leak, not a single huge request.",
    badCode: `; php.ini - default too low for WordPress
memory_limit = 128M

# Or in a script - loading a huge file into memory
$data = file_get_contents('big-500mb.log');
// Fatal error: Allowed memory size of 134217728 bytes exhausted

# Or an infinite loop building an array
$items = [];
while (true) {
    $items[] = str_repeat('x', 10000);
}
// Fatal error: Allowed memory size exhausted

# Or a plugin loading all rows at once
$posts = $wpdb->get_results("SELECT * FROM wp_posts");  // millions of rows
// Fatal error: Allowed memory size exhausted`,
    goodCode: `; Fix 1: raise the limit in php.ini
memory_limit = 512M

; Fix 2: .htaccess (Apache module mode)
php_value memory_limit 512M

; Fix 3: WordPress wp-config.php
define('WP_MEMORY_LIMIT', '512M');
define('WP_MAX_MEMORY_LIMIT', '512M');

; Fix 4: at runtime (not recommended for production)
ini_set('memory_limit', '512M');

# Fix 5: stream large files instead of loading into memory
$handle = fopen('big-500mb.log', 'r');
while (($line = fgets($handle)) !== false) {
    process_line($line);
}
fclose($handle);

# Fix 6: paginate large queries
$posts = $wpdb->get_results(
    "SELECT * FROM wp_posts LIMIT 100 OFFSET 0"
);
# loop over pages instead of SELECT * everything

# Fix 7: free memory as you go
unset($largeArray);
gc_collect_cycles();`,
    steps: [
      "Read the error - it names the file, line, and memory_limit in bytes (134217728 = 128M)",
      "Raise the limit: memory_limit = 512M in php.ini (or .htaccess / wp-config.php for WordPress)",
      "If the error persists after raising the limit, there is a memory leak - find it",
      "Look for large arrays, file_get_contents on big files, or SELECT * queries without LIMIT",
      "Use streaming (fopen/fgets) for large files and pagination (LIMIT/OFFSET) for large queries",
      "Add unset() for large variables you no longer need, and gc_collect_cycles() after big operations"
    ],
    faqs: [
      {q: "What is the default memory_limit in PHP?", a: "128M in many shared hosting setups, 128M in default php.ini. WordPress recommends 256M minimum, 512M for WooCommerce or complex sites. Check with phpinfo() or ini_get('memory_limit')."},
      {q: "How do I raise memory_limit in WordPress?", a: "Add define('WP_MEMORY_LIMIT', '512M'); and define('WP_MAX_MEMORY_LIMIT', '512M'); to wp-config.php before the 'That's all, stop editing' line. If the host blocks it, use .htaccess: php_value memory_limit 512M (Apache module mode)."},
      {q: "Why does the error say 'tried to allocate 20480 bytes'?", a: "That is the size of the last allocation when memory ran out. A small number means the script was already near the limit - a leak or gradual buildup, not one huge request. A large number means a single big operation (loading a file) hit the limit."},
      {q: "Does raising memory_limit have a downside?", a: "Yes - more RAM per PHP process means fewer concurrent requests on the same server. Raising from 128M to 512M cuts concurrency by 4x. Fix the leak instead of raising the limit endlessly."},
      {q: "How do I find what is using memory?", a: "Use memory_get_peak_usage(true) in your code to log peak usage. Or install a profiler (Xdebug, Blackfire). For WordPress, the Query Monitor plugin shows memory usage per page and per query."}
    ],
    related: ['php-fatal-error-call-to-undefined-function', 'php-maximum-execution-time-exceeded'],
    deepDive: [
      {
        heading: 'Reading the bytes: 134217728 = 128M',
        blocks: [
          `The error shows memory_limit in bytes: 134217728 bytes = 128M. Compare with ini_get('memory_limit') to see the current value. The 'tried to allocate' number is the size of the failed request - small means leak, large means one big operation.`,
          `For WordPress, the limit may be set in multiple places: php.ini, .htaccess, wp-config.php, or by the host. Check all of them - WordPress uses the highest value it can.`
        ]
      },
      {
        heading: 'Raising the limit: three places',
        blocks: [
          `php.ini: \`memory_limit = 512M\` (needs server restart or PHP-FPM reload). .htaccess: \`php_value memory_limit 512M\` (Apache module mode only - not PHP-FPM). wp-config.php: \`define('WP_MEMORY_LIMIT', '512M')\` - WordPress-specific.`,
          `If the host blocks all three, ask the host to raise it. Most decent hosts allow 256M-512M on request. Do not set it to -1 (unlimited) - that lets a runaway script take down the whole server.`
        ]
      },
      {
        heading: 'Finding the leak: large arrays and loops',
        blocks: [
          `Infinite loops building arrays, \`file_get_contents\` on large files, and \`SELECT *\` without LIMIT are the top three leaks. Log \`memory_get_peak_usage(true)\` at key points to see where it grows.`,
          `For WordPress: Query Monitor plugin shows memory per page and per query. A plugin loading thousands of rows is usually the culprit. Deactivate plugins one by one to isolate.`
        ]
      },
      {
        heading: 'Streaming and pagination: the real fix',
        blocks: [
          `\`file_get_contents\` loads the entire file into a string. \`fopen\` + \`fgets\` reads line by line - constant memory. Same for \`fgetcsv\` for CSV imports.`,
          `Large queries: use LIMIT/OFFSET (or keyset pagination with WHERE id > last_id). Process one page, free the result (\`unset\`), fetch the next. Memory stays flat regardless of total rows.`
        ]
      }
    ],
    searchKeywords: ["php allowed memory size exhausted", "fatal error allowed memory size", "php memory_limit", "wordpress memory exhausted", "php raise memory limit"]
  },
  {
    slug: 'php-fatal-error-call-to-undefined-function',
    title: "Fix PHP: Fatal error: Call to undefined function",
    exactMessage: "Fatal error: Uncaught Error: Call to undefined function mb_strlen() in /path/to/file.php:12",
    metaTitle: "Fix PHP Fatal Error: Call to Undefined Function",
    metaDescription: "Fix PHP 'Call to undefined function'. Enable the missing extension (mbstring, gd, intl), install the Composer package, or fix the removed function in PHP 8.",
    shortAnswer: "PHP 'Call to undefined function' means the function name is not defined - the extension is not enabled (mbstring, gd, intl, curl), the Composer package is not installed, or the function was removed in your PHP version (mysql_* removed in PHP 7, create_function removed in PHP 8). Fix by enabling the extension in php.ini, installing the package, or replacing the removed function.",
    cause: "PHP functions come from three sources: built-in core, extensions (loaded via php.ini), and user-defined code (composer packages or your own files). If the function is in an extension that is not enabled, PHP throws this fatal error. Common cases: mb_strlen requires the mbstring extension, imagecreate requires gd, curl_init requires curl, intl functions require intl. In WordPress, a plugin calling a function from a missing extension or an old theme using mysql_connect (removed in PHP 7). In PHP 8, many functions were removed or renamed - create_function, each, money_format, get_magic_quotes_gpc.",
    badCode: `# Wrong 1: extension not enabled
$len = mb_strlen($text);
// Fatal error: Uncaught Error: Call to undefined function mb_strlen()

# Wrong 2: Composer package not installed
$response = GuzzleHttp\get('https://api.example.com');
// Fatal error: Call to undefined function GuzzleHttp\get()
// (guzzlehttp/guzzle not in vendor/)

# Wrong 3: removed function in PHP 8
$result = create_function('$a', 'return $a * 2;');
// Fatal error: Call to undefined function create_function()
// (removed in PHP 8.0)

# Wrong 4: old mysql_* function in PHP 7+
$link = mysql_connect('localhost', 'user', 'pass');
// Fatal error: Call to undefined function mysql_connect()
// (removed in PHP 7.0 - use mysqli or PDO)

# Wrong 5: WordPress plugin calling missing extension
$image = imagecreatefromjpeg('photo.jpg');
// Fatal error: Call to undefined function imagecreatefromjpeg()
// (gd extension not enabled)`,
    goodCode: `# Fix 1: enable the missing extension in php.ini
extension=mbstring
extension=gd
extension=curl
extension=intl

# then restart PHP-FPM or Apache
# $ sudo systemctl restart php8.2-fpm

# Verify the extension is loaded:
# $ php -m | grep mbstring

# Fix 2: install the Composer package
# $ composer require guzzlehttp/guzzle
# then use the namespaced class:
use GuzzleHttp\Client;
$client = new Client();
$response = $client->get('https://api.example.com');

# Fix 3: replace removed function in PHP 8
# Instead of create_function:
$result = fn($a) => $a * 2;

# Fix 4: replace mysql_* with PDO or mysqli
$pdo = new PDO('mysql:host=localhost;dbname=app', 'user', 'pass');
# or:
$mysqli = new mysqli('localhost', 'user', 'pass', 'app');

# Fix 5: check if the function exists before calling
if (function_exists('mb_strlen')) {
    $len = mb_strlen($text);
} else {
    $len = strlen($text);
}

# Fix 6: for WordPress, check the plugin's requirements
# In plugin readme: "Requires PHP: 8.0" and "Requires: mbstring"
# Enable the extension on the host, or deactivate the plugin`,
    steps: [
      "Read the error - it names the exact function (e.g. mb_strlen, imagecreatefromjpeg)",
      "Search php.net for the function - check which extension provides it",
      "Enable the extension: extension=mbstring in php.ini, then restart PHP-FPM/Apache",
      "Verify with php -m | grep <extension> - it should list the extension",
      "If it is a Composer package - run composer require <package> and check vendor/autoload.php is included",
      "If the function was removed in PHP 8 - find the replacement (fn() for create_function, PDO for mysql_*)"
    ],
    faqs: [
      {q: "How do I know which extension provides a function?", a: "Search php.net for the function name - the page header shows the extension (e.g. mb_strlen is in mbstring). Or run php -r 'echo (new ReflectionFunction(\"mb_strlen\"))->getExtensionName();'."},
      {q: "How do I enable an extension in php.ini?", a: "Find php.ini (php --ini shows the path). Add extension=mbstring (no .so or .dll on Linux/macOS; on Windows it is extension=php_mbstring.dll). Restart PHP-FPM (systemctl restart php8.2-fpm) or Apache. Verify with php -m."},
      {q: "Why did this work on my old server but fail now?", a: "The new server has a different PHP version or fewer extensions enabled. Check php -v and php -m on both. A function removed in PHP 8 (create_function, each) or an extension not installed on the new host is the usual cause."},
      {q: "Is mysql_connect really removed?", a: "Yes - removed in PHP 7.0 (2015). Use mysqli_connect or PDO. The mysql_* extension was deprecated in PHP 5.5 and removed in 7.0 for security reasons."},
      {q: "What about WordPress plugins?", a: "A plugin calling a missing extension (gd, mbstring, intl) fails with this error. Check the plugin's readme for requirements, enable the extension on the host, or deactivate the plugin. Some hosts block certain extensions - contact support."}
    ],
    related: ['php-fatal-error-allowed-memory-size-exhausted', 'php-parse-error-syntax-error-unexpected'],
    deepDive: [
      {
        heading: 'Finding the extension: ReflectionFunction',
        blocks: [
          `\`php -r 'echo (new ReflectionFunction("mb_strlen"))->getExtensionName();'\` prints mbstring. For a function that does not exist, it throws - so you know it is either a Composer function or removed.`,
          `\`php -m\` lists all loaded extensions. Compare with the function's extension - if missing, that is the fix. For Composer functions, check \`vendor/composer/autoload_classmap.php\` - the class must be registered.`
        ]
      },
      {
        heading: 'PHP 8 removals: the big list',
        blocks: [
          `Removed in PHP 8: create_function, each, money_format, get_magic_quotes_gpc, get_magic_quotes_runtime, restore_include_path. Removed in PHP 7: mysql_* (use mysqli/PDO), ereg/eregi (use preg_match).`,
          `If a legacy codebase uses these, the fix is a code change, not a php.ini change. Use the modern replacement - fn() for create_function, PDO/mysqli for mysql_*, preg_match for ereg.`
        ]
      },
      {
        heading: 'php.ini extension loading: Linux vs Windows',
        blocks: [
          `Linux/macOS: \`extension=mbstring\` (the .so is in the extensions directory). Windows: \`extension=php_mbstring.dll\`. The php.ini path is from \`php --ini\`.`,
          `After editing php.ini, restart PHP-FPM (\`systemctl restart php8.2-fpm\`) or Apache (\`systemctl restart apache2\`). \`php -m\` from CLI reads the CLI php.ini - different from FPM's. Check \`php --ini\` in the FPM context too.`
        ]
      },
      {
        heading: 'WordPress: plugin and theme requirements',
        blocks: [
          `A plugin's readme lists requirements: \`Requires PHP: 8.0\`, \`Requires at least: 6.0\`. Extensions are often noted in the description - "requires mbstring" or "requires gd".`,
          `If the host blocks the extension, deactivate the plugin until the host enables it. Some hosts allow per-account php.ini or .htaccess. On cPanel: MultiPHP INI Editor. On Plesk: PHP Settings per domain.`
        ]
      }
    ],
    searchKeywords: ["php call to undefined function", "fatal error call to undefined function", "php mbstring not enabled", "php undefined function wordpress", "php mysql_connect removed"]
  },
  {
    slug: 'php-parse-error-syntax-error-unexpected',
    title: "Fix PHP: Parse error: syntax error, unexpected",
    exactMessage: "Parse error: syntax error, unexpected ')' in /path/to/file.php on line 14",
    metaTitle: "Fix PHP Parse Error: Syntax Error Unexpected",
    metaDescription: "Fix PHP 'Parse error: syntax error, unexpected'. Find the missing semicolon, unclosed quote or wrong PHP version at the line the error names with real fixes.",
    shortAnswer: "PHP 'Parse error: syntax error, unexpected' means the parser hit a token it did not expect - usually a missing semicolon on the previous line, an unclosed quote, a wrong bracket, or a PHP version mismatch (using arrow functions or match on PHP 7). The error names the line number - check that line and the one before it. Run php -l file.php from CLI to see the same error with a clear message.",
    cause: "PHP parses the whole file before executing. When the parser encounters a token that does not fit the grammar, it stops with a parse error. The reported line is where the parser got confused - the actual mistake is often the line before (a missing ; at the end of the previous statement). Common causes: missing semicolon, unclosed string (') or (\"), unbalanced parentheses or braces, PHP 8 syntax on PHP 7 (arrow fn(), match, union types), a stray character before <?php, or short_open_tag disabled.",
    badCode: `# Wrong 1: missing semicolon on the previous line
$name = "Samrat"
$age = 30;
// Parse error: syntax error, unexpected '$age' (T_VARIABLE)

# Wrong 2: unclosed quote
echo "Hello world;
// Parse error: syntax error, unexpected end of file

# Wrong 3: unbalanced parentheses
if (($a && $b) {
    echo "ok";
}
// Parse error: syntax error, unexpected '{'

# Wrong 4: PHP 8 arrow function on PHP 7.4
$double = fn($x) => $x * 2;
// Parse error: syntax error, unexpected 'fn' (T_STRING)
// (arrow functions need PHP 7.4+, match needs 8.0)

# Wrong 5: output before headers or stray character
< ?php  // space before <?php
// Parse error: syntax error, unexpected '<'

# Wrong 6: short open tag disabled
<? echo "hello"; ?>
// if short_open_tag=Off, PHP prints this as text, then parse error`,
    goodCode: `# Fix 1: add the missing semicolon
$name = "Samrat";
$age = 30;

# Fix 2: close the quote
echo "Hello world";

# Fix 3: balance the parentheses
if ($a && $b) {
    echo "ok";
}

# Fix 4: check PHP version - use fn() only on 7.4+
# php -v  (check the version)
# On 7.4+: $double = fn($x) => $x * 2;
# On older: function ($x) { return $x * 2; }

# Fix 5: no space before <?php
<?php
// code starts here

# Fix 6: use full <?php tag, not short <? 
<?php echo "hello"; ?>

# Debugging: run php -l from CLI
# $ php -l /path/to/file.php
# PHP Parse error: syntax error, unexpected ... in file.php on line 14

# Or use a linter in the editor
# VS Code: "PHP Language Features" / Intelephense
# PhpStorm: built-in inspections`,
    steps: [
      "Read the error - note the line number (e.g. on line 14)",
      "Look at line 14 and the line before it (missing ; usually shows on the next line)",
      "Check for: missing semicolon, unclosed quote, unbalanced parentheses/braces",
      "Run php -l /path/to/file.php from CLI - it prints the same error with a clear message",
      "If the syntax is valid but fails - check php -v. Arrow fn() needs 7.4+, match/union types need 8.0+",
      "For WordPress, check functions.php or the last edited file - revert the last change first"
    ],
    faqs: [
      {q: "How do I find the exact syntax error?", a: "Run php -l /path/to/file.php from the command line. It prints the same parse error with the line number. Edit the file, save, run again - repeat until 'No syntax errors detected'."},
      {q: "Why does the error point to the wrong line?", a: "The parser reports where it got confused, not where the mistake is. A missing semicolon on line 13 is detected on line 14. Always check the line before the reported line."},
      {q: "What does 'unexpected end of file' mean?", a: "The file ended while a quote or brace was still open. An unclosed string (') or (\" ) or a missing } makes the parser reach EOF before the grammar completes. Check the last few lines."},
      {q: "Why does my code work locally but fail on the server?", a: "Different PHP versions. Arrow functions (fn), match expressions, and union types are PHP 7.4+/8.0+ syntax. A server on PHP 7.2 rejects them with a parse error. Check php -v on both."},
      {q: "What is 'unexpected T_STRING'?", a: "The parser hit a bare word (identifier) where it expected an operator or delimiter. Common with missing semicolons, missing $ before a variable, or a missing function name in a call."}
    ],
    related: ['php-fatal-error-call-to-undefined-function', 'php-undefined-variable'],
    deepDive: [
      {
        heading: 'php -l: the fastest syntax checker',
        blocks: [
          `\`php -l file.php\` runs the parser only - no execution. It prints "No syntax errors detected" or the exact error with line number. Run it on every file you edit before deploying.`,
          `For multiple files: \`find . -name "*.php" -exec php -l {} \\;\` - checks all PHP files. In CI, add this as a step - it catches syntax errors before production.`
        ]
      },
      {
        heading: 'The missing semicolon trap',
        blocks: [
          `PHP requires a semicolon at the end of every statement. A missing ; on line 13 makes line 14 fail with "unexpected <next token>". The error line is the symptom, not the cause.`,
          `Semicolons are not needed after a closing } of a function, class, or control block (if, foreach). They are needed after statements: assignments, function calls, return values.`
        ]
      },
      {
        heading: 'PHP version mismatch: the silent parser killer',
        blocks: [
          `The same code can parse on PHP 8.2 and fail on PHP 7.2. Arrow functions \`fn() =>\` need 7.4+. \`match\` and union types need 8.0+. \`str_contains\` is a function (runtime error), but \`enum\` is syntax (parse error).`,
          `Check \`php -v\` locally and on the server. In WordPress, the Site Health screen shows the PHP version. If they differ, the local syntax is too new for production.`
        ]
      },
      {
        heading: 'Unclosed quotes and unbalanced brackets',
        blocks: [
          `An unclosed \`"\` or \`'\` makes the parser treat the rest of the file as string content. The error usually says "unexpected end of file" - the quote never closed.`,
          `Count braces and parentheses: every { has a }, every ( has a ). Most editors highlight matching brackets - use that. If the error points to a closing bracket, the problem is an extra or missing opening one earlier.`
        ]
      }
    ],
    searchKeywords: ["php parse error syntax error unexpected", "php syntax error unexpected", "php parse error", "php syntax error line", "php missing semicolon error"]
  },
  {
    slug: 'php-maximum-execution-time-exceeded',
    title: "Fix PHP: Fatal error: Maximum execution time exceeded",
    exactMessage: "Fatal error: Maximum execution time of 30 seconds exceeded in /path/to/file.php on line 28",
    metaTitle: "Fix PHP Maximum Execution Time Exceeded",
    metaDescription: "Fix PHP 'Maximum execution time of 30 seconds exceeded'. Raise max_execution_time, optimize long scripts, and fix infinite loops with real commands.",
    shortAnswer: "PHP 'Maximum execution time exceeded' means a script ran longer than max_execution_time allows (default 30 seconds). Fix by raising the limit: set_time_limit(300) at the top of the script, max_execution_time = 300 in php.ini, or php_value max_execution_time 300 in .htaccess. But first find why the script is slow - an infinite loop, a slow query, or a blocking external call.",
    cause: "max_execution_time caps how long a single PHP script can run (30 seconds default, measured in CPU time on Linux - not wall clock). When it exceeds, PHP aborts with this fatal error. Causes: an infinite loop, a slow database query without indexes, a blocking external HTTP call without a timeout, a huge file processing loop, or a large import/export script. The error names the file and line where the timeout fired - often inside a loop. In CLI, max_execution_time is 0 (unlimited) by default - this error is web-only.",
    badCode: `# Wrong 1: infinite loop
while (true) {
    // something that never ends
}
// Fatal error: Maximum execution time of 30 seconds exceeded

# Wrong 2: slow query without indexes
$rows = $pdo->query("SELECT * FROM big_table WHERE unindexed_col = 'x'")->fetchAll();
// query scans millions of rows - runs for minutes
// Fatal error: Maximum execution time exceeded

# Wrong 3: blocking HTTP call without timeout
$data = file_get_contents('https://slow-api.example.com/data');
// hangs 60+ seconds -> timeout
// Fatal error: Maximum execution time exceeded

# Wrong 4: large loop processing
foreach ($millionItems as $item) {
    $result[] = process($item);
}
// 30 seconds pass -> timeout

# Wrong 5: no limit set for a legit long job
# default 30s, the job needs 5 minutes`,
    goodCode: `# Fix 1: raise the limit for the current script
set_time_limit(300);  // 300 seconds = 5 minutes
// or set to 0 for unlimited (CLI only, not web - dangerous)

# Fix 2: raise in php.ini (global)
max_execution_time = 300

# Fix 3: .htaccess (Apache module mode)
php_value max_execution_time 300

# Fix 4: fix the infinite loop - add an exit condition
$i = 0;
while ($i < 1000) {
    $i++;
    if ($i > 500) break;
}

# Fix 5: optimize the slow query
CREATE INDEX idx_big_table_col ON big_table (unindexed_col);
// now the query is fast

# Fix 6: add a timeout to HTTP calls
$ctx = stream_context_create([
    'http' => ['timeout' => 10]
]);
$data = file_get_contents('https://api.example.com/data', false, $ctx);

# Fix 7: for long jobs, run in CLI (max_execution_time = 0)
# $ php import.php   // CLI has no time limit by default
# or use a queue worker (Beanstalkd, Redis, Laravel Queue)

# Fix 8: break large jobs into batches
foreach (array_chunk($items, 100) as $batch) {
    process($batch);
    flush();  // send output, reset timer
}`,
    steps: [
      "Read the error - it names the file and line where the timeout fired",
      "Find why the script is slow: infinite loop, slow query, blocking HTTP call, large loop",
      "Add set_time_limit(300) at the top of the script for a temporary fix",
      "For production, raise max_execution_time in php.ini (needs PHP-FPM reload)",
      "Fix the root cause: add an exit condition to loops, index slow queries, add timeouts to HTTP calls",
      "For legitimately long jobs (imports, exports), run in CLI (no time limit) or use a queue worker"
    ],
    faqs: [
      {q: "What is the default max_execution_time?", a: "30 seconds for web requests. CLI has 0 (unlimited) by default. Check with ini_get('max_execution_time'). Shared hosts often cap it at 30-60s - you may not be able to raise it."},
      {q: "Does set_time_limit() always work?", a: "No - some hosts disable it with disable_functions. If set_time_limit fails, use php.ini or .htaccess. If the host blocks all three, move long jobs to CLI or a queue."},
      {q: "Why does the error say 30 seconds but my script ran longer?", a: "max_execution_time is CPU time on Linux, not wall clock time. A script waiting on a database or HTTP call may run for minutes while using little CPU. The timer counts only CPU work."},
      {q: "Is set_time_limit(0) safe?", a: "It removes the limit entirely - a bug can hang the PHP-FPM worker forever. Never in web. For CLI scripts (imports, migrations), it is fine - CLI already has no limit by default."},
      {q: "How do I fix a slow query?", a: "Run EXPLAIN on the query to see if it does a full table scan. Add an index on the WHERE/JOIN columns. For large tables, paginate with LIMIT or keyset pagination."}
    ],
    related: ['php-fatal-error-allowed-memory-size-exhausted', 'php-fatal-error-call-to-undefined-function'],
    deepDive: [
      {
        heading: 'CPU time vs wall clock: why 30s is not 30s',
        blocks: [
          `On Linux, max_execution_time counts CPU time - the time the script spends executing, not waiting. A script that sleeps 60 seconds (or waits on a slow API) uses almost no CPU time and does not hit the limit.`,
          `A tight loop uses 100% CPU - it hits 30s quickly. That is why infinite loops trigger the error but slow HTTP calls usually do not (they give a different timeout from the HTTP client).`
        ]
      },
      {
        heading: 'set_time_limit: per-script override',
        blocks: [
          `\`set_time_limit(300)\` resets the timer to 300 seconds from that point. It works per script - does not affect other requests. Some hosts disable it (\`disable_functions\` in php.ini) - check phpinfo().`,
          `The timer resets on \`set_time_limit\`. So calling it inside a loop restarts the countdown - a hack, not a fix. Use it once at the top of a long job.`
        ]
      },
      {
        heading: 'Long jobs: CLI or queue, not web',
        blocks: [
          `Web requests have a hard time limit because the browser waits. A 5-minute import should not run in a web request - the user sees a timeout page, the PHP worker is blocked.`,
          `Run long jobs in CLI (\`php import.php\`) - no time limit. Or push to a queue (Redis, Beanstalkd, database queue) and process with a worker. Laravel Queue, Symfony Messenger, or a custom worker.`
        ]
      },
      {
        heading: 'Infinite loops: the most common cause',
        blocks: [
          `\`while (true)\` without a break, a \`foreach\` modifying the array it iterates, or a recursive function without a base case - all hit the limit. Add a counter or a condition to break.`,
          `Debug: add \`echo $i . "\\n";\` inside the loop - if it prints thousands of lines, the loop is not terminating. Or use \`set_time_limit(5)\` during debugging - fail fast.`
        ]
      }
    ],
    searchKeywords: ["php maximum execution time exceeded", "max_execution_time php", "php set_time_limit", "php fatal error execution time", "php timeout 30 seconds"]
  },
  {
    slug: 'php-undefined-variable',
    title: "Fix PHP: Warning: Undefined variable / Undefined array key",
    exactMessage: "Warning: Undefined variable $name in /path/to/file.php on line 10",
    metaTitle: "Fix PHP Undefined Variable / Undefined Array Key",
    metaDescription: "Fix PHP 'Undefined variable' and 'Undefined array key' warnings. Initialize variables, use isset() or ?? null coalescing, and validate $_POST/$_GET input.",
    shortAnswer: "PHP 'Undefined variable' means you used a variable before assigning it a value. PHP 8 also shows 'Undefined array key' for a missing array index. Fix by initializing the variable first ($name = '';), using the null coalescing operator ($name = $_POST['name'] ?? '';), or checking isset() before use. Never hide the warning with error_reporting(0) - it masks real bugs.",
    cause: "PHP does not require variable declaration. Using a variable before assignment gives a Warning (E_WARNING in PHP 8, Notice in PHP 7) and treats the value as null. Common triggers: a form field not submitted ($_POST['email'] when the form has no email), a typo in the variable name, a variable assigned inside an if/else branch that did not run, or an array key that does not exist. In PHP 8, 'Undefined array key' is the message for missing array indexes (previously 'Undefined index').",
    badCode: `# Wrong 1: variable not initialized
echo $name;
// Warning: Undefined variable $name

# Wrong 2: $_POST field missing
$email = $_POST['email'];
// Warning: Undefined array key "email"
// (form did not submit an email field)

# Wrong 3: variable assigned inside a branch
if ($isLoggedIn) {
    $user = get_user();
}
echo $user->name;
// Warning: Undefined variable $user
// (when $isLoggedIn is false, $user is not set)

# Wrong 4: typo in the variable name
$userName = 'Samrat';
echo $usernmae;
// Warning: Undefined variable $usernmae

# Wrong 5: hiding the warning (bad practice)
error_reporting(0);
// warnings hidden - bugs stay

# Wrong 6: array key not present
$data = ['id' => 1, 'name' => 'Samrat'];
echo $data['email'];
// Warning: Undefined array key "email"`,
    goodCode: `# Fix 1: initialize variables
$name = '';
echo $name;

# Fix 2: null coalescing for $_POST/$_GET
$email = $_POST['email'] ?? '';
$page = $_GET['page'] ?? 1;

# Fix 3: default value before the branch
$user = null;
if ($isLoggedIn) {
    $user = get_user();
}
if ($user !== null) {
    echo $user->name;
}

# Fix 4: fix the typo
$userName = 'Samrat';
echo $userName;

# Fix 5: isset() or array_key_exists for arrays
if (isset($data['email'])) {
    echo $data['email'];
}
// or with a default:
echo $data['email'] ?? 'no email';

# Fix 6: validate input
$email = filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL);
if ($email === null || $email === false) {
    $email = '';
}

# Fix 7: never hide warnings
error_reporting(E_ALL);
ini_set('display_errors', '1');  // dev only
// in production: log errors, do not display`,
    steps: [
      "Read the warning - it names the variable or array key and the line",
      "Check if the variable is initialized before that line - add a default value",
      "For $_POST/$_GET - use ?? '' or ?? null to provide a default",
      "For a variable set inside an if/else - initialize it before the branch",
      "For array keys - use isset() or ?? before accessing",
      "Never use error_reporting(0) to hide - fix the root cause instead"
    ],
    faqs: [
      {q: "Is 'Undefined variable' a fatal error?", a: "No - it is a Warning (E_WARNING in PHP 8). The script continues, but the variable is treated as null. It is not fatal, but it indicates a bug - fix it."},
      {q: "What is the difference between Undefined variable and Undefined array key?", a: "Undefined variable is a variable that was never assigned. Undefined array key is a key that does not exist in an array ($data['missing']). PHP 8 renamed 'Undefined index' to 'Undefined array key'."},
      {q: "Should I use isset() or ??", a: "The null coalescing operator (??) is shorter: $x = $_POST['name'] ?? ''. It returns the default if the key is missing or the value is null. isset() is more verbose but works for older PHP versions."},
      {q: "Can I hide these warnings?", a: "You can (error_reporting(0) or @), but you should not. Hiding warnings masks real bugs - a missing form field, a typo, an unset variable. Fix the code instead."},
      {q: "Why do I get this on a variable that looks assigned?", a: "The assignment may be inside a branch that did not run, or the variable name has a typo, or it was unset() earlier. Add var_dump() before the line to see the actual value."}
    ],
    related: ['php-parse-error-syntax-error-unexpected', 'php-fatal-error-call-to-undefined-function'],
    deepDive: [
      {
        heading: 'PHP 8: Notice became Warning',
        blocks: [
          `In PHP 7, using an undefined variable was a Notice. In PHP 8, it is a Warning (E_WARNING). The message changed too: 'Undefined index' became 'Undefined array key'. Both mean the same thing - the value does not exist.`,
          `Warnings do not stop execution. But if display_errors is on (dev), they print to the page. In production, they go to the error log - check it. Do not ignore them.`
        ]
      },
      {
        heading: 'Null coalescing: ?? vs isset',
        blocks: [
          `\`$name = $_POST['name'] ?? '';\` - if $_POST['name'] is not set or is null, $name is ''. Short and safe. Works in PHP 7.0+.`,
          `\`isset($_POST['name']) ? $_POST['name'] : ''\` - the old way. Same result, more verbose. \`array_key_exists()\` is different: it returns true for a key with null value - usually not what you want.`
        ]
      },
      {
        heading: 'Form input: the most common source',
        blocks: [
          `$_POST['email'] fails when the form has no email field (checkbox unchecked, field removed). Always use \`?? ''\` or validate with filter_input().`,
          `\`filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL)\` returns null if missing, false if invalid, the email string if valid. Check both null and false before using.`
        ]
      },
      {
        heading: 'Variables in branches: initialize first',
        blocks: [
          `\`if ($cond) { $x = 1; } echo $x;\` - when $cond is false, $x is undefined. Initialize \`$x = null;\` before the if. Then check \`if ($x !== null)\` before use.`,
          `Same for loop variables: \`foreach ($items as $item) { $last = $item; } echo $last;\` - if $items is empty, $last is undefined. Initialize $last = null; before the loop.`
        ]
      }
    ],
    searchKeywords: ["php undefined variable", "undefined array key php", "php notice undefined variable", "php undefined index", "php 8 undefined variable warning"]
  },
  {
    slug: 'php-headers-already-sent',
    title: "Fix PHP: Warning: Cannot modify header information - headers already sent",
    exactMessage: "Warning: Cannot modify header information - headers already sent by (output started at /var/www/html/config.php:1) in /var/www/html/login.php on line 12",
    metaTitle: "Fix PHP Headers Already Sent (Cannot Modify Header Information)",
    metaDescription: "Fix PHP 'headers already sent' warning. Remove whitespace before <?php, save without BOM, use output buffering and exit after header() redirects.",
    shortAnswer: "PHP 'headers already sent' means something was printed to the browser before your header() call — whitespace before <?php, a UTF-8 BOM, a debug echo, or an included file that outputs. HTTP headers must be sent before any body content. Fix by removing the stray output, saving files without a BOM, using ob_start() output buffering, and calling exit right after header('Location: ...').",
    cause: "PHP sends HTTP response headers together with the first byte of output. If you call header('Location: ...') or session_start() after any echo, HTML, whitespace, or BOM has already been sent, PHP cannot modify the headers and prints this warning. The warning names the file and line where the output started — that is where the stray character is. Common sources: a blank line before <?php, a UTF-8 BOM added by an editor, a debug var_dump left in a config file, or an include that has trailing whitespace.",
    badCode: `<?php
// login.php - blank line above <?php and echo before header()
echo "Checking login...";
session_start();
header('Location: /dashboard');
exit;

// config.php - ends with a closing tag and a newline (output after ?>)
?>`,
    goodCode: `<?php
// no whitespace before <?php, file saved as UTF-8 without BOM
ob_start();                    // buffer output so headers can still be sent
session_start();
// ... validate credentials ...
header('Location: /dashboard');
exit;                          // stop the script right after the redirect

// If you used ob_start(), flush the buffer at the end:
// ob_end_flush();`,
    steps: [
      "Find the file and line named after 'output started at' in the warning — that is where output was first sent",
      "Remove any whitespace, HTML, or echo before <?php — the opening tag must be the very first bytes of the file",
      "Save the file as UTF-8 without BOM — a BOM is three invisible bytes that count as output",
      "Remove debug var_dump/print_r/echo lines from included config files",
      "Call exit; immediately after header('Location: ...') so the script does not continue and output more",
      "If output is legitimately needed before headers, wrap the code in ob_start() at the top and use ob_end_flush() at the end"
    ],
    faqs: [
      {q: "Why does this warning happen only on some pages?", a: "An included file (config, functions, header) outputs a stray character — whitespace, BOM, or a debug echo. That include runs on the affected pages but not on others."},
      {q: "What is a UTF-8 BOM and how do I remove it?", a: "A BOM is three invisible bytes (EF BB BF) at the start of a file, added by some editors on Windows. Save the file as 'UTF-8 without BOM' — in VS Code click the encoding in the status bar and choose Save with Encoding, or in Notepad++ use Encoding > Convert to UTF-8 without BOM."},
      {q: "Does ob_start() fix headers already sent?", a: "Yes if it is called before any output. It buffers the output so headers can still be set. If output was already sent, ob_start() is too late — the warning will still fire."},
      {q: "Why do I need exit after header('Location: ...')?", a: "header() only adds a Location header. PHP continues executing the rest of the script unless you exit. The browser may receive the redirect plus body content, and later header() calls will fail."},
      {q: "Can I use headers_sent() to debug?", a: "Yes: headers_sent($file, $line) returns true if headers were sent and fills $file/$line with the location of the first output. Use it to log the real source."}
    ],
    related: ['php-parse-error-syntax-error-unexpected', 'php-undefined-variable'],
    deepDive: [
      {
        heading: "Reading 'output started at file:line'",
        blocks: [
          "The warning includes the exact file and line of the first output. That is your clue — go to that file and look at the very first bytes. A blank line before <?php, a BOM, or an echo/var_dump is the usual culprit.",
          "If the file looks clean at that line, check the file encoding and any included file that runs before it. The output may be coming from an earlier include that has trailing whitespace after its closing ?> tag."
        ]
      },
      {
        heading: 'UTF-8 BOM: the invisible three bytes',
        blocks: [
          "Some editors on Windows save UTF-8 files with a BOM (EF BB BF). PHP reads those three bytes as output before the <?php tag, so any later header() call fails. The file looks fine in the editor but the bytes are there.",
          "Fix it by saving without BOM: in VS Code click the encoding in the bottom status bar and choose 'Save with Encoding' > UTF-8. In Notepad++ use Encoding > Convert to UTF-8 without BOM."
        ]
      },
      {
        heading: 'Output buffering with ob_start()',
        blocks: [
          "ob_start() captures output in a buffer instead of sending it immediately. Headers can still be set while the buffer holds the content. If you need to discard the buffered output, call ob_end_clean(); to send it, call ob_end_flush().",
          "Buffering must start before any output — put ob_start() as the first line after <?php. It does not fix output that was already sent before it."
        ]
      },
      {
        heading: 'Always exit after a redirect',
        blocks: [
          "header('Location: /login'); only sets the Location header. PHP continues executing the rest of the script — the browser may receive the redirect header plus the body of the page, and if the script calls header() again you get the same warning.",
          "Best practice: header('Location: /login'); exit; — the exit stops the script immediately. This also prevents unauthorised users from seeing the rest of the protected page in the response body."
        ]
      }
    ],
    searchKeywords: ["php headers already sent", "cannot modify header information headers already sent", "php header redirect warning", "php output started at", "php ob_start headers already sent"]
  },
  {
    slug: 'php-fatal-error-class-not-found',
    title: "Fix PHP: Fatal error: Uncaught Error: Class 'X' not found",
    exactMessage: "Fatal error: Uncaught Error: Class 'App\\Models\\User' not found in /var/www/html/index.php:15\nStack trace:\n#0 {main}\n  thrown in /var/www/html/index.php on line 15",
    metaTitle: "Fix PHP Fatal Error: Class Not Found (Uncaught Error)",
    metaDescription: "Fix PHP 'Class not found' fatal error. Check the namespace, use statements, Composer autoload, PSR-4 paths and file case sensitivity on Linux.",
    shortAnswer: "PHP 'Class not found' means the class name you used does not match any loaded or autoloadable class. The usual causes are a missing use statement, a wrong namespace, Composer's autoloader not being included, or a file name whose case does not match the class name on a case-sensitive Linux server. Check the fully qualified name in the error message, run composer dump-autoload, and verify the file path matches PSR-4.",
    cause: "PHP resolves a class name to a file via an autoloader — typically Composer's PSR-4 mapping. If the autoloader is not included, the namespace is wrong, or the file name case differs from the class name (Linux is case-sensitive), PHP cannot find the class and throws a fatal Error. The error names the fully qualified class and the file where the code tried to use it. In WordPress or plugin code, two plugins may also define the same class name, causing a conflict.",
    badCode: `<?php
// index.php - no autoloader, wrong namespace
require 'src/Models/User.php';
$user = new User();          // class is in namespace App\Models
// Fatal error: Uncaught Error: Class 'User' not found

// If the file is src/Models/user.php (lowercase) on Linux,
// class User in src/Models/User.php is not found either.`,
    goodCode: `<?php
// index.php - composer autoload + correct namespace
require __DIR__ . '/vendor/autoload.php';
use App\Models\User;
$user = new User();

// src/Models/User.php
// <?php
// namespace App\Models;
// class User { }`,
    steps: [
      "Read the class name in the error — use the fully qualified name including namespace if any",
      "If the class is in a namespace, add a use statement at the top of the file or prefix the class with its full namespace",
      "Make sure the Composer autoloader is included: require __DIR__.'/vendor/autoload.php';",
      "Run composer dump-autoload if you added new classes or changed the autoload config",
      "Check the file path and case — on Linux, src/Models/User.php must match the namespace and class name exactly",
      "If a plugin or theme defines a conflicting class, rename the class or use a namespace"
    ],
    faqs: [
      {q: "What is the difference between 'Class not found' and 'Call to undefined function'?", a: "Class not found is a class (autoloadable via PSR-4/Composer). Call to undefined function is a function — PHP functions are not autoloaded, they need the file to be required or the extension to be enabled."},
      {q: "Why does it work on Windows but fail on Linux?", a: "Windows filesystems are case-insensitive, Linux is case-sensitive. src/Models/user.php works on Windows for class User, but fails on Linux — the file name must match the class name exactly."},
      {q: "I added a class but it still says not found — why?", a: "Composer's autoload map is cached. Run composer dump-autoload after adding a new class or changing the namespace. The map is rebuilt from composer.json's PSR-4 settings."},
      {q: "Do I need vendor/autoload.php in every file?", a: "Usually only in the entry point (index.php, a CLI script, a test bootstrap). Once included, the autoloader is registered for the whole request. Include it once per request."},
      {q: "What is a fully qualified class name?", a: "A class name with its full namespace, optionally prefixed with a leading backslash: \\App\\Models\\User. Inside a namespaced file, an unqualified name like User resolves to CurrentNamespace\\User unless you add a use statement."}
    ],
    related: ['php-fatal-error-call-to-undefined-function', 'php-failed-to-open-stream-no-such-file'],
    deepDive: [
      {
        heading: 'Read the fully qualified class name',
        blocks: [
          "The error shows the exact class name PHP tried to load: Class 'App\\Models\\User' not found. If you see a namespace, the code used a fully qualified name. If you see just 'User', the code was in the global namespace or missing a use statement.",
          "In a namespaced file, new User() resolves to CurrentNamespace\\User. To use a class from another namespace, add use App\\Models\\User; at the top or write new \\App\\Models\\User()."
        ]
      },
      {
        heading: 'Composer PSR-4: how class names map to files',
        blocks: [
          "Composer's PSR-4 maps a namespace prefix to a directory: \"App\\\\\": \"src/\" means App\\Models\\User lives at src/Models/User.php. If the file is not there, the class is not found.",
          "After adding a new class or changing composer.json, run composer dump-autoload. Composer rebuilds the autoload map. If you use classmap instead of PSR-4, dump-autoload is also required."
        ]
      },
      {
        heading: 'Case sensitivity on Linux',
        blocks: [
          "Linux filesystems are case-sensitive. The file src/Models/User.php must match the class name User exactly. src/Models/user.php will work on Windows and fail on Linux with Class not found.",
          "Check every directory and file in the namespace path. A common bug: namespace App\\Models; but the file is in src/model/User.php (singular model vs plural Models)."
        ]
      },
      {
        heading: 'use statements and the global namespace',
        blocks: [
          "Inside a namespaced file, an unqualified class name is resolved relative to the current namespace. Without a use statement, new User() looks for CurrentNamespace\\User — not the global User.",
          "Outside any namespace, new User() looks for the global User class. If your class is in App\\Models, use new \\App\\Models\\User() or add use App\\Models\\User; at the top."
        ]
      }
    ],
    searchKeywords: ["php class not found", "fatal error uncaught error class not found", "php class not found autoload", "php class not found composer", "class not found php 8"]
  },
  {
    slug: 'php-failed-to-open-stream-no-such-file',
    title: "Fix PHP: Warning: Failed to open stream / Failed opening required",
    exactMessage: "Warning: include(config.php): Failed to open stream: No such file or directory in /var/www/html/index.php on line 5\nFatal error: require(): Failed opening required 'config.php' (include_path='.:/usr/share/php') in /var/www/html/index.php on line 5",
    metaTitle: "Fix PHP Failed to Open Stream / Failed Opening Required",
    metaDescription: "Fix PHP 'Failed to open stream' and 'Failed opening required'. Use __DIR__ for absolute paths, fix relative path mistakes and check file permissions.",
    shortAnswer: "PHP 'Failed to open stream' means include/require could not find the file at the path you gave. Relative paths are resolved from the current working directory, not from the file that contains the include. Fix it by building an absolute path with __DIR__, checking that the file exists, and matching the case of the file name on Linux.",
    cause: "PHP resolves a relative include path against the current working directory (the directory of the entry script, or the web server's CWD) plus the include_path from php.ini — not against the directory of the file that calls include. If the path is wrong, the file does not exist, the case differs on Linux, or open_basedir blocks it, PHP emits this warning and the require becomes a fatal error.",
    badCode: `<?php
// /var/www/html/admin/settings.php
require 'config/settings.php';
// PHP looks for /var/www/html/config/settings.php (CWD of index.php),
// not /var/www/html/admin/config/settings.php`,
    goodCode: `<?php
require __DIR__ . '/../config/settings.php';   // relative to THIS file
// or
require dirname(__DIR__) . '/config/settings.php';

// Check before require:
// if (file_exists(__DIR__ . '/../config/settings.php')) { ... }`,
    steps: [
      "Read the path in the warning — it shows the exact path PHP tried",
      "Use __DIR__ for paths relative to the current file: require __DIR__.'/config.php'",
      "Check the file exists: if (!file_exists(__DIR__.'/config.php')) { ... }",
      "On Linux, verify the case of directory and file names matches exactly",
      "Check file permissions — the web server user needs read access (644 for files, 755 for directories)",
      "If open_basedir is set, ensure the path is inside the allowed directories"
    ],
    faqs: [
      {q: "Why does include work locally but not on the server?", a: "The current working directory is different. Locally you may run from the project root; on the server the entry script is in public/ or another directory, so a relative path resolves elsewhere. Use __DIR__ for a path anchored to the file."},
      {q: "What is the difference between include and require?", a: "include emits a warning and continues if the file is missing. require emits a warning and stops with a fatal error. Use require for files the page cannot work without (config, database, autoloader)."},
      {q: "__DIR__ vs dirname(__FILE__)", a: "They return the same directory — the directory of the current file. __DIR__ is the modern magic constant (PHP 5.3+). Use __DIR__; dirname(__FILE__) is an older equivalent."},
      {q: "How do I see what path PHP actually tried?", a: "The warning prints the exact path. You can also var_dump(realpath(__DIR__.'/config.php')) — it returns false if the file does not exist or the path is wrong."},
      {q: "What is open_basedir?", a: "A php.ini setting that restricts which directories PHP can read. A path outside the allowed directories triggers this warning. Check with ini_get('open_basedir')."}
    ],
    related: ['php-fatal-error-class-not-found', 'php-parse-error-syntax-error-unexpected'],
    deepDive: [
      {
        heading: 'Relative paths are resolved from the working directory',
        blocks: [
          "PHP resolves a relative include path against the current working directory (getcwd()), not against the directory of the file that contains the include. The CWD is usually the directory of the entry script (index.php) or the web server root.",
          "That is why require 'config/settings.php' works when called from index.php in the root, but fails when called from admin/settings.php. Use __DIR__ to anchor the path to the including file."
        ]
      },
      {
        heading: '__DIR__ and dirname(): build absolute paths',
        blocks: [
          "require __DIR__ . '/config.php' always looks next to the current file. require __DIR__ . '/../config.php' goes one level up. dirname(__DIR__) does the same for the parent directory.",
          "Using __DIR__ makes the path independent of the working directory and the server configuration. It is the recommended way for all includes in modern PHP."
        ]
      },
      {
        heading: 'include_path from php.ini',
        blocks: [
          "The error message includes include_path='.:/usr/share/php'. PHP first tries the path you gave, then searches the include_path directories. If the file is not found anywhere, the warning fires.",
          "Shared hosts sometimes set include_path to a PEAR directory. Relying on include_path is fragile — use explicit paths with __DIR__ instead."
        ]
      },
      {
        heading: 'Case sensitivity, permissions and open_basedir',
        blocks: [
          "On Linux, the path case must match exactly: Config/Settings.php is not the same as config/settings.php. Check with ls -l on the server.",
          "The web server user (www-data, apache, nginx) must have read permission on the file and execute permission on the directories. 644 for files, 755 for directories. open_basedir can also block the path — check ini_get('open_basedir')."
        ]
      }
    ],
    searchKeywords: ["php failed to open stream", "php failed opening required", "php require no such file or directory", "php include path error", "php include failed to open stream"]
  },
  {
    slug: 'php-cannot-redeclare-function',
    title: "Fix PHP: Fatal error: Cannot redeclare function",
    exactMessage: "Fatal error: Cannot redeclare my_helper() (previously declared in /var/www/html/helpers.php:3) in /var/www/html/helpers.php on line 3",
    metaTitle: "Fix PHP Fatal Error: Cannot Redeclare Function",
    metaDescription: "Fix PHP 'Cannot redeclare function'. Replace include with include_once, add function_exists guards, fix duplicate plugin/theme functions and Composer autoload.",
    shortAnswer: "PHP 'Cannot redeclare function' means the same function name is defined more than once during one request. The usual causes are include instead of include_once, two plugins or theme files defining the same helper, or Composer autoload loading a file that you also require manually. Fix it with include_once/require_once, a function_exists() guard, or a namespace.",
    cause: "PHP functions live in a single global table per request. You cannot define two functions with the same name. If a file is included twice, or two different files define the same function name, PHP throws a fatal error. In WordPress, the most common cause is a plugin and a theme (or two plugins) both defining a helper with the same name, or a child theme redefining a parent theme's function. Composer's autoload.files also loads a file automatically — requiring that same file manually causes the redeclare.",
    badCode: `<?php
// helpers.php
function my_helper() { return 'ok'; }

// index.php
include 'helpers.php';
include 'helpers.php';   // second include redeclares my_helper()
// Fatal error: Cannot redeclare my_helper()`,
    goodCode: `<?php
require_once 'helpers.php';   // only included once

// Or guard the declaration:
if (!function_exists('my_helper')) {
    function my_helper() { return 'ok'; }
}

// Or use a namespace:
namespace MyApp;
function my_helper() { return 'ok'; }`,
    steps: [
      "Read the error — it names the function and the file:line where it was previously declared",
      "Find every file that defines the function: grep -rn 'function my_helper' .",
      "Replace include/require with include_once/require_once where the file may be included twice",
      "If two plugins or theme files define the same name, wrap one declaration in if (!function_exists('my_helper'))",
      "If Composer autoload.files loads the file, remove any manual require for it",
      "For new code, use a namespace to avoid global function name collisions"
    ],
    faqs: [
      {q: "Can I undefine a function in PHP?", a: "No. Functions cannot be undefined after declaration. Use a different name, a namespace, or a function_exists() guard to prevent the second declaration."},
      {q: "Why does this happen only after installing a plugin?", a: "Two plugins (or a plugin and the theme) define the same function name. Search the codebase for the function name to find both definitions."},
      {q: "Is function_exists() expensive?", a: "Negligible. It is a hash lookup in the function table. It is the standard guard in WordPress plugins and themes."},
      {q: "What is the difference between include and include_once?", a: "include re-executes the file every time. include_once checks if the file was already included and skips the second include. Same for require_once."},
      {q: "Can I use anonymous functions to avoid this?", a: "Yes. Closures are not global named functions, so they cannot collide. Use closures for callbacks and hooks when a global function is not required."}
    ],
    related: ['php-fatal-error-call-to-undefined-function', 'php-fatal-error-class-not-found'],
    deepDive: [
      {
        heading: 'include vs include_once: the simplest fix',
        blocks: [
          "If the same file is included twice, PHP executes it twice and the function declaration runs twice — fatal error. replace include with include_once (or require_once) to load it only once.",
          "The error message names the file and line of the previous declaration. If both file:line are the same, the file was included twice. If they differ, two different files define the same function name."
        ]
      },
      {
        heading: 'function_exists guard for plugins and themes',
        blocks: [
          "In WordPress, plugins and themes often provide the same helper names. Wrap your declaration: if (!function_exists('my_helper')) { function my_helper() { ... } }. Then whichever loads first wins and the second does not redeclare.",
          "The guard is the standard way to avoid redeclare when you cannot rename the function (for example, a theme used by multiple child themes)."
        ]
      },
      {
        heading: 'Composer autoload files: do not load twice',
        blocks: [
          "Composer's autoload.files option automatically requires a file on every request. If you also call require 'helpers.php' manually, the file runs twice — function redeclare.",
          "Check composer.json for autoload.files entries. Remove the manual require, or remove the autoload entry and keep the manual include_once. Do not do both."
        ]
      },
      {
        heading: 'Namespaces: the clean separation',
        blocks: [
          "A function inside namespace MyPlugin; is MyPlugin\\my_helper(), not the global my_helper(). Two plugins can both define my_helper() in their own namespaces without collision.",
          "Call it with the fully qualified name: \\MyPlugin\\my_helper(). Modern PHP code should use namespaces for all packages and plugins."
        ]
      }
    ],
    searchKeywords: ["php cannot redeclare function", "fatal error cannot redeclare", "php redeclare function fix", "wordpress cannot redeclare function", "php function_exists guard"]
  },
  {
    slug: 'php-array-to-string-conversion',
    title: "Fix PHP: Warning: Array to string conversion",
    exactMessage: "Warning: Array to string conversion in /var/www/html/index.php on line 20",
    metaTitle: "Fix PHP Warning: Array to String Conversion",
    metaDescription: "Fix PHP 'Array to string conversion' warning. Do not echo an array — use implode for lists, print_r or var_dump to debug, and json_encode for APIs.",
    shortAnswer: "PHP 'Array to string conversion' means you used an array where a string is expected — typically echo, print, string concatenation, or a double-quoted string. Use implode() to join a list of strings, json_encode() to output data for an API, or print_r()/var_dump() to debug. Check the variable with is_array() before echoing it.",
    cause: "PHP automatically converts a string to a number when needed, but an array has no string representation. When you echo an array, concatenate it with '.', or put it inside double quotes, PHP emits this warning and prints the literal word Array. The line number in the warning points to the expression where the array met a string context. Common sources: a database row fetched as an array, a multi-select form field ($_POST['tags'] is an array), or a function that returns an array but the caller expects a string.",
    badCode: `<?php
$colors = ['red', 'green', 'blue'];
echo $colors;                       // Warning: Array to string conversion
echo "Colors: " . $colors;          // same warning
echo "Pick: $colors";               // same warning inside double quotes`,
    goodCode: `<?php
$colors = ['red', 'green', 'blue'];
echo implode(', ', $colors);        // red, green, blue
echo json_encode($colors);          // ["red","green","blue"]
print_r($colors);                   // debugging only`,
    steps: [
      "Read the warning — it names the file and line of the array-to-string operation",
      "Check the variable on that line with var_dump() or is_array()",
      "If it is a list of strings, use implode(', ', $array)",
      "If you are sending data to JavaScript or an API, use json_encode($array)",
      "If you only need to debug, use print_r() or var_dump() — never echo an array",
      "For a form field that submits multiple values (name='tags[]'), handle the array explicitly"
    ],
    faqs: [
      {q: "Why is it a warning and not a fatal error?", a: "PHP prints the literal text Array and continues. It is a warning — the script does not stop. But the output is almost certainly wrong, so fix the code."},
      {q: "What is the difference from 'Cannot use object of type stdClass as array'?", a: "Array to string conversion is using an array in a string context. stdClass as array is the opposite — using array syntax on an object. Both are type mismatches with different fixes."},
      {q: "How do I print an array?", a: "Use print_r($array) or var_dump($array) for debugging, json_encode($array) for structured output, or implode(', ', $array) for a simple comma-separated string. Never echo an array directly."},
      {q: "Does implode work on numbers?", a: "Yes — implode converts scalar values (strings, ints, floats) to strings. It does not work on nested arrays; for nested arrays use json_encode or a recursive function."},
      {q: "How do I debug which array is causing the warning?", a: "The warning line number is the expression. Add var_dump($variable) before that line to see the array, or wrap the expression in is_array($variable) ? implode(',', $variable) : $variable."}
    ],
    related: ['php-undefined-variable', 'php-fatal-error-allowed-memory-size-exhausted'],
    deepDive: [
      {
        heading: 'Where PHP converts arrays to strings',
        blocks: [
          "String context means echo, print, concatenation with '.', and interpolation inside double-quoted strings. Passing an array to a string function like strlen() or str_replace() also triggers the warning.",
          "In all these cases PHP has no string representation for an array. It prints the word Array and emits the warning. The fix is always to convert explicitly — implode or json_encode."
        ]
      },
      {
        heading: 'implode vs json_encode vs print_r',
        blocks: [
          "implode(', ', $array) joins a flat array of strings into one string — for display like 'red, green, blue'. json_encode($array) produces JSON — for APIs and JavaScript. print_r/var_dump are for debugging only — never in production output.",
          "For a list of numbers, implode still works (numbers are converted to strings). For nested arrays, implode fails (nested array to string) — use json_encode."
        ]
      },
      {
        heading: 'Finding the array that broke it',
        blocks: [
          "The warning line number is the expression where the array met a string context. Add var_dump($variable) on the previous line to inspect it. If the variable is an array, decide how to display it.",
          "For form fields, name='tags[]' makes $_POST['tags'] an array. If you echo it directly you get the warning. Loop or implode the array instead."
        ]
      },
      {
        heading: 'Nested arrays and objects',
        blocks: [
          "A nested array inside implode also triggers the warning — the inner array becomes Array. Use json_encode for nested structures.",
          "A stdClass object has a different error: Cannot use object of type stdClass as array. Access its properties with -> instead of [] or cast it with (array) $obj."
        ]
      }
    ],
    searchKeywords: ["php array to string conversion", "array to string conversion warning", "php echo array", "php implode array", "php array to string fix"]
  }

];
