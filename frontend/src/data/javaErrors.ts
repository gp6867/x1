export interface JavaError {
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

export const javaErrors: JavaError[] = [
  {
    slug: 'java-nullpointerexception',
    title: "Fix Java: java.lang.NullPointerException",
    exactMessage: "Exception in thread \"main\" java.lang.NullPointerException: Cannot invoke \"String.length()\" because \"name\" is null",
    metaTitle: "Fix Java NullPointerException (NPE) With Examples",
    metaDescription: "Fix java.lang.NullPointerException in Java. Read Java 14+ helpful NPE messages, use Optional, Objects.requireNonNull and null checks with real code.",
    shortAnswer: "Java NullPointerException (NPE) happens when you access a method, field, or array element on a null reference. Fix it by checking for null before use (if (obj != null)), using Optional<T> for nullable return values, validating constructor/method arguments with Objects.requireNonNull(), and reading Java 14+ helpful NPE messages that tell you the exact variable.",
    cause: "In Java, an object variable holds a reference (pointer) to an object in heap memory. If the variable is null, it points to nothing. Calling a method (obj.method()), accessing a field (obj.field), or indexing an array (arr[0]) on null throws NullPointerException. Common causes: uninitialized fields, methods returning null on error/not-found, missing null checks after Map.get() or external API calls, and auto-unboxing a null Integer into a primitive int.",
    badCode: `// Wrong 1: uninitialized or missing object
String name = null;
int len = name.length(); // NPE

// Wrong 2: Map.get() returns null for missing key
Map<String, String> map = new HashMap<>();
String city = map.get("user_city").toUpperCase(); // NPE

// Wrong 3: auto-unboxing null Integer
Integer count = null;
int total = count + 1; // NPE on unboxing

// Wrong 4: chained calls without null check
User user = findUser(id); // may return null
String city = user.getAddress().getCity(); // NPE if user or address is null`,
    goodCode: `// Fix 1: null check before use
if (name != null) {
    int len = name.length();
}

// Fix 2: default value for Map.get()
String city = map.getOrDefault("user_city", "").toUpperCase();

// Fix 3: primitive default or explicit check
int total = (count != null ? count : 0) + 1;
// or: int count = 0; // use primitive, avoid boxed Integer

// Fix 4: Optional and safe navigation
Optional<User> userOpt = Optional.ofNullable(findUser(id));
String city = userOpt
    .map(User::getAddress)
    .map(Address::getCity)
    .orElse("Unknown");

// Fix 5: fail fast on required constructor/method args
public User(String email) {
    this.email = Objects.requireNonNull(email, "email must not be null");
}

// Fix 6: Java 14+ Helpful NPE tells which variable was null
// Run with: java -XX:+ShowCodeDetailsInExceptionMessages Main`,
    steps: [
      "Read the NPE message — on Java 14+ it names the exact expression (e.g. Cannot invoke \"String.length()\" because \"name\" is null)",
      "Find the variable before the dot or bracket — trace where it was assigned",
      "Add a null check: if (obj != null) { ... }",
      "For Map.get(), use getOrDefault(key, default) or check containsKey()",
      "For methods that may return null, wrap with Optional.ofNullable() and use map()/orElse()",
      "For required arguments, validate with Objects.requireNonNull(arg, \"message\")"
    ],
    faqs: [
      {q: "What is the difference between null and an empty string?", a: "null means no object reference at all — calling methods throws NPE. An empty string \"\" is a valid String object of length 0 — calling length() returns 0. Check for both if either is possible."},
      {q: "Why does auto-unboxing Integer cause NPE?", a: "An Integer variable can hold null. Adding/multiplying it (count + 1) auto-unboxes it to int — calling intValue() on null throws NPE. Use primitive int or check != null."},
      {q: "How do I find which variable is null in Java 8/11?", a: "Enable helpful NPEs on Java 14+ with -XX:+ShowCodeDetailsInExceptionMessages. On Java 8/11, add breakpoints in the IDE or split chained calls into separate lines to isolate the null."},
      {q: "Is Optional a complete replacement for null checks?", a: "No. Optional is for return types of methods that may legitimately return nothing. Do not use Optional for fields or method parameters — use null checks or Objects.requireNonNull."},
      {q: "What is Objects.requireNonNull?", a: "A java.util.Objects utility that throws NullPointerException immediately if the argument is null, with your custom message. Fail fast at the boundary instead of crashing later."}
    ],
    related: ['java-classnotfoundexception', 'java-arrayindexoutofboundsexception'],
    deepDive: [
      {
        heading: 'Java 14+ Helpful NullPointerExceptions',
        blocks: [
          "JEP 358 (Java 14) made NPE messages describe the exact expression: Cannot invoke \"String.length()\" because the return value of \"getUser()\" is null. This eliminates guesswork on long chains.",
          "It is on by default in Java 15+. In Java 14 run with -XX:+ShowCodeDetailsInExceptionMessages. Use it to pinpoint which link in a chained call returned null."
        ]
      },
      {
        heading: 'Optional: map, flatMap, orElse',
        blocks: [
          "Optional.ofNullable(user).map(User::getAddress).map(Address::getCity).orElse(\"Unknown\") avoids chained NPEs cleanly. If user is null, Optional is empty and map is skipped.",
          "Use Optional for return values only. For fields, null is fine with checks; for parameters, Objects.requireNonNull is cleaner than Optional."
        ]
      },
      {
        heading: 'The Map.get and auto-unboxing traps',
        blocks: [
          "Map.get(key) returns null when the key is absent — unlike getOrDefault(key, default). Calling .toString() or .length() directly on it throws NPE. Use getOrDefault or check containsKey.",
          "Integer count = 0; works, but Integer count = null; followed by count++ throws NPE because ++ unboxes null to int. Prefer primitive int for counters."
        ]
      },
      {
        heading: 'Failing fast with Objects.requireNonNull',
        blocks: [
          "Validate constructor and method arguments at the top: Objects.requireNonNull(email, \"email is required\"). The exception is thrown at the caller boundary, not deep inside business logic.",
          "In Spring Boot, @Valid / @NotNull annotations on DTOs catch nulls at the controller layer before service code runs."
        ]
      }
    ],
    searchKeywords: ["java nullpointerexception", "java lang nullpointerexception", "fix nullpointerexception java", "java npe", "java helpful nullpointerexception"]
  },
  {
    slug: 'java-classnotfoundexception',
    title: "Fix Java: java.lang.ClassNotFoundException",
    exactMessage: "java.lang.ClassNotFoundException: com.mysql.cj.jdbc.Driver",
    metaTitle: "Fix Java ClassNotFoundException (Classpath & JAR)",
    metaDescription: "Fix java.lang.ClassNotFoundException in Java. Add the missing JAR to classpath, check Maven/Gradle dependencies, and fix shaded fat JAR config with real code.",
    shortAnswer: "Java ClassNotFoundException means the JVM could not find a class at runtime, usually while loading it dynamically or using a driver/service. Fix it by adding the missing JAR to the classpath (-cp), adding the dependency in Maven/Gradle, or fixing fat-JAR packaging (maven-shade-plugin or spring-boot-maven-plugin).",
    cause: "The JVM loads application classes from the classpath. If a class is referenced by name at runtime (Class.forName, JDBC DriverManager, reflection, JNDI), or is a transitive dependency missing from the runtime JAR, Java throws ClassNotFoundException. Common causes: dependency marked provided/compileOnly so it is not packaged, JDBC driver not added, running java -cp wrong.jar Main missing a lib, or a fat JAR that did not include dependencies.",
    badCode: `// Wrong 1: JDBC driver JAR not on classpath
Class.forName("com.mysql.cj.jdbc.Driver");
// java.lang.ClassNotFoundException: com.mysql.cj.jdbc.Driver

// Wrong 2: Maven dependency missing
// pom.xml has no mysql-connector-j dependency -> Class.forName fails at runtime

// Wrong 3: running with wrong classpath
// java Main  (forgot -cp "lib/*")

// Wrong 4: fat JAR built without dependencies
// mvn package -> thin jar -> ClassNotFoundException for a library class

// Wrong 5: scope provided in Maven
// <scope>provided</scope> -> available at compile, missing at runtime`,
    goodCode: `// Fix 1: add dependency in Maven
// pom.xml
<dependency>
  <groupId>com.mysql</groupId>
  <artifactId>mysql-connector-j</artifactId>
  <version>8.4.0</version>
</dependency>

// Fix 2: add dependency in Gradle
// build.gradle
implementation 'com.mysql:mysql-connector-j:8.4.0'

// Fix 3: run with the JAR on classpath
// java -cp "target/classes:lib/mysql-connector-j-8.4.0.jar" Main
// Windows:
// java -cp "target\\classes;lib\\mysql-connector-j-8.4.0.jar" Main

// Fix 4: build a fat JAR that includes dependencies
// Maven (maven-shade-plugin) or Spring Boot plugin:
// mvn package  -> target/app-jar-with-dependencies.jar
// java -jar target/app-jar-with-dependencies.jar

// Fix 5: verify the JAR contains the class
// jar tf target/app.jar | grep mysql

// Fix 6: JDBC 4+ auto-loads drivers on classpath
// no need for Class.forName() with modern drivers
// just include the JAR and call DriverManager.getConnection(url, user, pass)`,
    steps: [
      "Read the exception — it names the exact class that was not found (e.g. com.mysql.cj.jdbc.Driver)",
      "Find which library/JAR provides that class (search Maven Central for the package)",
      "Add the dependency to pom.xml (Maven) or build.gradle (Gradle)",
      "Check the scope — remove <scope>provided</scope> if the class is needed at runtime",
      "For fat JARs, configure maven-shade-plugin or spring-boot-maven-plugin to include dependencies",
      "Run with the correct classpath: java -cp target/classes:lib/* Main"
    ],
    faqs: [
      {q: "What is the difference between ClassNotFoundException and NoClassDefFoundError?", a: "ClassNotFoundException is thrown when loading a class by name at runtime (Class.forName) fails. NoClassDefFoundError is an Error thrown when the class was present at compile time but missing/invalid at runtime (often a static initializer failed)."},
      {q: "Why do I get ClassNotFoundException only in production?", a: "The dependency is marked provided or test scope, or the fat JAR build did not include it. In IDE it comes from Maven cache; in prod only the packaged JAR is used."},
      {q: "How do I check what is inside my JAR?", a: "Run jar tf your-app.jar | grep ClassName. If the class is not listed, the dependency was not shaded/packaged. For Maven, check target/ directory for the jar-with-dependencies."},
      {q: "Do I still need Class.forName for JDBC?", a: "Since JDBC 4.0 (Java 6), drivers on the classpath are auto-loaded via ServiceLoader (META-INF/services/java.sql.Driver). Class.forName is only needed for very old drivers or custom loading."},
      {q: "What if the class is in the JAR but still not found?", a: "The JAR is not on the classpath at runtime, or you are running a different JAR. Check java -cp and jar tf. In Spring Boot, use spring-boot-maven-plugin repackage to create an executable fat JAR."}
    ],
    related: ['java-compile-error-cannot-find-symbol', 'java-nullpointerexception'],
    deepDive: [
      {
        heading: 'Classpath: how JVM finds classes',
        blocks: [
          "The classpath is a list of directories and JARs separated by : (Linux/macOS) or ; (Windows). The JVM searches them in order for ClassName.class.",
          "Wildcard classpath lib/* includes all JARs in lib/ directory. When running a fat JAR with java -jar app.jar, -cp is ignored — the JAR must contain all dependencies."
        ]
      },
      {
        heading: 'Maven scopes: provided vs compile vs runtime',
        blocks: [
          "compile (default): available at compile and runtime and packaged. provided: available at compile but assumed provided by the container (Servlet API) — NOT packaged. runtime: needed at runtime but not compile (JDBC drivers).",
          "If you marked a JDBC driver as provided, it will throw ClassNotFoundException at runtime outside a container. Change to runtime or remove scope."
        ]
      },
      {
        heading: 'Building a fat JAR: shade vs Spring Boot',
        blocks: [
          "maven-shade-plugin builds an uber-JAR containing all compile/runtime dependencies. Spring Boot's spring-boot-maven-plugin repackage creates an executable JAR with nested libs and a custom launcher.",
          "After packaging, verify: jar tf target/app.jar | grep -i driver. If the class is inside, the runtime classpath is the issue — check how you run it."
        ]
      },
      {
        heading: 'NoClassDefFoundError vs ClassNotFoundException',
        blocks: [
          "ClassNotFoundException: Class.forName(\"X\") could not find X at runtime. NoClassDefFoundError: X was needed during execution (compile-time reference) but class file is missing or its static block threw.",
          "If you see NoClassDefFoundError: Could not initialize class X, the class was found but static initialization failed — look for an ExceptionInInitializerError earlier in the log."
        ]
      }
    ],
    searchKeywords: ["java classnotfoundexception", "java lang classnotfoundexception", "fix classnotfoundexception", "jdbc driver class not found", "java classpath not found"]
  },
  {
    slug: 'java-arrayindexoutofboundsexception',
    title: "Fix Java: java.lang.ArrayIndexOutOfBoundsException",
    exactMessage: "Exception in thread \"main\" java.lang.ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 5",
    metaTitle: "Fix Java ArrayIndexOutOfBoundsException",
    metaDescription: "Fix java.lang.ArrayIndexOutOfBoundsException in Java. Correct off-by-one loops, check array.length and use enhanced for-loops with real code examples.",
    shortAnswer: "Java ArrayIndexOutOfBoundsException means you accessed an array or List with an index that is negative or >= the length. Arrays are zero-indexed — valid indexes are 0 to length - 1. Fix off-by-one loop conditions (use i < arr.length, not i <= arr.length) and use enhanced for-loops where possible.",
    cause: "Java arrays have a fixed length N and valid indexes 0..N-1. Accessing arr[N] or arr[-1] throws ArrayIndexOutOfBoundsException. Common causes: loop condition using <= instead of <, accessing the first/last element when the array is empty (length 0), subtracting 1 from an index of 0, or using a size variable that counts elements (1-based) as a 0-based index.",
    badCode: `// Wrong 1: off-by-one <= instead of <
int[] nums = {10, 20, 30};
for (int i = 0; i <= nums.length; i++) {
    System.out.println(nums[i]); // throws at i = 3
}

// Wrong 2: empty array access
int[] arr = new int[0];
int first = arr[0]; // Index 0 out of bounds for length 0

// Wrong 3: 1-based count used as index
List<String> list = List.of("a", "b");
int count = list.size(); // 2
String last = list.get(count); // index 2 out of bounds (valid 0,1)

// Wrong 4: binary search / manual index math error
int idx = Arrays.binarySearch(nums, 20);
int next = nums[idx + 1]; // if idx is last index -> out of bounds`,
    goodCode: `// Fix 1: use < length
int[] nums = {10, 20, 30};
for (int i = 0; i < nums.length; i++) {
    System.out.println(nums[i]);
}

// Fix 2: enhanced for-loop (no index math)
for (int n : nums) {
    System.out.println(n);
}

// Fix 3: check empty before accessing
if (nums.length > 0) {
    int first = nums[0];
}

// Fix 4: last element is length - 1, or size() - 1 for List
String last = list.get(list.size() - 1);

// Fix 5: safe bounds check when index is dynamic
int idx = 2;
if (idx >= 0 && idx < nums.length) {
    System.out.println(nums[idx]);
}

// Fix 6: binarySearch returns negative insertion point if not found
int pos = Arrays.binarySearch(nums, 20);
if (pos >= 0 && pos + 1 < nums.length) {
    int next = nums[pos + 1];
}`,
    steps: [
      "Read the exception — it tells you the index (e.g. 5) and the array length (e.g. 5)",
      "Valid indexes are 0 to length-1. Index 5 is out of bounds for length 5",
      "Check loop bounds: use i < arr.length, not i <= arr.length",
      "Replace manual index loops with enhanced for-loops: for (T x : collection)",
      "Check if the array can be empty (length 0) before arr[0]",
      "For List, remember size() - 1 is the last valid index"
    ],
    faqs: [
      {q: "Are Java arrays 0-indexed or 1-indexed?", a: "0-indexed. A new int[5] has valid indexes 0, 1, 2, 3, 4. Accessing index 5 throws ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 5."},
      {q: "What is the difference from IndexOutOfBoundsException?", a: "ArrayIndexOutOfBoundsException is a subclass of IndexOutOfBoundsException for arrays. List.get() and String.charAt() throw IndexOutOfBoundsException or StringIndexOutOfBoundsException. Same fix — check bounds."},
      {q: "Why does length 0 throw at index 0?", a: "An empty array new int[0] has no elements — length is 0, so valid indexes are none. Index 0 is out of bounds. Always check arr.length > 0 before arr[0]."},
      {q: "Can I catch and ignore this exception?", a: "No. Catching it hides logic bugs — the loop/index math is wrong. Fix the bounds check or use enhanced for-loop. Only catch in top-level handlers for logging and graceful shutdown."},
      {q: "How do I get the last element safely?", a: "For array: arr[arr.length - 1] after checking arr.length > 0. For List: list.get(list.size() - 1) after !list.isEmpty(). In Java 21 SequencedCollection has getLast()."}
    ],
    related: ['java-nullpointerexception', 'java-numberformatexception'],
    deepDive: [
      {
        heading: 'Reading the index vs length numbers',
        blocks: [
          "Java 14+ message: Index 5 out of bounds for length 5. The first number is the index you passed; the second is the array length. Valid indexes are 0..4.",
          "Older Java message: ArrayIndexOutOfBoundsException: 5 — only the index. Check the array's length with a debugger or log statement to compare."
        ]
      },
      {
        heading: 'Off-by-one: the <= trap',
        blocks: [
          "for (int i = 0; i <= arr.length; i++) runs one extra time. When i == length, arr[length] throws. Always use < for array indexes.",
          "Enhanced for-loop (for (int x : arr)) eliminates index math entirely. It cannot go out of bounds — use it whenever you just read every element."
        ]
      },
      {
        heading: 'Dynamic indexes: validate before access',
        blocks: [
          "When the index comes from user input, binary search, or another calculation, check idx >= 0 && idx < arr.length before arr[idx].",
          "Arrays.binarySearch returns a negative value -(insertionPoint) - 1 when not found. If you do arr[pos] or arr[pos + 1] without checking pos >= 0, it throws."
        ]
      },
      {
        heading: 'List vs Array bounds messages',
        blocks: [
          "List.get(index) throws IndexOutOfBoundsException: Index 2 out of bounds for length 2. String.charAt(i) throws StringIndexOutOfBoundsException. Same rule: valid range is 0..size-1.",
          "List.isEmpty() or size() > 0 is the check before get(0) or get(size()-1). For a subList or matrix (int[][]), check both dimensions."
        ]
      }
    ],
    searchKeywords: ["java arrayindexoutofboundsexception", "array index out of bounds java", "fix arrayindexoutofboundsexception", "java index out of bounds", "java off by one array"]
  },
  {
    slug: 'java-numberformatexception',
    title: "Fix Java: java.lang.NumberFormatException",
    exactMessage: "Exception in thread \"main\" java.lang.NumberFormatException: For input string: \"12abc\"",
    metaTitle: "Fix Java NumberFormatException (parseInt)",
    metaDescription: "Fix java.lang.NumberFormatException in Java. Handle empty strings, whitespace, decimals in parseInt and invalid input with try/catch and validation.",
    shortAnswer: "Java NumberFormatException means Integer.parseInt(), Long.parseLong(), Double.parseDouble() or Integer.valueOf() received a string that cannot be parsed as a number. Common causes: empty string \"\", whitespace, decimal value passed to parseInt (\"12.5\"), letters, or an integer overflow beyond 2147483647. Validate/trim the string and handle the exception.",
    cause: "Numeric parsers like Integer.parseInt() accept only an optional leading minus (or plus) followed by digits — nothing else. An empty string, spaces, a decimal point (for parseInt), currency symbols ($10), or text throws NumberFormatException with the offending input in the message. Also Integer.parseInt(\"2147483648\") throws because the value exceeds Integer.MAX_VALUE (2147483647).",
    badCode: `// Wrong 1: empty string or whitespace
int age = Integer.parseInt("");        // For input string: ""
int n = Integer.parseInt(" 42 ");      // spaces -> NFE

// Wrong 2: decimal into parseInt
int price = Integer.parseInt("19.99"); // For input string: "19.99"

// Wrong 3: letters / currency
int amount = Integer.parseInt("$100"); // NFE

// Wrong 4: overflow
long big = Integer.parseInt("2147483648"); // exceeds int max

// Wrong 5: null input
int x = Integer.parseInt(null);        // NumberFormatException: Cannot parse null string`,
    goodCode: `// Fix 1: trim and validate before parse
String raw = input.trim();
if (raw.isEmpty()) {
    throw new IllegalArgumentException("age is required");
}
int age = Integer.parseInt(raw);

// Fix 2: parse decimal with Double/BigDecimal
double price = Double.parseDouble("19.99");
BigDecimal money = new BigDecimal("19.99");

// Fix 3: handle overflow with long
long big = Long.parseLong("2147483648");

// Fix 4: strip currency if needed
String cleaned = raw.replaceAll("[^0-9-]", "");
int amount = Integer.parseInt(cleaned);

// Fix 5: catch NumberFormatException
try {
    int value = Integer.parseInt(raw);
} catch (NumberFormatException e) {
    System.err.println("Invalid number: " + e.getMessage());
}

// Fix 6: helper method
public static Integer parseIntOrNull(String s) {
    if (s == null || s.trim().isEmpty()) return null;
    try { return Integer.parseInt(s.trim()); }
    catch (NumberFormatException e) { return null; }
}`,
    steps: [
      "Read the exception message — it shows the exact bad input string",
      "Trim the input: if (s != null) s = s.trim()",
      "Check for empty/blank string before parsing",
      "Use the right parser: Integer.parseInt for ints, Long.parseLong for big ints, Double/BigDecimal for decimals",
      "Catch NumberFormatException and return a validation error instead of crashing",
      "For user input, validate at the boundary (controller/form) before parsing"
    ],
    faqs: [
      {q: "Why does Integer.parseInt(\" 42 \") fail?", a: "parseInt does not trim whitespace. \" 42 \" has leading/trailing spaces which are not digits — NFE. Call trim() first."},
      {q: "What is the difference between parseInt and valueOf?", a: "parseInt returns primitive int; valueOf returns Integer object (cached for -128..127). Both throw NumberFormatException on bad input."},
      {q: "How do I parse a decimal string into int?", a: "Do not use Integer.parseInt(\"19.99\"). Use Double.parseDouble then cast, or BigDecimal for money: new BigDecimal(\"19.99\"). To round to int: (int) Math.round(Double.parseDouble(s))."},
      {q: "Why does 2147483648 throw?", a: "Integer.MAX_VALUE is 2147483647. Any larger number overflows int and throws NumberFormatException. Use Long.parseLong (max ~9.2e18) or BigInteger for arbitrary size."},
      {q: "Should I catch NumberFormatException or validate?", a: "Validate with a regex or checks for expected format, and still catch NFE as a safety net — user input can always surprise you. Never let it crash a request thread."}
    ],
    related: ['java-arrayindexoutofboundsexception', 'java-nullpointerexception'],
    deepDive: [
      {
        heading: 'What parseInt actually accepts',
        blocks: [
          "Integer.parseInt accepts an optional leading - or + followed by ASCII digits 0-9. No spaces, no commas, no decimals, no currency.",
          "For hex/octal/binary use the radix overload: Integer.parseInt(\"FF\", 16). For decimals use Double.parseDouble or BigDecimal."
        ]
      },
      {
        heading: 'Money and decimals: use BigDecimal',
        blocks: [
          "Double loses precision for money (0.1 + 0.2 issues). Use new BigDecimal(\"19.99\") for exact decimals, then scale to cents for int math if needed.",
          "BigDecimal constructor takes a String — new BigDecimal(\"19.99\") — not double, to avoid binary floating-point artifacts."
        ]
      },
      {
        heading: 'Null and empty input from forms/APIs',
        blocks: [
          "Parsing request params: request.getParameter(\"age\") may be null or \"\". Check both before parse. Spring Boot @RequestParam(required = true) int age handles validation automatically.",
          "Write one helper parseIntOrNull(String) that trims, checks empty, catches NFE, and returns null — reuse it everywhere."
        ]
      },
      {
        heading: 'Overflow and BigInteger',
        blocks: [
          "Integer.parseInt(\"2147483648\") throws NFE — the message is For input string: \"2147483648\". Long.parseLong handles up to 9223372036854775807.",
          "For bigger numbers (IDs from external systems, cryptography) use new BigInteger(str). For unsigned 64-bit values, Long.parseUnsignedLong(str)."
        ]
      }
    ],
    searchKeywords: ["java numberformatexception", "java lang numberformatexception", "fix numberformatexception", "integer parseint error", "for input string exception java"]
  },
  {
    slug: 'java-compile-error-cannot-find-symbol',
    title: "Fix Java: error: cannot find symbol",
    exactMessage: "Main.java:12: error: cannot find symbol\n    System.out.println(userName);\n                       ^\n  symbol:   variable userName\n  location: class Main",
    metaTitle: "Fix Java error: cannot find symbol (Compile Error)",
    metaDescription: "Fix Java 'cannot find symbol' compile error. Check typos, variable scope, missing imports, package declarations and classpath with real javac examples.",
    shortAnswer: "Java 'error: cannot find symbol' is a compiler error meaning the identifier (variable, method, or class) is not visible in the current scope. Fix the typo, declare/initialize the variable, add the missing import, or check that the variable is declared outside the block it is used in. The compiler message shows symbol type and location.",
    cause: "javac resolves every identifier at compile time. If a name is not declared in the current scope, not imported, or misspelled, compilation fails with 'cannot find symbol' — and it points to the exact line with the symbol and location. Common causes: variable name typo (userName vs username), using a variable declared inside an if/for block outside it, missing import (java.util.List), wrong package or classpath, or calling a method that does not exist on the type.",
    badCode: `// Wrong 1: variable name typo
String username = "samrat";
System.out.println(userName);
// error: cannot find symbol; symbol: variable userName

// Wrong 2: variable declared inside a block, used outside
if (ok) {
    int count = 5;
}
System.out.println(count); // cannot find symbol: variable count

// Wrong 3: missing import
List<String> names = new ArrayList<>();
// error: cannot find symbol; symbol: class List

// Wrong 4: missing semicolon / brace causing cascading errors
int x = 10
int y = 20; // sometimes cannot find symbol on next line

// Wrong 5: wrong method name or arguments
String s = "abc";
s.lenght(); // cannot find symbol: method lenght()`,
    goodCode: `// Fix 1: fix the spelling
String username = "samrat";
System.out.println(username);

// Fix 2: declare before the block (or use it inside)
int count = 0;
if (ok) {
    count = 5;
}
System.out.println(count);

// Fix 3: add the import
import java.util.List;
import java.util.ArrayList;

List<String> names = new ArrayList<>();

// Fix 4: verify method names and types
String s = "abc";
int len = s.length();

// Fix 5: full compile command with classpath
// javac -cp "lib/*" Main.java
// If using packages: javac com/example/Main.java
// Then run: java -cp . com.example.Main

// Fix 6: IDE shows red underline + quick fix (Alt+Enter in IntelliJ)`,
    steps: [
      "Read the compiler error — it names the symbol (variable/method/class) and location (class/line)",
      "Check the spelling of the identifier — Java is case-sensitive (username vs userName)",
      "Verify the variable is declared before use and in the same or outer scope",
      "Add the missing import (Alt+Enter in IntelliJ / Ctrl+Shift+O in Eclipse)",
      "Check braces — a missing } can make the compiler lose track of scope",
      "For package classes, compile from root and run with full package name: java com.example.Main"
    ],
    faqs: [
      {q: "Why does Java say 'cannot find symbol' instead of 'undefined variable'?", a: "javac uses the term 'symbol' for any identifier — variables, methods, classes, packages. The message shows symbol: variable/method/class and location: class YourClass."},
      {q: "Why does it work in my IDE but not javac?", a: "The IDE classpath includes Maven/Gradle dependencies and your module settings. javac needs the same -cp. Compile with: javac -cp target/classes:lib/* MyFile.java, or use mvn compile."},
      {q: "What does 'cannot find symbol: class List' mean?", a: "You used List without importing java.util.List. Add import java.util.List; at the top. Same for ArrayList, Map, Scanner, etc."},
      {q: "Why do I get many 'cannot find symbol' errors at once?", a: "Usually one earlier syntax error (missing semicolon or brace) breaks parsing for subsequent lines. Fix the first error in the list; the rest often disappear."},
      {q: "How do I fix this for a class in another package?", a: "Add import package.ClassName; or use the fully qualified name. Ensure the .java file is in the matching directory structure (com/example/MyClass.java) and compile from the root."}
    ],
    related: ['java-classnotfoundexception', 'java-nullpointerexception'],
    deepDive: [
      {
        heading: 'Reading the javac error details',
        blocks: [
          "The error has three lines: the source line with a caret ^ under the symbol, then symbol: variable/method/class Name, then location: class/package YourClass. The caret points to the exact token javac could not resolve.",
          "If symbol is 'class Foo', import or classpath is missing. If 'variable x', typo or scope. If 'method bar()', method name/args wrong or missing on that type."
        ]
      },
      {
        heading: 'Scope rules: blocks and braces',
        blocks: [
          "A variable declared inside { } (if, for, try) exists only inside that block. Using it after the closing } gives cannot find symbol. Declare it before the block if you need it outside.",
          "Static vs instance: calling a non-static method/field from static main() gives cannot find symbol or non-static method cannot be referenced from a static context. Create an instance or make the method static."
        ]
      },
      {
        heading: 'Imports, packages and classpath',
        blocks: [
          "java.util.List needs import java.util.List; at the top. Classes in the same package need no import. Classes in java.lang (String, System) are auto-imported.",
          "If compiling with javac from a directory, include -cp for third-party JARs: javac -cp \"lib/*\" Main.java. For Maven projects, run mvn compile instead of raw javac."
        ]
      },
      {
        heading: 'Cascading errors from a missing brace or semicolon',
        blocks: [
          "A missing } or ; often produces a flood of 'cannot find symbol' errors because the parser treats following declarations as being in the wrong scope.",
          "Always fix the FIRST error in the compiler output. Recompile. Often all later errors vanish. Do not chase error #10 before fixing error #1."
        ]
      }
    ],
    searchKeywords: ["java cannot find symbol", "error cannot find symbol javac", "java compile error cannot find symbol", "cannot find symbol class java", "fix cannot find symbol java"]
  }
];
