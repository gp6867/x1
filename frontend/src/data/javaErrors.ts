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
  },
  {
    slug: 'java-outofmemoryerror-java-heap-space',
    title: "Fix Java: java.lang.OutOfMemoryError: Java heap space",
    exactMessage: `Exception in thread "main" java.lang.OutOfMemoryError: Java heap space`,
    metaTitle: "Fix Java OutOfMemoryError: Java Heap Space",
    metaDescription: "Fix java.lang.OutOfMemoryError: Java heap space. Increase -Xmx, find memory leaks with heap dumps and fix unbounded collections with real code.",
    shortAnswer: "Java OutOfMemoryError: Java heap space means the JVM heap is full and garbage collection cannot free enough memory. Fix it by increasing max heap (-Xmx2g), capturing a heap dump (-XX:+HeapDumpOnOutOfMemoryError) to find the leak, and fixing unbounded collections or large file reads.",
    cause: "All Java objects live in the heap, capped by -Xmx (default 1/4 of physical RAM). When live objects exceed that limit, GC cannot reclaim enough space and the JVM throws OutOfMemoryError: Java heap space. Common causes: static or long-lived collections growing forever, ThreadLocal values not cleared, reading huge files into byte arrays, and caches with no eviction policy.",
    badCode: `// Wrong 1: unbounded list keeps every object in memory
List<byte[]> leak = new ArrayList<>();
while (true) {
    leak.add(new byte[10 * 1024 * 1024]); // 10MB each -> heap fills
}

// Wrong 2: loading a huge file into memory at once
byte[] all = Files.readAllBytes(Path.of("huge-2gb.bin"));

// Wrong 3: default heap too small for the workload
// java -jar app.jar  -> default -Xmx is 1/4 of RAM`,
    goodCode: `// Fix 1: bound the batch and clear references when done
List<byte[]> batch = new ArrayList<>();
for (int i = 0; i < 100; i++) {
    batch.add(new byte[1024 * 1024]);
}
batch.clear(); // allow GC to reclaim

// Fix 2: stream large files instead of readAllBytes
try (InputStream in = Files.newInputStream(Path.of("huge-2gb.bin"))) {
    byte[] buffer = new byte[8192];
    int n;
    while ((n = in.read(buffer)) != -1) {
        // process buffer
    }
}

// Fix 3: raise -Xmx and capture a heap dump on OOM
// java -Xms512m -Xmx2g -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp/heap.hprof -jar app.jar

// Fix 4: inspect heap usage live
// jcmd <pid> GC.heap_info`,
    steps: [
      "Read the error — it says OutOfMemoryError: Java heap space (heap exhausted, not metaspace)",
      "Check the current heap: jcmd <pid> GC.heap_info or jstat -gc <pid>",
      "Increase max heap for the process: -Xmx2g (and -Xms512m) — but do not raise blindly",
      "Enable heap dump on OOM: -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp/heap.hprof",
      "Analyze the .hprof file in Eclipse MAT or IntelliJ Profiler to find the dominator tree / leak suspect",
      "Fix the leak: bound caches, clear collections, close streams, remove ThreadLocal values"
    ],
    faqs: [
      {q: "What is the default heap size in Java?", a: "1/4 of physical RAM for -Xmx (max heap) and 1/64 for -Xms (initial heap) in modern JVMs. On a 4GB machine that is ~1GB max. Check with java -XX:+PrintFlagsFinal -version | grep HeapSize."},
      {q: "What is the difference between Java heap space and Metaspace?", a: "Java heap space holds objects (new, collections, arrays). Metaspace holds class metadata (classes, methods). OutOfMemoryError: Metaspace happens with classloader leaks — different fix."},
      {q: "How do I find what is leaking?", a: "Capture a heap dump (-XX:+HeapDumpOnOutOfMemoryError) and open it in Eclipse MAT or VisualVM. Look at dominator tree and leak suspects. Common leaks: static maps, ThreadLocal, unclosed streams."},
      {q: "Does System.gc() fix OutOfMemoryError?", a: "No. System.gc() only suggests GC; if live objects fill the heap, GC cannot free them. Fix the code or raise -Xmx."},
      {q: "Why does -Xmx4g fail on startup?", a: "The OS cannot reserve the heap — low RAM, 32-bit JVM, or container memory limit lower than Xmx. In Docker/K8s, set container memory > heap + metaspace + overhead (e.g. heap 1.5g for a 2g container)."}
    ],
    related: ['java-nullpointerexception', 'java-stackoverflowerror'],
    deepDive: [
      {
        heading: 'Heap flags: -Xms, -Xmx and containers',
        blocks: [
          "`-Xms` sets initial heap, `-Xmx` sets maximum. Setting them equal avoids resizing pauses in production: `-Xms2g -Xmx2g`. Check flags with `java -XX:+PrintFlagsFinal -version | grep -E 'InitialHeapSize|MaxHeapSize'`.",
          "In Docker/Kubernetes, the JVM respects container memory limits in modern Java (10+ with UseContainerSupport). Still set `-Xmx` explicitly to ~70% of the container limit so the JVM leaves room for metaspace, code cache and native memory."
        ]
      },
      {
        heading: 'Heap dump + Eclipse MAT: finding the leak',
        blocks: [
          "Add `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp/heap.hprof`. On OOM the JVM writes the dump automatically. For a live process: `jmap -dump:live,format=b,file=/tmp/heap.hprof <pid>`.",
          "Open in Eclipse MAT: Dominator Tree shows the biggest retained objects. Leak Suspects report lists likely leaks. Look for growing `ArrayList`, `HashMap`, `byte[]`, static fields, ThreadLocal maps."
        ]
      },
      {
        heading: 'Common leak patterns in Java',
        blocks: [
          "Static collections (`static final Map`), caches without eviction (use Caffeine with maxSize/expireAfterWrite), ThreadLocal not removed after request, and listeners never unregistered.",
          "Streaming vs buffering: `Files.readAllBytes`, `new String(bigBytes)`, and `List<Row>` from a huge JDBC query all load everything into memory. Stream with `Files.newInputStream`, `BufferedReader`, or JDBC `fetchSize`."
        ]
      },
      {
        heading: 'GC logs and live monitoring',
        blocks: [
          "`jstat -gc <pid> 1000` prints Eden/Old/Survivor usage and GC counts every second. If Old gen stays near 100% after Full GC, you have a leak or heap too small.",
          "For production, enable GC logging: `-Xlog:gc*:file=/var/log/app/gc.log:time,uptime:filecount=5,filesize=20m` (Java 9+). Old syntax: `-XX:+PrintGCDetails -Xloggc:/var/log/gc.log`."
        ]
      }
    ],
    searchKeywords: ["java outofmemoryerror java heap space", "outofmemoryerror heap space fix", "java heap memory error", "java xmx outofmemory", "java memory leak heap dump"]
  },
  {
    slug: 'java-concurrentmodificationexception',
    title: "Fix Java: java.util.ConcurrentModificationException",
    exactMessage: `Exception in thread "main" java.util.ConcurrentModificationException`,
    metaTitle: "Fix Java ConcurrentModificationException (List Remove)",
    metaDescription: "Fix java.util.ConcurrentModificationException in Java. Use Iterator.remove(), removeIf() or collect-then-remove when modifying a List in a loop.",
    shortAnswer: "Java ConcurrentModificationException occurs when a collection is modified during iteration — e.g. calling list.remove() inside a for-each loop. Fix it with iterator.remove(), collection.removeIf(...), or collect items to remove and call removeAll() after the loop.",
    cause: "ArrayList, HashMap, HashSet and other collections track modCount. The enhanced for-loop uses an Iterator whose next() checks modCount. Calling list.remove() or map.put() directly during iteration changes modCount, so the next() call throws ConcurrentModificationException — even in single-threaded code.",
    badCode: `// Wrong 1: remove inside enhanced for-loop
List<String> names = new ArrayList<>(List.of("a", "b", "c"));
for (String name : names) {
    if (name.equals("b")) {
        names.remove(name); // ConcurrentModificationException
    }
}

// Wrong 2: map put while iterating keySet
Map<String, Integer> map = new HashMap<>(Map.of("a", 1, "b", 2));
for (String key : map.keySet()) {
    if (key.equals("a")) map.remove(key);
}

// Wrong 3: add to list during foreach
for (String s : names) {
    if (s.equals("a")) names.add("new");
}`,
    goodCode: `// Fix 1: removeIf (Java 8+)
names.removeIf(name -> name.equals("b"));

// Fix 2: Iterator.remove() (safe)
Iterator<String> it = names.iterator();
while (it.hasNext()) {
    if (it.next().equals("b")) {
        it.remove();
    }
}

// Fix 3: collect then removeAll
List<String> toRemove = new ArrayList<>();
for (String name : names) {
    if (name.equals("b")) toRemove.add(name);
}
names.removeAll(toRemove);

// Fix 4: Map — removeIf on entrySet or collect keys
map.entrySet().removeIf(e -> e.getKey().equals("a"));

// Fix 5: copy before iterating if you must modify
for (String name : new ArrayList<>(names)) {
    if (name.equals("b")) names.remove(name);
}`,
    steps: [
      "Read the stack trace — it points to the iterator's next() call and the loop modifying the collection",
      "Search the loop for collection.remove(), add(), clear(), put() inside the for-each body",
      "Replace with removeIf(predicate) for bulk conditional removal",
      "Or use Iterator and call iterator.remove() instead of collection.remove()",
      "If modifying while iterating is needed, iterate over a copy: new ArrayList<>(collection)",
      "For shared multi-threaded access, use ConcurrentHashMap or CopyOnWriteArrayList"
    ],
    faqs: [
      {q: "Why does ConcurrentModificationException happen in single-threaded code?", a: "Despite the name, it is a fail-fast iterator check, not only concurrency. The iterator compares modCount before and after next(). Direct list.remove() bumps modCount, so the next call throws."},
      {q: "Is it safe to remove via Iterator.remove()?", a: "Yes. Iterator.remove() updates the iterator's expectedModCount and the collection's modCount together, so the next hasNext()/next() does not throw."},
      {q: "What about removing from a Map while iterating?", a: "Use map.entrySet().removeIf(entry -> ...) or collect keys in a list and call map.remove(key) after the loop. ConcurrentHashMap also supports entrySet().removeIf safely."},
      {q: "Does ConcurrentModificationException mean threads are racing?", a: "Not necessarily. It happens in single-threaded code too. Real concurrent modification can also throw it or corrupt state — use ConcurrentHashMap / CopyOnWriteArrayList / synchronized blocks for shared collections."},
      {q: "What is the best Java 8 replacement for remove-in-loop?", a: "collection.removeIf(item -> condition). It is concise, works on List, Set, and entrySet of Map. Use Iterator.remove when you need to inspect more state during removal."}
    ],
    related: ['java-arrayindexoutofboundsexception', 'java-nullpointerexception'],
    deepDive: [
      {
        heading: 'Fail-fast iterators and modCount',
        blocks: [
          "ArrayList.Itr stores expectedModCount = modCount at creation. On next(), it checks `if (modCount != expectedModCount) throw new ConcurrentModificationException()`.",
          "Calling `list.remove(x)` increments modCount via ArrayList.remove. The iterator's expectedModCount is stale, so the next `next()` fails. `iterator.remove()` increments expectedModCount too."
        ]
      },
      {
        heading: 'removeIf vs Iterator.remove',
        blocks: [
          "`list.removeIf(predicate)` is implemented with an internal iterator and batch removes — no CME, fastest for conditional removal. Available since Java 8.",
          "`Iterator.remove()` is ideal when you need to do extra work per removed item (logging, counters, dependent state updates). Both avoid CME."
        ]
      },
      {
        heading: 'Map iteration traps',
        blocks: [
          "In `for (String k : map.keySet()) { map.remove(k); }`, removing from the map changes modCount. keySet()'s iterator throws CME on the next iteration.",
          "Safe options: `map.entrySet().removeIf(e -> ...)`, collect keys (`new ArrayList<>(map.keySet())`) then remove, or use `ConcurrentHashMap` (weakly consistent iterator, no CME)."
        ]
      },
      {
        heading: 'Concurrency vs fail-fast: what to use',
        blocks: [
          "For multiple threads mutating a List, CopyOnWriteArrayList (reads fast, writes copy) or Collections.synchronizedList. For Map, ConcurrentHashMap.",
          "CopyOnWriteArrayList iterators never throw CME, but iterate over a snapshot — mutations during iteration are not visible until the next iterator. Choose based on read/write ratio."
        ]
      }
    ],
    searchKeywords: ["java concurrentmodificationexception", "java util concurrentmodificationexception", "concurrent modification exception java", "fix concurrentmodificationexception", "java list remove in loop"]
  },
  {
    slug: 'java-stackoverflowerror',
    title: "Fix Java: java.lang.StackOverflowError",
    exactMessage: `Exception in thread "main" java.lang.StackOverflowError`,
    metaTitle: "Fix Java StackOverflowError (Recursion Limit)",
    metaDescription: "Fix java.lang.StackOverflowError in Java. Find infinite recursion, missing base cases, recursive getters or circular JSON serialization with real code.",
    shortAnswer: "Java StackOverflowError means the call stack ran out of space — almost always infinite or too-deep recursion. Fix the missing/unreachable base case, convert deep recursion to an iterative loop, or break circular references in toString/getters/JSON serialization.",
    cause: "Each method call pushes a stack frame onto the thread's stack (default ~512KB–1MB, set by -Xss). Deep or infinite recursion fills it and the JVM throws StackOverflowError (an Error). Common causes: missing base case, wrong termination condition, mutual recursion (A->B->A), accidental recursion in getters/toString/hashCode, or circular object graphs in Jackson/Gson/Lombok.",
    badCode: `// Wrong 1: recursion with no base case
public int count(int n) {
    return count(n + 1); // infinite recursion -> StackOverflowError
}

// Wrong 2: base case never reached
public int factorial(int n) {
    if (n == 0) return 1;
    return n * factorial(n); // forgot n - 1
}

// Wrong 3: recursive toString on circular object graph
@Override
public String toString() {
    return "Node: " + this.toString();
}

// Wrong 4: mutual recursion A -> B -> A
public int a(int n) { return b(n); }
public int b(int n) { return a(n); }`,
    goodCode: `// Fix 1: add a base case
public int count(int n) {
    if (n >= 1000) return n;
    return count(n + 1);
}

// Fix 2: correct the recursive step
public int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

// Fix 3: convert deep recursion to iteration
public int sum(int n) {
    int total = 0;
    for (int i = 1; i <= n; i++) total += i;
    return total;
}

// Fix 4: break circular references in serialization
// Jackson: @JsonIgnore on parent/back reference
// Lombok: @ToString.Exclude / @EqualsAndHashCode.Exclude
// Or use iterative tree traversal with an explicit stack

// Fix 5: increase stack size only for proven deep recursion
// java -Xss2m Main`,
    steps: [
      "Read the stack trace — look for the repeating method name (thousands of identical frames)",
      "Find the recursive call in that method and check the base case exists and is reachable",
      "If it is mutual recursion, add a terminating condition in both methods",
      "If it is toString/getter/hashCode recursion, break the cycle with @JsonIgnore or a visited set",
      "For genuinely deep trees, replace recursion with an iterative loop using an explicit stack",
      "Only as a last resort, increase -Xss for the affected thread (e.g. -Xss2m)"
    ],
    faqs: [
      {q: "How many calls cause StackOverflowError in Java?", a: "Typically a few thousand to ~10,000-20,000 frames depending on frame size and -Xss (default ~1MB). Small methods allow more frames; methods with many locals allow fewer."},
      {q: "What is the difference between StackOverflowError and OutOfMemoryError?", a: "StackOverflowError is call stack (thread stack) exhaustion — deep recursion. OutOfMemoryError: Java heap space is heap exhaustion — too many live objects. Different flags (-Xss vs -Xmx)."},
      {q: "Why does my tree/JSON serialization cause this?", a: "Parent-child bidirectional references cause infinite loops in toString, hashCode, equals, or JSON serialization. Break the loop with @JsonIgnore/@JsonManagedReference or skip the back-reference field."},
      {q: "Does increasing -Xss always fix it?", a: "No — it delays the crash. Infinite recursion will still overflow, just after more frames. Fix the termination condition. Use -Xss only for legitimately deep but bounded recursion."},
      {q: "Can StackOverflowError happen in native code?", a: "Yes — JNI/native recursion can trigger a native stack overflow, which crashes the JVM (SIGSEGV) rather than throwing Java StackOverflowError. Check hs_err_pid logs for 'C [lib...]' frames."}
    ],
    related: ['java-nullpointerexception', 'java-outofmemoryerror-java-heap-space'],
    deepDive: [
      {
        heading: 'Stack frames and -Xss',
        blocks: [
          "Each call creates a frame holding locals, operand stack, return address. The thread stack size is set by -Xss (default 512KB-1MB on Linux). Deep recursion fills it.",
          "Check the stack: `java -XX:+PrintFlagsFinal -version | grep ThreadStackSize`. In containers, keep it reasonable (512k-1m) and fix recursion rather than raising it."
        ]
      },
      {
        heading: 'Missing or unreachable base case',
        blocks: [
          "A base case must both exist and be reachable. `factorial(n)` calling `factorial(n)` never reaches n==0; `factorial(n)` with `if (n < 0) return 1` and n positive also never ends.",
          "Debug by adding a depth parameter: `count(int n, int depth) { if (depth > 100) throw new IllegalStateException(\"depth=\" + depth); ... }`. That prints the path quickly."
        ]
      },
      {
        heading: 'toString, hashCode, Lombok and Jackson loops',
        blocks: [
          "Bidirectional JPA entities (User -> Orders -> User) or tree nodes (parent <-> child) cause infinite loops in `toString()`, `hashCode()`, Jackson serialization, and Lombok @Data/@ToString.",
          "Fix: `@JsonIgnore` on one side, `@ToString.Exclude` / `@EqualsAndHashCode.Exclude` in Lombok, or manual `toString` excluding back-references. Jackson: `@JsonManagedReference` / `@JsonBackReference`."
        ]
      },
      {
        heading: 'Iterative replacement for deep recursion',
        blocks: [
          "Any recursion can be rewritten with an explicit stack: `Deque<Node> stack = new ArrayDeque<>(); stack.push(root); while (!stack.isEmpty()) { Node n = stack.pop(); ... }`.",
          "For file system walks, tree traversal, JSON parsing, graph DFS — use iterative versions when depth depends on user/external data (could be 100,000 deep)."
        ]
      }
    ],
    searchKeywords: ["java stackoverflowerror", "java lang stackoverflowerror", "fix stackoverflowerror", "java infinite recursion", "stack overflow error java"]
  },
  {
    slug: 'java-inputmismatchexception',
    title: "Fix Java: java.util.InputMismatchException",
    exactMessage: `Exception in thread "main" java.util.InputMismatchException`,
    metaTitle: "Fix Java InputMismatchException (Scanner Input)",
    metaDescription: "Fix java.util.InputMismatchException in Java. Check hasNextInt(), read as String with validation and clear the Scanner newline buffer with real code.",
    shortAnswer: "Java InputMismatchException is thrown by Scanner when the input token cannot be parsed as the requested type — e.g. nextInt() when the user entered 'abc' or '12.5'. Fix it by checking hasNextInt() first, reading as String and parsing with validation, or clearing the leftover newline after nextInt().",
    cause: "Scanner.nextInt(), nextDouble() etc. parse the next token from the input buffer. If the token does not match the type, Scanner throws InputMismatchException and leaves the bad token in the buffer. Common triggers: text where a number was expected, a decimal for int, or mixing nextInt() with nextLine() (nextInt leaves the newline).",
    badCode: `// Wrong 1: no validation before reading an int
Scanner sc = new Scanner(System.in);
System.out.print("Enter age: ");
int age = sc.nextInt(); // user types "abc" -> InputMismatchException

// Wrong 2: decimal input for nextInt()
int count = sc.nextInt(); // user types "12.5" -> InputMismatchException

// Wrong 3: nextInt() + nextLine() newline trap
int n = sc.nextInt();
String name = sc.nextLine(); // consumes leftover newline -> empty string

// Wrong 4: parsing a whole line as int without trim
int x = Integer.parseInt(sc.nextLine()); // "42 " with spaces -> NumberFormatException`,
    goodCode: `// Fix 1: check hasNextInt before reading
Scanner sc = new Scanner(System.in);
if (sc.hasNextInt()) {
    int age = sc.nextInt();
} else {
    System.out.println("Invalid number: " + sc.next());
}

// Fix 2: read as String and parse safely
String raw = sc.nextLine().trim();
try {
    int age = Integer.parseInt(raw);
} catch (NumberFormatException e) {
    System.out.println("Please enter digits only");
}

// Fix 3: consume the newline after nextInt
int n = sc.nextInt();
sc.nextLine(); // clear the trailing newline
String name = sc.nextLine();

// Fix 4: loop until valid input
int age;
while (true) {
    System.out.print("Enter age: ");
    if (sc.hasNextInt()) {
        age = sc.nextInt();
        sc.nextLine();
        break;
    } else {
        System.out.println("Not a number, try again");
        sc.nextLine();
    }
}

// Fix 5: read all lines with BufferedReader for full control
BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
int value = Integer.parseInt(br.readLine().trim());`,
    steps: [
      "Read the error — it happens on the nextInt()/nextDouble() call",
      "Check hasNextInt()/hasNextDouble() before calling the typed next method",
      "If mixing nextInt() and nextLine(), add sc.nextLine() to consume the newline",
      "Better: read the whole line with nextLine() and parse with Integer.parseInt inside try/catch",
      "Loop until valid input instead of crashing on bad input",
      "For large input, use BufferedReader + split instead of Scanner for performance"
    ],
    faqs: [
      {q: "Why does Scanner throw InputMismatchException instead of returning null?", a: "Scanner is designed to throw on type mismatch so callers notice bad input. Use hasNextInt()/hasNextDouble() to check first, or catch the exception."},
      {q: "Why is my nextLine() empty after nextInt()?", a: "nextInt() reads only the number, leaving the newline character in the buffer. The following nextLine() reads that leftover newline and returns an empty string. Add sc.nextLine() after nextInt()."},
      {q: "What is the difference between InputMismatchException and NumberFormatException?", a: "InputMismatchException is thrown by Scanner when a token does not match nextInt()/nextDouble(). NumberFormatException is thrown by Integer.parseInt/Long.parseLong on a malformed string. Different entry points, similar cause."},
      {q: "How do I read a full line with spaces using Scanner?", a: "Use sc.nextLine() instead of next(). next() returns only one token (space-delimited). nextLine() returns the entire line."},
      {q: "Is Scanner slow for competitive programming?", a: "Yes — Scanner is slow for millions of inputs. Use BufferedReader + StringTokenizer or read all bytes and parse. Scanner is fine for small CLI input and learning."}
    ],
    related: ['java-numberformatexception', 'java-nullpointerexception'],
    deepDive: [
      {
        heading: 'Token buffer vs nextLine',
        blocks: [
          "Scanner splits input by whitespace for next()/nextInt()/nextDouble(), but nextLine() reads until newline — including any leftover newline from a previous nextInt().",
          "Rule: after any typed nextX() call, call nextLine() once before reading text with nextLine(). Or read everything with nextLine() and parse manually."
        ]
      },
      {
        heading: 'hasNextX vs try/catch',
        blocks: [
          "`if (sc.hasNextInt()) { int x = sc.nextInt(); }` avoids the exception. If false, consume the bad token with `sc.next()` so the loop can continue.",
          "Try/catch around nextInt works too: `try { x = sc.nextInt(); } catch (InputMismatchException e) { sc.nextLine(); }` — the nextLine clears the bad token from the buffer."
        ]
      },
      {
        heading: 'Input validation loop pattern',
        blocks: [
          "Standard robust CLI pattern: `while (!sc.hasNextInt()) { System.out.println(\"Enter a number\"); sc.next(); } int n = sc.nextInt();`. It waits until a valid int token arrives.",
          "For line-based validation (allowing decimals, commas, etc.), read with nextLine() and parse with Integer.parseInt/Double.parseDouble inside try/catch — full control over error messages."
        ]
      },
      {
        heading: 'Scanner vs BufferedReader',
        blocks: [
          "Scanner is convenient for tokens and typed reads but slower (regex-based tokenizer). BufferedReader + StringTokenizer is faster and common in competitive programming.",
          "BufferedReader.readLine() returns String or null at EOF; parse with Integer.parseInt(line.trim()) and catch NumberFormatException. For very large input, use BufferedInputStream + custom parser."
        ]
      }
    ],
    searchKeywords: ["java inputmismatchexception", "java util inputmismatchexception", "fix inputmismatchexception", "scanner nextint error", "java scanner input error"]
  },
  {
    slug: 'java-filenotfoundexception',
    title: "Fix Java: java.io.FileNotFoundException",
    exactMessage: `java.io.FileNotFoundException: config.properties (No such file or directory)`,
    metaTitle: "Fix Java FileNotFoundException (File Path & Classpath)",
    metaDescription: "Fix java.io.FileNotFoundException in Java. Use absolute paths, debug user.dir, load resources via getResourceAsStream and fix permissions with real code.",
    shortAnswer: "Java FileNotFoundException means the file path does not exist or cannot be opened — wrong relative path, wrong working directory, missing file, or directory permissions. Debug with Paths.get(\"...\").toAbsolutePath(), load bundled resources with getResourceAsStream(), and verify file permissions.",
    cause: "FileInputStream, FileReader, and Files.newInputStream throw FileNotFoundException when the file is missing, is a directory, or lacks read permission. The top gotcha is relative paths: Java resolves them against System.getProperty(\"user.dir\") — the directory where java started — which differs from the project root in IDEs, systemd, or Docker.",
    badCode: `// Wrong 1: relative path resolves to working dir, not project root
FileInputStream in = new FileInputStream("config.properties");
// FileNotFoundException when started from another directory

// Wrong 2: resource inside JAR looked up on filesystem
File f = new File("src/main/resources/data.json");
// works in IDE, fails when packaged in a JAR

// Wrong 3: path points to a directory or missing permissions
FileReader fr = new FileReader("/var/lib/app"); // directory -> FileNotFoundException

// Wrong 4: missing file after deploy / typo in filename
new FileReader("uploads/123.png");`,
    goodCode: `// Fix 1: debug with absolute path and working directory
Path p = Paths.get("config.properties").toAbsolutePath();
System.out.println("Looking at: " + p);
System.out.println("Working dir: " + System.getProperty("user.dir"));

// Fix 2: load classpath resources from JAR
try (InputStream in = MyClass.class.getResourceAsStream("/data.json")) {
    if (in == null) throw new IllegalStateException("resource not found");
    // read stream
}

// Fix 3: explicit path + existence check + try-with-resources
Path file = Path.of("/etc/myapp/config.properties");
if (!Files.exists(file)) {
    throw new IllegalStateException("Missing config: " + file);
}
try (BufferedReader br = Files.newBufferedReader(file)) {
    String line;
    while ((line = br.readLine()) != null) {
        // process line
    }
}

// Fix 4: check permissions on Linux
// ls -l /path/to/file   -> the Java user needs r-- on file, x on dirs

// Fix 5: for user uploads, resolve under a configured base dir
Path uploads = Path.of(System.getProperty("user.home"), "app-uploads");
Files.createDirectories(uploads);
Path target = uploads.resolve("123.png").normalize();
if (!target.startsWith(uploads)) throw new SecurityException("path traversal");`,
    steps: [
      "Read the exception — it names the exact path Java tried to open",
      "Print the absolute path and working directory: Paths.get(name).toAbsolutePath() and System.getProperty(\"user.dir\")",
      "Check file existence: ls -l <path> (is it a directory? permissions?)",
      "For files bundled with the app, move them to src/main/resources and use getResourceAsStream(\"/name\")",
      "For external config, use an absolute path from env/property, not a relative one",
      "Verify Linux permissions: the Java process user needs read permission on the file and execute on parent directories"
    ],
    faqs: [
      {q: "Why does FileNotFoundException happen in IDE but not when running the JAR?", a: "In the IDE, user.dir is usually the project root, so relative paths like src/main/resources/data.json work. In a JAR, resources are inside the archive and must be loaded with getResourceAsStream, not new File."},
      {q: "How do I find the working directory in Java?", a: "System.getProperty(\"user.dir\") or Paths.get(\"\").toAbsolutePath(). In systemd services and Docker, it is often / or the WorkingDirectory you configured — not where your code sits."},
      {q: "What is the difference from NoSuchFileException?", a: "FileNotFoundException is the older IOException thrown by FileInputStream/FileReader. Files.newInputStream throws NoSuchFileException (java.nio). Both mean the path does not exist."},
      {q: "How do I read a file from the classpath?", a: "Use MyClass.class.getResourceAsStream(\"/path/in/resources\") for reading streams (works inside JAR). For URLs: MyClass.class.getResource(\"/file\").toURI() then Paths.get(uri)."},
      {q: "Why does it say 'Permission denied' sometimes?", a: "If the file exists but the Java process user cannot read it (or cannot traverse a parent directory), FileNotFoundException is thrown with 'Permission denied' in the message. Check ls -l and directory +x bits."}
    ],
    related: ['java-classnotfoundexception', 'java-nullpointerexception'],
    deepDive: [
      {
        heading: 'user.dir: the relative path trap',
        blocks: [
          "Relative paths are resolved against `System.getProperty(\"user.dir\")`, the directory from which the JVM was started. In IntelliJ it defaults to project root; in systemd it is `/` unless WorkingDirectory= is set; in Docker it is WORKDIR or `/`.",
          "Fix: log `Paths.get(\"config.properties\").toAbsolutePath()` on startup. Or read a base directory from an env var and resolve everything against it: `Path.of(System.getenv(\"APP_HOME\"), \"config.properties\")`."
        ]
      },
      {
        heading: 'Classpath resources: getResourceAsStream',
        blocks: [
          "Files under `src/main/resources` end up inside the JAR at the classpath root. `new File(\"src/main/resources/data.json\")` works in the IDE but fails in a packaged JAR.",
          "Use `MyClass.class.getResourceAsStream(\"/data.json\")` (leading slash = classpath root) for streams. For reading via Path: `Paths.get(MyClass.class.getResource(\"/data.json\").toURI())`."
        ]
      },
      {
        heading: 'File vs directory vs permissions',
        blocks: [
          "FileInputStream on a directory throws FileNotFoundException (Is a directory). On a file without read permission, it throws with Permission denied in the message.",
          "Check with `ls -l /path/file`, `namei -l /path/file`. The Java user needs r on the file and x on every parent directory. In Docker/systemd, the service user (e.g. www-data) may differ from your shell user."
        ]
      },
      {
        heading: 'try-with-resources and NIO',
        blocks: [
          "Always use try-with-resources so streams close on exceptions: `try (BufferedReader br = Files.newBufferedReader(path)) { ... }`. Leaked streams cause too many open files later.",
          "NIO alternatives: `Files.readString(path)` (Java 11+), `Files.lines(path)` for streaming lines, `Files.newInputStream(path)`. They throw IOException/NoSuchFileException with better messages."
        ]
      }
    ],
    searchKeywords: ["java filenotfoundexception", "java io filenotfoundexception", "fix filenotfoundexception", "java file not found", "java read file error"]
  },
  {
    slug: 'java-unsupportedclassversionerror',
    title: "Fix Java: java.lang.UnsupportedClassVersionError",
    exactMessage: `Exception in thread "main" java.lang.UnsupportedClassVersionError: com/example/Main has been compiled by a more recent version of the Java Runtime (class file version 61.0), this version of the Java Runtime only recognizes class file versions up to 55.0`,
    metaTitle: "Fix Java UnsupportedClassVersionError (Version Mismatch)",
    metaDescription: "Fix java.lang.UnsupportedClassVersionError. Match JDK compile version with runtime JRE, compile with --release 8/11/17, and check java -version vs javac -version.",
    shortAnswer: "Java UnsupportedClassVersionError means the class was compiled with a newer JDK than the JRE that is running it. Fix by running with the matching JRE, or recompiling with the target version: javac --release 11 (or set maven.compiler.release=11 in pom.xml). Check java -version and javac -version to spot the mismatch.",
    cause: "Each class file has a version number tied to the JDK that compiled it (Java 8 = 52, 11 = 55, 17 = 61, 21 = 65). The JVM refuses to load a class file newer than itself. This happens when you build with JDK 17 but deploy to a server running Java 11, or the IDE uses a different JDK than the terminal, or a dependency was compiled for a newer Java than your runtime.",
    badCode: `// Wrong 1: compile with JDK 17, run on JRE 11
// javac Main.java (JDK 17) -> Main.class version 61
// java Main (JRE 11) ->
// Exception in thread "main" java.lang.UnsupportedClassVersionError

// Wrong 2: pom.xml targets Java 8 but builds with JDK 17
// <maven.compiler.source>1.8</maven.compiler.source>
// <maven.compiler.target>1.8</maven.compiler.target>
// -> target 1.8 does NOT set the bytecode version alone
// correct: <maven.compiler.release>8</maven.compiler.release>

// Wrong 3: dependency compiled for Java 17 in a Java 11 runtime
// jar built with JDK 17 -> class file 61
// app runs on Java 11 -> UnsupportedClassVersionError

// Wrong 4: multiple JVMs installed, wrong java on PATH
// /usr/bin/java -> Java 11
// ~/.sdkman/candidates/java/17/bin/java -> Java 17
// build with 17, run with /usr/bin/java`,
    goodCode: `// Fix 1: check the versions
// java -version        -> runtime JRE version
// javac -version       -> compiler JDK version
// file target/classes/com/example/Main.class   -> shows version number

// Fix 2: compile for the target runtime
// javac --release 11 Main.java    // Java 9+
// javac -source 11 -target 11 Main.java  // older equivalent

// Fix 3: Maven - use release, not source/target
// pom.xml
// <properties>
//   <maven.compiler.release>11</maven.compiler.release>
// </properties>

// Fix 4: Gradle
// build.gradle
// java {
//   toolchain {
//     languageVersion = JavaLanguageVersion.of(11)
//   }
// }

// Fix 5: run with the right JRE (the one that compiled it)
// /usr/lib/jvm/java-17-openjdk/bin/java -jar app.jar

// Fix 6: switch default JDK with update-alternatives (Linux)
// sudo update-alternatives --config java`,
    steps: [
      "Read the error — note the class file version (61) and the JRE max (55)",
      "Map versions: 52=Java 8, 55=Java 11, 61=Java 17, 65=Java 21",
      "Check both: java -version (runtime) and javac -version (compiler)",
      "Recompile for the runtime version: javac --release 11 or set maven.compiler.release",
      "Or run with the matching JRE: use the path to the newer java binary",
      "For Docker, use the matching base image: eclipse-temurin:11-jre vs 17-jdk"
    ],
    faqs: [
      {q: "What do the class file versions mean?", a: "Java 8 = 52, Java 9 = 53, Java 10 = 54, Java 11 = 55, Java 12 = 56 ... Java 17 = 61, Java 21 = 65. The JVM only loads class files <= its own version."},
      {q: "Why does it compile in the IDE but fail on the server?", a: "The IDE uses a JDK (often newer, bundled in IntelliJ) while the server has an older JRE on PATH. Check which java the server runs: which java, java -version."},
      {q: "Is -source/-target enough in Maven?", a: "No. -source/-target change the syntax and target but can still emit bytecode that calls newer API methods. Use --release (or maven.compiler.release) which enforces both bytecode and API compatibility."},
      {q: "How do I check a class file's version?", a: "Run file MyClass.class — it prints 'compiled Java class data, version 61.0'. Or javap -verbose MyClass | grep major."},
      {q: "Why does a library trigger this even though my code is Java 11?", a: "The library JAR was compiled for Java 17. Update the library to a version supporting Java 11, or run the app on Java 17. Check the library's POM/pom for maven.compiler.release."}
    ],
    related: ['java-classnotfoundexception', 'java-compile-error-cannot-find-symbol'],
    deepDive: [
      {
        heading: 'Class file version map',
        blocks: [
          "Every .class file starts with a major version. Java 8 = 52, 11 = 55, 17 = 61, 21 = 65. The JVM checks the major version and refuses anything higher than its own.",
          "`file MyClass.class` prints the version. `javap -verbose MyClass | grep major` shows major.minor. Compare with `java -version` on the target machine."
        ]
      },
      {
        heading: '--release vs -source/-target',
        blocks: [
          "`-source 11 -target 11` sets syntax level and bytecode version, but the compiler can still link against JDK 17 APIs (they exist at compile time) — runtime MethodNotFoundError can follow.",
          "`--release 11` (Java 9+) also restricts the visible APIs to those present in 11. Maven: `<maven.compiler.release>11</maven.compiler.release>`. Gradle toolchains do the same."
        ]
      },
      {
        heading: 'Docker: base image mismatch',
        blocks: [
          "A common CI failure: build with `maven:3.9-eclipse-temurin-17` but run with `eclipse-temurin:11-jre`. The JRE refuses the newer class files.",
          "Fix: match build and runtime major versions — build with `-17` JDK, run on `eclipse-temurin:17-jre`. Or downgrade the compile version to the runtime you ship."
        ]
      },
      {
        heading: 'Multiple JVMs on the machine',
        blocks: [
          "Linux can have Java 8, 11, 17 installed in /usr/lib/jvm. `java -version` shows the one on PATH; `update-alternatives --config java` switches it.",
          "Inside IDEs: IntelliJ Project SDK and Run Configuration may use different JDKs. Check Run > Edit Configurations > JRE. Maven runner has its own JRE setting too."
        ]
      }
    ],
    searchKeywords: ["java unsupportedclassversionerror", "unsupported class version error java", "java class file version error", "java version mismatch", "has been compiled by a more recent version"]
  },
  {
    slug: 'java-ioexception-broken-pipe',
    title: "Fix Java: java.io.IOException: Broken pipe",
    exactMessage: `java.io.IOException: Broken pipe`,
    metaTitle: "Fix Java IOException: Broken Pipe (Client Disconnect)",
    metaDescription: "Fix Java 'Broken pipe' IOException. Usually the client disconnected before the response. Handle client aborts, configure timeouts and avoid writing to closed sockets.",
    shortAnswer: "Java 'Broken pipe' IOException means the process wrote to a socket whose other end already closed — usually the HTTP client disconnected (browser closed tab, timeout, LB timeout). It is not a bug in your code. Handle it by catching the exception and aborting the response, tune timeouts, and avoid writing after the client is gone.",
    cause: "A TCP socket is a pipe. When the remote peer closes its end (client disconnects, LB terminates an idle connection, timeout) and the server writes, the kernel replies with RST and the next write throws IOException: Broken pipe (EPIPE on POSIX). Common in Java web apps when large responses are streamed slowly to a browser that navigated away, or when a proxy timeout hits before the server finishes.",
    badCode: `// Wrong 1: writing a large response slowly - client gives up
@GetMapping("/export")
public void export(HttpServletResponse res) throws IOException {
    res.setContentType("text/csv");
    Writer out = res.getWriter();
    for (Row row : repository.streamAll()) {   // very slow
        out.write(row.toCsv());
        out.flush();                           // flush per row
    }
    // client timeout at 30s -> next write -> Broken pipe
}

// Wrong 2: not catching the IOException on write - stack trace as error
// ServletOutputStream.write(data); -> IOException: Broken pipe (logged as 500)

// Wrong 3: writing after flush() on a response whose client is gone
out.flush();
Thread.sleep(1000);
out.write("more");  // client closed -> Broken pipe

// Wrong 4: thread pool kept busy by slow clients
// each slow request occupies a worker thread for minutes`,
    goodCode: `// Fix 1: catch and treat client disconnect as normal
try {
    out.write(chunk);
    out.flush();
} catch (IOException e) {
    if (isBrokenPipe(e)) {
        // client disconnected - log at debug and stop
        log.debug("client disconnected: {}", e.getMessage());
        return;
    }
    throw e;
}

private boolean isBrokenPipe(IOException e) {
    String m = e.getMessage();
    return m != null && (m.contains("Broken pipe") || m.contains("Connection reset"));
}

// Fix 2: stream faster and in bigger chunks - don't flush per row
byte[] buffer = new byte[64 * 1024];
int n;
while ((n = in.read(buffer)) != -1) {
    out.write(buffer, 0, n);
}
out.flush();   // single flush at the end

// Fix 3: respect a write timeout (blocking servlet is trickier - set timeouts)
// Tomcat: server.tomcat.connection-timeout=20s, keep-alive 20s
// nginx in front: proxy_read_timeout 30s

// Fix 4: for large exports use async + chunked transfer
// client gets bytes, server writes as fast as possible
// and stops cleanly when the client is gone

// Fix 5: server-side timeouts to kill slow clients early
// @Bean
// public WebServerFactoryCustomizer<TomcatServletWebServerFactory> customizer() {
//   return factory -> factory.addConnectorCustomizers(conn -> {
//     conn.setProperty("connectionTimeout", "20000");
//   });
// }`,
    steps: [
      "Read the stack trace — it points to the write/flush on the response or socket",
      "Confirm it is a client-side disconnect (browser closed tab, timeout, LB idle_timeout) by checking the time of the request in logs",
      "Catch IOException around writes and return quietly — do not log a 500 stack trace for client disconnects",
      "Avoid per-row flush; write in larger chunks and flush once at the end",
      "Tune server and proxy timeouts to match (Tomcat connectionTimeout, nginx proxy_read_timeout)",
      "For streaming responses, consider async servlet or reactive types (WebFlux) to free worker threads"
    ],
    faqs: [
      {q: "Is Broken pipe a server bug?", a: "Usually no. The client closed the connection (user navigated away, network drop, proxy timed out). The server tried to write to a closed socket. This is normal under real-world traffic."},
      {q: "What is the difference between Broken pipe and Connection reset?", a: "Broken pipe = write to a closed socket (EPIPE). Connection reset = read from a socket the peer abruptly reset (ECONNRESET). Both happen on client disconnects; both should be handled the same way."},
      {q: "Why does it happen only for large responses?", a: "Small responses complete before the client gives up. Large/slow responses hold the connection open until a timeout (browser, nginx, LB) and then the client closes, and the next write fails."},
      {q: "How do I stop the server from logging these as errors?", a: "Catch the IOException in a filter/interceptor and check the message for Broken pipe or Connection reset. Log at DEBUG, not ERROR. Do not rethrow as 500 — the client is already gone."},
      {q: "Does Spring Boot log these in the default error handler?", a: "Yes — the dispatcher logs the exception and forwards to /error, which tries to write a 500 to a dead socket. Add an @ControllerAdvice or filter that detects client disconnects and returns early."}
    ],
    related: ['java-sqlexception-no-suitable-driver', 'java-ioexception-broken-pipe'],
    deepDive: [
      {
        heading: 'Why Broken pipe means client is gone',
        blocks: [
          "A TCP socket has two directions. When the client closes its side (FIN), the server kernel marks the socket half-closed. If the server writes more, the kernel responds with RST and returns EPIPE to the next write.",
          "In Java, this surfaces as `java.io.IOException: Broken pipe` from `OutputStream.write` or `ServletOutputStream`. The message is your primary clue — check `cause.getMessage()`."
        ]
      },
      {
        heading: 'Where it commonly happens',
        blocks: [
          "Large file/CSV/JSON exports where the client times out before the server finishes. Slow database streams. SSE/WebSocket-ish responses where the browser navigated away.",
          "Load balancers add idle timeouts: AWS ALB default 60s, nginx proxy_read_timeout 60s. If your response takes longer, the LB closes the connection and the next write fails."
        ]
      },
      {
        heading: 'Detection and graceful handling',
        blocks: [
          "Filter/interceptor: catch IOException, check message contains 'Broken pipe' or 'Connection reset', swallow and return. Mark the request as client-aborted for logging/metrics.",
          "Avoid per-row flush — flush once after writing the buffer. Chunked transfer encoding sends as data is available; writing in 64KB chunks is faster and reduces idle time."
        ]
      },
      {
        heading: 'Timeouts: server, proxy, client',
        blocks: [
          "Match server and proxy timeouts: Tomcat connectionTimeout (20s), nginx proxy_read_timeout (30s), LB idle timeout (60s). The shortest one wins.",
          "For long-running exports, consider a background job + download link, or push to S3/blob storage and return a URL — the browser downloads from object storage, not your servlet."
        ]
      }
    ],
    searchKeywords: ["java ioexception broken pipe", "broken pipe java", "java client disconnected broken pipe", "spring boot broken pipe", "java servlet broken pipe"]
  },
  {
    slug: 'java-sqlexception-no-suitable-driver',
    title: "Fix Java: java.sql.SQLException: No suitable driver found",
    exactMessage: `java.sql.SQLException: No suitable driver found for jdbc:mysql://localhost:3306/app`,
    metaTitle: "Fix Java SQLException: No Suitable Driver Found",
    metaDescription: "Fix 'No suitable driver found' for JDBC. Check the JDBC URL format, add the driver JAR to the classpath, and let JDBC 4 auto-load the driver.",
    shortAnswer: "Java 'No suitable driver found' means DriverManager could not find a JDBC driver matching your JDBC URL. Fix the URL format (jdbc:mysql://... not mysql://...), ensure the driver JAR is on the runtime classpath, and rely on JDBC 4 auto-loading (drop the old Class.forName call for modern drivers).",
    cause: "DriverManager scans registered drivers whose acceptsURL(url) returns true. Two failure modes cause 'No suitable driver': (1) the URL format is wrong (missing jdbc: prefix, missing subprotocol, wrong separators), (2) the driver JAR is not on the runtime classpath (test/compile scope in Maven, missing from fat JAR, not in Docker image). Old code used Class.forName(\"com.mysql.jdbc.Driver\") — modern JDBC 4 drivers auto-register via ServiceLoader when the JAR is present.",
    badCode: `// Wrong 1: URL without jdbc: prefix
String url = "mysql://localhost:3306/app";           // invalid
Connection c = DriverManager.getConnection(url);    // No suitable driver

// Wrong 2: missing subprotocol part
String url = "jdbc:localhost:3306/app";
// should be: jdbc:mysql://localhost:3306/app

// Wrong 3: driver JAR missing at runtime (Maven scope test/provided)
// <scope>provided</scope> -> available in IDE but not packaged

// Wrong 4: relying on Class.forName with wrong class name
Class.forName("com.mysql.jdbc.Driver");   // old name, does not exist in mysql-connector-j 8+
// should be: com.mysql.cj.jdbc.Driver

// Wrong 5: fat JAR built without the driver
// jar tf app.jar | grep mysql  -> empty`,
    goodCode: `// Fix 1: correct JDBC URL format
String url = "jdbc:mysql://localhost:3306/app?useSSL=false&serverTimezone=UTC";
Connection c = DriverManager.getConnection(url, "user", "pass");

// Fix 2: add the driver dependency (Maven)
// pom.xml
// <dependency>
//   <groupId>com.mysql</groupId>
//   <artifactId>mysql-connector-j</artifactId>
//   <version>8.4.0</version>
//   <scope>runtime</scope>
// </dependency>

// Fix 3: Gradle
// build.gradle
// runtimeOnly 'com.mysql:mysql-connector-j:8.4.0'

// Fix 4: JDBC 4 auto-loads drivers from the classpath
// no need for Class.forName with modern drivers
// just ensure the JAR is in the runtime classpath

// Fix 5: verify the JAR contains the driver
// jar tf target/app.jar | grep mysql-connector
// also check META-INF/services/java.sql.Driver inside the JAR

// Fix 6: Spring Boot - driver is auto-detected from the URL
// spring.datasource.url=jdbc:mysql://...
// spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver`,
    steps: [
      "Check the JDBC URL — must start with jdbc:<driver>:... (jdbc:mysql, jdbc:postgresql)",
      "Fix common URL typos: missing jdbc:, missing :// after driver, wrong subprotocol",
      "Ensure the driver JAR is on the runtime classpath (Maven scope compile/runtime, not test/provided)",
      "If using a fat JAR, verify the driver is inside: jar tf app.jar | grep mysql",
      "Modern JDBC 4 drivers auto-load from the classpath — remove old Class.forName unless required",
      "Check that META-INF/services/java.sql.Driver inside the driver JAR lists the driver class"
    ],
    faqs: [
      {q: "Why do I get 'No suitable driver' but the JAR is on the classpath?", a: "Most likely the URL format is wrong (missing jdbc: or wrong subprotocol). DriverManager calls driver.acceptsURL(url) — if no driver matches, the error is thrown even with drivers registered."},
      {q: "Do I still need Class.forName(\"com.mysql.cj.jdbc.Driver\")?", a: "For JDBC 4+ drivers and classpath loading, no — ServiceLoader auto-registers. Class.forName is only needed for old drivers or custom classloaders (webapps in some containers)."},
      {q: "What is the correct MySQL JDBC URL?", a: "jdbc:mysql://host:port/dbname?param=value. PostgreSQL: jdbc:postgresql://host:port/dbname. The jdbc:<subprotocol>: part is what identifies the driver to DriverManager."},
      {q: "Why does it work in the IDE but fail in the packaged JAR?", a: "The driver dependency is marked test or provided in Maven/Gradle, so it is not packaged. Change to runtime/compile and rebuild. Check jar tf to confirm."},
      {q: "What is the difference from ClassNotFoundException for the driver?", a: "ClassNotFoundException: the driver class was not found (JAR missing). No suitable driver found: DriverManager had registered drivers but none accepted the URL. Both usually mean URL or classpath issue."}
    ],
    related: ['java-classnotfoundexception', 'java-sqlexception-no-suitable-driver'],
    deepDive: [
      {
        heading: 'JDBC URL format: the jdbc:<subprotocol> prefix',
        blocks: [
          "DriverManager uses URL subprotocol to select a driver. `jdbc:mysql://...` → MySQL driver; `jdbc:postgresql://...` → PostgreSQL driver. Missing `jdbc:` or wrong subprotocol → No suitable driver found.",
          "The driver's `acceptsURL(url)` returns true only for the expected prefix. Test with `DriverManager.getDriver(url)` to see which driver matches (throws SQLException if none)."
        ]
      },
      {
        heading: 'Classpath: scope and packaging',
        blocks: [
          "Maven `<scope>provided</scope>` or `<scope>test</scope>` keeps the driver out of the runtime JAR. Use `compile` (default) or `runtime` so it is packaged.",
          "Fat JAR: `maven-shade-plugin`, `assembly` or Spring Boot `spring-boot-maven-plugin` must include runtime dependencies. Verify with `jar tf target/app.jar | grep -i jdbc`."
        ]
      },
      {
        heading: 'JDBC 4 auto-loading via ServiceLoader',
        blocks: [
          "Modern drivers include `META-INF/services/java.sql.Driver` listing their Driver class. When the JAR is on the classpath, DriverManager loads the driver automatically — no `Class.forName` needed.",
          "In some containers (Tomcat, JBoss) with parent-last classloading, the service file may not be discovered — that is when `Class.forName(\"com.mysql.cj.jdbc.Driver\")` at startup helps."
        ]
      },
      {
        heading: 'Spring Boot: driver-class-name is optional',
        blocks: [
          "Spring Boot detects the driver from the JDBC URL. If the URL is `jdbc:mysql://...`, Boot picks `com.mysql.cj.jdbc.Driver` automatically when mysql-connector-j is on the classpath.",
          "If you set `spring.datasource.driver-class-name` explicitly, use the modern class: `com.mysql.cj.jdbc.Driver` (not the old `com.mysql.jdbc.Driver`). The old class was removed in connector/j 8."
        ]
      }
    ],
    searchKeywords: ["java sql exception no suitable driver found", "jdbc no suitable driver", "mysql jdbc no suitable driver", "jdbc driver classpath", "java sql driver not found"]
  },
  {
    slug: 'java-illegalargumentexception',
    title: "Fix Java: java.lang.IllegalArgumentException",
    exactMessage: `Exception in thread "main" java.lang.IllegalArgumentException: Age must be positive`,
    metaTitle: "Fix Java IllegalArgumentException (Validation)",
    metaDescription: "Fix java.lang.IllegalArgumentException in Java. Validate inputs at method/constructor entry, use Objects.requireNonNull and clear error messages with real code.",
    shortAnswer: "Java IllegalArgumentException means a method received an argument that violates its contract — null where not allowed, out of range, wrong format, or a bad enum value. Fix by validating at method/constructor entry (Objects.requireNonNull, range checks) and giving a clear message. Callers should catch and return a 400-style error.",
    cause: "Methods document valid inputs via Javadoc or annotations. Calling them with invalid values causes IllegalArgumentException. Common triggers: null passed to a method that requires non-null (or the opposite), a negative number for a count, an empty string where non-empty is required, an out-of-range index, or an enum value that does not exist. In libraries like java.time, java.nio, and Spring, this is thrown eagerly with messages that name the offending parameter.",
    badCode: `// Wrong 1: no validation, invalid data reaches business logic
public void setAge(int age) {
    this.age = age;   // negative age accepted -> bugs downstream
}

// Wrong 2: null passed where non-null expected
public void send(String to) {
    if (to.isEmpty()) { ... }  // NPE if to is null, not IAE
}

// Wrong 3: invalid enum / parse at the boundary
Color color = Color.valueOf(input);  // IAE if input not RED/GREEN/BLUE

// Wrong 4: out-of-range numeric from input
int pageSize = Integer.parseInt(param);
List<T> page = fetch(pageNum, pageSize);  // pageSize=0 -> IAE in repo

// Wrong 5: confusing messages make debugging hard
if (x < 0) throw new IllegalArgumentException("bad");
// which parameter? what value? why?`,
    goodCode: `// Fix 1: validate constructor/method entry with clear messages
public void setAge(int age) {
    if (age < 0 || age > 150) {
        throw new IllegalArgumentException(
            "age must be between 0 and 150, got: " + age);
    }
    this.age = age;
}

// Fix 2: Objects.requireNonNull for mandatory references
public User(String email) {
    this.email = Objects.requireNonNull(email, "email must not be null");
    if (email.isBlank()) {
        throw new IllegalArgumentException("email must not be blank");
    }
}

// Fix 3: range and format validation
public List<T> fetch(int page, int size) {
    if (page < 0) throw new IllegalArgumentException("page >= 0, got " + page);
    if (size < 1 || size > 200) {
        throw new IllegalArgumentException("size must be 1..200, got " + size);
    }
    return repository.findPage(page, size);
}

// Fix 4: catch at the boundary and return a 400
@RestControllerAdvice
public class ApiErrorHandler {
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiError> badRequest(IllegalArgumentException e) {
        return ResponseEntity.badRequest()
            .body(new ApiError("INVALID_INPUT", e.getMessage()));
    }
}

// Fix 5: Spring Boot bean validation
public record CreateUser(
    @NotBlank String email,
    @Min(0) @Max(150) int age
) {}`,
    steps: [
      "Read the exception message — it usually names the offending parameter and its value",
      "Find the call site in the stack trace and check the value passed",
      "Add validation at the method/constructor entry: range, non-null, non-empty, format",
      "Use Objects.requireNonNull for references that must not be null",
      "Throw IllegalArgumentException with a message that includes the parameter name and the bad value",
      "At API boundaries, catch IAE and return 400 Bad Request instead of a 500"
    ],
    faqs: [
      {q: "What is the difference between IllegalArgumentException and NullPointerException?", a: "IAE means the argument value is invalid (null where allowed but value out of range, or wrong format). NPE means a reference was null where an object was required. Prefer Objects.requireNonNull to throw NPE for mandatory nulls, and IAE for bad values."},
      {q: "When should I validate inputs?", a: "At the boundary — public method entry, constructor, REST controller. Fail fast so invalid state does not propagate. Validate again in domain methods when cheap (range checks)."},
      {q: "How do I return a 400 error from a Spring Boot controller?", a: "Handle IllegalArgumentException in an @ExceptionHandler (@ControllerAdvice) and return ResponseEntity.badRequest().body(...). Or use bean validation (@Valid + @NotNull/@Min/@Max) which Spring maps to 400 automatically."},
      {q: "Is IllegalArgumentException checked or unchecked?", a: "Unchecked (extends RuntimeException). You do not need to declare or catch it. Callers may catch it for API error handling, but the JVM does not force you."},
      {q: "Can I use it for enum parsing?", a: "Enum.valueOf throws IllegalArgumentException when the name is unknown. Catch it at the boundary and return a 400 with the allowed values. Or write a helper: Color.parse(s) that returns Optional<Color>."}
    ],
    related: ['java-numberformatexception', 'java-nullpointerexception'],
    deepDive: [
      {
        heading: 'Validate at the boundary, fail fast',
        blocks: [
          "Public method and constructor arguments are the boundary. Validate immediately: null check, range, format. Failing here gives a clear stack trace near the source of the bad value.",
          "For REST controllers, use Bean Validation (@Valid on the parameter + annotations on the DTO) — Spring returns 400 with the violated field and message automatically."
        ]
      },
      {
        heading: 'Clear message = faster debugging',
        blocks: [
          "Include the parameter name and the bad value: `size must be 1..200, got -5`. That makes logs self-explanatory without opening the code.",
          "Keep messages stable — tests and API error responses may assert on them. Avoid leaking sensitive values (passwords, tokens) in the message."
        ]
      },
      {
        heading: 'IAE vs NPE vs custom exceptions',
        blocks: [
          "Use IAE for invalid argument values (wrong range, format). Use NPE (or Objects.requireNonNull) for mandatory null references. Use custom exceptions (e.g. UserNotFoundException) for domain-specific errors.",
          "In API layers, map each exception type to an HTTP status: IAE -> 400, NotFound -> 404, IllegalState -> 409/412, unknown -> 500. A single @ControllerAdvice centralizes this."
        ]
      },
      {
        heading: 'Records and compact constructors (Java 16+)',
        blocks: [
          "Java records support compact constructors for validation: `record User(String email) { public User { if (email == null || email.isBlank()) throw new IllegalArgumentException(\"email\"); } }`.",
          "This enforces invariants at creation, so the rest of the code can assume valid values. Combine with Bean Validation annotations on record components."
        ]
      }
    ],
    searchKeywords: ["java illegalargumentexception", "java lang illegalargumentexception", "fix illegalargumentexception", "java argument validation", "illegal argument exception java"]
  },
  {
    slug: 'java-arithmeticexception-divide-by-zero',
    title: "Fix Java: java.lang.ArithmeticException: / by zero",
    exactMessage: `Exception in thread "main" java.lang.ArithmeticException: / by zero`,
    metaTitle: "Fix Java ArithmeticException: / by Zero",
    metaDescription: "Fix Java ArithmeticException: / by zero. Guard divisors before division, handle zero with defaults, and remember floating-point division does not throw.",
    shortAnswer: "Java ArithmeticException: / by zero happens when you divide an integer (int, long) or take modulo (%) by zero. Guard the divisor before dividing (if (divisor != 0)), return a default/empty result, or throw a meaningful domain exception. Floating-point division (double, float) returns Infinity/NaN instead of throwing.",
    cause: "Java integer division and modulo throw ArithmeticException when the divisor is 0. double and float division do not — they produce Infinity, -Infinity or NaN. Common causes: a count or total from a query being 0, user-supplied divisor, a remainder check `n % 0`, or a percent calculation `(part * 100) / total` when total is 0.",
    badCode: `// Wrong 1: dividing by a runtime value without check
int avg = total / count;        // ArithmeticException if count == 0

// Wrong 2: percent calculation when total is zero
double pct = (part * 100) / total;   // int division by zero

// Wrong 3: modulo with zero divisor
int rem = n % step;             // step == 0 -> ArithmeticException

// Wrong 4: in a loop over empty group counts
for (Group g : groups) {
    double mean = g.getSum() / g.getCount();  // count 0 -> exception
}`,
    goodCode: `// Fix 1: check divisor before integer division
int avg = (count == 0) ? 0 : total / count;

// Fix 2: for percentages, guard total and use double for precision
double pct = (total == 0) ? 0.0 : (part * 100.0) / total;

// Fix 3: floating-point division returns Infinity/NaN (no exception)
double a = 10.0 / 0.0;         // Infinity
double b = 0.0 / 0.0;          // NaN
// check Double.isFinite(a) before using

// Fix 4: skip groups with zero count
for (Group g : groups) {
    if (g.getCount() == 0) continue;
    double mean = (double) g.getSum() / g.getCount();
}

// Fix 5: domain-meaningful exception when zero is truly invalid
if (divisor == 0) {
    throw new IllegalArgumentException("divisor must not be zero");
}

// Fix 6: use a helper for safe division
public static int safeDivide(int a, int b, int defaultVal) {
    return b == 0 ? defaultVal : a / b;
}`,
    steps: [
      "Read the stack trace — it points to the exact / or % expression",
      "Find the divisor and check how it can be zero at runtime",
      "Add a zero guard before integer division: if (divisor == 0) return default;",
      "For percentages/averages, use double and guard the denominator",
      "Only throw IllegalArgumentException when zero is genuinely invalid input",
      "For collection groups, skip zero-count elements or use OptionalDouble"
    ],
    faqs: [
      {q: "Why does double division not throw?", a: "IEEE 754 defines division by zero as Infinity, -Infinity, or NaN for floating point. The JVM follows that for double/float. Integer division (int, long) has no representation for Infinity, so it throws ArithmeticException."},
      {q: "How do I calculate percentages safely?", a: "Convert to double and guard the denominator: `(total == 0) ? 0.0 : (part * 100.0) / total`. Avoid integer arithmetic — it truncates and divides by zero on empty datasets."},
      {q: "Should I catch ArithmeticException?", a: "Avoid catching it — it usually indicates a logic bug. Guard the divisor instead. In rare cases (custom calculator), a try/catch with fallback is acceptable."},
      {q: "What about Math.floorDiv and Math.floorMod?", a: "They throw ArithmeticException for zero divisor as well. Same rule: guard before calling. They differ on negative-number behavior, not on divide-by-zero."},
      {q: "How do I compute average of an empty stream safely?", a: "Use `stream.mapToInt(...).average().orElse(0.0)` — it returns OptionalDouble, empty for no elements, so `orElse` handles the empty case."}
    ],
    related: ['java-nullpointerexception', 'java-illegalargumentexception'],
    deepDive: [
      {
        heading: 'Integer vs floating-point division by zero',
        blocks: [
          "`int` / `long` division by zero → ArithmeticException. `double` / `float` division by zero → Infinity / -Infinity / NaN (IEEE 754). The JVM does this in the bytecode level — idiv vs ddiv.",
          "If you need Infinity-like behavior for a calculation, cast to double first: `(double) a / b`. Then check `Double.isFinite(result)` if downstream expects a real number."
        ]
      },
      {
        heading: 'Percentages and averages: the empty dataset problem',
        blocks: [
          "Dashboard code frequently does `(count * 100) / total`. When total is 0 (no rows yet), this throws. Guard with `total == 0 ? 0.0 : (count * 100.0) / total`.",
          "Streams: `stream.mapToInt(x -> x).average()` returns OptionalDouble — `orElse(0.0)` handles empty. `Collectors.averagingInt` returns 0.0 for empty streams (no exception), which is another reason to prefer it."
        ]
      },
      {
        heading: 'Modulo and remainder pitfalls',
        blocks: [
          "`n % 0` also throws ArithmeticException. In loops with a step variable (page size, batch size), validate step > 0 before iterating.",
          "For cyclic indexing `(i + 1) % size`, an empty list with size 0 throws. If size can be 0, short-circuit the loop or return early."
        ]
      },
      {
        heading: 'Safe division helpers and domain exceptions',
        blocks: [
          "For numeric utility code, a helper `safeDivide(a, b, defaultVal)` keeps call sites clean and makes the fallback explicit.",
          "When zero is truly invalid input (an API parameter like pageSize or divisor), throw IllegalArgumentException with a clear message — the caller can return 400."
        ]
      }
    ],
    searchKeywords: ["java arithmeticexception division by zero", "java / by zero", "java divide by zero exception", "fix arithmetic exception java", "java integer division by zero"]
  },
  {
    slug: 'java-outofmemoryerror-metaspace',
    title: "Fix Java: java.lang.OutOfMemoryError: Metaspace",
    exactMessage: `java.lang.OutOfMemoryError: Metaspace`,
    metaTitle: "Fix Java OutOfMemoryError: Metaspace (ClassLoader)",
    metaDescription: "Fix java.lang.OutOfMemoryError: Metaspace in Java. Raise -XX:MaxMetaspaceSize, find classloader leaks with jcmd and fix dynamic class generation.",
    shortAnswer: "Java OutOfMemoryError: Metaspace means the JVM ran out of native memory for class metadata — classes, methods, constant pools. Fix by raising -XX:MaxMetaspaceSize (e.g. 512m), finding the classloader leak (reloaded webapps, generated proxies, Groovy/SpEL scripts), and disabling the leak by fixing the classloader references.",
    cause: "Metaspace holds class metadata (not objects — those are in heap). It grows with every loaded class. Common causes: a classloader leak (a webapp redeployed many times with the old classloader still referenced), dynamic class generation (CGLIB proxies, Groovy scripts, JSP recompiles, LambdaMetafactory without caching), or a genuinely huge classpath. Default MaxMetaspaceSize is unlimited — it grows until native memory is exhausted, then throws this error.",
    badCode: `// Wrong 1: redeploying a webapp hundreds of times in the same JVM
// each redeploy loads a new classloader -> old classes leak
// eventually:
// java.lang.OutOfMemoryError: Metaspace

// Wrong 2: generating proxies per request without caching
for (int i = 0; i < 100000; i++) {
    Enhancer enhancer = new Enhancer();
    enhancer.setSuperclass(Service.class);
    Service proxy = (Service) enhancer.create();   // new class every time
}

// Wrong 3: evaluating a script per request (Groovy/SpEL/JEXL)
for (String expr : expressions) {
    // each eval compiles a new class -> metaspace fills
    parser.parseExpression(expr).getValue();
}

// Wrong 4: unlimited metaspace with no container limit
// JVM can grow metaspace until the OS kills the container (OOMKilled)`,
    goodCode: `// Fix 1: cap metaspace and monitor it
// java -XX:MaxMetaspaceSize=512m -XX:MetaspaceSize=256m -jar app.jar
// -XX:MetaspaceSize is the initial sizing threshold for GC
// check current usage:
// jcmd <pid> VM.metaspace or jstat -gcmetacapacity <pid>

// Fix 2: cache generated classes / proxies
private static final Map<Class<?>, Service> PROXY_CACHE = new ConcurrentHashMap<>();
Service getProxy(Class<?> type) {
    return PROXY_CACHE.computeIfAbsent(type, t -> createProxy(t));
}

// Fix 3: cache compiled SpEL expressions
Expression exp = parser.parseExpression(expr);
exp.getValue(context);   // re-parse only on cache miss
// use Caffeine/Guava cache with bounded size

// Fix 4: fix classloader leaks in servlet containers
// - avoid storing ThreadLocal with classes from a reloaded webapp
// - deregister JDBC drivers / MBeans in ServletContextListener
// - check for static references to the webapp classloader

// Fix 5: diagnose a classloader leak with a heap dump
// -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp/heap.hprof
// in Eclipse MAT: look for multiple ClassLoader instances retained
// (duplicate webapp classes in Leak Suspects)`,
    steps: [
      "Read the error — it says OutOfMemoryError: Metaspace (class metadata, not heap)",
      "Check current usage: jcmd <pid> VM.metaspace or jstat -gcmetacapacity <pid>",
      "Cap metaspace: add -XX:MaxMetaspaceSize=512m (and -XX:MetaspaceSize=256m) to the JVM flags",
      "If it happens after redeploys, suspect classloader leaks — count loaded classes with jcmd <pid> GC.class_stats",
      "Generate a heap dump (-XX:+HeapDumpOnOutOfMemoryError) and inspect it in Eclipse MAT for duplicate classloaders",
      "Fix the leak: cache generated proxies, deregister drivers/MBeans in listeners, avoid static refs to webapp classes"
    ],
    faqs: [
      {q: "What is the difference between Metaspace and heap?", a: "Heap holds objects (your data — new instances). Metaspace holds class metadata (bytecode, method bytecode, constant pool) in native memory. Metaspace OOM means too many classes are loaded or classloaders leaked."},
      {q: "Is MaxMetaspaceSize unlimited by default?", a: "Yes — by default Metaspace grows as needed until native memory is exhausted (then the JVM is often killed by the OS before throwing). Set -XX:MaxMetaspaceSize to fail fast with a clear error instead."},
      {q: "How do I detect a classloader leak?", a: "Check loaded class count over time: jstat -class <pid> or jcmd <pid> GC.class_stats. In a heap dump (Eclipse MAT), search for multiple instances of the same ClassLoader or duplicated webapp classes in the leak suspects."},
      {q: "Why does Metaspace grow on every request?", a: "Dynamic class generation — CGLIB proxies, Groovy/SpEL scripts, reflective access to annotated classes creating proxies. Cache the generated class/proxy and reuse it; do not recreate per request."},
      {q: "Does Metaspace OOM mean I should raise the limit?", a: "As a temporary fix, yes. But unbounded growth is a leak — raising the limit only delays the crash. Fix the leak first; then set a reasonable MaxMetaspaceSize (256m-512m usually enough)."}
    ],
    related: ['java-outofmemoryerror-java-heap-space', 'java-classnotfoundexception'],
    deepDive: [
      {
        heading: 'Metaspace vs heap: two memory areas',
        blocks: [
          "Heap (-Xmx) holds objects your program allocates. Metaspace holds class metadata — the JVM's representation of every loaded class (bytecode, method table, constant pool) — allocated in native memory.",
          "Metaspace OOM therefore points to classes/classloaders, not your data. Use jcmd <pid> VM.metaspace to see committed/used and class loader counts."
        ]
      },
      {
        heading: 'Classloader leaks in servlet containers',
        blocks: [
          "Tomcat redeploys a webapp by creating a new WebappClassLoader. If something (a ThreadLocal, static registry, JDBC driver, MBean) holds a reference to the old classloader, the old classes never unload — Metaspace grows with every redeploy.",
          "Fix in ServletContextListener: deregister JDBC drivers (DriverManager.deregisterDriver), MBeans (MBeanServer unregister), clear static caches, shut down thread pools. Use jcmd or MAT to confirm duplicate classloaders."
        ]
      },
      {
        heading: 'Dynamic class generation: proxies, scripts, lambdas',
        blocks: [
          "CGLIB Enhancer, JDK Proxy, Groovy/SpEL/JEXL, Mockito mocks, and some serializers generate a new class per call if not cached. Repeated calls fill Metaspace.",
          "Cache the generated proxy/expression by key (target class, expression string). For lambdas, reuse the same lambda instance in a field — do not rebuild per call."
        ]
      },
      {
        heading: 'Cap + monitor: -XX:MaxMetaspaceSize and jcmd',
        blocks: [
          "Set -XX:MaxMetaspaceSize=512m -XX:MetaspaceSize=256m. The first bounds growth; the second sets the initial threshold for GC. Without MaxMetaspaceSize the JVM grows until the OS kills it.",
          "Monitor with jcmd <pid> VM.metaspace (Java 13+) or jstat -gcmetacapacity <pid> (classes, metaspace MB, capacity). Alert when used > 80% — catch the leak before it crashes."
        ]
      }
    ],
    searchKeywords: ["java outofmemoryerror metaspace", "metaspace oom java", "java metaspace error", "java classloader leak metaspace", "maxmetaspacesize java"]
  },
  {
    slug: 'java-noclassdeffounderror',
    title: "Fix Java: java.lang.NoClassDefFoundError",
    exactMessage: `Exception in thread "main" java.lang.NoClassDefFoundError: com/example/Helper`,
    metaTitle: "Fix Java NoClassDefFoundError (Class Missing at Runtime)",
    metaDescription: "Fix java.lang.NoClassDefFoundError. Class was present at compile time but missing or failed to initialize at runtime. Check classpath, JAR packaging and static init.",
    shortAnswer: "Java NoClassDefFoundError means a class that existed at compile time could not be found (or failed to initialize) at runtime. Fix missing JARs on the classpath, rebuild the fat JAR, or check the initial cause — if the class's static block threw, you get ExceptionInInitializerError first. It differs from ClassNotFoundException (explicit Class.forName).",
    cause: "The JVM loads classes lazily. NoClassDefFoundError (an Error) is thrown when the JVM needs a class that was available during compilation but cannot load at runtime — the class file is missing from the classpath, the JAR changed, a static initializer threw an earlier exception (ExceptionInInitializerError), or a test/provided scope excluded the dependency. Common in Android (multidex), Spring Boot (missing starter), and mixed Java versions.",
    badCode: `// Wrong 1: dependency scope test/provided — not packaged
// pom.xml: <scope>test</scope> for a runtime library
// -> ClassNotFoundException/NoClassDefFoundError at runtime

// Wrong 2: fat JAR without the dependency
// mvn package (no shade/assembly plugin) -> thin JAR
// runtime: NoClassDefFoundError: org/apache/commons/lang3/StringUtils

// Wrong 3: static initializer failed earlier
class Config {
    static final String PATH = loadMissingFile(); // throws RuntimeException
}
// first use: ExceptionInInitializerError
// second use: NoClassDefFoundError: Could not initialize class Config

// Wrong 4: Android multidex missing
// over 65536 methods, no multiDexEnabled true -> NoClassDefFoundError`,
    goodCode: `// Fix 1: add the dependency to the runtime classpath
// pom.xml
// <dependency>
//   <groupId>org.apache.commons</groupId>
//   <artifactId>commons-lang3</artifactId>
//   <version>3.14.0</version>
//   <scope>compile</scope>  // compile or runtime — not test/provided
// </dependency>

// Fix 2: build a fat JAR for standalone apps
// Maven (maven-shade-plugin):
//   mvn package -> target/app-jar-with-dependencies.jar
// Spring Boot: spring-boot-maven-plugin repackage -> executable JAR
// verify the class is inside:
//   jar tf target/app.jar | grep commons/lang3

// Fix 3: check classpath on the server
// java -cp "lib/*:app.jar" com.example.Main
// print classpath at startup:
// System.out.println(System.getProperty("java.class.path"));

// Fix 4: Android - enable multidex
// build.gradle:
// android { defaultConfig { multiDexEnabled true } }

// Fix 5: static initializer failures - find the FIRST exception
// scan logs for ExceptionInInitializerError before NoClassDefFoundError
// catch and log in the static block:
static {
    try { PATH = loadMissingFile(); }
    catch (Exception e) { throw new RuntimeException("config load failed", e); }
}`,
    steps: [
      "Read the error — it names the missing class (com/example/Helper)",
      "Search logs earlier for ExceptionInInitializerError — that is the root cause if present",
      "Check the class is on the runtime classpath: java -cp ... and jar tf app.jar | grep Helper",
      "Verify the dependency scope — provided/test will not be packaged; change to compile/runtime",
      "For standalone JARs, use maven-shade-plugin or Spring Boot repackage",
      "For Android, enable multidex and check minSdk"
    ],
    faqs: [
      {q: "What is the difference between ClassNotFoundException and NoClassDefFoundError?", a: "ClassNotFoundException is thrown when you call Class.forName() and the class is not found (checked, catchable). NoClassDefFoundError is thrown when the JVM needs a class during normal execution and cannot load it (Error, usually indicates compile-time/runtime mismatch)."},
      {q: "Why is there an ExceptionInInitializerError earlier in the log?", a: "The class was found the first time but its static initializer threw an exception. On the second use, the JVM remembers the failure and throws NoClassDefFoundError: Could not initialize class X. Fix the static block, not the classpath."},
      {q: "How do I confirm the class is in the JAR?", a: "Run jar tf your-app.jar | grep path/to/Class. If not present, the dependency was not packaged. Check Maven/Gradle scope and the fat JAR plugin config."},
      {q: "Why does it work in the IDE?", a: "The IDE compiles and runs against the full Maven/Gradle classpath including test/provided deps. When running from a packaged JAR, only packaged dependencies are available. Match the IDE run to the packaged runtime."},
      {q: "How do I fix NoClassDefFoundError in Android?", a: "Enable multidex (multiDexEnabled true in build.gradle) and extend MultiDexApplication. Also check minSdkVersion and that the library version supports it."}
    ],
    related: ['java-classnotfoundexception', 'java-outofmemoryerror-metaspace'],
    deepDive: [
      {
        heading: 'Error vs Exception: why NoClassDefFoundError is fatal',
        blocks: [
          "NoClassDefFoundError extends Error, not Exception — catching it is usually wrong; it signals a broken classpath/package. The JVM cannot proceed with execution that needs that class.",
          "ClassNotFoundException extends Exception and is thrown by explicit Class.forName / classloader.loadClass. Different mechanism, different fix (classpath vs classloader)."
        ]
      },
      {
        heading: 'ExceptionInInitializerError: the hidden root cause',
        blocks: [
          "If a class's static initializer throws, the JVM wraps it in ExceptionInInitializerError (first use). Subsequent uses throw NoClassDefFoundError: Could not initialize class X.",
          "Search the log for the earlier ExceptionInInitializerError — the stack trace shows the actual bug in the static block. Fix that; NoClassDefFoundError disappears."
        ]
      },
      {
        heading: 'Maven/Gradle scopes and fat JARs',
        blocks: [
          "Scopes: compile (default) → packaged; runtime → packaged but not on compile classpath; provided → not packaged (expects container); test → not packaged. A runtime dependency marked provided gives NoClassDefFoundError in standalone JAR.",
          "Fat JARs: maven-shade-plugin creates an uber JAR; Spring Boot plugin repackages into a bootable JAR. After packaging, verify: jar tf target/app.jar | grep ClassName."
        ]
      },
      {
        heading: 'Runtime classpath and module issues (JPMS)',
        blocks: [
          "With Java modules (module-info.java), a class might be in a module not required by the current module — resolution fails at runtime with NoClassDefFoundError/IllegalAccessError.",
          "For non-modular apps, System.getProperty(\"java.class.path\") prints the classpath; in a running process, `jcmd <pid> VM.system_properties | grep java.class.path` shows it. Compare with where the class actually is."
        ]
      }
    ],
    searchKeywords: ["java noclassdeffounderror", "java lang noclassdeffounderror", "fix noclassdeffounderror", "noclassdeffounderror classpath", "java class missing runtime"]
  },
  {
    slug: 'java-sql-sqlexception-access-denied',
    title: "Fix Java: java.sql.SQLException: Access denied for user",
    exactMessage: `java.sql.SQLException: Access denied for user 'app'@'localhost' (using password: YES)`,
    metaTitle: "Fix Java SQLException: Access Denied for User",
    metaDescription: "Fix java.sql.SQLException 'Access denied for user'. Check DB credentials, grant privileges for the right host, verify TLS/SSL options and connection pool config.",
    shortAnswer: "Java 'Access denied for user' is a MySQL/MariaDB authentication error — the username, password, or host grant is wrong. Fix by verifying the credentials in application.properties/env, granting privileges for the correct host (user@localhost vs user@%), and checking that the JDBC URL points at the intended database host.",
    cause: "The MySQL server rejected the credentials from the JDBC connection. Causes: wrong password (env not set, typo), the user is granted only for host localhost while connecting from the app container via TCP (which appears as a different host), MySQL 8 caching_sha2_password auth not supported by an old Connector/J, or a different MySQL instance (Docker vs host, dev vs prod) than the one where the user exists.",
    badCode: `// Wrong 1: wrong password in application.properties
spring.datasource.url=jdbc:mysql://db:3306/app
spring.datasource.username=app
spring.datasource.password=changeme  // typo / outdated

// Wrong 2: user exists only for localhost, app connects via TCP
CREATE USER 'app'@'localhost' IDENTIFIED BY 'pw';
// app container connects from 172.18.0.5 -> host appears as 172.18.0.5
// 'app'@'localhost' does not match -> Access denied

// Wrong 3: MySQL 8 caching_sha2_password + old driver
// Connector/J 5.1 -> does not support caching_sha2_password
// use Connector/J 8.x or alter user to mysql_native_password

// Wrong 4: wrong host in JDBC URL
// jdbc:mysql://localhost:3306/app  (inside Docker -> the container itself)`,
    goodCode: `// Fix 1: verify credentials via env, not in source
// application.properties
// spring.datasource.url=\${DB_URL}
// spring.datasource.username=\${DB_USER}
// spring.datasource.password=\${DB_PASS}
// and set them in the container/host env

// Fix 2: grant privileges for the host the app connects from
// CREATE USER 'app'@'%' IDENTIFIED BY 'strong_pw';
// GRANT ALL PRIVILEGES ON app.* TO 'app'@'%';
// FLUSH PRIVILEGES;
// or narrow: 'app'@'172.18.0.%' for a docker subnet

// Fix 3: MySQL 8 auth plugin
// use mysql-connector-j 8.x (supports caching_sha2_password)
// or (legacy) alter user to mysql_native_password:
// ALTER USER 'app'@'%' IDENTIFIED WITH mysql_native_password BY 'strong_pw';

// Fix 4: correct JDBC URL for the environment
// docker-compose service name:
// jdbc:mysql://mysql:3306/app?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC

// Fix 5: test the credentials from inside the app container
// docker exec app sh -c 'mysql -h mysql -u app -p"$DB_PASS" app -e "SELECT 1"'

// Fix 6: log the JDBC URL (without password) at startup
// log.info("Connecting to {}", url.replaceAll("password=.*", "password=***"));`,
    steps: [
      "Read the error — it names the user and the host MySQL saw (e.g. 'app'@'localhost' or 'app'@'172.18.0.5')",
      "Verify credentials: the username/password from env/properties match what MySQL has",
      "Test the credentials manually: mysql -h <host> -P <port> -u <user> -p",
      "If the host in the error differs from the grant, add a grant for that host pattern: CREATE USER 'app'@'172.18.0.%' ...",
      "For MySQL 8, ensure Connector/J 8.x is used (caching_sha2_password support)",
      "In Docker, use the service name as host (mysql) not localhost — localhost is the container itself"
    ],
    faqs: [
      {q: "Why does 'app'@'localhost' fail when connecting from the app?", a: "MySQL grants are per user@host. If the app connects over TCP from another host/IP, MySQL sees that IP, not localhost. Create the user for the actual host (e.g. 'app'@'172.18.0.%') or for '%' (any host) with a strong password."},
      {q: "Does the JDBC URL need any extra params?", a: "For MySQL 8 with SSL, the URL may need useSSL=false and allowPublicKeyRetrieval=true (dev only). For production, configure TLS properly with serverCertificate and clientCertificate parameters."},
      {q: "What is caching_sha2_password?", a: "MySQL 8's default auth plugin. Older Connector/J (5.1) cannot authenticate with it and you get Access denied. Fix: upgrade to Connector/J 8.x or (legacy) switch the user to mysql_native_password."},
      {q: "How do I check the grant exists?", a: "As root: SELECT user, host, plugin FROM mysql.user; SHOW GRANTS FOR 'app'@'localhost'; Compare the host with what the error shows."},
      {q: "Why does it work locally but fail in Docker?", a: "localhost inside a container is the container itself. The DB is at the compose service name (mysql). Also Docker NAT may present the app's IP as 172.x — grant must cover it."}
    ],
    related: ['java-sqlexception-no-suitable-driver', 'java-nullpointerexception'],
    deepDive: [
      {
        heading: 'The user@host grant model',
        blocks: [
          "MySQL matches the connecting client by user AND host pattern. The error message names the host MySQL saw: 'app'@'172.18.0.5'. A grant for 'app'@'localhost' does not cover it.",
          "Inspect: SELECT user, host FROM mysql.user; SHOW GRANTS FOR 'app'@'172.18.0.5'; Use '%' for any host (careful with security) or the specific subnet (172.18.0.%)."
        ]
      },
      {
        heading: 'MySQL 8 auth plugins',
        blocks: [
          "MySQL 8 uses caching_sha2_password by default. Connector/J 8.x supports it; Connector/J 5.1 does not. Symptom: Access denied with a valid password on an old driver.",
          "Options: upgrade connector-j to 8.x (recommended). Or ALTER USER 'app'@'%' IDENTIFIED WITH mysql_native_password BY '...'; as a migration stopgap."
        ]
      },
      {
        heading: 'Docker: localhost vs service name',
        blocks: [
          "Inside a container, localhost is the container itself. In docker-compose, use the service name (mysql, db) as the host; Docker DNS resolves it to the MySQL container.",
          "If the app is on the host and MySQL is in a container, use 127.0.0.1 and ensure the port is published (-p 3306:3306). If MySQL is on the host and the app is in a container, use host.docker.internal (Docker Desktop) or the host IP."
        ]
      },
      {
        heading: 'Secure credentials: env, secrets, logging',
        blocks: [
          "Do not hardcode passwords in application.properties. Use \${DB_PASSWORD} from environment, Kubernetes Secret, Vault, or AWS Secrets Manager. Spring Boot supports spring.datasource.password=\${DB_PASSWORD}.",
          "Never log the JDBC URL with the password. If you log the URL, redact it: url.replaceAll(\"password=[^&]*\", \"password=***\"). Rotate credentials regularly."
        ]
      }
    ],
    searchKeywords: ["java sql exception access denied for user", "jdbc access denied mysql", "java mysql access denied", "spring boot database access denied", "jdbc connection access denied"]
  },
  {
    slug: 'java-lang-illegalstateexception',
    title: "Fix Java: java.lang.IllegalStateException",
    exactMessage: `Exception in thread "main" java.lang.IllegalStateException: Stream already closed`,
    metaTitle: "Fix Java IllegalStateException (Wrong State)",
    metaDescription: "Fix java.lang.IllegalStateException in Java. The object is in the wrong state for the called method. Check lifecycle (closed, initialized, subscribed) before calling.",
    shortAnswer: "Java IllegalStateException means a method was called at a time when the object's state did not allow it — the stream is already closed, the iterator not initialized, the component not started, or the builder is in an invalid step. Fix by checking state before calling (isClosed(), isInitialized()) or by fixing lifecycle ordering.",
    cause: "IllegalStateException is a runtime signal that the object is in the wrong state for the operation. Examples: calling write() on a closed stream, next() before hasNext()/initialization, calling start() twice on a Thread, using a Spring bean before context is ready, or a builder pattern method out of order. Java libraries (Optional.get on empty, Iterator.next past end, Stream after terminal op) throw it eagerly.",
    badCode: `// Wrong 1: writing to a closed stream
try (OutputStream out = new FileOutputStream("log.txt")) {
    out.write("line1".getBytes());
}
out.write("line2".getBytes()); // IllegalStateException: Stream closed

// Wrong 2: Iterator.next() without hasNext()
Iterator<String> it = list.iterator();
while (it.hasNext()) {
    if (it.next().equals("b")) {
        it.remove();
    }
}
it.next();  // IllegalStateException if past end (NoSuchElementException for some)

// Wrong 3: Spring bean used before context ready
@Autowired
private SomeBean someBean;   // used in a static/init block before Spring initializes

// Wrong 4: calling start() twice on a Thread
thread.start();
thread.start();   // IllegalThreadStateException

// Wrong 5: Optional.get() on empty
Optional<String> opt = Optional.empty();
String v = opt.get();   // NoSuchElementException (related)
// or StateException on some APIs`,
    goodCode: `// Fix 1: check state or restructure lifecycle
try (OutputStream out = new FileOutputStream("log.txt")) {
    out.write("line1".getBytes());
    out.write("line2".getBytes());   // write before close
}

// Fix 2: use hasNext() / for-each for iterators
for (String s : list) {
    if (s.equals("b")) {
        // use list.removeIf or iterator.remove inside the loop
    }
}

// Fix 3: Spring - initialize in @PostConstruct, not in field initializer
@Component
public class MyService {
    @Autowired
    private SomeBean someBean;

    @PostConstruct
    public void init() {
        // someBean is safe to use here
    }
}

// Fix 4: guard one-shot lifecycle methods
if (thread.getState() == Thread.State.NEW) {
    thread.start();
}

// Fix 5: Optional - orElse / orElseThrow instead of get
String v = opt.orElse("default");

// Fix 6: defensive check in your own APIs
public void write(byte[] data) {
    if (closed) throw new IllegalStateException("stream is closed");
    // ...
}`,
    steps: [
      "Read the message — it names the state problem (closed, already subscribed, not initialized)",
      "Find the object and check its lifecycle: was it closed, terminated, or never started?",
      "Add a state check before the call (isClosed(), isInitialized()) or reorder the calls",
      "For streams: do all writes before close — do not write after try-with-resources ended",
      "For iterators: always call hasNext() before next(); prefer enhanced for-loop",
      "For Spring beans: use @PostConstruct/ApplicationReadyEvent — not static initializers"
    ],
    faqs: [
      {q: "What is the difference between IllegalStateException and IllegalArgumentException?", a: "IllegalStateException: the object's state is wrong for the call. IllegalArgumentException: the argument value is invalid. Argument checks happen at entry; state checks happen at the time of the call based on lifecycle."},
      {q: "Why is my stream closed when I want to write?", a: "You called write() after try-with-resources closed it, or after explicit close(). Move writes inside the try block or reopen the stream. Do not reuse a closed stream."},
      {q: "Does Optional.get() throw IllegalStateException?", a: "Optional.get() throws NoSuchElementException (extends RuntimeException) when empty. Iterator.next() also throws NoSuchElementException. IllegalStateException is from stream/thread/builder state — different classes, similar fail-fast principle."},
      {q: "How do I know when a Spring bean is ready to use?", a: "Use @PostConstruct on the bean, implement ApplicationRunner/CommandLineRunner, or listen for ApplicationReadyEvent. Field initializers and static blocks run before Spring injects dependencies."},
      {q: "Should I catch IllegalStateException?", a: "Usually no — it indicates a programming error (wrong call order). Fix the lifecycle. Catch only in a top-level handler for logging or in specific libraries that document it as recoverable."}
    ],
    related: ['java-illegalargumentexception', 'java-util-nosuchelementexception'],
    deepDive: [
      {
        heading: 'State vs argument: IllegalState vs IllegalArgument',
        blocks: [
          "Both are unchecked RuntimeExceptions, but the semantics differ. IllegalArgumentException: the value passed is wrong (e.g. negative page size). IllegalStateException: the object is in a state where the call does not make sense (stream closed, thread already started).",
          "Use IAE for input validation at the boundary, ISE for lifecycle guards in your own APIs: `if (closed) throw new IllegalStateException(\"already closed\")`. Both are caught by the same @ControllerAdvice unless you map differently."
        ]
      },
      {
        heading: 'Streams and close: the write-after-close bug',
        blocks: [
          "try-with-resources closes the stream at the end of the block. Any write after the block throws IllegalStateException: Stream closed (or IOException: Stream closed depending on the stream).",
          "BufferedOutputStream wraps the underlying stream — closing the wrapper closes the underlying. Do not keep a reference and write later. If you need multiple writes across time, keep the stream open for the duration."
        ]
      },
      {
        heading: 'Spring lifecycle: @PostConstruct and events',
        blocks: [
          "Field injection happens after constructor. A field initializer or static block runs before Spring is ready — @Autowired fields are null. Calling methods that need those fields throws NPE or ISE.",
          "Use @PostConstruct (after injection, before the app serves requests) or ApplicationReadyEvent listener (after the context is fully started). For background startup work, ApplicationRunner is a clean entry point."
        ]
      },
      {
        heading: 'Iterators, threads, and one-shot objects',
        blocks: [
          "Thread: start() can only be called once. Calling start() on a running or terminated thread throws IllegalThreadStateException. Check getState() == Thread.State.NEW.",
          "Iterator: next() without hasNext() past the end throws NoSuchElementException (not ISE). Some libraries (building a Java Stream) throw IllegalStateException on second terminal operation — use list/collect and reuse the list, not the stream."
        ]
      }
    ],
    searchKeywords: ["java illegalstateexception", "java lang illegalstateexception", "fix illegalstateexception", "stream already closed java", "java wrong state exception"]
  },
  {
    slug: 'java-util-nosuchelementexception',
    title: "Fix Java: java.util.NoSuchElementException",
    exactMessage: `Exception in thread "main" java.util.NoSuchElementException`,
    metaTitle: "Fix Java NoSuchElementException (Iterator/Optional)",
    metaDescription: "Fix java.util.NoSuchElementException in Java. Check hasNext() before next(), use Optional.orElse and handle empty stream results with orElseThrow.",
    shortAnswer: "Java NoSuchElementException means you asked for an element that does not exist — Iterator.next() called past the end, Scanner.next() with no more input, Optional.get() on empty, or Enumeration.nextElement() when empty. Fix by checking hasNext(), using Optional.orElse/orElseThrow, or guarding the source collection for emptiness.",
    cause: "NoSuchElementException is thrown by element-returning APIs when no element remains: Iterator.next() without hasNext() (or after hasNext() returned false), Scanner.nextX() when the input is exhausted, Optional.get() when the Optional is empty, StringTokenizer.nextToken() with no tokens, and Stream.findFirst().get() on empty. It means the code assumed an element exists but the data source is exhausted.",
    badCode: `// Wrong 1: Iterator.next() past the end
Iterator<String> it = list.iterator();
while (true) {
    System.out.println(it.next());   // throws at end of list
}

// Wrong 2: Scanner.next() without input check
Scanner sc = new Scanner(System.in);
String line = sc.next();   // NoSuchElementException if no input

// Wrong 3: Optional.get() on empty
Optional<User> user = repository.findById(id);
String name = user.get().getName();   // NoSuchElementException if empty

// Wrong 4: findFirst().get() on empty stream
list.stream().filter(x -> x > 100).findFirst().get();

// Wrong 5: StringTokenizer.nextToken past last token
StringTokenizer st = new StringTokenizer("a,b,c", ",");
while (st.hasMoreTokens()) {
    System.out.println(st.nextToken());
}
System.out.println(st.nextToken());   // NoSuchElementException`,
    goodCode: `// Fix 1: always check hasNext() before next()
Iterator<String> it = list.iterator();
while (it.hasNext()) {
    System.out.println(it.next());
}

// Fix 2: guard Scanner input
if (sc.hasNext()) {
    String token = sc.next();
} else {
    // handle end of input
}

// Fix 3: Optional.orElse / orElseThrow
String name = repository.findById(id)
    .map(User::getName)
    .orElse("Guest");

// or fail with a specific exception
User user = repository.findById(id)
    .orElseThrow(() -> new UserNotFoundException(id));

// Fix 4: stream - orElse instead of get
int firstBig = list.stream()
    .filter(x -> x > 100)
    .findFirst()
    .orElse(-1);

// Fix 5: check before consuming
if (list.isEmpty()) {
    return Collections.emptyList();
}
String first = list.get(0);

// Fix 6: for-each is always safe (no direct next())
for (String s : list) {
    System.out.println(s);
}`,
    steps: [
      "Read the stack trace — it points to next(), get(), or nextToken() on an empty source",
      "Find the source (Iterator, Scanner, Optional, Stream, Enumeration) and check emptiness",
      "For Iterator: always use hasNext() before next(); prefer for-each loop",
      "For Optional: use orElse/orElseThrow instead of get()",
      "For Stream: use findFirst().orElse(...) / findAny().orElseThrow(...)",
      "For Scanner: check hasNext()/hasNextLine() before reading"
    ],
    faqs: [
      {q: "What is the difference between NoSuchElementException and IllegalStateException?", a: "NoSuchElementException: no element remains in the source (iterator past end, Optional empty). IllegalStateException: object state does not allow the operation (stream already closed). Different classes, both fail-fast."},
      {q: "Why is Optional.get() bad?", a: "get() throws NoSuchElementException on empty without a helpful message. Use orElse(value), orElseGet(supplier), or orElseThrow(() -> new YourException(\"context\")) to make the intent explicit."},
      {q: "How do I avoid it with Scanner?", a: "Use sc.hasNext()/hasNextLine() before sc.next()/nextLine(). Or read until null from BufferedReader: String line; while ((line = br.readLine()) != null) { ... }."},
      {q: "Is NoSuchElementException checked?", a: "No — unchecked RuntimeException. It does not need to be declared or caught, but catching it usually indicates a logic bug (missing emptiness check)."},
      {q: "How do I check if a collection is empty before using an iterator?", a: "list.isEmpty() / collection.size() == 0. For maps, map.isEmpty(). For arrays, arr.length == 0. Guard at the boundary before iterating or indexing."}
    ],
    related: ['java-lang-illegalstateexception', 'java-arrayindexoutofboundsexception'],
    deepDive: [
      {
        heading: 'Iterator vs for-each vs stream',
        blocks: [
          "Manual Iterator requires hasNext() before every next(). The enhanced for-loop calls hasNext() internally — using for-each eliminates the past-the-end risk entirely.",
          "Stream.findFirst() returns Optional — use orElse(...) instead of get(). Same for findAny(). For max()/min() (Optional) use orElseThrow(() -> new IllegalStateException(\"empty\"))."
        ]
      },
      {
        heading: 'Optional: get vs orElse vs orElseThrow',
        blocks: [
          "Optional.get() is the anti-pattern — it hides emptiness until runtime. `orElse(default)` returns a default. `orElseThrow(() -> new SpecificException(\"id=\" + id))` fails with context.",
          "For a repository lookup: `repository.findById(id).orElseThrow(() -> new NotFoundException(\"user \" + id))`. Clearer than `if (!opt.isPresent()) throw ...`."
        ]
      },
      {
        heading: 'Scanner and input exhaustion',
        blocks: [
          "Scanner.hasNext() returns false when no more tokens exist. Reading with next() without check throws NoSuchElementException. For lines, hasNextLine()/nextLine().",
          "When reading from a file, the loop is `while (sc.hasNextLine()) { String line = sc.nextLine(); ... }`. When reading from System.in in an interactive app, check hasNextX before nextX."
        ]
      },
      {
        heading: 'Enumeration and legacy APIs',
        blocks: [
          "Enumeration.nextElement() also throws NoSuchElementException past end. Same rule: while (e.hasMoreElements()) { e.nextElement(); }.",
          "StringTokenizer.nextToken() throws when no tokens remain (hasMoreTokens() returns false). Consider String.split or a stream for modern code — they throw specific errors or return arrays/empty collections."
        ]
      }
    ],
    searchKeywords: ["java nosuchelementexception", "java util nosuchelementexception", "fix nosuchelementexception", "iterator next exception java", "optional get empty java"]
  }



];
