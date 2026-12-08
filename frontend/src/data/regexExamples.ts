export interface RegexExample {
  slug: string;
  title: string;
  pattern: string;
  metaTitle: string;
  metaDescription: string;
  shortAnswer: string;
  explanation: string;
  goodCode: string;
  badCode: string;
  faqs: { q: string; a: string }[];
  related: string[];
  searchKeywords: string[];
}

export const regexExamples: RegexExample[] = [
  {
    slug: 'email-validation',
    title: "Email Validation Regex (JavaScript & Python)",
    pattern: `^[A-Za-z0-9_%+-]+(?:\\.[A-Za-z0-9_%+-]+)*@(?:[A-Za-z0-9-]+\\.)+[A-Za-z]{2,}$`,
    metaTitle: "Email Validation Regex — JavaScript, Python, PHP",
    metaDescription: "The best regex for email validation. Works in JavaScript, Python, PHP, and HTML5. Includes code examples and explanation.",
    shortAnswer: "This regex validates standard email addresses. It ensures there is text before and after the @ symbol, and requires a valid domain extension (like .com or .org).",
    explanation: "The pattern breaks down into three parts: ^[a-zA-Z0-9._%+-]+ matches the username (allowing letters, numbers, dots, etc.), @[a-zA-Z0-9.-]+ matches the domain name, and \\.[a-zA-Z]{2,}$ ensures a valid TLD (Top Level Domain) of at least 2 letters.",
    goodCode: `// JavaScript\nconst emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$/;\nconsole.log(emailRegex.test("test@example.com")); // true\n\n# Python\nimport re\npattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$"\nprint(bool(re.match(pattern, "test@example.com"))) # True`,
    badCode: `// BAD: This allows invalid emails like "test@.com" or "test@com"\nconst badRegex = /.+@.+/;`,
    faqs: [
      { q: "Is this regex 100% accurate for all emails?", a: "No regex is 100% perfect for every edge case of RFC 5322. However, this pattern covers 99.9% of real-world email addresses and is used by most websites." },
      { q: "Why not just use HTML5 type='email'?", a: "HTML5 validation is great for frontend, but you STILL need regex on the backend (Python/PHP/Node) to prevent malicious bypasses." }
    ],
    related: ['password-validation', 'username-validation'],
    searchKeywords: ["regex for email", "email validation regex javascript", "email regex python", "regex email address"]
  },
  {
    slug: 'password-validation',
    title: "Password Validation Regex - Free Pattern & Tester",
    pattern: `^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$`,
    metaTitle: "Password Validation Regex - Minimum 8 chars, 1 Uppercase",
    metaDescription: "Regex for strong password validation. Requires 8+ characters, uppercase, lowercase, number, and special character. Works in JS, Python, PHP.",
    shortAnswer: "This regex enforces a strong password policy: at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character.",
    explanation: "It uses lookaheads: (?=.*[a-z]) checks for a lowercase, (?=.*[A-Z]) for uppercase, (?=.*\\d) for a number, and (?=.*[@$!%*?&]) for a special character. The [A-Za-z\\d@$!%*?&]{8,} ensures the password is at least 8 characters long and only contains allowed characters.",
    goodCode: `// JavaScript\nconst passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$/;\nconsole.log(passwordRegex.test("Passw0rd!")); // true`,
    badCode: `// BAD: Allows "password" or "12345678"\nconst badRegex = /^.{8,}$/;`,
    faqs: [
      { q: "Why use lookaheads?", a: "Lookaheads allow us to check for the presence of multiple character types anywhere in the string, without consuming characters." },
      { q: "How do I change the minimum length to 12?", a: "Change the {8,} at the end of the regex to {12,}." }
    ],
    related: ['email-validation', 'username-validation'],
    searchKeywords: ["regex for password", "strong password regex", "password validation regex", "regex password uppercase"]
  },
  {
    slug: 'phone-number-us',
    title: "US Phone Number Regex (10 Digits)",
    pattern: `^(?:\\([2-9]\\d{2}\\)\\s?|[2-9]\\d{2}[-.\\s]?)[2-9]\\d{2}[-.\\s]?\\d{4}$`,
    metaTitle: "US Phone Number Regex — Accepts (555) 123-4567",
    metaDescription: "Regex for US phone numbers. Supports formats like 555-123-4567, (555) 123-4567, and 5551234567.",
    shortAnswer: "This regex matches standard 10-digit US phone numbers. It allows optional parentheses around the area code, and optional dashes, dots, or spaces as separators.",
    explanation: "It breaks down into 3 groups: \\\\(?([0-9]{3})\\\\)? matches the area code with optional parentheses. [-. ]? allows an optional separator (dash, dot, or space). It repeats this for the next 3 digits and the final 4 digits.",
    goodCode: `// JavaScript\nconst usPhoneRegex = /^\\(?([0-9]{3})\\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;\nconsole.log(usPhoneRegex.test("(555) 123-4567")); // true\nconsole.log(usPhoneRegex.test("555.123.4567")); // true`,
    badCode: `// BAD: Only accepts 555-123-4567 format\nconst badRegex = /^\\d{3}-\\d{3}-\\d{4}$/;`,
    faqs: [
      { q: "Does this handle country codes?", a: "No. This is specifically for 10-digit US/Canada numbers. If you need +1, you must add (\\+?1[-. ]?)? to the start." },
      { q: "What about Indian phone numbers?", a: "Indian numbers are 10 digits but start with 6-9. The regex would be ^[6-9]\\d{9}$." }
    ],
    related: ['phone-number-international', 'email-validation'],
    searchKeywords: ["us phone number regex", "regex phone number", "phone validation regex", "regex for phone"]
  },
  {
    slug: 'url-validation',
    title: "URL / Website Validation Regex (HTTP & HTTPS)",
    pattern: `^(https?:\\/\\/)?([\\da-z\\.-]+)\\.([a-z\\.]{2,6})([\\/\\w \\.-]*)*\\/?$`,
    metaTitle: "URL Validation Regex — HTTP, HTTPS, and Domains",
    metaDescription: "Regex to validate URLs and website addresses. Supports http, https, and optional www.",
    shortAnswer: "This regex validates HTTP and HTTPS URLs. It ensures the URL starts with a protocol (optional), has a valid domain name, and allows subdirectories.",
    explanation: "^(https?:\\/\\/)? optionally matches 'http://' or 'https://'. ([\\da-z\\.-]+) matches the domain name. \\.([a-z\\.]{2,6}) ensures a valid TLD. The rest allows for paths and query strings.",
    goodCode: `// JavaScript\nconst urlRegex = /^(https?:\\/\\/)?([\\da-z\\.-]+)\\.([a-z\\.]{2,6})([\\/\\w \\.-]*)*\\/?$/;\nconsole.log(urlRegex.test("https://www.example.com/path")); // true`,
    badCode: `// BAD: Rejects URLs without http://\nconst badRegex = /^https?:\\/\\//;`,
    faqs: [
      { q: "Does this require http:// or https://?", a: "No, the (https?:\\/\\/)? part is optional. It will match 'example.com' as well as 'https://example.com'." },
      { q: "Does it validate IP addresses?", a: "No, this is for domain names. If you need to validate IPs, use a dedicated IPv4 regex." }
    ],
    related: ['email-validation', 'username-validation'],
    searchKeywords: ["url validation regex", "regex for url", "website regex", "regex http https"]
  },
  {
    slug: 'username-validation',
    title: "Username Validation Regex (Alphanumeric + Underscore)",
    pattern: `^[a-zA-Z0-9_]{3,16}$`,
    metaTitle: "Username Regex — Letters, Numbers, Underscore",
    metaDescription: "Regex for username validation. Allows 3 to 16 characters, only letters, numbers, and underscores. No spaces.",
    shortAnswer: "This regex ensures a username is between 3 and 16 characters long, and only contains letters (a-z, A-Z), numbers (0-9), and underscores (_).",
    explanation: "The ^[a-zA-Z0-9_] part defines the allowed characters. The {3,16} defines the length constraints. The $ ensures the entire string matches.",
    goodCode: `// JavaScript\nconst usernameRegex = /^[a-zA-Z0-9_]{3,16}$/;\nconsole.log(usernameRegex.test("samrat_dev")); // true\nconsole.log(usernameRegex.test("sam rat")); // false (contains space)`,
    badCode: `// BAD: Allows spaces and special characters\nconst badRegex = /^.{3,16}$/;`,
    faqs: [
      { q: "How do I allow dots (.) as well?", a: "Add a dot inside the brackets: /^[a-zA-Z0-9_.]{3,16}$/." },
      { q: "How do I prevent usernames from starting with a number?", a: "Change the first bracket to require a letter: /^[a-zA-Z][a-zA-Z0-9_]{2,15}$/." }
    ],
    related: ['password-validation', 'email-validation'],
    searchKeywords: ["username regex", "regex for username", "alphanumeric regex", "username validation"]
  },
  {
    slug: 'date-format-yyyy-mm-dd',
    title: "Date Format Regex (YYYY-MM-DD)",
    pattern: `^\\d{4}-\\d{2}-\\d{2}$`,
    metaTitle: "Date Regex YYYY-MM-DD — ISO 8601 Format",
    metaDescription: "Regex to validate dates in YYYY-MM-DD format (ISO 8601). Includes JavaScript and Python examples.",
    shortAnswer: "This regex validates the structure of a date in YYYY-MM-DD format. It checks for 4 digits, a dash, 2 digits, a dash, and 2 digits.",
    explanation: "\\d{4} matches the year. - matches the dash. \\d{2} matches the month and day. Note: This only validates the format, not the actual calendar validity (e.g., it will match 2026-99-99).",
    goodCode: `// JavaScript\nconst dateRegex = /^\\d{4}-\\d{2}-\\d{2}$/;\nconsole.log(dateRegex.test("2026-11-14")); // true`,
    badCode: `// BAD: Accepts invalid formats like 14-11-2026\nconst badRegex = /^\\d{2}-\\d{2}-\\d{4}$/;`,
    faqs: [
      { q: "Does this regex check if the date actually exists?", a: "No. Regex only validates format. To check if '2026-02-30' is a real date, you must use a Date library (like date-fns or Python's datetime)." },
      { q: "How do I allow DD/MM/YYYY?", a: "Swap the groups: /^\\d{2}\\/\\d{2}\\/\\d{4}$/" }
    ],
    related: ['email-validation', 'url-validation'],
    searchKeywords: ["date regex", "regex for date", "yyyy-mm-dd regex", "date validation regex"]
  },
  {
    slug: 'ipv4-address',
    title: "IPv4 Address Regex",
    pattern: `^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$`,
    metaTitle: "IPv4 Regex — Match Valid IP Addresses (0.0.0.0 to 255.255.255.255)",
    metaDescription: "Regex for IPv4 addresses. Ensures each octet is between 0 and 255. Works in all languages.",
    shortAnswer: "This regex validates IPv4 addresses. It ensures that each of the four numbers is between 0 and 255, separated by dots.",
    explanation: "The pattern repeats 4 times, separated by dots. (?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?) matches numbers from 250-255, 200-249, and 0-199 respectively.",
    goodCode: `// JavaScript\nconst ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;\nconsole.log(ipv4Regex.test("192.168.1.1")); // true\nconsole.log(ipv4Regex.test("999.1.1.1")); // false`,
    badCode: `// BAD: Matches 999.999.999.999\nconst badRegex = /^\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}$/;`,
    faqs: [
      { q: "Does this validate IPv6?", a: "No. IPv6 uses hexadecimal and colons (e.g., 2001:0db8:85a3::8a2e:0370:7334). It requires a completely different regex." }
    ],
    related: ['url-validation', 'email-validation'],
    searchKeywords: ["ipv4 regex", "ip address regex", "regex for ip", "validate ipv4"]
  },
  {
    slug: 'html-tag-stripper',
    title: "Remove HTML Tags Regex",
    pattern: `<[^>]*>`,
    metaTitle: "Regex to Remove HTML Tags from String",
    metaDescription: "Regex pattern to strip HTML tags from a string. Useful for plain text extraction in JavaScript, Python, and PHP.",
    shortAnswer: "This simple regex matches any HTML tag, allowing you to replace it with an empty string to extract plain text.",
    explanation: "< matches the opening bracket. [^>]* matches any character that is NOT a closing bracket. > matches the closing bracket. This effectively grabs <div>, <p class='x'>, <br/>, etc.",
    goodCode: `// JavaScript\nconst html = "<p>Hello <b>World</b></p>";\nconst text = html.replace(/<[^>]*>/g, "");\nconsole.log(text); // "Hello World"`,
    badCode: `// BAD: Misses tags with line breaks\nconst badRegex = /<.*>/;`,
    faqs: [
      { q: "Is it safe to use this for security (XSS prevention)?", a: "NO. Never use regex to sanitize HTML for security. Use a dedicated library like DOMPurify. This is only for simple text extraction." }
    ],
    related: ['email-validation', 'url-validation'],
    searchKeywords: ["regex remove html tags", "strip html tags regex", "html tag regex", "regex replace html"]
  },
  {
    slug: 'whitespace-removal',
    title: "Remove All Whitespace Regex",
    pattern: `\\s+`,
    metaTitle: "Regex to Remove Spaces and Whitespace",
    metaDescription: "Regex pattern to remove all whitespace (spaces, tabs, newlines) from a string.",
    shortAnswer: "This regex matches one or more whitespace characters. Replacing it with an empty string removes all spaces from the text.",
    explanation: "\\s matches any whitespace character (space, tab, newline). The + makes it match consecutive whitespaces together, which is more efficient than replacing them one by one.",
    goodCode: `// JavaScript\nconst str = "Hello   World!\\n";\nconst clean = str.replace(/\\s+/g, "");\nconsole.log(clean); // "HelloWorld!"`,
    badCode: `// BAD: Only removes standard spaces, leaves tabs and newlines\nconst badRegex = / /g;`,
    faqs: [
      { q: "How do I remove only spaces, but keep newlines?", a: "Use /[ \\t]+/g instead of \\s+, or replace spaces specifically: / +/g." }
    ],
    related: ['html-tag-stripper', 'username-validation'],
    searchKeywords: ["remove whitespace regex", "regex remove spaces", "strip spaces javascript", "regex replace space"]
  },
  {
    slug: 'hex-color-code',
    title: "Hex Color Code Regex (CSS)",
    pattern: `^#?([a-fA-F0-9]{6}|[a-fA-F0-9]{3})$`,
    metaTitle: "Hex Color Regex — Match #FFFFFF or #FFF",
    metaDescription: "Regex for validating hex color codes. Supports 3-digit and 6-digit formats with optional hash.",
    shortAnswer: "This regex matches standard CSS hex color codes. It allows an optional # symbol, followed by either 6 hex characters or 3 shorthand hex characters.",
    explanation: "^#? matches an optional hash. ([a-fA-F0-9]{6}|[a-fA-F0-9]{3}) matches either 6 characters or 3 characters. The $ ensures the entire string is just the color code.",
    goodCode: `// JavaScript\nconst hexRegex = /^#?([a-fA-F0-9]{6}|[a-fA-F0-9]{3})$/;\nconsole.log(hexRegex.test("#ffffff")); // true\nconsole.log(hexRegex.test("000")); // true\nconsole.log(hexRegex.test("#gggggg")); // false`,
    badCode: `// BAD: Doesn't allow 3-digit shorthand colors like #fff\nconst badRegex = /^#[a-fA-F0-9]{6}$/;`,
    faqs: [
      { q: "Does this handle RGBA?", a: "No, RGBA uses a different format like rgba(255, 255, 255, 0.5). This regex is only for hex codes." }
    ],
    related: ['html-tag-stripper', 'email-validation'],
    searchKeywords: ["hex color regex", "color code regex", "regex hex", "validate hex color"]
  },

  {
    slug: 'indian-mobile-number',
    title: "Regex for Indian Mobile Number (+91, 10 Digits)",
    pattern: `^(?:(?:\\+|00)?91[\\s-]?|0)?[6-9]\\d{9}$`,
    metaTitle: "Indian Mobile Number Regex: Validate +91 and 10 Digits",
    metaDescription: "Working regex to validate Indian mobile numbers with or without +91 or 0. Examples in JavaScript, Python and PHP, with edge cases.",
    shortAnswer: "This regex validates standard 10-digit Indian mobile numbers. It allows an optional +91 or 0 prefix and ensures the number starts with 6, 7, 8, or 9.",
    explanation: "^(\\+91[\\-\\s]?)? optionally matches +91 or 91 with an optional space/dash. [0]? matches an optional leading zero. [6789] ensures the number starts with a valid digit (6-9), and \\d{9} matches the remaining 9 digits.",
    goodCode: `// JavaScript\nconst inMobileRegex = /^(\\+91[\\-\\s]?)?[0]?(91)?[6789]\\d{9}$/;\nconsole.log(inMobileRegex.test("+91 9876543210")); // true\nconsole.log(inMobileRegex.test("09876543210")); // true`,
    badCode: `// BAD: Allows numbers starting with 1, 2, 3, 4, 5\nconst badRegex = /^\d{10}$/;`,
    faqs: [
      { q: "Does this validate only Indian numbers?", a: "Yes, because Indian mobile numbers always start with 6, 7, 8, or 9." },
      { q: "How to validate without +91?", a: "Remove the optional +91 part: `/^[6789]\d{9}$/`." }
    ],
    related: ['phone-number-us', 'email-validation'],
    searchKeywords: ["indian mobile number regex", "regex for indian phone number", "validate +91 number"]
  },
  {
    slug: 'pan-card-india',
    title: "Regex for PAN Card Number (India)",
    pattern: `^[A-Z]{5}[0-9]{4}[A-Z]{1}$`,
    metaTitle: "PAN Card Regex: Validate Indian PAN Number Format",
    metaDescription: "Regex to validate the format of an Indian PAN card number (AAAAA9999A). JavaScript and Python examples, and what a regex cannot verify.",
    shortAnswer: "This regex validates the standard 10-character PAN format: 5 uppercase letters, 4 digits, and 1 uppercase letter. It cannot verify if the PAN is actually registered.",
    explanation: "The first 5 characters are alphabets, followed by 4 numbers, and the last character is an alphabet. Example: ABCDE1234F.",
    goodCode: `// JavaScript\nconst panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;\nconsole.log(panRegex.test("ABCDE1234F")); // true`,
    badCode: `// BAD: Case insensitive but allows lowercase\nconst badRegex = /^[a-zA-Z]{5}[0-9]{4}[a-zA-Z]{1}$/;`,
    faqs: [
      { q: "Can regex verify if a PAN is real?", a: "No. Regex only checks the format. To verify a real PAN, you must use the Income Tax Department's API." },
      { q: "What is the 4th character in a PAN?", a: "The 4th character represents the type of holder (P for individual, C for company, etc.)." }
    ],
    related: ['gstin-india', 'indian-mobile-number'],
    searchKeywords: ["pan card regex", "indian pan validation", "regex for pan number"]
  },
  {
    slug: 'gstin-india',
    title: "Regex for GSTIN Number (India GST Validation)",
    pattern: `^\\d{2}[A-Z]{5}\\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$`,
    metaTitle: "GSTIN Regex: Validate the 15-Character GST Number Format",
    metaDescription: "Regex to check the format of a 15-character GSTIN. JavaScript and Python examples, and why a regex cannot confirm that a GSTIN is registered.",
    shortAnswer: "This regex validates the 15-character GSTIN format: 2 digits (state code), 10-character PAN, 1 entity code, 'Z' by default, and 1 checksum character.",
    explanation: "GSTIN is 15 characters long. First 2 digits are state code, next 10 are PAN, 13th is entity number, 14th is 'Z', and 15th is a checksum.",
    goodCode: `// JavaScript\nconst gstRegex = /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/;\nconsole.log(gstRegex.test("22AAAAA0000A1Z5")); // true`,
    badCode: `// BAD: Missing the 'Z' check\nconst badRegex = /^[0-9A-Z]{15}$/;`,
    faqs: [
      { q: "Does this validate the checksum?", a: "No. The 15th character is a checksum, but regex cannot calculate it. You need a custom algorithm to verify it." },
      { q: "What does 'Z' stand for in GSTIN?", a: "It is the default character for the 14th position as of now." }
    ],
    related: ['pan-card-india', 'ifsc-code-india'],
    searchKeywords: ["gstin regex", "gst number validation", "india gst regex"]
  },
  {
    slug: 'ifsc-code-india',
    title: "Regex for IFSC Code (Indian Bank Branch Code)",
    pattern: `^[A-Z]{4}0[A-Z0-9]{6}$`,
    metaTitle: "IFSC Code Regex: Validate Bank IFSC Format",
    metaDescription: "Regex to validate an IFSC code: four letters, a zero, then six characters. JavaScript and Python examples with test cases.",
    shortAnswer: "This regex validates the 11-character IFSC code. It starts with 4 letters (bank code), followed by a '0', and then 6 alphanumeric characters (branch code).",
    explanation: "Example: SBIN0001234. SBIN is the bank, 0 is a constant, and 001234 is the branch code.",
    goodCode: `// JavaScript\nconst ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;\nconsole.log(ifscRegex.test("SBIN0001234")); // true`,
    badCode: `// BAD: Doesn't check the 5th character (must be 0)\nconst badRegex = /^[A-Z]{4}[A-Z0-9]{7}$/;`,
    faqs: [
      { q: "What is the 5th character in IFSC?", a: "It is always a zero (0), reserved for future use." },
      { q: "Does this verify if the bank branch exists?", a: "No. You need to check the RBI database for that." }
    ],
    related: ['pan-card-india', 'gstin-india'],
    searchKeywords: ["ifsc code regex", "ifsc validation", "regex for bank ifsc"]
  },
  {
    slug: 'pin-code-india',
    title: "Regex for Indian PIN Code (6 Digits)",
    pattern: `^[1-9][0-9]{5}$`,
    metaTitle: "Indian PIN Code Regex: Validate 6-Digit Postal Codes",
    metaDescription: "Regex to validate Indian PIN codes: six digits, not starting with zero. JavaScript and Python examples and edge cases.",
    shortAnswer: "This regex validates Indian PIN codes. It ensures the code is exactly 6 digits long and does not start with 0.",
    explanation: "Indian PIN codes are 6 digits. The first digit represents the region (1-9). The number 0 is not used as the first digit.",
    goodCode: `// JavaScript\nconst pinRegex = /^[1-9][0-9]{5}$/;\nconsole.log(pinRegex.test("302001")); // true\nconsole.log(pinRegex.test("012345")); // false`,
    badCode: `// BAD: Allows invalid codes starting with 0\nconst badRegex = /^\d{6}$/;`,
    faqs: [
      { q: "Can a PIN code start with 0?", a: "No, the first digit is always 1-9." },
      { q: "What is the length of an Indian PIN code?", a: "Exactly 6 digits." }
    ],
    related: ['indian-mobile-number', 'ifsc-code-india'],
    searchKeywords: ["pin code regex", "indian pin code validation", "postal code regex india"]
  },
  {
    slug: 'phone-number-us',
    title: "Regex for Phone Number Validation (US and International)",
    pattern: `^\+?[1-9]\d{1,14}$`,
    metaTitle: "Phone Number Regex: Validate US and International Formats",
    metaDescription: "Working phone number regex for US, international (E.164) and common formats, with JavaScript and Python examples and the limits of regex validation.",
    shortAnswer: "This is the E.164 international phone number format. It allows an optional + sign followed by 1 to 15 digits. The first digit cannot be 0.",
    explanation: "E.164 is the international standard. It allows up to 15 digits. This regex is broad and validates international numbers, but does not check US formatting (like dashes).",
    goodCode: `// JavaScript (E.164 format)\nconst phoneRegex = /^\+?[1-9]\d{1,14}$/;\nconsole.log(phoneRegex.test("+14155552671")); // true\nconsole.log(phoneRegex.test("14155552671")); // true`,
    badCode: `// BAD: Too strict for international numbers\nconst badRegex = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;`,
    faqs: [
      { q: "What is E.164 format?", a: "It is the international standard for phone numbers, starting with + and country code." },
      { q: "How do I validate US numbers specifically?", a: "Use a specific regex like `^\+1?[2-9]\d{2}[2-9]\d{2}\d{4}$`." }
    ],
    related: ['indian-mobile-number', 'digits-only'],
    searchKeywords: ["phone number regex", "international phone regex", "us phone regex"]
  },
  {
    slug: 'digits-only',
    title: "Regex for Digits Only (Numbers Only Pattern)",
    pattern: `^\\d+$`,
    metaTitle: "Regex for Digits Only: ^\d+$ and Useful Variants",
    metaDescription: "Regex to match digits only. See variants for decimals, negative numbers, fixed length and empty input in JavaScript and Python.",
    shortAnswer: "This regex matches strings that contain only digits (0-9) and nothing else. It requires at least one digit.",
    explanation: "^ asserts the start, \\d+ matches one or more digits, and $ asserts the end. It will not match empty strings.",
    goodCode: `// JavaScript\nconst digitsRegex = /^\d+$/;\nconsole.log(digitsRegex.test("12345")); // true\nconsole.log(digitsRegex.test("123.45")); // false`,
    badCode: `// BAD: Matches empty string too\nconst badRegex = /^\d*$/;`,
    faqs: [
      { q: "How do I allow decimals?", a: "Use `^\\d+(\\.\\d+)?$`." },
      { q: "How do I allow negative numbers?", a: "Use `^-?\\d+$`." }
    ],
    related: ['phone-number-us', 'date-format-yyyy-mm-dd'],
    searchKeywords: ["digits only regex", "numbers only regex", "regex for integer"]
  },
  {
    slug: 'date-format-dd-mm-yyyy',
    title: "Regex for Date Format dd/mm/yyyy",
    pattern: `^(0[1-9]|[12][0-9]|3[01])\\/(0[1-9]|1[0-2])\\/\\d{4}$`,
    metaTitle: "Regex for dd/mm/yyyy Date Format (with Examples)",
    metaDescription: "Regex to validate dd/mm/yyyy dates with JavaScript and Python examples. Learn why a regex alone can't catch invalid dates like 31/02/2024.",
    shortAnswer: "This regex validates the structure of a dd/mm/yyyy date. It ensures the day is 01-31, the month is 01-12, and the year is 4 digits.",
    explanation: "It uses groups to restrict the day (01-31) and month (01-12). However, it cannot check if the date actually exists (e.g., 31/02/2024 passes but is invalid).",
    goodCode: `// JavaScript\nconst dateRegex = /^(0[1-9]|[12][0-9]|3[01])\\/(0[1-9]|1[0-2])\\/\\d{4}$/;\nconsole.log(dateRegex.test("23/01/2027")); // true\nconsole.log(dateRegex.test("32/01/2027")); // false`,
    badCode: `// BAD: Accepts 99/99/9999\nconst badRegex = /^\d{2}\/\d{2}\/\d{4}$/;`,
    faqs: [
      { q: "Can this check for leap years?", a: "No. Regex cannot calculate leap years. You need a date library for that." },
      { q: "How to validate yyyy-mm-dd?", a: "Swap the groups: `^\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$`." }
    ],
    related: ['date-format-yyyy-mm-dd', 'digits-only'],
    searchKeywords: ["date regex dd/mm/yyyy", "regex for date format", "validate date regex"]
  },
  {
    slug: 'email-validation-python',
    title: "Email Validation Regex in Python (re Module Examples)",
    pattern: `^[A-Za-z0-9_%+-]+(?:\\.[A-Za-z0-9_%+-]+)*@(?:[A-Za-z0-9-]+\\.)+[A-Za-z]{2,}$`,
    metaTitle: "Python Email Regex: Validate Emails with the re Module",
    metaDescription: "Working Python regex to validate email addresses with the re module. Examples, edge cases and why you should still confirm by sending a verification email.",
    shortAnswer: "This is the standard email regex adapted for Python's `re` module. It validates the basic structure of an email address.",
    explanation: "Python's `re.match()` or `re.fullmatch()` can be used. `re.fullmatch()` is better as it ensures the entire string matches the pattern.",
    goodCode: `import re\n\npattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$"\nemail = "test@example.com"\n\nif re.fullmatch(pattern, email):\n    print("Valid Email")`,
    badCode: `import re\n\n# BAD: Uses re.match without checking full string\npattern = r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}"\nif re.match(pattern, "test@example.com garbage"):\n    print("Matched!") # This will match even with garbage at the end`,
    faqs: [
      { q: "What is the difference between re.match and re.fullmatch?", a: "re.match() only checks the beginning of the string. re.fullmatch() checks the entire string." },
      { q: "Is regex enough for email validation?", a: "No. Regex only checks the format. The only real validation is sending a verification email." }
    ],
    related: ['email-validation', 'digits-only'],
    searchKeywords: ["python email regex", "regex email validation python", "re module email"]
  }

];
