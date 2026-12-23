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
  }
];
