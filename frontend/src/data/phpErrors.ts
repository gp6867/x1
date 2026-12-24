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
  },
  {
    slug: 'php-parse-error-unexpected-end-of-file',
    title: "Fix PHP: Parse error: syntax error, unexpected end of file",
    exactMessage: "Parse error: syntax error, unexpected end of file in /var/www/html/functions.php on line 120",
    metaTitle: "Fix PHP Parse Error: Unexpected End of File",
    metaDescription: "Fix PHP 'syntax error, unexpected end of file'. Find the missing closing brace }, unclosed quote or missing endif/endforeach with real checks.",
    shortAnswer: "PHP 'syntax error, unexpected end of file' means the parser reached the end of the file while a block, string, or bracket was still open. The most common causes are a missing closing curly brace }, an unclosed single or double quote, or alternative syntax (if: ... endif;) without its closing tag. Run php -l file.php and check the last opened structure.",
    cause: "PHP parses the entire file before running it. If a {, (, or quote is opened and never closed, the parser keeps reading until EOF and then reports this error at the end of the file — not at the line where the brace was forgotten. This is why the line number is often the last line of the file or the line after the mistake. In templates using alternative syntax (if ($x): ... endif;), a missing endif, endforeach, or endwhile causes the same error.",
    badCode: `<?php
function calculate($a, $b) {
    if ($a > $b) {
        return $a - $b;
    // missing closing } for if
// missing closing } for function

// Or unclosed string:
$name = "Samrat;
echo $name;`,
    goodCode: `<?php
function calculate($a, $b) {
    if ($a > $b) {
        return $a - $b;
    }
    return $b - $a;
}

// Or with alternative syntax:
<?php if ($show): ?>
    <p>Visible</p>
<?php endif; ?>

// Check syntax from CLI:
// php -l functions.php`,
    steps: [
      "Run php -l /path/to/file.php from the command line — it names the file and gives the same parse error",
      "Look near the end of the reported line range for an unclosed {, (, or quote",
      "Count curly braces { vs } — every open block must close",
      "If the template uses if: ... endif;, foreach: ... endforeach;, check the matching endif/endforeach",
      "Check for an unclosed string — a single ' or double \" makes everything after it part of the string",
      "Use an editor with bracket matching (VS Code, PhpStorm) to jump to the unmatched opening bracket"
    ],
    faqs: [
      {q: "Why does the error point to the end of the file?", a: "The parser reports where it gave up — at EOF. The real mistake is an unclosed brace, bracket, or quote earlier in the file. Start from the top or use bracket matching to find the unclosed one."},
      {q: "What is alternative syntax in PHP templates?", a: "if ($x): ... endif; is an alternative to if ($x) { ... }. Common in WordPress templates. Missing endif/endforeach/endwhile causes unexpected end of file."},
      {q: "Can an unclosed comment cause this?", a: "Yes. An unclosed /* ... */ comment swallows the rest of the file, or a // comment at the end of a line without newline can swallow the closing brace on the next line in rare cases."},
      {q: "How do I fix it in a heredoc?", a: "A heredoc <<<EOT ... EOT; must end with EOT; at the start of a line (no indentation on PHP < 7.3). Missing terminator causes this error."},
      {q: "Why does it work in one PHP version and fail in another?", a: "Newer syntax (arrow functions, match, short closures) needs PHP 7.4/8.0. If the server runs an older version, the parser fails. Check php -v."}
    ],
    related: ['php-parse-error-syntax-error-unexpected', 'php-fatal-error-cannot-declare-class-already-in-use'],
    deepDive: [
      {
        heading: 'Finding the unclosed brace',
        blocks: [
          "The line number in the error is usually the end of the file, not the mistake. Count { and }: every function, if, foreach, while, class, try must have a closing }. Editors highlight the matching brace — put the cursor on a } and see which { it matches.",
          "If the file is large, binary search: comment out the second half, run php -l. If the error disappears, the unclosed brace is in the second half. Repeat until you find the line."
        ]
      },
      {
        heading: 'Unclosed strings and heredocs',
        blocks: [
          "An unclosed ' or \" makes PHP treat the rest of the file as part of the string — including the closing braces and the closing PHP tag. That is why it hits EOF.",
          "Heredoc and nowdoc: <<<EOT must end with EOT; on its own line. In PHP < 7.3 the terminator cannot be indented. A missing terminator causes unexpected end of file."
        ]
      },
      {
        heading: 'Alternative syntax: endif, endforeach, endwhile',
        blocks: [
          "WordPress and Laravel templates often use if ($cond): ... endif; and foreach ($items as $item): ... endforeach;. Missing the closing endif/endforeach leaves the block open — same EOF error.",
          "In a large template, search for the opening if: and check the matching endif;. Some editors (PhpStorm, VS Code with PHP Intelephense) highlight these pairs."
        ]
      },
      {
        heading: 'php -l and IDE bracket matching',
        blocks: [
          "php -l file.php is the fastest check — no execution, same parser as production. Run it after every edit. If multiple files, use find . -name '*.php' -exec php -l {} \\;.",
          "In VS Code, install PHP Intelephense — it highlights unmatched brackets in red. In PhpStorm, the gutter shows the bracket match. Both find the mistake faster than manual counting."
        ]
      }
    ],
    searchKeywords: ["php parse error unexpected end of file", "syntax error unexpected end of file php", "php unexpected end of file fix", "php missing closing brace", "php endif parse error"]
  },
  {
    slug: 'php-fatal-error-cannot-declare-class-already-in-use',
    title: "Fix PHP: Fatal error: Cannot declare class, name is already in use",
    exactMessage: "Fatal error: Cannot declare class App\\Models\\User, because the name is already in use in /var/www/html/src/Models/User.php on line 5",
    metaTitle: "Fix PHP Cannot Declare Class: Name Already in Use",
    metaDescription: "Fix PHP 'Cannot declare class, name is already in use'. Use require_once instead of include, check class_exists, fix duplicate plugin classes and case collisions.",
    shortAnswer: "PHP 'Cannot declare class X, because the name is already in use' means the same class name was defined twice in one request. Common causes: include instead of include_once, two files defining the same class, case-insensitive class name collision (User vs user in global scope), or Composer autoload plus a manual require for the same file. Fix with require_once/require, a class_exists guard, or namespaces.",
    cause: "PHP classes (like functions) live in a single symbol table per request. Declaring the same fully qualified class name twice throws this fatal error. Unlike functions, PHP class names are case-insensitive in the global namespace — class User and class user collide. In WordPress, two plugins may define the same class, or a plugin and theme both define a helper class. If Composer autoload maps App\\Models\\User to src/Models/User.php and you also require that file manually, it is loaded twice.",
    badCode: `<?php
// file1.php
class User {}

// file2.php
include 'file1.php';
include 'file1.php';   // second include redeclares User
// Fatal error: Cannot declare class User, because the name is already in use

// Or case collision in global namespace:
class user {}          // User and user are the same class name in PHP
// Fatal error: Cannot declare class user, because the name is already in use`,
    goodCode: `<?php
require_once 'file1.php';   // loaded only once

// Guard when two plugins might define the same class:
if (!class_exists('User')) {
    class User {}
}

// Better: use a namespace to avoid collisions
namespace MyPlugin;
class User {}`,
    steps: [
      "Read the error — it names the fully qualified class and the file:line of the second declaration",
      "Find all files defining that class: grep -rn 'class User' .",
      "Replace include/require with include_once/require_once where the same file could be loaded twice",
      "If two different files define the same class, wrap one in if (!class_exists('FullyQualifiedName'))",
      "If Composer autoload loads the file, remove any manual require for that same file",
      "For new code, put classes in namespaces to avoid global name collisions"
    ],
    faqs: [
      {q: "Are PHP class names case-insensitive?", a: "Yes. In PHP, class User and class user in the same namespace are the same class name. The second declaration triggers this fatal error."},
      {q: "What is the difference from 'Cannot redeclare function'?", a: "Class collision vs function collision. Fix is similar: include_once, a class_exists/function_exists guard, or namespaces. Class names are case-insensitive; function names are also case-insensitive in PHP."},
      {q: "Why does this happen with Composer autoload?", a: "If Composer's autoloader maps the class to a file, and you also require/include that file manually, the class is declared twice. Remove the manual require — autoload handles it."},
      {q: "Can I use class_exists() in WordPress?", a: "Yes. if (!class_exists('My_Helper')) { class My_Helper {} } is the standard guard when two plugins may define the same class. Namespaces are better for new plugins."},
      {q: "Does this happen with interfaces and traits too?", a: "Yes — Cannot declare interface X, name already in use and Cannot declare trait X. Same fix: include_once, interface_exists/trait_exists guard, namespaces."}
    ],
    related: ['php-cannot-redeclare-function', 'php-fatal-error-class-not-found'],
    deepDive: [
      {
        heading: 'Case-insensitivity: User vs user',
        blocks: [
          "PHP class names are case-insensitive. class User in one file and class user in another — in the same namespace — collide. The error names the second declaration.",
          "This is a common surprise when migrating from a case-sensitive autoloader (PSR-4 requires exact case for file names, but PHP's class lookup is case-insensitive once loaded)."
        ]
      },
      {
        heading: 'Composer autoload + manual require = duplicate',
        blocks: [
          "If composer.json maps App\\\\ to src/, Composer autoloads App\\Models\\User from src/Models/User.php. If you also call require 'src/Models/User.php', the class is declared twice — fatal error.",
          "Check composer.json autoload entries. Remove the manual require, or remove the autoload mapping and keep the manual require. Do not do both."
        ]
      },
      {
        heading: 'WordPress plugins: class_exists guard',
        blocks: [
          "Two plugins defining the same class (e.g. class My_Admin_Page) collide. Wrap your declaration: if (!class_exists('My_Admin_Page')) { class My_Admin_Page { ... } }.",
          "Better: prefix the class with your plugin slug (MyPlugin_Admin_Page) or put it in a namespace MyPlugin\\Admin\\Page. Namespaces eliminate the collision completely."
        ]
      },
      {
        heading: 'PSR-4 file name case vs class case',
        blocks: [
          "PSR-4 requires the file name to match the class name case: App\\Models\\User -> src/Models/User.php. On Linux (case-sensitive), a mismatch (user.php) causes 'Class not found', not redeclare.",
          "Redeclare happens when the same class is loaded twice (two files with the same class, or same file included twice). Check your autoload map and manual includes."
        ]
      }
    ],
    searchKeywords: ["php cannot declare class", "cannot declare class name already in use", "php class already in use", "php duplicate class error", "php class_exists guard"]
  },
  {
    slug: 'php-fatal-error-call-to-a-member-function-on-null',
    title: "Fix PHP: Fatal error: Call to a member function on null",
    exactMessage: "Fatal error: Uncaught Error: Call to a member function query() on null in /var/www/html/index.php:18",
    metaTitle: "Fix PHP Fatal Error: Call to a Member Function on Null",
    metaDescription: "Fix PHP 'Call to a member function on null'. Check failed DB connections, null returns, global $wpdb and use nullsafe operator ?-> with real code fixes.",
    shortAnswer: "PHP 'Call to a member function on null' means you called ->method() on a variable that is null instead of an object. Common causes: a database connection failed ($pdo is null), a query returned null/false, a WordPress function returned null, or $wpdb was used without global. Fix by checking the value is an object (instanceof), using the nullsafe operator ?-> (PHP 8.0+), or fixing the reason it is null.",
    cause: "PHP objects are references. When a variable is null — failed constructor, function returning null, uninitialized property — calling a method on it throws a fatal Error in PHP 8 (was a fatal error in PHP 7). Common cases: new PDO() threw and the variable was not set; a repository returned null for a missing row; $wpdb in WordPress used inside a function without global $wpdb; a function returned false (not an object) and you called -> on it.",
    badCode: `<?php
// Wrong 1: database connection failed, $pdo is null
try {
    $pdo = new PDO('mysql:host=localhost;dbname=app', 'user', 'wrong');
} catch (PDOException $e) {
    // ignored — $pdo is not set / null
}
$stmt = $pdo->query('SELECT * FROM users');
// Fatal error: Call to a member function query() on null

// Wrong 2: WordPress $wpdb without global
function get_users_count() {
    $results = $wpdb->get_results('SELECT COUNT(*) FROM wp_users');
    // $wpdb is null here (not global)
}`,
    goodCode: `<?php
// Fix 1: check the connection
$pdo = new PDO('mysql:host=localhost;dbname=app', 'user', 'pass');
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

// Or guard:
if ($pdo instanceof PDO) {
    $stmt = $pdo->query('SELECT * FROM users');
}

// Fix 2: PHP 8 nullsafe operator
$user = find_user($id);          // may return null
$name = $user?->getName() ?? 'Guest';

// Fix 3: WordPress global $wpdb
function get_users_count() {
    global $wpdb;
    $count = $wpdb->get_var('SELECT COUNT(*) FROM ' . $wpdb->users);
    return (int) $count;
}

// Fix 4: check function return before calling method
$obj = make_object();
if (!is_object($obj)) {
    throw new RuntimeException('Expected object');
}
$obj->run();`,
    steps: [
      "Read the error — it names the method (query) and the line where it was called",
      "Find the variable before ->method(). var_dump it to confirm it is null",
      "Trace where that variable was assigned — look for a failed constructor, function returning null, or missing global",
      "In WordPress, add global $wpdb; inside functions that use $wpdb",
      "In PHP 8+, use the nullsafe operator $obj?->method() if null is an expected value",
      "Fix the root cause — check the connection, check the function return, initialize the object"
    ],
    faqs: [
      {q: "What is the difference between null and false here?", a: "Calling ->method() on false gives 'Call to a member function on bool' — a different error. Both mean the variable is not an object. Check with is_object()."},
      {q: "What is the nullsafe operator ?->?", a: "PHP 8.0+ operator: $obj?->method() returns null if $obj is null, instead of throwing. It short-circuits the whole chain: $a?->b()?->c()."},
      {q: "Why does $wpdb cause this in WordPress?", a: "$wpdb is a global variable. Inside a function, it is not available unless you declare global $wpdb; at the top of the function. Without it, $wpdb is null."},
      {q: "Should I suppress the error with @?", a: "No. The @ operator hides the real problem (failed connection, null return). Fix the source — check the value before calling."},
      {q: "How do I debug which variable is null?", a: "The error line shows the variable name and method. Add var_dump($var) on the previous line. Also check your IDE — PhpStorm and Intelephense underline possibly-null variables."}
    ],
    related: ['php-warning-trying-to-access-array-offset-on-null', 'php-fatal-error-class-not-found'],
    deepDive: [
      {
        heading: 'Find the variable that is null',
        blocks: [
          "The error names the method and the line: Call to a member function query() on null in index.php:18. In index.php line 18, the code is $pdo->query(...). So $pdo is null. Trace where $pdo was assigned.",
          "Common: new PDO() failed and the catch block swallowed the exception, leaving $pdo unset. Or a repository returned null for a missing row."
        ]
      },
      {
        heading: 'PHP 8 nullsafe operator: ?->',
        blocks: [
          "$user?->getName() returns null if $user is null. Chain: $user?->getProfile()?->getBio(). If any link is null, the result is null — no fatal error.",
          "Use it when null is a valid value (optional relationship, not-found result). If the object should never be null, fix the reason it is null instead of using ?->."
        ]
      },
      {
        heading: 'WordPress $wpdb: the missing global',
        blocks: [
          "In WordPress functions, $wpdb is not in scope unless you write global $wpdb; at the top of the function. Without it, $wpdb is null -> Call to a member function get_results() on null.",
          "Same for $post, $wp_query inside functions. Declare global $wpdb; as the first line of the function, or access the global via $GLOBALS['wpdb']."
        ]
      },
      {
        heading: 'Failed constructor and PDOException',
        blocks: [
          "new PDO() throws PDOException when the connection fails. If you catch it and do nothing, $pdo is unset — later ->query() fails with on null.",
          "Set PDO::ATTR_ERRMODE to PDO::ERRMODE_EXCEPTION and let the exception propagate, or set $pdo = null explicitly and check before use. Never swallow the connection error."
        ]
      }
    ],
    searchKeywords: ["php call to a member function on null", "call to a member function query on null", "php nullsafe operator", "wordpress wpdb null", "php member function on null fix"]
  },
  {
    slug: 'php-warning-trying-to-access-array-offset-on-null',
    title: "Fix PHP: Warning: Trying to access array offset on value of type null",
    exactMessage: "Warning: Trying to access array offset on value of type null in /var/www/html/index.php on line 22",
    metaTitle: "Fix PHP Warning: Trying to Access Array Offset on Null",
    metaDescription: "Fix PHP 'Trying to access array offset on value of type null'. Use null coalescing ??, check is_array, and handle json_decode or DB null results safely.",
    shortAnswer: "PHP 'Trying to access array offset on value of type null' (PHP 7.4+) means you used $arr['key'] when $arr is null, not an array. This happens when json_decode fails, a database fetch returns null, or $_POST['key'] is missing inside a nested array. Fix with the null coalescing operator ?? (e.g. $arr['key'] ?? null), check is_array($arr), or ensure the decoded value is not null.",
    cause: "In PHP 7.4+, accessing an array offset on null emits this warning (previously 'Trying to access array offset on value of type null' was a notice). It is common with json_decode($json, true) returning null on invalid JSON, or a function returning null for no result. When you then do $result['name'], PHP warns because $result is null — not an array. If a chain of offsets $data['user']['name'] hits a missing key, the first missing key yields null and the next offset triggers this warning.",
    badCode: `<?php
// Wrong 1: json_decode returned null (invalid JSON)
$data = json_decode($json, true);   // invalid JSON -> null
echo $data['name'];
// Warning: Trying to access array offset on value of type null

// Wrong 2: nested key missing — $data['user'] is null
$name = $data['user']['name'];
// if 'user' key is missing, $data['user'] is null -> warning on ['name']

// Wrong 3: database fetch returned null
$row = $stmt->fetch();   // no row -> false or null depending on config
echo $row['email'];`,
    goodCode: `<?php
// Fix 1: null coalescing on each level
$name = $data['user']['name'] ?? 'Guest';

// Fix 2: check is_array before accessing
if (is_array($data) && isset($data['name'])) {
    echo $data['name'];
}

// Fix 3: handle json_decode failure
$data = json_decode($json, true);
if (json_last_error() !== JSON_ERROR_NONE) {
    throw new RuntimeException('Invalid JSON: ' . json_last_error_msg());
}
$name = $data['name'] ?? '';

// Fix 4: handle database fetch null/false
$row = $stmt->fetch(PDO::FETCH_ASSOC);
if ($row !== false && isset($row['email'])) {
    echo $row['email'];
}

// PHP 8 nullsafe for objects:
$val = $obj?->data['name'] ?? 'default';`,
    steps: [
      "Read the warning — it names the line and the array access",
      "Check if the variable before ['key'] is an array with var_dump($var) or is_array($var)",
      "For nested access, use ?? at each level: $data['user']['name'] ?? 'default'",
      "If json_decode produced null, check json_last_error() and validate the JSON string",
      "If a database fetch returned null/false, check the row before accessing columns",
      "For $_POST/$_GET nested arrays, use filter_input or ?? to provide defaults"
    ],
    faqs: [
      {q: "Why is this a warning in PHP 7.4+ instead of a notice?", a: "PHP 7.4 promoted array offset on null to a warning to surface bugs earlier. In PHP 8 it is also a warning. The code still runs and outputs nothing, but the warning indicates a null value."},
      {q: "Does ?? suppress the warning?", a: "Yes. $arr['key'] ?? null checks isset() internally — if $arr is null or the key is missing, it returns null without warning. This is the standard fix."},
      {q: "What is the difference from 'Trying to access array offset on value of type bool'?", a: "The type name changes (null vs bool vs int). If a function returns false and you use ['key'], the warning says 'on value of type bool'. Same fix: check the type with is_array()."},
      {q: "How do I debug a nested null?", a: "Break the chain: $u = $data['user'] ?? null; var_dump($u); — that shows which level is null. Then add ?? at the null level."},
      {q: "Does ?? work with method calls?", a: "No — ?? works on array offsets and properties. For method calls on possibly-null objects, use the nullsafe operator ?-> (PHP 8.0+)."}
    ],
    related: ['php-fatal-error-call-to-a-member-function-on-null', 'php-undefined-variable'],
    deepDive: [
      {
        heading: 'json_decode returning null',
        blocks: [
          "json_decode returns null when the JSON is invalid (syntax error) or when the JSON literal is null. Always check json_last_error() after json_decode before using the result as an array.",
          "Example: json_decode('{bad json}', true) -> null. $data['name'] then warns. Fix: check json_last_error(), or use ?? default on the top-level access."
        ]
      },
      {
        heading: 'Nested array access: ?? at each level',
        blocks: [
          "$data['user']['name'] — PHP evaluates left to right. If $data['user'] is missing (null), then ['name'] is evaluated on null -> warning.",
          "$data['user']['name'] ?? 'Guest' — the ?? operator uses isset() at each step, so it returns 'Guest' without warning. Use ?? on the whole chain."
        ]
      },
      {
        heading: 'Database fetch: false vs null vs array',
        blocks: [
          "PDO::fetch() returns false when no row (PDO::FETCH_ASSOC), or an array. mysqli_fetch_assoc returns null when no row. The error message differs: 'on value of type bool' for PDO, 'null' for mysqli.",
          "Check the return before accessing: if ($row) { echo $row['email']; } — false/null/empty array are all falsy."
        ]
      },
      {
        heading: 'PHP 8 nullsafe + array combination',
        blocks: [
          "Object with array property: $obj?->data['name'] ?? 'default'. The ?-> short-circuits if $obj is null; the ?? provides the default if the key is missing.",
          "For deeply nested object/array mix, break the chain into variables and check each with is_array() / !== null. Debugging is easier than one long expression."
        ]
      }
    ],
    searchKeywords: ["php trying to access array offset on value of type null", "array offset on null php", "php warning array offset null", "php null coalescing array", "php json_decode null array"]
  },
  {
    slug: 'php-warning-call-user-func-invalid-callback',
    title: "Fix PHP: Warning: call_user_func() expects parameter 1 to be a valid callback",
    exactMessage: "Warning: call_user_func() expects parameter 1 to be a valid callback, function 'my_callback' not found or invalid function name in /var/www/html/index.php on line 30",
    metaTitle: "Fix PHP Invalid Callback: call_user_func / array_map",
    metaDescription: "Fix PHP 'expects parameter 1 to be a valid callback' warning. Check function spelling, use [$this, 'method'] for instance methods, and fix WordPress hooks.",
    shortAnswer: "PHP 'expects parameter 1 to be a valid callback' means the function or method name you passed to call_user_func(), array_map(), usort(), or a WordPress hook does not exist, is misspelled, is private/protected, or is an instance method called statically. Check the spelling, use [$this, 'method'] for object methods, and make sure the method is public.",
    cause: "A callback in PHP can be a function name string ('my_func'), a static method array (['Class', 'method']), an instance method array ([$obj, 'method']), or a closure. The warning fires when the callback is not callable — the function does not exist, is not visible from the calling scope (private/protected), the class method is not static when called statically, or the class was not loaded. In WordPress, hooks like add_action('init', 'my_init') fail with this warning if my_init is misspelled or defined inside a class without $this.",
    badCode: `<?php
// Wrong 1: function name typo
call_user_func('my_callbak', $arg);
// Warning: call_user_func() expects parameter 1 to be a valid callback,
// function 'my_callbak' not found

// Wrong 2: instance method called statically
class Mailer {
    public function send($to) {}
}
call_user_func(['Mailer', 'send'], 'a@x.com');
// 'send' is not static -> not callable statically

// Wrong 3: private method
class Helper {
    private function doWork() {}
}
call_user_func([new Helper(), 'doWork']);
// private -> not callable from outside

// Wrong 4: WordPress hook with undefined function
add_action('init', 'my_init_function');
// my_init_function not defined -> warning
// (or defined inside a class without $this)`,
    goodCode: `<?php
// Fix 1: correct the function name
call_user_func('my_callback', $arg);

// Fix 2: use instance for non-static methods
$mailer = new Mailer();
call_user_func([$mailer, 'send'], 'a@x.com');
// or $mailer->send('a@x.com');

// Fix 3: make the method public (or use a closure inside the class)
class Helper {
    public function doWork() {}
}
call_user_func([new Helper(), 'doWork']);

// Fix 4: WordPress — use $this in class hooks
class MyPlugin {
    public function __construct() {
        add_action('init', [$this, 'my_init']);
    }
    public function my_init() {}
}

// Fix 5: check callable before calling
if (is_callable($callback)) {
    call_user_func($callback, $arg);
}

// Fix 6: array_map with a method
$names = array_map([$obj, 'getName'], $users);

// Fix 7: static method must be declared static
class Utils {
    public static function slugify($s) { return strtolower($s); }
}
call_user_func(['Utils', 'slugify'], 'Hello');`,
    steps: [
      "Read the warning — it names the callback that is not valid (function or method)",
      "Check the spelling of the function/class name and the namespace",
      "If it is a class method, check that the method is public and static if called via ['Class', 'method']",
      "For an instance method, pass [$object, 'method'] instead of ['Class', 'method']",
      "In WordPress, check the hook callback: function exists and is defined before add_action/add_filter",
      "Use is_callable($callback) before calling if the callback comes from user input or configuration"
    ],
    faqs: [
      {q: "What is a valid callback in PHP?", a: "A function name string ('my_func'), a static method (['Class', 'method']), an instance method ([$obj, 'method']), or a closure (function() {}). The method must be public and, for ['Class', 'method'], static."},
      {q: "Why does ['Class', 'method'] fail but [new Class, 'method'] works?", a: "['Class', 'method'] calls the method statically — it must be declared static. [new Class, 'method'] calls it on an instance — no static needed."},
      {q: "How do I fix private method callbacks?", a: "Make the method public. Or call it inside the class using a closure: call_user_func(function() { $this->privateMethod(); }). Private methods are not callable from outside the class."},
      {q: "Why does WordPress add_action give this warning?", a: "The callback function is not defined, misspelled, or it is an object method passed as ['Class', 'method'] instead of [$this, 'method']. Check the function exists and the class is instantiated."},
      {q: "Can I use an arrow function as callback?", a: "Yes — fn($x) => $x * 2 is a closure and a valid callback. Closures and arrow functions are callable without naming."}
    ],
    related: ['php-fatal-error-call-to-undefined-function', 'php-fatal-error-class-not-found'],
    deepDive: [
      {
        heading: 'The four callback forms',
        blocks: [
          "1) Function name: 'my_func'. 2) Static method: ['ClassName', 'method'] — method must be static. 3) Instance method: [$obj, 'method'] — method must be public. 4) Closure: function() {}. Each has different visibility rules.",
          "If a callback is not callable, PHP emits the warning and returns null/false. For array_map/usort it may also produce other warnings. Always validate with is_callable() when the callback comes from config."
        ]
      },
      {
        heading: 'Static vs instance method: the common mix-up',
        blocks: [
          "call_user_func(['Mailer', 'send']) calls Mailer::send() statically. If send() is not static, PHP 8 throws Error: Non-static method Mailer::send() cannot be called statically.",
          "Fix: either make send() static (if it does not use $this) or instantiate: call_user_func([new Mailer(), 'send'])."
        ]
      },
      {
        heading: 'WordPress hooks: $this and array callbacks',
        blocks: [
          "add_action('init', 'my_init') requires a global function my_init. Inside a class, use add_action('init', [$this, 'my_init']) — the method is public and $this is the instance.",
          "Wrong: add_action('init', ['MyClass', 'my_init']) when my_init is not static. Right: add_action('init', [new MyClass(), 'my_init']) or make my_init static."
        ]
      },
      {
        heading: 'is_callable and debugging',
        blocks: [
          "is_callable($cb) returns true if $cb can be called from the current scope. Use it before call_user_func/array_map when the callback comes from user input, database, or config.",
          "To debug: var_dump(is_callable($cb), $cb). If false, check the function_exists($cb) or method_exists($class, $method) and ReflectionMethod::isPublic/isStatic."
        ]
      }
    ],
    searchKeywords: ["php call_user_func expects parameter 1 to be a valid callback", "invalid callback php", "php array_map invalid callback", "wordpress invalid callback", "php is_callable"]
  },
  {
    slug: 'php-fatal-error-using-this-when-not-in-object-context',
    title: "Fix PHP: Fatal error: Using $this when not in object context",
    exactMessage: "Fatal error: Uncaught Error: Using $this when not in object context in /var/www/html/class-helper.php on line 24",
    metaTitle: "Fix PHP Using $this When Not in Object Context",
    metaDescription: "Fix PHP 'Using $this when not in object context'. Stop calling $this in static methods, outside classes or unbound closures with real code fixes.",
    shortAnswer: "PHP 'Using $this when not in object context' means you used $this inside a static method, a standalone function, or a closure that is not bound to an object. $this only exists inside non-static methods of a class instance. Fix by removing static from the method, using self:: for static members, or passing the needed object/value as a parameter or use ($var).",
    cause: "In PHP, $this is a reference to the current object instance. It exists only inside an instantiated class — non-static methods and closures created inside an object method. Calling $this inside a static method (where there is no instance), outside any class, or inside a closure marked static function() (or a plain function) throws this fatal error. In WordPress, it commonly happens when a plugin registers a callback like add_action('init', 'my_method') instead of [$this, 'my_method'], or when a closure uses $this without capturing the object.",
    badCode: `<?php
// Wrong 1: $this inside a static method
class Mailer {
    private $from = 'no-reply@example.com';
    public static function send($to) {
        // $this does not exist in static context
        $headers = 'From: ' . $this->from;
    }
}
Mailer::send('a@x.com');
// Fatal error: Using $this when not in object context

// Wrong 2: $this outside a class
function helper() {
    return $this->name;
}
// Fatal error: Using $this when not in object context

// Wrong 3: static closure using $this
class Plugin {
    public function register() {
        add_action('init', static function() {
            $this->init();  // static closure has no $this
        });
    }
}

// Wrong 4: WordPress callback passed as plain string
add_action('init', 'my_init');  // global function, no $this inside`,
    goodCode: `<?php
// Fix 1: make the method non-static and instantiate
class Mailer {
    private $from = 'no-reply@example.com';
    public function send($to) {
        $headers = 'From: ' . $this->from;
    }
}
$mailer = new Mailer();
$mailer->send('a@x.com');

// Fix 2: for truly static logic, use static properties and self::
class Mailer {
    private static $from = 'no-reply@example.com';
    public static function send($to) {
        $headers = 'From: ' . self::$from;
    }
}
Mailer::send('a@x.com');

// Fix 3: closure bound to the object - remove static
class Plugin {
    public function register() {
        add_action('init', function() {
            $this->init();  // $this is bound (PHP 5.4+)
        });
    }
}

// Fix 4: WordPress class hook - use [$this, 'method']
class Plugin {
    public function __construct() {
        add_action('init', [$this, 'init']);
    }
    public function init() {}
}

// Fix 5: pass the value instead of $this when outside class
function helper($config) {
    return $config['name'];
}`,
    steps: [
      "Read the error — it names the file and line where $this was used",
      "Check whether that line is inside a static method, a standalone function, or a static closure",
      "If the method does not need an instance, replace $this->prop with self::$prop and declare the property static",
      "If the method needs instance state, remove the static keyword and call it on an object instance",
      "For WordPress hooks inside a class, pass [$this, 'methodName'] instead of a global function name",
      "For closures inside a method, remove the static keyword or capture needed variables with use ($var)"
    ],
    faqs: [
      {q: "Why can't I use $this inside a static method?", a: "A static method belongs to the class, not to an object instance. There is no object for $this to point to. Use self:: for static properties/methods instead."},
      {q: "Are closures inside a class automatically bound to $this?", a: "Yes, in PHP 5.4+ a closure created inside a non-static method is bound to $this automatically. Do not add the static keyword to the closure if you need $this — static closures are unbound."},
      {q: "How do I fix this in WordPress plugins?", a: "Use [$this, 'method_name'] as the callback: add_action('init', [$this, 'init']); Do not pass 'my_method' as a global function string unless it is actually a global function."},
      {q: "What is the difference from 'Call to a member function on null'?", a: "Using $this when not in object context means there is no instance at all (static context). Member function on null means there is a variable that should hold an object but holds null. Different causes."},
      {q: "Does PHP 7.4+ arrow functions bind $this?", a: "Yes — fn() => $this->x automatically captures $this from the enclosing method (non-static). You cannot use an arrow function in a static method to access $this — there is no instance."}
    ],
    related: ['php-fatal-error-call-to-a-member-function-on-null', 'php-fatal-error-call-to-undefined-method'],
    deepDive: [
      {
        heading: 'Static context vs instance context',
        blocks: [
          "Inside a non-static method: $this is the instance, self:: refers to the class. Inside a static method: there is no $this, only self:: and static::. Calling $this in static context throws this fatal error.",
          "Quick check: does the method body use instance properties ($this->prop)? If yes, the method must not be static. If it only uses constants and static properties, make it static and use self::."
        ]
      },
      {
        heading: 'WordPress: the string callback mistake',
        blocks: [
          "When you write add_action('init', 'my_handler'), WordPress calls my_handler() as a global function. If my_handler is actually a method of a class, it is not found — or worse, it uses $this and fails with this error.",
          "Right way inside a class: add_action('init', [$this, 'my_handler']); — WordPress calls the method on the instance, so $this is available."
        ]
      },
      {
        heading: 'Closures and the static keyword',
        blocks: [
          "A closure created inside a method inherits $this by default. Adding static before function makes it unbound — $this is not available. That is useful when the closure should not keep the object alive, but breaks code that uses $this.",
          "Fix: remove static from the closure, or capture only the needed values: $name = $this->name; add_action('init', function() use ($name) { ... });"
        ]
      },
      {
        heading: 'PHP 8.1+ first-class callables and self::',
        blocks: [
          "In PHP 8.1+, self::method(...) creates a closure for a static method. $this->method(...) creates a closure bound to the instance. Both can be passed to array_map, add_action, etc.",
          "If you see this error on newer PHP with callable syntax, check that the method is static when using Class::method(...) and non-static when using $obj->method(...)."
        ]
      }
    ],
    searchKeywords: ["php using this when not in object context", "fatal error using this", "using this php static", "php this object context", "wordpress this when not in object context"]
  },
  {
    slug: 'php-warning-foreach-argument-must-be-of-type-array',
    title: "Fix PHP: Warning: foreach() argument must be of type array|object",
    exactMessage: "Warning: foreach() argument must be of type array|object, string given in /var/www/html/index.php on line 15",
    metaTitle: "Fix PHP foreach() Argument Must Be of Type Array|Object",
    metaDescription: "Fix PHP 'foreach() argument must be of type array|object'. Check for null or false from json_decode, DB queries and APIs, and cast or validate before loop.",
    shortAnswer: "PHP 'foreach() argument must be of type array|object' means the variable you are looping over is not an array or object — it is null, false, a string, or a number. This happens when json_decode fails, a database query returns no rows, or an API returns an unexpected shape. Fix by checking is_array($var) || is_iterable($var) before the loop, casting with (array) $var, or defaulting to [].",
    cause: "foreach expects an array or an object implementing Traversable. In PHP 7, passing null/false/string gave 'Invalid argument supplied for foreach()'. In PHP 8, the message is more specific: 'foreach() argument must be of type array|object, string given'. The usual cause is a value that should be an array but is not: json_decode of invalid JSON returns null, a database fetch returns false when there are no rows, a function returns null on error, or a string is passed by mistake.",
    badCode: `<?php
// Wrong 1: json_decode returned null (invalid JSON)
$items = json_decode($json, true);
foreach ($items as $item) {
    echo $item['name'];
}
// Warning: foreach() argument must be of type array|object, null given

// Wrong 2: database query returned false (no rows)
$rows = $mysqli->query('SELECT * FROM users');
foreach ($rows as $row) {
    // mysqli_result is Traversable only if query succeeded
}

// Wrong 3: string instead of array
$tags = 'php,mysql,api';
foreach ($tags as $tag) {
    echo $tag;
}
// Warning: foreach() argument must be of type array|object, string given

// Wrong 4: API returned a single object instead of array
$users = get_api_users();  // returns null on error
foreach ($users as $user) {}`,
    goodCode: `<?php
// Fix 1: guard before foreach
if (is_array($items) || $items instanceof Traversable) {
    foreach ($items as $item) {
        echo $item['name'];
    }
}

// Fix 2: default to empty array with null coalescing
$items = json_decode($json, true) ?? [];
foreach ($items as $item) {
    echo $item['name'];
}

// Fix 3: cast string to array or split it
$tags = 'php,mysql,api';
$tagsArray = explode(',', $tags);
foreach ($tagsArray as $tag) {
    echo $tag;
}

// Fix 4: database rows - check the result first
$result = $mysqli->query('SELECT * FROM users');
if ($result instanceof mysqli_result) {
    while ($row = $result->fetch_assoc()) {
        echo $row['name'];
    }
}

// Fix 5: PDO fetchAll always returns an array
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);  // [] when no rows
foreach ($rows as $row) {
    echo $row['name'];
}

// Fix 6: cast when the shape might be a single object
$items = (array) $items;
foreach ($items as $item) { }`,
    steps: [
      "Read the warning — it names the type given (null, string, bool, int) and the line",
      "Add var_dump($variable) before the foreach to see what the value actually is",
      "If it comes from json_decode, check json_last_error() or default with ?? []",
      "If it comes from a DB query, check the result before looping (fetchAll returns array, query returns false on error)",
      "If it is a string, explode() or split it into an array first",
      "Guard with is_array($var) || $var instanceof Traversable before the loop"
    ],
    faqs: [
      {q: "What is the difference from 'Invalid argument supplied for foreach()'?", a: "Same issue, older message. PHP 7 emitted 'Invalid argument supplied for foreach()' for null/false/string. PHP 8 gives 'foreach() argument must be of type array|object, <type> given' — more specific about the actual type."},
      {q: "Why does json_decode return null?", a: "The JSON string is invalid (syntax error), empty, or the JSON literal is null. Check json_last_error() after decode. Also pass true as the second argument to get an associative array."},
      {q: "How do I know if a value is iterable?", a: "is_iterable($var) returns true for arrays and Traversable objects (Generators, ArrayIterator, PDOStatement). Use it in the guard: if (is_iterable($var)) { foreach ... }."},
      {q: "Does (array) $string turn it into an array of characters?", a: "No — (array) 'abc' becomes ['abc'] (a single-element array containing the whole string), not ['a','b','c']. To split by characters, use str_split() or explode() for delimiters."},
      {q: "What if my API returns a single object instead of an array?", a: "Wrap it in an array: $items = is_array($items) ? $items : [$items]. Then foreach works. Or handle single vs list explicitly in the API client."}
    ],
    related: ['php-warning-trying-to-access-array-offset-on-null', 'php-fatal-error-allowed-memory-size-exhausted'],
    deepDive: [
      {
        heading: 'is_array vs is_iterable',
        blocks: [
          "is_array() only accepts arrays. is_iterable() accepts arrays and any Traversable object — Generators, ArrayObject, PDOStatement, ArrayIterator. Use is_iterable() in the guard if the value could be a Traversable.",
          "PHP 7.1+ has is_iterable(). For older PHP, use is_array($x) || $x instanceof Traversable."
        ]
      },
      {
        heading: 'json_decode and the null trap',
        blocks: [
          "json_decode('invalid', true) returns null. json_decode('null', true) also returns null — that is valid JSON. Always check json_last_error() !== JSON_ERROR_NONE to distinguish invalid from a valid null.",
          "Default with ?? [] only helps if null is not a valid result. If the API can return null legitimately, handle it explicitly: if ($data === null) { ... } else { foreach ... }."
        ]
      },
      {
        heading: 'Database results: false vs array',
        blocks: [
          "mysqli::query returns false on SQL error, mysqli_result on success. The result is Traversable — foreach ($result as $row) works. If query failed, foreach(false) warns.",
          "PDO::query returns PDOStatement (Traversable) on success, or throws an exception if PDO::ERRMODE_EXCEPTION is set. PDO::fetchAll returns an array (empty if no rows). No false in exception mode."
        ]
      },
      {
        heading: 'API response shape: single object vs list',
        blocks: [
          "An API might return { id: 1, name: 'A' } for a single item or [ { id: 1 } ] for a list. If you foreach the object (associative array in PHP), you iterate values, not items — usually wrong.",
          "Normalize: if the response is an object with a data field, use $res['data']; if it can be single or list, wrap: is_array($res) && isset($res[0]) ? $res : [$res]. Document the shape."
        ]
      }
    ],
    searchKeywords: ["php foreach argument must be of type array", "foreach argument must be of type array|object", "php invalid argument supplied for foreach", "php foreach null", "php foreach string warning"]
  },
  {
    slug: 'php-warning-move-uploaded-file-failed-to-open-stream',
    title: "Fix PHP: Warning: move_uploaded_file(): Failed to open stream",
    exactMessage: "Warning: move_uploaded_file(/var/www/html/uploads/photo.jpg): Failed to open stream: Permission denied in /var/www/html/upload.php on line 18",
    metaTitle: "Fix PHP move_uploaded_file(): Failed to Open Stream",
    metaDescription: "Fix PHP 'move_uploaded_file(): Failed to open stream'. Check directory permissions, upload_tmp_dir, $_FILES error codes and open_basedir with real commands.",
    shortAnswer: "PHP 'move_uploaded_file(): Failed to open stream' means PHP could not write the uploaded file to the destination path. The usual causes are a missing destination directory, wrong permissions on the uploads folder (needs write access for the web server user), a wrong tmp directory, or $_FILES['file']['error'] showing the upload already failed before move. Fix permissions, create the folder, and check the error code first.",
    cause: "move_uploaded_file($tmp, $dest) moves the file from PHP's upload tmp directory to your target path. It fails if: the destination directory does not exist, the web server user (www-data/apache/nginx) does not have write permission on it, open_basedir blocks the path, upload_tmp_dir is not writable, or the upload itself failed ($_FILES['file']['error'] is not UPLOAD_ERR_OK — e.g. file too large, partial upload, no file). The warning names the destination path and the reason (Permission denied, No such file or directory).",
    badCode: `<?php
// Wrong 1: uploads folder does not exist or not writable
$dest = '/var/www/html/uploads/' . $_FILES['photo']['name'];
move_uploaded_file($_FILES['photo']['tmp_name'], $dest);
// Warning: move_uploaded_file(...): Failed to open stream: Permission denied

// Wrong 2: upload error ignored
if ($_FILES['photo']) {
    move_uploaded_file($_FILES['photo']['tmp_name'], 'uploads/photo.jpg');
    // if upload failed (too big), tmp_name is empty -> warning
}

// Wrong 3: relative path from wrong CWD
move_uploaded_file($tmp, 'uploads/photo.jpg');
// CWD is not public/ -> tries to write to a missing folder

// Wrong 4: folder permissions 755 owned by root
// www-data cannot write -> Permission denied

// Wrong 5: open_basedir restricts uploads
// php.ini: open_basedir = /var/www/html/public
// destination /var/www/html/storage -> blocked`,
    goodCode: `<?php
// Fix 1: validate the upload error first
if (!isset($_FILES['photo']) || $_FILES['photo']['error'] !== UPLOAD_ERR_OK) {
    $code = $_FILES['photo']['error'] ?? 'no file';
    throw new RuntimeException('Upload failed, code: ' . $code);
}

// Fix 2: absolute destination path
$uploadDir = __DIR__ . '/uploads/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}
$dest = $uploadDir . basename($_FILES['photo']['name']);

// Fix 3: check writability before moving
if (!is_writable($uploadDir)) {
    throw new RuntimeException('Uploads dir is not writable');
}

if (!move_uploaded_file($_FILES['photo']['tmp_name'], $dest)) {
    throw new RuntimeException('move_uploaded_file failed');
}

// Fix 4: set permissions on the uploads dir (Linux)
// $ sudo chown www-data:www-data /var/www/html/uploads
// $ sudo chmod 775 /var/www/html/uploads

// Fix 5: check php.ini settings
// upload_max_filesize = 20M
// post_max_size = 25M
// upload_tmp_dir = /tmp (must be writable)
// file_uploads = On

// Fix 6: WordPress - use wp_handle_upload
// require_once ABSPATH . 'wp-admin/includes/file.php';
// $overrides = ['test_form' => false];
// $movefile = wp_handle_upload($_FILES['photo'], $overrides);
// if (!empty($movefile['error'])) { echo $movefile['error']; }`,
    steps: [
      "Read the warning — it names the destination path and the reason (Permission denied / No such file or directory)",
      "Check the destination directory exists: ls -ld /path/to/uploads",
      "Fix permissions: the web server user must be able to write — chown www-data:www-data uploads && chmod 775 uploads",
      "Validate $_FILES['file']['error'] === UPLOAD_ERR_OK before calling move_uploaded_file",
      "Use an absolute path with __DIR__ instead of a relative path",
      "Check php.ini: file_uploads=On, upload_max_filesize, post_max_size, upload_tmp_dir writable, open_basedir allows the path"
    ],
    faqs: [
      {q: "What permissions do I need on the uploads folder?", a: "The web server user (www-data on Debian/Ubuntu, apache on RHEL, nginx on some setups) needs write permission. Typically chown www-data:www-data uploads && chmod 775 uploads. Do not use 777 — it is a security risk."},
      {q: "What are the $_FILES error codes?", a: "UPLOAD_ERR_OK (0) success. UPLOAD_ERR_INI_SIZE (1) exceeds upload_max_filesize. UPLOAD_ERR_FORM_SIZE (2) exceeds MAX_FILE_SIZE. UPLOAD_ERR_PARTIAL (3) partial upload. UPLOAD_ERR_NO_FILE (4) no file. UPLOAD_ERR_NO_TMP_DIR (6) missing tmp dir. UPLOAD_ERR_CANT_WRITE (7) write failed."},
      {q: "Why does it say 'No such file or directory'?", a: "The destination folder does not exist. Create it with mkdir($dir, 0755, true) before move_uploaded_file, or create it manually on the server. Also check the relative path — use __DIR__ to anchor."},
      {q: "How do I fix this in WordPress?", a: "Use wp_handle_upload() instead of move_uploaded_file directly — it handles permissions, validation, and uploads dir. Or check wp-content/uploads permissions and ownership (www-data)."},
      {q: "Why is open_basedir causing this?", a: "open_basedir restricts which paths PHP can access. If the destination is outside the allowed directories, move_uploaded_file fails. Check ini_get('open_basedir') and move the destination inside an allowed path."}
    ],
    related: ['php-failed-to-open-stream-no-such-file', 'php-headers-already-sent'],
    deepDive: [
      {
        heading: 'The upload lifecycle and $_FILES error codes',
        blocks: [
          "PHP receives the upload into upload_tmp_dir (default /tmp). $_FILES['file']['tmp_name'] is the temporary path. move_uploaded_file() moves it to the destination.",
          "Before that, check $_FILES['file']['error'] === UPLOAD_ERR_OK (0). If the file was too large (code 1), partial (3), or missing (4), tmp_name is empty or invalid — move_uploaded_file fails with 'Failed to open stream'."
        ]
      },
      {
        heading: 'Folder permissions on Linux: www-data',
        blocks: [
          "The web server runs as www-data (Debian/Ubuntu), apache (RHEL), or nginx. The uploads directory must be writable by that user. chown www-data:www-data uploads and chmod 775 uploads.",
          "Never chmod 777 on uploads — it lets any user write files. If multiple processes need access, use group ownership and chmod 775."
        ]
      },
      {
        heading: 'php.ini limits: upload_max_filesize and post_max_size',
        blocks: [
          "upload_max_filesize controls the maximum file size for a single upload. post_max_size controls the total POST body (files + fields). If the file exceeds either, the upload fails with error code 1 or 2.",
          "Also check upload_tmp_dir is set to a writable directory (usually /tmp), file_uploads = On, and open_basedir allows both the tmp dir and the destination."
        ]
      },
      {
        heading: 'WordPress uploads: wp_handle_upload',
        blocks: [
          "WordPress has its own upload system that handles permissions, file type validation, and the uploads directory (wp-content/uploads/YYYY/MM/). Do not call move_uploaded_file directly in WP code.",
          "Use wp_handle_upload($_FILES['file'], ['test_form' => false]) — it returns ['file' => path, 'url' => url] or ['error' => message]. Check the error key before using the file."
        ]
      }
    ],
    searchKeywords: ["php move_uploaded_file failed to open stream", "move_uploaded_file permission denied", "php file upload permission error", "php move_uploaded_file warning", "wordpress upload failed to open stream"]
  },
  {
    slug: 'php-fatal-error-call-to-undefined-method',
    title: "Fix PHP: Fatal error: Call to undefined method Class::method()",
    exactMessage: "Fatal error: Uncaught Error: Call to undefined method User::findByEmail() in /var/www/html/index.php on line 20",
    metaTitle: "Fix PHP Fatal Error: Call to Undefined Method",
    metaDescription: "Fix PHP 'Call to undefined method'. Check the method name spelling, visibility, trait inclusion, wrong class type and __call magic with real code fixes.",
    shortAnswer: "PHP 'Call to undefined method Class::method()' means the object does not have the method you called — a typo in the method name, the method is private/protected, a trait was not included, or the variable is an instance of a different class than you expected. Fix the spelling, change visibility to public, use the trait, or check the object type with instanceof.",
    cause: "When you call $obj->method(), PHP looks up the method in the object's class and its parent classes (and used traits). If no matching public method exists, it throws this fatal error. Common causes: method name typo (findByEmail vs findByemail — method names are case-insensitive in PHP, but spelling must match), calling a protected/private method from outside the class, a trait with the method was not used, the variable is a different class (e.g. stdClass or a parent) than expected, or a method was removed/renamed in a dependency upgrade.",
    badCode: `<?php
// Wrong 1: method name typo
$user = new User();
$user->findByEmial('a@x.com');
// Fatal error: Call to undefined method User::findByEmial()

// Wrong 2: protected/private method called from outside
class User {
    protected function findByEmail($email) {}
}
$user = new User();
$user->findByEmail('a@x.com');
// Fatal error: Call to undefined method User::findByEmail()
// (protected is not visible from outside)

// Wrong 3: trait not used
trait Findable {
    public function findByEmail($email) {}
}
class User {}  // forgot: use Findable;
$user = new User();
$user->findByEmail('a@x.com');

// Wrong 4: wrong object type (stdClass from json_decode)
$user = json_decode($json);  // stdClass
$user->findByEmail('a@x.com');
// Call to undefined method stdClass::findByEmail()`,
    goodCode: `<?php
// Fix 1: correct the method name
$user->findByEmail('a@x.com');

// Fix 2: make the method public (or call it from within the class)
class User {
    public function findByEmail($email) {}
}
$user = new User();
$user->findByEmail('a@x.com');

// Fix 3: use the trait in the class
trait Findable {
    public function findByEmail($email) {}
}
class User {
    use Findable;
}
$user = new User();
$user->findByEmail('a@x.com');

// Fix 4: check the object type before calling
$obj = json_decode($json);
if ($obj instanceof User) {
    $obj->findByEmail('a@x.com');
}

// Fix 5: check with method_exists
if (method_exists($user, 'findByEmail')) {
    $user->findByEmail('a@x.com');
}

// Fix 6: if the class supports dynamic calls, implement __call
class User {
    public function __call($name, $args) {
        throw new BadMethodCallException('Undefined method: ' . $name);
    }
}`,
    steps: [
      "Read the error — it names the exact class and method that was called",
      "Check the method name spelling in the class — method_exists($obj, 'method') confirms",
      "Check the method visibility — protected/private methods are not callable from outside the class",
      "If the method is in a trait, verify the class uses it: use MyTrait;",
      "var_dump(get_class($obj)) to confirm the object is the class you expect (not stdClass or a parent)",
      "If the method is dynamic (from __call), implement __call to handle or throw a clearer error"
    ],
    faqs: [
      {q: "Are PHP method names case-insensitive?", a: "Yes — findByEmail and findByemail are the same method. But the spelling must match; a typo like findByEmial is a different name and throws undefined method."},
      {q: "Why can't I call a protected method from outside?", a: "Protected methods are visible only inside the class and its subclasses. From outside, PHP treats them as non-existent -> undefined method. Make it public or add a public wrapper method."},
      {q: "What is the difference from 'Class not found'?", a: "Class not found means the class itself was not loaded (autoload/namespace/case). Call to undefined method means the class is loaded but does not have that method. Check the method name or the class version."},
      {q: "How do I call a method on an object from json_decode?", a: "json_decode returns stdClass (without true) or an associative array (with true). stdClass has no application methods. Use a DTO/hydrator: $user = User::fromArray($data) then call methods."},
      {q: "What is __call?", a: "__call($name, $args) is a magic method invoked when an undefined method is called. Implement it to handle dynamic methods or throw a clear BadMethodCallException with the method name."}
    ],
    related: ['php-fatal-error-class-not-found', 'php-warning-call-user-func-invalid-callback'],
    deepDive: [
      {
        heading: 'Method visibility: public vs protected vs private',
        blocks: [
          "public: callable from anywhere. protected: inside the class and subclasses. private: only inside the class itself. Calling a protected/private method from outside gives 'Call to undefined method' — PHP does not reveal the method exists.",
          "Use ReflectionMethod to inspect: $m = new ReflectionMethod($obj, 'findByEmail'); $m->isPublic(). Or use an IDE — PhpStorm/Intelephense flag private method calls."
        ]
      },
      {
        heading: 'Traits: use TraitName inside the class',
        blocks: [
          "A trait is not a class — its methods are not available unless the class includes it with use TraitName;. Forgetting the use statement makes the methods undefined.",
          "Traits can have conflicts if two traits define the same method — PHP requires insteadof or as to resolve. The error message would say 'Trait method has not been applied' in that case."
        ]
      },
      {
        heading: 'The stdClass trap from json_decode',
        blocks: [
          "json_decode($json) returns stdClass — a generic object with properties, no methods. $obj->findByEmail() on stdClass throws undefined method. json_decode($json, true) returns an associative array.",
          "For real objects, use a hydrator/DTO: class User { public static function fromArray(array $data): self { ... } }. Then $user = User::fromArray(json_decode($json, true)); $user->findByEmail(...)."
        ]
      },
      {
        heading: 'Debugging with get_class and method_exists',
        blocks: [
          "var_dump(get_class($obj)) prints the actual class — often a surprise (parent class, stdClass, proxy). Compare with the class you expected.",
          "method_exists($obj, 'findByEmail') returns true/false. For dynamic methods via __call, use is_callable([$obj, 'findByEmail']) — it returns true if __call is implemented."
        ]
      }
    ],
    searchKeywords: ["php call to undefined method", "call to undefined method php", "php undefined method error", "php method not found", "php undefined method fix"]
  },
  {
    slug: 'php-pdoexception-sqlstate-hy000-no-connection',
    title: "Fix PHP: PDOException: SQLSTATE[HY000] [2002] No such file or directory",
    exactMessage: "Fatal error: Uncaught PDOException: SQLSTATE[HY000] [2002] No such file or directory in /var/www/html/db.php on line 8",
    metaTitle: "Fix PHP PDOException SQLSTATE[HY000] [2002]",
    metaDescription: "Fix PHP PDOException SQLSTATE[HY000] [2002] No such file or directory. Use 127.0.0.1 instead of localhost, specify unix_socket and start MySQL with real fixes.",
    shortAnswer: "PHP PDOException SQLSTATE[HY000] [2002] means PDO could not connect to the MySQL server. The common cause: using host=localhost makes PDO use a Unix socket at a path MySQL is not listening on (or MySQL is not running). Fix by using host=127.0.0.1 (forces TCP), specifying the right unix_socket path, or starting the MySQL service.",
    cause: "PDO's MySQL driver treats host=localhost specially — it uses the Unix socket file (default /var/run/mysqld/mysqld.sock or /tmp/mysql.sock) instead of TCP. If MySQL is listening on a different socket path, is not running, or runs in Docker/another container, PDO fails with [2002] No such file or directory. Using host=127.0.0.1 forces TCP (port 3306) — which works when MySQL listens on TCP. Other causes: wrong port, MySQL not started, Docker container not reachable at localhost, or socket path mismatch (MAMP/XAMPP).",
    badCode: `<?php
// Wrong 1: localhost uses the Unix socket — mismatch or MySQL down
$dsn = 'mysql:host=localhost;dbname=app';
$pdo = new PDO($dsn, 'root', '');
// PDOException: SQLSTATE[HY000] [2002] No such file or directory

// Wrong 2: socket path in php.ini differs from MySQL's socket
// pdo_mysql.default_socket = /tmp/mysql.sock
// but MySQL listens on /var/run/mysqld/mysqld.sock

// Wrong 3: MySQL service not running
// $ sudo systemctl status mysql  -> inactive (dead)

// Wrong 4: Docker — MySQL in container, app on host using localhost
// MySQL is at 127.0.0.1:3306 on the host only if port is mapped
// otherwise No such file or directory / Connection refused

// Wrong 5: wrong port
$dsn = 'mysql:host=127.0.0.1;port=3307;dbname=app';  // MySQL on 3306`,
    goodCode: `<?php
// Fix 1: use 127.0.0.1 to force TCP (port 3306)
$dsn = 'mysql:host=127.0.0.1;port=3306;dbname=app;charset=utf8mb4';
$pdo = new PDO($dsn, 'root', 'pass', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
]);

// Fix 2: or specify the correct Unix socket path explicitly
$dsn = 'mysql:unix_socket=/var/run/mysqld/mysqld.sock;dbname=app';
$pdo = new PDO($dsn, 'root', 'pass');

// Find the actual socket MySQL uses:
// $ mysql -e "SHOW VARIABLES LIKE 'socket';"
// or: $ sudo ss -tlnp | grep mysql

// Fix 3: start MySQL if it is not running
// $ sudo systemctl start mysql
// $ sudo systemctl status mysql

// Fix 4: Docker — use the service name
// $dsn = 'mysql:host=mysql-db;port=3306;dbname=app';

// Fix 5: check the port
// $ sudo ss -tlnp | grep 3306

// Fix 6: catch the exception to log the real DSN
try {
    $pdo = new PDO($dsn, $user, $pass);
} catch (PDOException $e) {
    error_log('DB connect failed: ' . $e->getMessage());
    throw $e;
}`,
    steps: [
      "Read the error — SQLSTATE[HY000] [2002] means PDO could not reach MySQL at all",
      "Check if MySQL is running: sudo systemctl status mysql (or mariadb)",
      "Replace host=localhost with host=127.0.0.1 in the DSN to force TCP",
      "If TCP does not work, find the actual socket: mysql -e \"SHOW VARIABLES LIKE 'socket'\"",
      "Use unix_socket=/actual/path in the DSN, or start MySQL",
      "In Docker, use the container service name (e.g. host=mysql-db) not localhost"
    ],
    faqs: [
      {q: "Why does localhost fail but 127.0.0.1 work?", a: "PDO treats host=localhost specially — it connects via the Unix socket file, not TCP. If the socket path differs from PHP's default (or MySQL is not running locally), it fails. host=127.0.0.1 forces a TCP connection to port 3306."},
      {q: "What is [2002] No such file or directory?", a: "The socket file does not exist at the path PDO tried. Either MySQL is not running, or it is listening on a different socket path, or you are in a Docker/container environment where the socket is not at the expected path."},
      {q: "How do I find MySQL's socket path?", a: "Run mysql -e \"SHOW VARIABLES LIKE 'socket';\" — it prints the actual path (e.g. /var/run/mysqld/mysqld.sock). On Ubuntu it is often /var/run/mysqld/mysqld.sock; on macOS Homebrew /tmp/mysql.sock; on MAMP /Applications/MAMP/tmp/mysql/mysql.sock."},
      {q: "Why does it fail only in production?", a: "Production may run MySQL on a different host or port, or use a socket the PHP container cannot see. Check the DSN — use the host/port given by the hosting provider or environment variables."},
      {q: "What is the difference between [2002] and [1045]?", a: "[2002] No such file or directory — connection could not be established at all (server not reachable / socket missing). [1045] Access denied — the connection succeeded but the username/password was wrong. Different fixes."}
    ],
    related: ['php-fatal-error-call-to-a-member-function-on-null', 'php-maximum-execution-time-exceeded'],
    deepDive: [
      {
        heading: 'localhost vs 127.0.0.1 in PDO DSN',
        blocks: [
          "In MySQL DSN, host=localhost makes the driver use the Unix socket. host=127.0.0.1 uses TCP. This is a MySQL client convention — not DNS. On a typical Linux server with MySQL on the same machine, the socket may not be where PHP expects it.",
          "Switch to host=127.0.0.1;port=3306 to force TCP. If MySQL is listening on TCP (the default), it works. This is the fastest fix for [2002] on local dev."
        ]
      },
      {
        heading: 'Finding the actual socket path',
        blocks: [
          "From the MySQL CLI: SHOW VARIABLES LIKE 'socket'; prints the path. From PHP: ini_get('pdo_mysql.default_socket') or ini_get('mysqli.default_socket') shows the PHP default. Compare them.",
          "If they differ, either change php.ini or specify unix_socket in the DSN: mysql:unix_socket=/var/run/mysqld/mysqld.sock;dbname=app. Both MySQL and PHP must agree on the path."
        ]
      },
      {
        heading: 'Docker and remote databases',
        blocks: [
          "If MySQL runs in a Docker container and PHP runs in another container, localhost inside the PHP container is PHP itself — not MySQL. Use the Compose service name: host=mysql (or mysql-db).",
          "If PHP runs on the host and MySQL is in a container, map the port: -p 3306:3306. Then host=127.0.0.1;port=3306 works from the host. Check docker ps for the port mapping."
        ]
      },
      {
        heading: 'The [2002] vs [1045] distinction',
        blocks: [
          "[2002] No such file or directory / Connection refused — the connection could not be established. Server down, wrong host/port, socket path missing. PDO throws before any authentication.",
          "[1045] Access denied for user — the connection was established but credentials were rejected. Check the username, password, host grants (user@localhost vs user@127.0.0.1). Different problem, different fix."
        ]
      }
    ],
    searchKeywords: ["php pdo sqlstate hy000 2002", "pdoexception sqlstate hy000 2002", "php no such file or directory mysql", "php pdo localhost error", "sqlstate hy000 2002 fix"]
  }

];
