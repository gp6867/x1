import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import { promises as fs } from 'fs';
import path from 'path';
import { preview } from 'vite';

const ROUTE_MAP = {
  '/': '/home',
  '/home': '/home',
  '/pricing': '/pricing',
  '/blog': '/blog',
  '/blog/monsterx-vs-chatgpt-for-coding': '/blog/monsterx-vs-chatgpt-for-coding',
  '/blog/how-to-use-ai-for-python-debugging': '/blog/how-to-use-ai-for-python-debugging',
  '/blog/why-ai-needs-memory': '/blog/why-ai-needs-memory',
  '/blog/best-free-ai-tools-for-students': '/blog/best-free-ai-tools-for-students',
  '/blog/best-free-ai-tools-for-developers-2027': '/blog/best-free-ai-tools-for-developers-2027',
  '/blog/best-ai-tools-for-college-students-usa': '/blog/best-ai-tools-for-college-students-usa',
  '/blog/how-i-built-my-own-ai-coding-assistant': '/blog/how-i-built-my-own-ai-coding-assistant',
  '/tools/python-error-fixer': '/tools/python-error-fixer',
  '/tools/regex-generator': '/tools/regex-generator',
  '/tools/code-explainer': '/tools/code-explainer',
  '/python-errors': '/python-errors',
  '/python-errors/typeerror-can-only-concatenate-str-not-int-to-str': '/python-errors/typeerror-can-only-concatenate-str-not-int-to-str',
  '/python-errors/modulenotfounderror-no-module-named': '/python-errors/modulenotfounderror-no-module-named',
  '/python-errors/attributeerror-nonetype-object-has-no-attribute': '/python-errors/attributeerror-nonetype-object-has-no-attribute',
  '/python-errors/nameerror-name-is-not-defined': '/python-errors/nameerror-name-is-not-defined',
  '/python-errors/indentationerror-unexpected-indent': '/python-errors/indentationerror-unexpected-indent',
  '/python-errors/indexerror-list-index-out-of-range': '/python-errors/indexerror-list-index-out-of-range',
  '/python-errors/keyerror': '/python-errors/keyerror',
  '/python-errors/importerror-cannot-import-name': '/python-errors/importerror-cannot-import-name',
  '/python-errors/valueerror-too-many-values-to-unpack': '/python-errors/valueerror-too-many-values-to-unpack',
  '/python-errors/syntaxerror-invalid-syntax': '/python-errors/syntaxerror-invalid-syntax',
  '/python-errors/filenotfounderror-no-such-file-or-directory': '/python-errors/filenotfounderror-no-such-file-or-directory',
  '/python-errors/zerodivisionerror-division-by-zero': '/python-errors/zerodivisionerror-division-by-zero',
  '/python-errors/valueerror-not-enough-values-to-unpack': '/python-errors/valueerror-not-enough-values-to-unpack',
  '/python-errors/attributeerror-nonetype-object-has-no-attribute-group': '/python-errors/attributeerror-nonetype-object-has-no-attribute-group',
  '/js-errors/typeerror-cannot-read-properties-of-undefined': '/js-errors/typeerror-cannot-read-properties-of-undefined',
  '/js-errors/referenceerror-x-is-not-defined': '/js-errors/referenceerror-x-is-not-defined',
  '/js-errors/typeerror-x-is-not-a-function': '/js-errors/typeerror-x-is-not-a-function',
  '/js-errors/cannot-read-property-length-of-null': '/js-errors/cannot-read-property-length-of-null',
  '/js-errors/unexpected-token-in-json': '/js-errors/unexpected-token-in-json',
  '/js-errors/cors-policy-error': '/js-errors/cors-policy-error',
  '/js-errors/maximum-call-stack-size-exceeded': '/js-errors/maximum-call-stack-size-exceeded',
  '/js-errors/invalid-hook-call-react': '/js-errors/invalid-hook-call-react',
  '/compare/monsterx-vs-chatgpt': '/compare/monsterx-vs-chatgpt',
  '/alternatives/chatgpt': '/alternatives/chatgpt',
  '/guides/ai-coding-assistants': '/guides/ai-coding-assistants',
  '/fix/python-attributeerror': '/fix/python-attributeerror',
  '/fix/python-typeerror': '/fix/python-typeerror',
  '/fix/react-cannot-read-properties': '/fix/react-cannot-read-properties',
  '/fix/cors-error-express': '/fix/cors-error-express',
  '/fix/javascript-undefined-function': '/fix/javascript-undefined-function',
  '/about': '/about',
  '/contact': '/contact',
  '/privacy': '/privacy',
  '/terms': '/terms',

  '/regex-examples': '/regex-examples',
  '/regex-examples/email-validation': '/regex-examples/email-validation',
  '/regex-examples/password-validation': '/regex-examples/password-validation',
  '/regex-examples/phone-number-us': '/regex-examples/phone-number-us',
  '/regex-examples/url-validation': '/regex-examples/url-validation',
  '/regex-examples/username-validation': '/regex-examples/username-validation',
  '/regex-examples/date-format-yyyy-mm-dd': '/regex-examples/date-format-yyyy-mm-dd',
  '/regex-examples/ipv4-address': '/regex-examples/ipv4-address',
  '/regex-examples/html-tag-stripper': '/regex-examples/html-tag-stripper',
  '/regex-examples/whitespace-removal': '/regex-examples/whitespace-removal',
  '/regex-examples/hex-color-code': '/regex-examples/hex-color-code',
  '/js-errors/dom-exception-not-enough-arguments': '/js-errors/dom-exception-not-enough-arguments',
  '/regex-examples/email-validation-python': '/regex-examples/email-validation-python',
  '/python-errors/typeerror-nonetype-object-is-not-subscriptable': '/python-errors/typeerror-nonetype-object-is-not-subscriptable',
  '/python-errors/modulenotfounderror-no-module-named-pil': '/python-errors/modulenotfounderror-no-module-named-pil',
  '/python-errors/jsondecodeerror-expecting-value': '/python-errors/jsondecodeerror-expecting-value',
  '/js-errors/hydration-failed-initial-ui-mismatch': '/js-errors/hydration-failed-initial-ui-mismatch',
  '/js-errors/typeerror-failed-to-fetch': '/js-errors/typeerror-failed-to-fetch',
  '/python-errors/modulenotfounderror-no-module-named-numpy': '/python-errors/modulenotfounderror-no-module-named-numpy',
  '/js-errors/module-not-found-cant-resolve': '/js-errors/module-not-found-cant-resolve',
  '/js-errors/typeerror-cannot-set-properties-of-null': '/js-errors/typeerror-cannot-set-properties-of-null',
  '/python-errors/modulenotfounderror-no-module-named-requests': '/python-errors/modulenotfounderror-no-module-named-requests',
  '/regex-examples/gstin-india': '/regex-examples/gstin-india',
  '/regex-examples/pin-code-india': '/regex-examples/pin-code-india',
  '/regex-examples/pan-card-india': '/regex-examples/pan-card-india',
  '/python-errors/indexerror-list-assignment-index-out-of-range': '/python-errors/indexerror-list-assignment-index-out-of-range',
  '/js-errors/warning-each-child-unique-key-prop': '/js-errors/warning-each-child-unique-key-prop',
  '/regex-examples/date-format-dd-mm-yyyy': '/regex-examples/date-format-dd-mm-yyyy',
  '/python-errors/modulenotfounderror-no-module-named-torch': '/python-errors/modulenotfounderror-no-module-named-torch',
  '/js-errors/referenceerror-dollar-is-not-defined': '/js-errors/referenceerror-dollar-is-not-defined',
  '/js-errors/maximum-update-depth-exceeded': '/js-errors/maximum-update-depth-exceeded',
  '/python-errors/indexerror-string-index-out-of-range': '/python-errors/indexerror-string-index-out-of-range',
  '/js-errors/objects-are-not-valid-as-a-react-child': '/js-errors/objects-are-not-valid-as-a-react-child',
  '/js-errors/syntaxerror-unexpected-end-of-json-input': '/js-errors/syntaxerror-unexpected-end-of-json-input',
  '/python-errors/typeerror-unsupported-operand-int-and-str': '/python-errors/typeerror-unsupported-operand-int-and-str',
  '/python-errors/indexerror-tuple-index-out-of-range': '/python-errors/indexerror-tuple-index-out-of-range',
  '/python-errors/modulenotfounderror-no-module-named-pandas': '/python-errors/modulenotfounderror-no-module-named-pandas',
  '/python-errors/recursionerror-maximum-recursion-depth-exceeded': '/python-errors/recursionerror-maximum-recursion-depth-exceeded',
  '/python-errors/typeerror-list-indices-must-be-integers': '/python-errors/typeerror-list-indices-must-be-integers',
  '/python-errors/typeerror-unhashable-type-list': '/python-errors/typeerror-unhashable-type-list',
  '/python-errors/modulenotfounderror-no-module-named-cv2': '/python-errors/modulenotfounderror-no-module-named-cv2',
  '/python-errors/pip-externally-managed-environment': '/python-errors/pip-externally-managed-environment',
  '/python-errors/indexerror-single-positional-indexer-out-of-bounds': '/python-errors/indexerror-single-positional-indexer-out-of-bounds',
  '/regex-examples/indian-mobile-number': '/regex-examples/indian-mobile-number',
  '/python-errors/modulenotfounderror-no-module-named-tensorflow': '/python-errors/modulenotfounderror-no-module-named-tensorflow',
  '/regex-examples/digits-only': '/regex-examples/digits-only',
  '/python-errors/modulenotfounderror-no-module-named-yaml': '/python-errors/modulenotfounderror-no-module-named-yaml',
  '/python-errors/unicodedecodeerror-utf-8-codec-cant-decode-byte': '/python-errors/unicodedecodeerror-utf-8-codec-cant-decode-byte',
  '/python-errors/modulenotfounderror-no-module-named-sklearn': '/python-errors/modulenotfounderror-no-module-named-sklearn',
  '/python-errors/modulenotfounderror-no-module-named-bs4': '/python-errors/modulenotfounderror-no-module-named-bs4',
  '/regex-examples/ifsc-code-india': '/regex-examples/ifsc-code-india',
  '/blog/best-ai-coding-assistant-for-beginners-usa': '/blog/best-ai-coding-assistant-for-beginners-usa',
  '/blog/ai-code-review-tools-guide-2027': '/blog/ai-code-review-tools-guide-2027',
  '/blog/ai-coding-agents-guide-2027': '/blog/ai-coding-agents-guide-2027',
  '/blog/ai-powered-coding-assistant-guide-2027': '/blog/ai-powered-coding-assistant-guide-2027',
  '/blog/ai-for-python-developers-2027': '/blog/ai-for-python-developers-2027',
  '/blog/ai-for-react-developers-2027': '/blog/ai-for-react-developers-2027',
  '/blog/ai-sql-query-generator-guide-2027': '/blog/ai-sql-query-generator-guide-2027',
  '/blog/ai-code-documentation-generator-2027': '/blog/ai-code-documentation-generator-2027',
  '/blog/free-ai-code-generator-no-login-2027': '/blog/free-ai-code-generator-no-login-2027',
  '/blog/ai-prompt-engineering-for-coding-2027': '/blog/ai-prompt-engineering-for-coding-2027',
  '/blog/ai-for-java-developers-2027': '/blog/ai-for-java-developers-2027',
  '/blog/ai-for-flutter-developers-2027': '/blog/ai-for-flutter-developers-2027',
  '/blog/ai-for-devops-engineers-2027': '/blog/ai-for-devops-engineers-2027',
  '/blog/ai-unit-test-generator-2027': '/blog/ai-unit-test-generator-2027',
  '/blog/ai-for-secure-code-review-2027': '/blog/ai-for-secure-code-review-2027',
  '/blog/ai-bash-script-generator-2027': '/blog/ai-bash-script-generator-2027',
  '/blog/ai-graphql-schema-generator-2027': '/blog/ai-graphql-schema-generator-2027',
  '/blog/ai-for-nodejs-backend-developers-2027': '/blog/ai-for-nodejs-backend-developers-2027',
  '/blog/ai-for-data-science-pandas-2027': '/blog/ai-for-data-science-pandas-2027',
  '/blog/ai-legacy-code-modernization-2027': '/blog/ai-legacy-code-modernization-2027',
  '/sql-errors': '/sql-errors',
  '/sql-errors/mysql-error-1045-access-denied': '/sql-errors/mysql-error-1045-access-denied',
  '/sql-errors/postgresql-column-does-not-exist': '/sql-errors/postgresql-column-does-not-exist',
  '/sql-errors/mysql-error-1062-duplicate-entry': '/sql-errors/mysql-error-1062-duplicate-entry',
  '/sql-errors/mysql-error-1054-unknown-column': '/sql-errors/mysql-error-1054-unknown-column',
  '/sql-errors/mysql-error-1452-foreign-key-constraint': '/sql-errors/mysql-error-1452-foreign-key-constraint',
  '/sql-errors/postgresql-duplicate-key-unique-constraint': '/sql-errors/postgresql-duplicate-key-unique-constraint',
  '/sql-errors/mysql-error-1055-only-full-group-by': '/sql-errors/mysql-error-1055-only-full-group-by',
  '/sql-errors/mysql-error-1049-unknown-database': '/sql-errors/mysql-error-1049-unknown-database',
  '/sql-errors/postgresql-relation-does-not-exist': '/sql-errors/postgresql-relation-does-not-exist',
  '/sql-errors/mysql-error-1146-table-doesnt-exist': '/sql-errors/mysql-error-1146-table-doesnt-exist',
  '/sql-errors/mysql-error-1064-sql-syntax': '/sql-errors/mysql-error-1064-sql-syntax',
  '/sql-errors/mysql-error-2002-cant-connect-localhost': '/sql-errors/mysql-error-2002-cant-connect-localhost',
  '/sql-errors/mysql-error-1048-column-cannot-be-null': '/sql-errors/mysql-error-1048-column-cannot-be-null',
  '/sql-errors/postgresql-password-authentication-failed': '/sql-errors/postgresql-password-authentication-failed',
  '/sql-errors/mysql-error-1215-cannot-add-foreign-key': '/sql-errors/mysql-error-1215-cannot-add-foreign-key',
  '/sql-errors/mysql-error-1366-incorrect-integer-value': '/sql-errors/mysql-error-1366-incorrect-integer-value',
  '/sql-errors/mysql-error-1292-incorrect-datetime-value': '/sql-errors/mysql-error-1292-incorrect-datetime-value',
  '/sql-errors/mysql-error-1205-lock-wait-timeout': '/sql-errors/mysql-error-1205-lock-wait-timeout',
  '/sql-errors/postgresql-error-22p02-invalid-input-syntax': '/sql-errors/postgresql-error-22p02-invalid-input-syntax',
  '/sql-errors/mysql-error-1136-column-count-mismatch': '/sql-errors/mysql-error-1136-column-count-mismatch',
  '/sql-errors/mysql-error-1264-out-of-range-value': '/sql-errors/mysql-error-1264-out-of-range-value',
  '/sql-errors/mysql-error-1213-deadlock-found': '/sql-errors/mysql-error-1213-deadlock-found',
  '/sql-errors/mysql-error-2006-server-has-gone-away': '/sql-errors/mysql-error-2006-server-has-gone-away',
  '/sql-errors/mysql-error-1406-data-too-long': '/sql-errors/mysql-error-1406-data-too-long',
  '/sql-errors/postgresql-error-23503-foreign-key-violation': '/sql-errors/postgresql-error-23503-foreign-key-violation',
  '/react-errors': '/react-errors',
  '/react-errors/maximum-update-depth-exceeded': '/react-errors/maximum-update-depth-exceeded',
  '/react-errors/cannot-read-properties-of-undefined-reading-map': '/react-errors/cannot-read-properties-of-undefined-reading-map',
  '/react-errors/hydration-failed-initial-ui-does-not-match': '/react-errors/hydration-failed-initial-ui-does-not-match',
  '/react-errors/invalid-hook-call': '/react-errors/invalid-hook-call',
  '/react-errors/each-child-in-list-unique-key-prop': '/react-errors/each-child-in-list-unique-key-prop',
  '/react-errors/too-many-renders-react-limits-number-of-renders': '/react-errors/too-many-renders-react-limits-number-of-renders',
  '/react-errors/objects-are-not-valid-as-react-child': '/react-errors/objects-are-not-valid-as-react-child',
  '/react-errors/cannot-update-component-while-rendering-different-component': '/react-errors/cannot-update-component-while-rendering-different-component',
  '/react-errors/reactdom-render-not-supported-react-18': '/react-errors/reactdom-render-not-supported-react-18',
  '/react-errors/module-not-found-cant-resolve-react': '/react-errors/module-not-found-cant-resolve-react',
  '/react-errors/unexpected-token-in-react': '/react-errors/unexpected-token-in-react',
  '/react-errors/rendered-more-hooks-than-during-previous-render': '/react-errors/rendered-more-hooks-than-during-previous-render',
  '/react-errors/cannot-destructure-property-of-undefined': '/react-errors/cannot-destructure-property-of-undefined',
  '/react-errors/cors-error-react-fetch': '/react-errors/cors-error-react-fetch',
  '/react-errors/cannot-find-module-react-scripts': '/react-errors/cannot-find-module-react-scripts',
  '/react-errors/setstate-unmounted-component-warning': '/react-errors/setstate-unmounted-component-warning',
  '/react-errors/useeffect-not-exported-from-react': '/react-errors/useeffect-not-exported-from-react',
  '/react-errors/cannot-read-property-then-of-undefined': '/react-errors/cannot-read-property-then-of-undefined',
  '/react-errors/no-routes-matched-location': '/react-errors/no-routes-matched-location',
  '/react-errors/switch-not-exported-react-router-dom': '/react-errors/switch-not-exported-react-router-dom',
  '/nodejs-errors': '/nodejs-errors',
  '/nodejs-errors/eaddrinuse-address-already-in-use': '/nodejs-errors/eaddrinuse-address-already-in-use',
  '/nodejs-errors/unhandled-promise-rejection': '/nodejs-errors/unhandled-promise-rejection',
  '/nodejs-errors/err-http-headers-sent': '/nodejs-errors/err-http-headers-sent',
  '/nodejs-errors/javascript-heap-out-of-memory': '/nodejs-errors/javascript-heap-out-of-memory',
  '/nodejs-errors/econnrefused-connect-error': '/nodejs-errors/econnrefused-connect-error',
  '/nodejs-errors/cannot-use-import-statement-outside-module': '/nodejs-errors/cannot-use-import-statement-outside-module',
  '/nodejs-errors/err-ossl-evp-unsupported': '/nodejs-errors/err-ossl-evp-unsupported',
  '/nodejs-errors/cannot-find-module-express': '/nodejs-errors/cannot-find-module-express',
  '/nodejs-errors/maximum-call-stack-size-exceeded': '/nodejs-errors/maximum-call-stack-size-exceeded',
  '/nodejs-errors/eacces-permission-denied': '/nodejs-errors/eacces-permission-denied',
  '/nodejs-errors/err-require-esm': '/nodejs-errors/err-require-esm',
  '/nodejs-errors/etimedout-connection-timeout': '/nodejs-errors/etimedout-connection-timeout',
  '/nodejs-errors/emfile-too-many-open-files': '/nodejs-errors/emfile-too-many-open-files',
  '/nodejs-errors/err-invalid-arg-type': '/nodejs-errors/err-invalid-arg-type',
  '/nodejs-errors/err-stream-write-after-end': '/nodejs-errors/err-stream-write-after-end',
  '/nodejs-errors/err-tls-cert-altname-invalid': '/nodejs-errors/err-tls-cert-altname-invalid',
  '/nodejs-errors/enospc-no-space-left-on-device': '/nodejs-errors/enospc-no-space-left-on-device',
  '/nodejs-errors/err-http-invalid-status-code': '/nodejs-errors/err-http-invalid-status-code',
  '/nodejs-errors/econnreset-connection-reset': '/nodejs-errors/econnreset-connection-reset',
  '/nodejs-errors/err-module-not-found-esm': '/nodejs-errors/err-module-not-found-esm',
  '/php-errors': '/php-errors',
  '/php-errors/php-fatal-error-allowed-memory-size-exhausted': '/php-errors/php-fatal-error-allowed-memory-size-exhausted',
  '/php-errors/php-fatal-error-call-to-undefined-function': '/php-errors/php-fatal-error-call-to-undefined-function',
  '/php-errors/php-parse-error-syntax-error-unexpected': '/php-errors/php-parse-error-syntax-error-unexpected',
  '/php-errors/php-maximum-execution-time-exceeded': '/php-errors/php-maximum-execution-time-exceeded',
  '/php-errors/php-undefined-variable': '/php-errors/php-undefined-variable',
  '/php-errors/php-headers-already-sent': '/php-errors/php-headers-already-sent',
  '/php-errors/php-fatal-error-class-not-found': '/php-errors/php-fatal-error-class-not-found',
  '/php-errors/php-failed-to-open-stream-no-such-file': '/php-errors/php-failed-to-open-stream-no-such-file',
  '/php-errors/php-cannot-redeclare-function': '/php-errors/php-cannot-redeclare-function',
  '/php-errors/php-array-to-string-conversion': '/php-errors/php-array-to-string-conversion',
  '/php-errors/php-parse-error-unexpected-end-of-file': '/php-errors/php-parse-error-unexpected-end-of-file',
  '/php-errors/php-fatal-error-cannot-declare-class-already-in-use': '/php-errors/php-fatal-error-cannot-declare-class-already-in-use',
  '/php-errors/php-fatal-error-call-to-a-member-function-on-null': '/php-errors/php-fatal-error-call-to-a-member-function-on-null',
  '/php-errors/php-warning-trying-to-access-array-offset-on-null': '/php-errors/php-warning-trying-to-access-array-offset-on-null',
  '/php-errors/php-warning-call-user-func-invalid-callback': '/php-errors/php-warning-call-user-func-invalid-callback',
  '/php-errors/php-fatal-error-using-this-when-not-in-object-context': '/php-errors/php-fatal-error-using-this-when-not-in-object-context',
  '/php-errors/php-warning-foreach-argument-must-be-of-type-array': '/php-errors/php-warning-foreach-argument-must-be-of-type-array',
  '/php-errors/php-warning-move-uploaded-file-failed-to-open-stream': '/php-errors/php-warning-move-uploaded-file-failed-to-open-stream',
  '/php-errors/php-fatal-error-call-to-undefined-method': '/php-errors/php-fatal-error-call-to-undefined-method',
  '/php-errors/php-pdoexception-sqlstate-hy000-no-connection': '/php-errors/php-pdoexception-sqlstate-hy000-no-connection',
  '/linux-errors': '/linux-errors',
  '/linux-errors/bash-command-not-found': '/linux-errors/bash-command-not-found',
  '/linux-errors/linux-permission-denied': '/linux-errors/linux-permission-denied',
  '/linux-errors/linux-port-already-in-use': '/linux-errors/linux-port-already-in-use',
  '/linux-errors/linux-killed-process-out-of-memory': '/linux-errors/linux-killed-process-out-of-memory',
  '/linux-errors/linux-cannot-open-shared-object-file': '/linux-errors/linux-cannot-open-shared-object-file',
  '/java-errors': '/java-errors',
  '/java-errors/java-nullpointerexception': '/java-errors/java-nullpointerexception',
  '/java-errors/java-classnotfoundexception': '/java-errors/java-classnotfoundexception',
  '/java-errors/java-arrayindexoutofboundsexception': '/java-errors/java-arrayindexoutofboundsexception',
  '/java-errors/java-numberformatexception': '/java-errors/java-numberformatexception',
  '/java-errors/java-compile-error-cannot-find-symbol': '/java-errors/java-compile-error-cannot-find-symbol',
  '/linux-errors/linux-no-space-left-on-device': '/linux-errors/linux-no-space-left-on-device',
  '/linux-errors/linux-ssh-permission-denied-publickey': '/linux-errors/linux-ssh-permission-denied-publickey',
  '/linux-errors/linux-read-only-file-system': '/linux-errors/linux-read-only-file-system',
  '/linux-errors/linux-service-failed-to-start': '/linux-errors/linux-service-failed-to-start',
  '/linux-errors/linux-fork-cannot-allocate-memory': '/linux-errors/linux-fork-cannot-allocate-memory',
  '/linux-errors/linux-dns-temporary-failure-name-resolution': '/linux-errors/linux-dns-temporary-failure-name-resolution',
  '/linux-errors/linux-connection-timed-out': '/linux-errors/linux-connection-timed-out',
  '/linux-errors/linux-ssl-certificate-problem': '/linux-errors/linux-ssl-certificate-problem',
  '/linux-errors/linux-apt-could-not-get-lock': '/linux-errors/linux-apt-could-not-get-lock',
  '/linux-errors/linux-cron-job-not-running': '/linux-errors/linux-cron-job-not-running',
  '/linux-errors/linux-user-not-in-sudoers': '/linux-errors/linux-user-not-in-sudoers',
  '/linux-errors/linux-too-many-open-files': '/linux-errors/linux-too-many-open-files',
  '/linux-errors/linux-git-dubious-ownership': '/linux-errors/linux-git-dubious-ownership',
  '/linux-errors/linux-exec-format-error': '/linux-errors/linux-exec-format-error',
  '/linux-errors/linux-network-is-unreachable': '/linux-errors/linux-network-is-unreachable',
  '/java-errors/java-outofmemoryerror-java-heap-space': '/java-errors/java-outofmemoryerror-java-heap-space',
  '/java-errors/java-concurrentmodificationexception': '/java-errors/java-concurrentmodificationexception',
  '/java-errors/java-stackoverflowerror': '/java-errors/java-stackoverflowerror',
  '/java-errors/java-inputmismatchexception': '/java-errors/java-inputmismatchexception',
  '/java-errors/java-filenotfoundexception': '/java-errors/java-filenotfoundexception',
  '/java-errors/java-unsupportedclassversionerror': '/java-errors/java-unsupportedclassversionerror',
  '/java-errors/java-ioexception-broken-pipe': '/java-errors/java-ioexception-broken-pipe',
  '/java-errors/java-sqlexception-no-suitable-driver': '/java-errors/java-sqlexception-no-suitable-driver',
  '/java-errors/java-illegalargumentexception': '/java-errors/java-illegalargumentexception',
  '/java-errors/java-arithmeticexception-divide-by-zero': '/java-errors/java-arithmeticexception-divide-by-zero',
  '/java-errors/java-outofmemoryerror-metaspace': '/java-errors/java-outofmemoryerror-metaspace',
  '/java-errors/java-noclassdeffounderror': '/java-errors/java-noclassdeffounderror',
  '/java-errors/java-sql-sqlexception-access-denied': '/java-errors/java-sql-sqlexception-access-denied',
  '/java-errors/java-lang-illegalstateexception': '/java-errors/java-lang-illegalstateexception',
  '/java-errors/java-util-nosuchelementexception': '/java-errors/java-util-nosuchelementexception',
};

const PORT = 4173;
const DIST_DIR = 'dist';
const MIN_HTML_SIZE = 15000;

async function main() {
  console.log('🚀 Starting prerender...\n');

  try {
    await fs.access(path.join(DIST_DIR, 'index.html'));
  } catch {
    console.error('❌ dist/index.html not found.');
    process.exit(1);
  }

  console.log(`📡 Starting preview server on port ${PORT}...`);
  const server = await preview({
    preview: { port: PORT, strictPort: true, host: 'localhost' },
  });
  console.log('   ✅ Server ready\n');

  console.log('🌐 Launching headless browser...');
  let browser;
  try {
    browser = await puppeteer.launch({
      args: chromium.args,
      defaultViewport: chromium.defaultViewport,
      executablePath: await chromium.executablePath(),
      headless: chromium.headless,
    });
    console.log('   ✅ Browser ready\n');
  } catch (err) {
    console.error('❌ No browser:', err.message);
    server.httpServer.close();
    process.exit(1);
  }

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  await page.setUserAgent('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)');

  // Block API calls — pages render with static content only, no 30s hangs
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const url = req.url();
    if (url.includes(':5000') || url.includes('.onrender.com')) {
      req.abort();
    } else {
      req.continue();
    }
  });

  let ok = 0;
  let failed = 0;

  for (const [route, targetRoute] of Object.entries(ROUTE_MAP)) {
    process.stdout.write(`📄 ${route}... `);
    try {
      await page.goto(`http://localhost:${PORT}${targetRoute}`, {
        waitUntil: 'networkidle0',
        timeout: 30000,
      });

      await new Promise((r) => setTimeout(r, 200));

      const html = await page.content();

      if (html.length < MIN_HTML_SIZE) {
        throw new Error(`Too short (${html.length} bytes)`);
      }

      // Reject chat UI (has this unique placeholder)
      if (html.includes('placeholder="Message MonsterX AI"')) {
        throw new Error('Rendered chat UI instead of expected page');
      }

      // Reject static H1 fallback
      if (html.includes('STATIC H1 FOR BING CRAWLERS')) {
        throw new Error('Static H1 still present');
      }

      // Require AT LEAST ONE heading (any level) — relaxed from h1+h2
      if (!/<h[1-6][\s>]/.test(html)) {
        throw new Error('No headings found — page may not have rendered');
      }

      const filePath = route === '/'
        ? path.join(DIST_DIR, 'index.html')
        : path.join(DIST_DIR, route.slice(1), 'index.html');

      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, html);

      console.log(`✅ (${html.length.toLocaleString()} bytes)`);
      ok++;
    } catch (err) {
      console.log(`❌ ${err.message}`);
      failed++;
    }
  }

  await browser.close();
  server.httpServer.close();

  console.log(`\n🎉 Done! ${ok} succeeded, ${failed} failed.`);
  console.log(`📂 Output: ${DIST_DIR}/\n`);

  if (failed > 0) {
    console.error(`❌ ${failed} route(s) prerender fail hue — build fail kar rahe hain`);
    process.exit(1);
  }

  process.exit(0);
}

const watchdog = setTimeout(() => {
  console.error('\n❌ Prerender TIMEOUT — failing build (old deploy stays live)');
  process.exit(1);
}, 900_000);
watchdog.unref();

main().catch((err) => {
  console.error('💥 Prerender CRASH:', err);
  process.exit(1);
});
