export interface SqlError {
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

export const sqlErrors: SqlError[] = [
  {
    slug: 'mysql-error-1045-access-denied',
    title: "Fix MySQL ERROR 1045: Access Denied for User 'root'@'localhost'",
    exactMessage: "ERROR 1045 (28000): Access denied for user 'root'@'localhost' (using password: YES)",
    metaTitle: "Fix MySQL ERROR 1045: Access Denied for User 'root'",
    metaDescription: "Fix MySQL ERROR 1045 access denied for user 'root'@'localhost'. Reset the password, check host patterns, and grant privileges with real commands.",
    shortAnswer: "MySQL ERROR 1045 means the credentials you sent did not match any user account, or the account is not allowed to connect from your host. Fix it by correcting the password, granting privileges for the right host pattern (localhost vs 127.0.0.1 vs %), or creating the user. Never edit the mysql.user table directly - use ALTER USER and FLUSH PRIVILEGES.",
    cause: "When you run mysql -u root -p, the client sends your username, password, and source host to mysqld. mysqld looks up the mysql.user table for a row matching the user and host. If no row matches, or the password hash does not match, or the user has no privileges from that host, MySQL returns ERROR 1045. Common causes: wrong password, host mismatch (localhost via socket vs 127.0.0.1 via TCP are different), user dropped, auth plugin mismatch (auth_socket on Ubuntu vs mysql_native_password), or the root@localhost row is missing after a fresh install.",
    badCode: `-- Wrong password, wrong host, or missing user

$ mysql -u root -p
Enter password: wrongpass
ERROR 1045 (28000): Access denied for user 'root'@'localhost' (using password: YES)

-- Or: connecting via TCP when only localhost exists
$ mysql -h 127.0.0.1 -u root -p
ERROR 1045 (28000): Access denied for user 'root'@'127.0.0.1'`,
    goodCode: `-- Fix 1: On Ubuntu/Debian, use sudo (auth_socket plugin)
$ sudo mysql

-- Fix 2: Set a password for root via SQL
ALTER USER 'root'@'localhost'
  IDENTIFIED WITH mysql_native_password BY 'new_password';
FLUSH PRIVILEGES;

-- Fix 3: Create an admin user for remote access
CREATE USER 'admin'@'%' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON *.* TO 'admin'@'%' WITH GRANT OPTION;
FLUSH PRIVILEGES;

-- Fix 4: Verify what users exist
SELECT user, host, plugin FROM mysql.user;`,
    steps: [
      "Read the exact error: user@localhost vs user@127.0.0.1 tells you which host pattern MySQL tried to match",
      "If you have shell access on Ubuntu/Debian, run sudo mysql - root often uses auth_socket and needs no password",
      "If you are locked out, stop mysqld and restart with --skip-grant-tables --skip-networking, then reset the password and restart normally",
      "List existing users: SELECT user, host, plugin FROM mysql.user; - verify a row exists for the host you are connecting from",
      "Create or grant the missing host: GRANT ALL ON *.* TO user@localhost; (or % for any host)",
      "Run FLUSH PRIVILEGES; and reconnect"
    ],
    faqs: [
      {q: "Why does root@localhost fail but root@127.0.0.1 works?", a: "MySQL treats localhost (Unix socket) and 127.0.0.1 (TCP) as different hosts. If the mysql.user table only has root@localhost, connecting via -h 127.0.0.1 fails. Create the missing host row or connect via socket."},
      {q: "How do I reset the root password on MySQL 8?", a: "Stop mysqld, start with --skip-grant-tables --skip-networking, connect as root, run ALTER USER 'root'@'localhost' IDENTIFIED BY 'new_password'; FLUSH PRIVILEGES; then restart normally."},
      {q: "Why does sudo mysql work but mysql -u root -p fails?", a: "On Ubuntu, root@localhost often uses the auth_socket plugin, which authenticates via the OS user. Run ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'pw'; to switch to password auth."},
      {q: "I set a password but the error persists. What now?", a: "You might be connecting to a different MySQL instance (Docker vs host) or the host pattern does not match. Run SELECT @@hostname, @@port; to verify you are hitting the right server."},
      {q: "Is it safe to edit the mysql.user table directly?", a: "No. Modern MySQL uses plugin-based auth. Direct edits can break authentication. Use ALTER USER, CREATE USER, GRANT, and FLUSH PRIVILEGES instead."}
    ],
    deepDive: [
      {
        heading: 'Reading the 1045 message correctly',
        blocks: [
          `The message "Access denied for user 'root'@'localhost' (using password: YES)" has three parts: the user (root), the host it matched against (localhost), and whether a password was sent (YES/NO). The host is the most important part - MySQL has separate accounts for root@localhost, root@127.0.0.1, and root@%.`,
          `If it says (using password: NO) but you did pass -p, MySQL could not read your password (empty env var, or -p placed after the query). If it says (using password: YES) and you did not pass -p, some config file has a stored password.`
        ]
      },
      {
        heading: 'Diagnostic: who exists and where',
        blocks: [
          `Run \`SELECT user, host, plugin FROM mysql.user;\` - this shows every account and its auth plugin. On Ubuntu, root@localhost uses auth_socket (sudo mysql works without a password). On RHEL, root@localhost uses mysql_native_password.`,
          `Compare the host column against your connection. \`mysql -h 127.0.0.1\` matches root@127.0.0.1; \`mysql -h localhost\` matches root@localhost (which uses Unix socket by default). They are different accounts.`
        ]
      },
      {
        heading: 'Docker trap: env var vs runtime',
        blocks: [
          `In docker-compose, MYSQL_ROOT_PASSWORD=secret sets the root password at container creation. But if your app connects as root without a password, 1045 fires. The password does not persist across restarts if the volume is not mounted.`,
          `Fix: either read the env var into your connection config, or create an app user: \`CREATE USER 'app'@'%' IDENTIFIED BY 'x'; GRANT ALL ON appdb.* TO 'app'@'%';\`.`
        ]
      },
      {
        heading: 'Full recovery when locked out',
        blocks: [
          `Stop mysqld, start it with \`--skip-grant-tables --skip-networking\`. Connect locally: \`mysql -u root\`. Run \`ALTER USER 'root'@'localhost' IDENTIFIED BY 'new_pw'; FLUSH PRIVILEGES;\`. Restart normally.`,
          `This is the procedure for MySQL 5.7+ and MariaDB 10.4+. On Windows, run mysqld.exe --skip-grant-tables --console from a different terminal.`
        ]
      }
    ],
    related: ['mysql-error-1049-unknown-database', 'mysql-error-1146-table-doesnt-exist'],
    searchKeywords: ["mysql error 1045", "access denied for user root localhost", "mysql error 1045 28000", "mysql root password reset", "mysql access denied fix"]
  },
  {
    slug: 'postgresql-column-does-not-exist',
    title: "Fix PostgreSQL ERROR: column does not exist (42703)",
    exactMessage: "ERROR: column \"username\" does not exist\nLINE 1: SELECT \"userName\" FROM users;",
    metaTitle: "Fix PostgreSQL ERROR: column does not exist (42703)",
    metaDescription: "Fix PostgreSQL 'column does not exist' (42703). See how double quotes, capital letters and aliases cause it, with real queries and fixes.",
    shortAnswer: "PostgreSQL 'column does not exist' (SQLSTATE 42703) means the column name you used does not match any column in the query's scope. Top causes: double quotes forcing case sensitivity, using an alias in WHERE (aliases are not visible there), a typo, or a missing column after a migration. Fix the name or use the correct quoting.",
    cause: "PostgreSQL folds unquoted identifiers to lowercase: SELECT UserName and SELECT username are equivalent. But SELECT \"UserName\" (double-quoted) looks for a column literally named UserName with capital letters. If you created the column as username (lowercase), the quoted query fails. Other causes: referencing an alias in WHERE (aliases are not visible in WHERE - use a subquery or repeat the expression), a column added by a migration that has not been applied, or a typo. PostgreSQL's error line points to the exact position of the bad identifier.",
    badCode: `-- Wrong: quoted identifier with capital letters
SELECT "userName" FROM users;

-- Wrong: alias used in WHERE (not visible there)
SELECT email AS e FROM users WHERE e = 'a@x.com';

-- Wrong: typo
SELECT usernmae FROM users;`,
    goodCode: `-- Fix 1: use unquoted name (PG folds to lowercase)
SELECT username FROM users;

-- Fix 2: quote if the column really is mixed-case
-- (only works if CREATE TABLE also quoted it)
SELECT "userName" FROM users;

-- Fix 3: alias in WHERE - repeat the expression or use a subquery
SELECT email FROM users WHERE email = 'a@x.com';
-- or:
SELECT e FROM (SELECT email AS e FROM users) t WHERE e = 'a@x.com';

-- Fix 4: verify the actual column names
SELECT column_name FROM information_schema.columns
WHERE table_name = 'users';`,
    steps: [
      "Note the exact column name and clause in the error: field list means SELECT, where clause means WHERE",
      "Check the table's actual columns: SHOW COLUMNS FROM users; in psql use \\d users",
      "Search for typos - 42703 is most often a spelling mistake or case difference",
      "If referencing an alias (e.g. SELECT email AS e), remember aliases are not visible in WHERE - repeat the expression",
      "If the column was added by a migration, confirm the migration ran",
      "For multi-table queries, qualify with the table name (users.username) and make sure every referenced table is in the FROM/JOIN list"
    ],
    faqs: [
      {q: "How do I check what columns a table actually has?", a: "Run \\d users in psql, or SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'users'; - this lists exact column names and types."},
      {q: "Why does my SELECT work in one database but fail in another?", a: "Column names are per-table. If you switched databases, the query references a table that may not exist or may have different columns. Qualify with schema.table and verify the schema."},
      {q: "Can I use an alias in WHERE?", a: "No - PostgreSQL resolves WHERE before SELECT, so aliases created in SELECT are not yet visible. Use the full expression in WHERE, or wrap the query in a subquery."},
      {q: "What does LINE 1: SELECT ... mean in the error?", a: "It shows the exact position of the bad identifier in your query. The caret ^ points to the column name that failed."},
      {q: "I ran a migration and the column exists but 42703 still fires. Why?", a: "Two possibilities: the migration ran on a different database/environment, or the query targets a different table. Compare information_schema.columns output in the affected database."}
    ],
    deepDive: [
      {
        heading: 'Reading the 42703 message',
        blocks: [
          `The LINE 1: SELECT ... line shows your query, and the caret ^ points to the exact identifier that failed. If it says column "UserName" does not exist, PostgreSQL is looking for a column literally named UserName (with capitals) - which only exists if you used double quotes in CREATE TABLE.`,
          `Unquoted identifiers fold to lowercase in PG. SELECT UserName becomes SELECT username internally. Quoted SELECT "UserName" looks for the exact case. This is the #1 cause of 42703 for developers coming from MySQL or SQL Server.`
        ]
      },
      {
        heading: 'Diagnostic: list the actual columns',
        blocks: [
          `In psql: \`\\d users\` shows columns, types, and indexes. Via SQL: \`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position;\`.`,
          `Compare this exact list against your query - the mismatch is usually obvious once you see them side by side.`
        ]
      },
      {
        heading: 'Alias in WHERE: PG resolves WHERE before SELECT',
        blocks: [
          `A common pattern that fails: \`SELECT email AS e FROM users WHERE e = 'a@x.com';\`. PostgreSQL resolves WHERE before SELECT, so the alias e is not yet visible - you get 42703 for e.`,
          `Fix: repeat the expression in WHERE (\`WHERE email = 'a@x.com'\`) or use a subquery (\`SELECT e FROM (SELECT email AS e FROM users) t WHERE e = 'a@x.com'\`).`
        ]
      },
      {
        heading: 'ORM gotcha: quoted identifiers',
        blocks: [
          `Prisma, Sequelize, and Drizzle sometimes generate quoted identifiers with case preserved ("User" table, "userName" column) when configured with camelCase naming. The migration then uses quotes, but ad-hoc SQL without quotes folds to lowercase.`,
          `Fix: match the ORM convention. Either keep all-lowercase snake_case in migrations, or always quote identifiers in ad-hoc queries.`
        ]
      }
    ],
    related: ['postgresql-relation-does-not-exist', 'postgresql-duplicate-key-unique-constraint'],
    searchKeywords: ["postgresql column does not exist", "postgres error 42703", "postgresql column does not exist fix", "postgresql quoted identifier case", "postgresql alias where clause"]
  },
  {
    slug: 'mysql-error-1062-duplicate-entry',
    title: "Fix MySQL ERROR 1062: Duplicate Entry for Key 'PRIMARY'",
    exactMessage: "ERROR 1062 (23000): Duplicate entry '1' for key 'PRIMARY'",
    metaTitle: "Fix MySQL ERROR 1062: Duplicate Entry for Key 'PRIMARY'",
    metaDescription: "Fix MySQL ERROR 1062 (23000) duplicate entry. Find the conflicting row, use INSERT IGNORE or ON DUPLICATE KEY UPDATE, with real examples.",
    shortAnswer: "MySQL ERROR 1062 means the value you are trying to insert already exists in a UNIQUE or PRIMARY KEY column. Fix it by choosing the behavior: skip the row (INSERT IGNORE), update the existing row (ON DUPLICATE KEY UPDATE), or use a different value. Do not blindly use REPLACE INTO - it deletes the old row first, which can cascade deletes.",
    cause: "MySQL enforces uniqueness for PRIMARY KEY and UNIQUE indexes at insert time. When a new row would create a duplicate value in any unique column, it rejects the whole statement and returns ERROR 1062. Common scenarios: re-running a seed script that inserts id=1 twice, importing a CSV with overlapping primary keys, auto-increment sequence out of sync, or inserting into a table with a unique constraint on email. The error message names the conflicting key, which helps you find the column.",
    badCode: `-- Wrong: id 1 already exists in users
INSERT INTO users (id, email) VALUES (1, 'a@x.com');
-- ERROR 1062 (23000): Duplicate entry '1' for key 'PRIMARY'

-- Wrong: auto-increment counter out of sync after restore
INSERT INTO users (email) VALUES ('b@x.com');
-- ERROR 1062 (23000): Duplicate entry '42' for key 'PRIMARY'
-- (even though you did not pass id - the counter generated 42)`,
    goodCode: `-- Fix 1: skip duplicates (keep existing row)
INSERT IGNORE INTO users (id, email) VALUES (1, 'a@x.com');

-- Fix 2: update on duplicate (upsert)
INSERT INTO users (id, email) VALUES (1, 'a@x.com')
ON DUPLICATE KEY UPDATE email = VALUES(email);

-- Fix 3: update the row explicitly
UPDATE users SET email = 'a@x.com' WHERE id = 1;

-- Fix 4: if auto-increment is out of sync
ALTER TABLE users AUTO_INCREMENT = 1;
-- (or: SELECT MAX(id) FROM users; and set AUTO_INCREMENT = MAX(id)+1)

-- Find the conflicting row first:
SELECT * FROM users WHERE id = 1;`,
    steps: [
      "Read the error: the key name tells you which unique index failed (PRIMARY, email, username, etc.)",
      "Find the conflicting row: SELECT * FROM table WHERE <key column> = <value from error>;",
      "Decide on the behavior: skip (INSERT IGNORE), update (ON DUPLICATE KEY UPDATE), or replace (REPLACE INTO - be careful, it deletes)",
      "If the conflict is auto-increment, check the next value: SHOW TABLE STATUS LIKE 'users'\\G",
      "Fix sequence out-of-sync: ALTER TABLE users AUTO_INCREMENT = <max_id + 1>;",
      "Re-run your insert and verify with SELECT *"
    ],
    faqs: [
      {q: "What is the difference between INSERT IGNORE and ON DUPLICATE KEY UPDATE?", a: "INSERT IGNORE silently skips the row when a duplicate is found. ON DUPLICATE KEY UPDATE runs an UPDATE on the existing row instead. Use the second when you want the new data, the first when you want the old data preserved."},
      {q: "Is REPLACE INTO safe to fix ERROR 1062?", a: "REPLACE INTO deletes the existing row and inserts a new one. That breaks foreign keys with ON DELETE CASCADE and silently drops columns you did not list. Prefer ON DUPLICATE KEY UPDATE."},
      {q: "Why does auto-increment still collide after a restore?", a: "mysqldump without full restore leaves the AUTO_INCREMENT counter behind. Set it: ALTER TABLE t AUTO_INCREMENT = (SELECT MAX(id) FROM t) + 1; or use mysqlcheck -A --auto-repair."},
      {q: "How do I know which column caused the duplicate?", a: "The error names the key: 'for key PRIMARY' means the primary key, 'for key email' means the unique index on email. Run SHOW CREATE TABLE to see which columns form that key."},
      {q: "Can I suppress duplicates per unique column?", a: "No - INSERT IGNORE applies to all unique constraints. If you want to suppress only some, write a WHERE NOT EXISTS subquery or use ON DUPLICATE KEY UPDATE with a conditional."}
    ],
    deepDive: [
      {
        heading: 'Reading the 1062 message',
        blocks: [
          `The message "Duplicate entry '1' for key 'PRIMARY'" names two things: the value that already exists (1) and the key it collided with (PRIMARY). The key name tells you which unique index to look at - PRIMARY means the primary key, email means the unique index on email, uq_user_email means a custom-named unique constraint.`,
          `MySQL reports 1062 for ANY unique violation - primary key, unique index, or unique constraint. The key name in the message is your pinpoint.`
        ]
      },
      {
        heading: 'Diagnostic: find the conflicting row',
        blocks: [
          `Once you know the key and value, find the existing row: \`SELECT * FROM users WHERE id = 1;\` (for PRIMARY) or \`SELECT * FROM users WHERE email = 'a@x.com';\` (for email index).`,
          `To see all unique indexes on a table: \`SHOW CREATE TABLE users;\` - the UNIQUE KEY lines are the ones that can fire 1062.`
        ]
      },
      {
        heading: 'Auto-increment out of sync after restore',
        blocks: [
          `A classic gotcha: you restore a mysqldump with explicit ids (1-1000), then let AUTO_INCREMENT continue from where the original left off. If the dump does not include ALTER TABLE ... AUTO_INCREMENT = N;, the counter may start at 1 and immediately collide on the first new insert.`,
          `Fix: after restore, run \`ALTER TABLE users AUTO_INCREMENT = (SELECT MAX(id) FROM users) + 1;\` for every table with AUTO_INCREMENT.`
        ]
      },
      {
        heading: 'Upsert patterns: INSERT IGNORE vs ON DUPLICATE KEY UPDATE',
        blocks: [
          `\`INSERT IGNORE\` suppresses 1062 silently - the row is skipped. Use it for idempotent seed scripts where you want to preserve existing data.`,
          `\`ON DUPLICATE KEY UPDATE email = VALUES(email)\` updates the existing row. Use it when the new data should replace the old. \`REPLACE INTO\` deletes the existing row first, then inserts - dangerous with foreign keys (fires cascades) and drops columns you did not list.`
        ]
      }
    ],
    related: ['mysql-error-1452-foreign-key-constraint', 'postgresql-duplicate-key-unique-constraint'],
    searchKeywords: ["mysql error 1062", "duplicate entry for key primary", "mysql error 1062 fix", "on duplicate key update mysql", "insert ignore mysql"]
  },
  {
    slug: 'mysql-error-1054-unknown-column',
    title: "Fix MySQL ERROR 1054: Unknown Column in 'field list'",
    exactMessage: "ERROR 1054 (42S22): Unknown column 'usernmae' in 'field list'",
    metaTitle: "Fix MySQL ERROR 1054: Unknown Column in 'field list'",
    metaDescription: "Fix MySQL ERROR 1054 (42S22) unknown column in 'field list'. Check spelling, aliases, quotes and migrations with real queries.",
    shortAnswer: "MySQL ERROR 1054 means a column name in your SELECT, INSERT, UPDATE, or WHERE clause does not exist in the referenced table(s). Causes: typo, wrong table (join missing), alias not yet defined, missing column after a migration, or wrong database selected. Check SHOW COLUMNS FROM table; to see the actual column names.",
    cause: "MySQL resolves column references against the FROM clause at parse time. If a name appears in 'field list' (the SELECT list) or 'where clause' (WHERE) and no table in scope has that column, it raises ERROR 1054. The error names the column and the clause, which pinpoints the problem. Common causes: typo (usernmae vs username), missing JOIN table, referencing an alias in WHERE (aliases are visible only in ORDER BY/GROUP BY), using a column from a migration that has not run yet, or selecting from the wrong table in a multi-database query.",
    badCode: `-- Wrong: typo
SELECT usernmae FROM users;
-- ERROR 1054 (42S22): Unknown column 'usernmae' in 'field list'

-- Wrong: alias used in WHERE (aliases not visible there)
SELECT email AS e FROM users WHERE e = 'a@x.com';

-- Wrong: column from another table, no JOIN
SELECT users.username, orders.id FROM users;  -- orders not joined

-- Wrong: column exists in a table you did not include
SELECT email FROM users WHERE profiles.bio = 'hi';`,
    goodCode: `-- Fix 1: use the correct column name
SELECT username FROM users;

-- Fix 2: for WHERE, repeat the expression or use a subquery
SELECT email FROM users WHERE email = 'a@x.com';

-- Fix 3: add the missing JOIN
SELECT users.username, orders.id
FROM users JOIN orders ON orders.user_id = users.id;

-- Fix 4: verify actual columns (before guessing)
SELECT column_name FROM information_schema.columns
WHERE table_name = 'users';
-- Or: SHOW COLUMNS FROM users;`,
    steps: [
      "Note the exact column name and clause in the error: field list means SELECT, where clause means WHERE",
      "Check actual columns: SHOW COLUMNS FROM table; or SELECT column_name FROM information_schema.columns WHERE table_name = 'table';",
      "Search for typos - 1054 is most often a spelling mistake or case difference",
      "If referencing an alias (e.g. SELECT email AS e), remember aliases are not visible in WHERE - repeat the expression",
      "If the column was added by a migration, confirm the migration ran (SHOW COLUMNS shows it only after migration)",
      "If joining multiple tables, qualify with the table name (users.id) and make sure every referenced table is in the FROM/JOIN list"
    ],
    faqs: [
      {q: "How do I check what columns a table actually has?", a: "Run SHOW COLUMNS FROM table_name; or query information_schema.columns WHERE table_name = 'table_name'. This lists exact column names, types, and nullability."},
      {q: "Why does my SELECT work in one database but fail in another?", a: "Column names are per-table, not per-user. If you switched databases, the query references a table that may not exist or may have different columns. Qualify with db.table and verify the schema."},
      {q: "Can I use an alias in WHERE?", a: "No - MySQL resolves WHERE before SELECT, so aliases created in SELECT are not yet visible. Use the full expression in WHERE, or wrap the query in a subquery."},
      {q: "What does 'field list' mean in the error?", a: "It refers to the SELECT column list - the part between SELECT and FROM. If the error says 'field list', look at your SELECT columns first."},
      {q: "I ran a migration and the column exists but 1054 still fires. Why?", a: "Two possibilities: the migration ran on a different database/environment, or the query targets a different table (e.g. user vs users). Compare SHOW COLUMNS output in the affected database."}
    ],
    deepDive: [
      {
        heading: 'Reading the 1054 message',
        blocks: [
          `The message names both the column and the clause: 'field list' means the SELECT list, 'where clause' means the WHERE clause. That tells you where to look first.`,
          `If the clause says 'field list' but the column is only in WHERE, the error is misleading - check both. MySQL reports the first occurrence it hits while parsing.`
        ]
      },
      {
        heading: 'Diagnostic: verify column names',
        blocks: [
          `Run \`SHOW COLUMNS FROM users;\` or \`SELECT column_name FROM information_schema.columns WHERE table_name = 'users';\`. Compare the exact case against your query - MySQL on Linux is case-sensitive for column names by default.`,
          `If the column was added by a migration, verify the migration ran: the same SHOW COLUMNS output will show new columns immediately after migration.`
        ]
      },
      {
        heading: 'Alias visibility: SELECT aliases are not visible in WHERE',
        blocks: [
          `\`SELECT email AS e FROM users WHERE e = 'a@x.com'\` fails with 1054 because MySQL resolves WHERE before SELECT. The alias e does not exist yet when WHERE runs.`,
          `Fix: repeat the expression in WHERE (\`WHERE email = 'a@x.com'\`) or use HAVING for aggregate aliases, or wrap in a subquery.`
        ]
      },
      {
        heading: 'Multi-table queries: qualify every column',
        blocks: [
          `When joining users and orders, \`SELECT id FROM users JOIN orders ON ...\` fails with 1054 if both tables have id - MySQL does not know which id you mean. Error: "Column 'id' in field list is ambiguous".`,
          `Fix: always qualify with table name: \`SELECT users.id, orders.id FROM ...\`. This also makes the query self-documenting.`
        ]
      }
    ],
    related: ['mysql-error-1146-table-doesnt-exist', 'postgresql-column-does-not-exist'],
    searchKeywords: ["mysql error 1054", "unknown column in field list", "mysql error 1054 42s22", "mysql unknown column fix", "mysql column does not exist"]
  },
  {
    slug: 'mysql-error-1452-foreign-key-constraint',
    title: "Fix MySQL ERROR 1452: Foreign Key Constraint Fails",
    exactMessage: "ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails (`shop`.`orders`, CONSTRAINT `fk_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`))",
    metaTitle: "Fix MySQL ERROR 1452: Foreign Key Constraint Fails",
    metaDescription: "Fix MySQL ERROR 1452 'Cannot add or update a child row'. Find missing parent rows, uncommitted transactions and fix insert order with real queries.",
    shortAnswer: "MySQL ERROR 1452 means you are trying to insert or update a row in a child table whose foreign key value does not exist in the parent table. Because the constraint already exists, types are guaranteed to match - the real causes are data-level: parent row was never inserted, was inserted in another uncommitted transaction, or you are on the wrong database. Fix by inserting the parent first, committing the parent transaction, or checking you are on the right DB.",
    cause: "A foreign key constraint requires that every value in the child column matches a row in the parent's referenced column. When you insert orders.user_id = 999 and users has no row with id 999, MySQL rejects the statement. Note: because the constraint fk_user already exists (it was created when the table was created), the child and parent columns are guaranteed to have matching types and collations - a type mismatch would have failed at CREATE TABLE time with ERROR 1215. So for 1452 the causes are always data-level: missing parent row, uncommitted parent transaction, wrong database or environment, trailing space or case difference in VARCHAR keys, or bulk load where child rows arrived before parents.",
    badCode: `-- Wrong 1: parent does not exist
INSERT INTO orders (user_id, total) VALUES (999, 50.00);
-- ERROR 1452 (23000): Cannot add or update a child row:
--   a foreign key constraint fails (shop.orders,
--   CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users (id))

-- Wrong 2: parent inserted in a different connection, not yet committed
-- Connection A: BEGIN; INSERT INTO users (id) VALUES (999); (not committed)
-- Connection B: INSERT INTO orders (user_id, total) VALUES (999, 50.00);
-- ERROR 1452 - the parent row is invisible to Connection B

-- Wrong 3: deleting a parent that has children - that is ERROR 1451
DELETE FROM users WHERE id = 1;
-- ERROR 1451 (23000): Cannot delete or update a parent row:
--   a foreign key constraint fails`,
    goodCode: `-- Fix 1: insert the parent, commit, then the child
INSERT INTO users (id, email) VALUES (999, 'new@x.com');
INSERT INTO orders (user_id, total) VALUES (999, 50.00);

-- Fix 2: pick an existing parent id
SELECT id FROM users LIMIT 1;
INSERT INTO orders (user_id, total) VALUES (1, 50.00);

-- Fix 3: commit the parent transaction before inserting the child
-- Connection A: BEGIN; INSERT INTO users (id) VALUES (999); COMMIT;
-- Connection B: INSERT INTO orders (user_id, total) VALUES (999, 50.00);

-- Fix 4: diagnose with MySQL's own foreign key error log
SHOW ENGINE INNODB STATUS;
-- Look for the LATEST FOREIGN KEY ERROR section -
-- MySQL prints the exact failed row and constraint

-- Fix 5: find orphan rows with LEFT JOIN (safer than NOT IN)
SELECT o.* FROM orders o
LEFT JOIN users u ON u.id = o.user_id
WHERE u.id IS NULL;`,
    steps: [
      "Read the error: it names the child table (shop.orders), constraint name (fk_user), and parent (users.id) - that pinpoints the exact row",
      "Verify the parent exists: SELECT * FROM users WHERE id = 999; - if 0 rows, the parent is missing",
      "If the parent exists, check it is committed - run the same SELECT from the connection that runs the child INSERT",
      "Run SHOW ENGINE INNODB STATUS and read the LATEST FOREIGN KEY ERROR section - MySQL prints the exact failed row and constraint",
      "For bulk import, use parent-first ordering; if you must disable checks, SET FOREIGN_KEY_CHECKS = 0 before the load and 1 after, then verify orphans with LEFT JOIN",
      "If it is the reverse case (delete blocked), that is ERROR 1451 not 1452 - use DROP FOREIGN KEY + ADD CONSTRAINT with ON DELETE CASCADE if cascade is intended"
    ],
    faqs: [
      {q: "Why does 1452 fire even though the parent row is there?", a: "The parent row exists in a different database, in a different connection that has not committed yet, or has a trailing space or case difference in a VARCHAR key. Compare SELECT HEX(id) FROM users WHERE id = 999 with the child value."},
      {q: "Is 1452 ever a type mismatch?", a: "No. If the child and parent column types mismatched, the constraint would have failed at CREATE TABLE time with ERROR 1215 (Cannot add foreign key constraint). Once the constraint exists, types are guaranteed to match. 1452 is always a data-level problem."},
      {q: "Can I disable foreign key checks temporarily?", a: "Yes: SET FOREIGN_KEY_CHECKS = 0 before bulk insert, then 1 after. Never leave it off in production - it allows orphan rows. Verify orphans after with a LEFT JOIN query."},
      {q: "What is the difference between ERROR 1451 and 1452?", a: "1452 is cannot add or update a child row - an insert or update failed because the referenced parent is missing. 1451 is cannot delete or update a parent row - a delete failed because child rows still point to it. Both are foreign key violations but opposite directions."},
      {q: "How do I fix this for an ORM like Django, Prisma, or Laravel?", a: "In Django use Model.objects.create() in the right order (parent first). In Prisma use nested writes (user.create with orders inside). In Laravel save the parent before attaching children. The ORM cannot reorder writes for you; the fix is always to insert parents before children."}
    ],
    deepDive: [
      {
        heading: 'Reading this exact error message',
        blocks: [
          `The message has three parts: shop.orders is the child table, fk_user is the constraint name, and users (id) is the parent. That tells you exactly which row failed and which parent to check.`,
          `Read the constraint name (fk_user here) - it tells you the FK was created with that exact name, so \`ALTER TABLE ... ADD CONSTRAINT fk_user\` will fail with a duplicate-name error. Use \`DROP FOREIGN KEY fk_user\` first, or pick a different name.`
        ]
      },
      {
        heading: 'MySQL: use SHOW ENGINE INNODB STATUS',
        blocks: [
          `MySQL keeps a diagnostic log of recent foreign key failures. Run \`SHOW ENGINE INNODB STATUS\\G\` and read the section LATEST FOREIGN KEY ERROR. It prints the exact failed row, the constraint, and the parent it could not find.`,
          `Sample output: "LATEST FOREIGN KEY ERROR: Cannot add or update a child row: a foreign key constraint fails ...". This is often faster than reading the whole INSERT statement - it tells you the exact id that failed.`
        ]
      },
      {
        heading: 'PostgreSQL: the DETAIL line',
        blocks: [
          `PostgreSQL puts the specific conflict in a DETAIL line right after the main error. Example: ERROR: insert or update on table "orders" violates foreign key constraint "fk_user" / DETAIL: Key (user_id)=(999) is not present in table "users".`,
          `The DETAIL line is the answer - it names the exact parent value that is missing. No separate diagnostic command is needed.`
        ]
      },
      {
        heading: 'The transaction gotcha',
        blocks: [
          `A common cause: your app inserts the parent row and the child row in two separate connections or two separate transactions. If the parent transaction has not committed yet, the child cannot see it - the FK check fails even though the parent insert "succeeded" in your log.`,
          `Fix: commit the parent transaction before starting the child insert. Or wrap both in a single transaction (same connection) so the parent is visible to the child check.`
        ]
      },
      {
        heading: 'ORM gotcha: Django, Prisma, Laravel',
        blocks: [
          `Django: \`Order.objects.create(user_id=999)\` runs an INSERT without checking whether the parent user exists. If user 999 is not in the DB, you get 1452. Save the User first or use \`User.objects.get(pk=999)\` to verify.`,
          `Prisma: prefer nested writes - \`prisma.user.create({ data: { ..., orders: { create: [...] } } })\` - which creates parent and children in the correct order inside one transaction. Laravel: \`$user->orders()->create([...])\` sets user_id from the model and saves the child after.`
        ]
      }
    ],
    related: ['mysql-error-1062-duplicate-entry', 'mysql-error-1045-access-denied'],
    searchKeywords: ["mysql error 1452", "foreign key constraint fails", "cannot add or update a child row", "mysql foreign key error", "mysql error 1452 fix"]
  },
  {
    slug: 'postgresql-duplicate-key-unique-constraint',
    title: "Fix PostgreSQL: duplicate key violates unique constraint",
    exactMessage: "ERROR: duplicate key value violates unique constraint \"users_email_key\"\nDETAIL: Key (email)=(a@x.com) already exists.",
    metaTitle: "Fix PostgreSQL: duplicate key violates unique constraint",
    metaDescription: "Fix PostgreSQL 'duplicate key value violates unique constraint' (23505). Reset sequences and use ON CONFLICT, with real SQL examples.",
    shortAnswer: "PostgreSQL error 23505 means a value in a UNIQUE or PRIMARY KEY column already exists. Fix it by using ON CONFLICT DO NOTHING to skip, ON CONFLICT DO UPDATE to upsert, or updating the existing row. A very common hidden cause is a sequence out of sync after a restore - this produces duplicate primary keys even though your INSERT does not specify the id.",
    cause: "PostgreSQL enforces unique and primary key constraints at insert time. When a new row would duplicate a value in a unique index, it raises SQLSTATE 23505. The DETAIL line names the conflicting key and value. Common causes: inserting an explicit id that exists, re-importing a CSV that overlaps, ON CONFLICT not used, or - the sneaky one - a sequence out of sync after a restore or a table rebuild. In that last case, your INSERT has no id, the sequence generates 1, and 1 is already taken. Reset the sequence to MAX(id)+1 to fix.",
    badCode: `-- Wrong: explicit id that already exists
INSERT INTO users (id, email) VALUES (1, 'a@x.com');
-- ERROR: duplicate key value violates unique constraint "users_pkey"
-- DETAIL: Key (id)=(1) already exists.

-- Wrong: sequence out of sync after a restore
INSERT INTO users (email) VALUES ('b@x.com');
-- ERROR: duplicate key value violates unique constraint "users_pkey"
-- DETAIL: Key (id)=(42) already exists.
-- (even though you did not pass id - the sequence generated 42)`,
    goodCode: `-- Fix 1: skip duplicate (no error)
INSERT INTO users (id, email) VALUES (1, 'a@x.com')
ON CONFLICT (id) DO NOTHING;

-- Fix 2: update on conflict (upsert)
INSERT INTO users (id, email) VALUES (1, 'a@x.com')
ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;

-- Fix 3: update existing row explicitly
UPDATE users SET email = 'a@x.com' WHERE id = 1;

-- Fix 4: reset out-of-sync sequence (the sneaky cause)
SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));
-- or, if the table is empty:
SELECT setval('users_id_seq', 1, false);

-- Verify next id will not collide:
SELECT nextval('users_id_seq');`,
    steps: [
      "Read the DETAIL line: it names the conflicting key and value - that tells you which unique constraint failed",
      "If you passed an explicit id, check that row exists: SELECT * FROM users WHERE id = 1;",
      "If your INSERT has no id and the error mentions users_pkey, the sequence is out of sync - reset it: SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));",
      "Choose a conflict strategy: ON CONFLICT DO NOTHING (skip), ON CONFLICT DO UPDATE (upsert), or UPDATE the row explicitly",
      "If you are migrating data, wrap in a transaction: BEGIN; ... COMMIT; so a failed insert does not leave half-loaded state",
      "Verify with SELECT * FROM users WHERE <unique_column> = <value>;"
    ],
    faqs: [
      {q: "What is SQLSTATE 23505?", a: "PostgreSQL's error code for unique_violation. The error message uses the constraint name (users_email_key) and DETAIL to name the conflicting value."},
      {q: "Why does INSERT without an id still fail with duplicate key?", a: "The sequence driving your SERIAL/BIGSERIAL/IDENTITY column is behind the actual MAX(id) in the table (common after a dump-and-restore or a manual id insert). Reset it: SELECT setval('table_id_seq', (SELECT MAX(id) FROM table));"},
      {q: "What is the difference between ON CONFLICT DO NOTHING and DO UPDATE?", a: "DO NOTHING skips the row silently. DO UPDATE runs the SET clause on the existing row, with EXCLUDED referring to the row that would have been inserted. Upsert is DO UPDATE."},
      {q: "Can ON CONFLICT target a specific column?", a: "Yes: ON CONFLICT (email) DO NOTHING or ON CONFLICT (email) DO UPDATE SET ... - the column must have a UNIQUE or PRIMARY KEY index on it."},
      {q: "Why does pg_dump restore fail with 23505?", a: "pg_dump does not reset sequences to match the data. After restore, the sequence starts at 1, and the first INSERT collides. Fix all sequences at once: for every sequence SELECT setval(s, (SELECT MAX(id) FROM its_table));"}
    ],
    deepDive: [
      {
        heading: 'Reading the 23505 message',
        blocks: [
          `The DETAIL line names the exact conflicting key and value: "Key (email)=(a@x.com) already exists." That is your pinpoint - email is the unique column, a@x.com is the existing value.`,
          `The constraint name (e.g. users_email_key) tells you which unique index to look at. PostgreSQL auto-names the constraint after the column: <table>_<column>_key.`
        ]
      },
      {
        heading: 'The #1 cause: sequence out of sync after restore',
        blocks: [
          `Run \`SELECT pg_get_serial_sequence('users', 'id');\` to find the sequence name. Then \`SELECT last_value FROM users_id_seq;\` and compare with \`SELECT MAX(id) FROM users;\`. If the sequence is behind MAX, the next INSERT will collide.`,
          `Fix: \`SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));\`. Do this for every table after a pg_dump restore - it is the single most common cause of 23505 in production.`
        ]
      },
      {
        heading: 'ON CONFLICT patterns',
        blocks: [
          `\`ON CONFLICT (email) DO NOTHING\` skips the row silently. \`ON CONFLICT (email) DO UPDATE SET ...\` upserts - EXCLUDED refers to the row that would have been inserted.`,
          `If you omit the target column (\`ON CONFLICT DO NOTHING\`), PostgreSQL matches any unique constraint. Useful for bulk inserts where you do not know which column will conflict.`
        ]
      },
      {
        heading: 'Bulk restore after pg_dump: find all out-of-sync sequences',
        blocks: [
          `Run this script after every restore: \`SELECT setval(seq, (SELECT MAX(id) FROM tbl)) FROM (SELECT 'users' AS tbl, 'users_id_seq' AS seq UNION ALL SELECT 'orders', 'orders_id_seq') t;\`.`,
          `Better: \`pg_dump\` does not reset sequences to match data by default. Always run a sequence-reset step at the end of your restore script.`
        ]
      }
    ],
    related: ['mysql-error-1062-duplicate-entry', 'postgresql-column-does-not-exist'],
    searchKeywords: ["postgresql duplicate key", "unique constraint violation postgres", "postgres error 23505", "on conflict do nothing postgres", "postgres sequence out of sync"]
  },
  {
    slug: 'mysql-error-1055-only-full-group-by',
    title: "Fix MySQL ERROR 1055: only_full_group_by Error",
    exactMessage: "ERROR 1055 (42000): Expression #1 of SELECT list is not in GROUP BY clause and contains nonaggregated column 'db.users.name' which is not functionally dependent on columns in GROUP BY clause; this is incompatible with sql_mode=only_full_group_by",
    metaTitle: "Fix MySQL ERROR 1055: only_full_group_by Error",
    metaDescription: "Fix MySQL ERROR 1055 only_full_group_by. Correct your GROUP BY, use aggregates or ANY_VALUE, and avoid disabling SQL mode.",
    shortAnswer: "MySQL ERROR 1055 means your SELECT has a non-aggregated column that is not in the GROUP BY clause, which is incompatible with ONLY_FULL_GROUP_BY mode (the default in MySQL 5.7+). Fix it by adding the column to GROUP BY, wrapping it in an aggregate like MAX() or ANY_VALUE(), or - as a last resort - disabling ONLY_FULL_GROUP_BY for the session.",
    cause: "MySQL 5.7+ enables ONLY_FULL_GROUP_BY by default. It requires every non-aggregated column in SELECT to appear in GROUP BY (or be functionally dependent on a grouped column, e.g. a primary key). ERROR 1055 fires when neither is true. Common causes: SELECT id, name, COUNT(*) GROUP BY id (name is not grouped and not aggregated), or joining a table where the SELECT includes a column from the joined table that is not grouped. The fix is almost always to either aggregate the column or add it to GROUP BY - disabling the mode hides real bugs.",
    badCode: `-- Wrong: name is not in GROUP BY and not aggregated
SELECT id, name, COUNT(*) FROM users GROUP BY id;
-- ERROR 1055 (42000): Expression #2 of SELECT list is not in
-- GROUP BY clause and contains nonaggregated column
-- 'shop.users.name' ... incompatible with sql_mode=only_full_group_by

-- Wrong: ORDER BY column not in GROUP BY
SELECT id, COUNT(*) FROM users GROUP BY id ORDER BY name;`,
    goodCode: `-- Fix 1: add the column to GROUP BY
SELECT id, name, COUNT(*) FROM users GROUP BY id, name;

-- Fix 2: aggregate the column (pick a representative value)
SELECT id, MAX(name) AS name, COUNT(*) FROM users GROUP BY id;

-- Fix 3: ANY_VALUE (MySQL 5.7+) - no-op aggregate for readability
SELECT id, ANY_VALUE(name) AS name, COUNT(*) FROM users GROUP BY id;

-- Fix 4: for ORDER BY, use an aggregate
SELECT id, MAX(name) AS name, COUNT(*) FROM users
GROUP BY id ORDER BY MAX(name);

-- Fix 5 (last resort, session only - hides bugs):
SET SESSION sql_mode = REPLACE(@@sql_mode, 'ONLY_FULL_GROUP_BY', '');`,
    steps: [
      "Identify the offending column from the error message - it names the column and the table",
      "Decide what the query should return: a specific value per group? then GROUP BY it or use an aggregate",
      "Add the column to GROUP BY: GROUP BY id, name - one-line fix, explicit",
      "Or wrap in an aggregate: MAX(name), MIN(name), or ANY_VALUE(name) if you only need a representative value",
      "If ORDER BY references a non-grouped column, wrap it in an aggregate too (ORDER BY MAX(name))",
      "Do NOT globally disable ONLY_FULL_GROUP_BY - it hides real bugs and differs from MySQL 5.6 behavior"
    ],
    faqs: [
      {q: "What is ONLY_FULL_GROUP_BY and why does it exist?", a: "It is a SQL mode that requires SELECT columns to be either grouped or aggregated. It exists because MySQL 5.6 and earlier returned arbitrary values from non-grouped columns - unpredictable. 5.7+ made the strict behavior the default."},
      {q: "Should I disable ONLY_FULL_GROUP_BY to fix this?", a: "As a last resort for a legacy app, maybe. But it hides real bugs (arbitrary rows can appear in SELECT). Fix the query instead - add the column to GROUP BY or use an aggregate."},
      {q: "What is ANY_VALUE()?", a: "A MySQL 5.7+ aggregate that tells the optimizer 'I know this column is not grouped, give me any value'. It is a no-op at runtime and silences ONLY_FULL_GROUP_BY for that column."},
      {q: "Can I use functional dependency to avoid adding to GROUP BY?", a: "Yes - if the non-grouped column is functionally dependent on a grouped PRIMARY KEY (e.g. SELECT id, name GROUP BY id when id is the primary key of users), ONLY_FULL_GROUP_BY allows it. MySQL detects this automatically."},
      {q: "How do I find which SQL mode is currently set?", a: "Run SELECT @@sql_mode; - the output is a comma-separated list. Look for ONLY_FULL_GROUP_BY. To change: SET SESSION sql_mode = '...'; for the session, or SET GLOBAL sql_mode = '...'; for the whole server."}
    ],
    deepDive: [
      {
        heading: 'Reading the 1055 message',
        blocks: [
          `The message names the offending column and its position in the SELECT list: "Expression #2 of SELECT list is not in GROUP BY clause and contains nonaggregated column 'shop.users.name'". That is your pinpoint - the column name and the expression number.`,
          `MySQL 5.7+ enables ONLY_FULL_GROUP_BY by default. It requires every non-aggregated column in SELECT to appear in GROUP BY, or to be functionally dependent on a grouped column (e.g. a primary key).`
        ]
      },
      {
        heading: 'Diagnostic: confirm SQL mode and functional dependency',
        blocks: [
          `Run \`SELECT @@sql_mode;\` - look for ONLY_FULL_GROUP_BY. If it is set, that is your cause.`,
          `If your query has \`SELECT id, name, COUNT(*) GROUP BY id\` and id is the PRIMARY KEY of users, PostgreSQL and MySQL 5.7+ allow this (functional dependency). If name is not functionally dependent on id, the query fails.`
        ]
      },
      {
        heading: 'Fix properly: GROUP BY or aggregate',
        blocks: [
          `Add the column: \`GROUP BY id, name\` (one-line fix, explicit). Or wrap in an aggregate: \`MAX(name)\`, \`MIN(name)\`, or \`ANY_VALUE(name)\` for a representative value.`,
          `If ORDER BY references a non-grouped column, wrap it too: \`ORDER BY MAX(name)\`. Do not disable ONLY_FULL_GROUP_BY globally - it hides real bugs.`
        ]
      },
      {
        heading: 'Legacy app migration: 5.6 to 5.7+',
        blocks: [
          `Apps written for MySQL 5.6 often rely on arbitrary row selection. If you cannot fix 200 queries overnight, run \`SET SESSION sql_mode = REPLACE(@@sql_mode, 'ONLY_FULL_GROUP_BY', '')\` for the migration window - then fix queries one by one.`,
          `Best practice: keep ONLY_FULL_GROUP_BY enabled and fix queries. Disabling it means a SELECT can return arbitrary values from non-grouped columns - a silent bug that varies between MySQL versions.`
        ]
      }
    ],
    related: ['mysql-error-1054-unknown-column', 'mysql-error-1062-duplicate-entry'],
    searchKeywords: ["mysql error 1055", "only_full_group_by", "mysql group by error", "mysql 1055 fix", "any_value mysql"]
  },
  {
    slug: 'mysql-error-1049-unknown-database',
    title: "Fix MySQL ERROR 1049: Unknown Database 'x'",
    exactMessage: "ERROR 1049 (42000): Unknown database 'mydb'",
    metaTitle: "Fix MySQL ERROR 1049: Unknown Database 'x' (42000)",
    metaDescription: "Fix MySQL ERROR 1049 (42000) unknown database. Check database name spelling, verify it exists, and create it if missing with real commands.",
    shortAnswer: "MySQL ERROR 1049 means the database name you passed (on the command line, in USE, or in a connection string) does not exist on the server. Fix it by checking SHOW DATABASES; for the exact name, creating the database with CREATE DATABASE, or correcting the spelling - MySQL database names are case-sensitive on Linux.",
    cause: "MySQL resolves the database name at connect time (from the connection string or USE db_name) or at query time. If no schema with that name exists, it returns ERROR 1049. Causes: typo, database never created, database dropped, connecting to the wrong server/port, wrong case (Linux is case-sensitive for DB names by default; Windows is not), or an unset env var that left the name empty.",
    badCode: `-- Wrong: database was never created
$ mysql -u root -p mydb
ERROR 1049 (42000): Unknown database 'mydb'

-- Wrong: case-sensitive name on Linux
mysql> USE MyDB;
ERROR 1049 (42000): Unknown database 'MyDB'
-- (the actual DB is 'mydb', lowercase)

-- Wrong: dropped it by accident
mysql> DROP DATABASE mydb;
-- ...later...
mysql> USE mydb;
ERROR 1049 (42000): Unknown database 'mydb'`,
    goodCode: `-- Fix 1: list all databases to find the real name
SHOW DATABASES;
-- or: SELECT schema_name FROM information_schema.schemata;

-- Fix 2: create the missing database
CREATE DATABASE mydb
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mydb;

-- Fix 3: correct the case on Linux
USE mydb;  -- not MyDB

-- Fix 4: check server/port if you have multiple MySQL instances
SELECT @@hostname, @@port;
-- Compare with the connection string you used`,
    steps: [
      "Run SHOW DATABASES; to see all database names - look for the exact spelling including case",
      "If the database does not exist, create it: CREATE DATABASE name CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;",
      "If you suspect a case issue, remember Linux MySQL is case-sensitive for database names by default; check with SHOW VARIABLES LIKE 'lower_case_table_names';",
      "Verify you are on the right server: SELECT @@hostname, @@port; - compare with your connection string",
      "Check environment variables or ORM config for a typo in the DB name (a common source of 1049 in CI/CD)",
      "If you accidentally dropped it, restore from backup - there is no undo"
    ],
    faqs: [
      {q: "Is MySQL database name case-sensitive?", a: "On Linux, yes (by default). On Windows and macOS, no. Controlled by lower_case_table_names: 0 = case-sensitive (Linux), 1 = folded to lowercase (Windows), 2 = stored as-is but compared case-insensitively (macOS)."},
      {q: "Can I recreate a dropped database?", a: "Yes with CREATE DATABASE - but only the schema, not the data. Restore from your most recent mysqldump backup: mysql -u root -p mydb < backup.sql."},
      {q: "Why do I get 1049 in Docker but not locally?", a: "The container's MYSQL_DATABASE env var (or the connection string) may reference a name that was not created in this container. Check docker logs and the container's env."},
      {q: "Does CREATE DATABASE IF NOT EXISTS help?", a: "It prevents the database already exists error, not 1049. To fix 1049, the database must exist when USE runs - so create it first in your init script."},
      {q: "How do I check which databases a user can access?", a: "Run SHOW GRANTS FOR 'user'@'host'; - the output lists the databases and privileges. A user may see a database exists but not have access."}
    ],
    deepDive: [
      {
        heading: 'Reading the 1049 message',
        blocks: [
          `The message names the exact database it tried to use: "Unknown database 'mydb'". That is your clue - the name passed on the command line, in USE, or in the connection string does not exist.`,
          `Common causes: typo, database never created, database dropped, wrong server/port, case-sensitivity (Linux is case-sensitive for DB names by default), or an unset env var that left the name empty.`
        ]
      },
      {
        heading: 'Diagnostic: list all databases and check where you are',
        blocks: [
          `Run \`SHOW DATABASES;\` - this lists every schema on this server. Also check \`SELECT @@hostname, @@port;\` - if you have multiple MySQL instances (Docker vs host), the database may exist on one and not the other.`,
          `Check case sensitivity: \`SHOW VARIABLES LIKE 'lower_case_table_names';\` - 0 means case-sensitive (Linux default), 1 means folded to lowercase (Windows).`
        ]
      },
      {
        heading: 'Docker trap: MYSQL_DATABASE env var',
        blocks: [
          `The MYSQL_DATABASE env var in docker-compose only takes effect on first container creation (when the volume is empty). If you change it later, the old database remains and the new name does not exist.`,
          `Fix: create it explicitly in an init.sql script mounted at /docker-entrypoint-initdb.d/, or run \`CREATE DATABASE IF NOT EXISTS name;\` in your app startup.`
        ]
      },
      {
        heading: 'Recovery: dropped the database by accident',
        blocks: [
          `There is no UNDO for DROP DATABASE. Restore from your most recent mysqldump: \`mysql -u root -p < backup.sql\`. The CREATE DATABASE is in the dump file; the USE statement is not - add \`CREATE DATABASE mydb; USE mydb;\` at the top of the restore.`,
          `If the dump does not include CREATE DATABASE (mysqldump --no-create-db), run it manually before restoring.`
        ]
      }
    ],
    related: ['mysql-error-1146-table-doesnt-exist', 'mysql-error-1045-access-denied'],
    searchKeywords: ["mysql error 1049", "unknown database mysql", "mysql error 1049 fix", "mysql create database", "mysql unknown database 42000"]
  },
  {
    slug: 'postgresql-relation-does-not-exist',
    title: "Fix PostgreSQL ERROR: relation does not exist (42P01)",
    exactMessage: "ERROR: relation \"users\" does not exist\nLINE 1: SELECT * FROM users;",
    metaTitle: "Fix PostgreSQL ERROR: relation does not exist (42P01)",
    metaDescription: "Fix PostgreSQL 'relation does not exist' (42P01). See how schema, quotes and search_path cause it, with real queries and fixes.",
    shortAnswer: "PostgreSQL error 42P01 means the table, view, or sequence you referenced does not exist in the current search_path, or you quoted an identifier with different case than the one it was created with. Fix by qualifying with schema (public.users), quoting correctly, or setting search_path to the right schema.",
    cause: "PostgreSQL resolves unqualified table names against search_path (default: \"$user\", public). If no table by that name exists in any schema in search_path, it raises 42P01. Causes: table never created, wrong schema (created in a non-public schema like app.users, not in search_path), quoted identifier case mismatch (users vs \"Users\"), search_path misconfigured (common in Supabase and RDS), or typo. The error names the relation - read the exact case.",
    badCode: `-- Wrong: quoted identifier with different case
SELECT * FROM "Users";
-- ERROR: relation "Users" does not exist
-- (the table was created as users, lowercase)

-- Wrong: table created in a schema not in search_path
CREATE TABLE app.users (id int);
SELECT * FROM users;
-- ERROR: relation "users" does not exist

-- Wrong: search_path reset after reconnect
SET search_path = app;
-- (connection ends)
SELECT * FROM users;
-- ERROR: relation "users" does not exist (now searching $user, public)`,
    goodCode: `-- Fix 1: use the exact unquoted name (PG folds to lowercase)
SELECT * FROM users;

-- Fix 2: qualify with schema
SELECT * FROM public.users;
SELECT * FROM app.users;

-- Fix 3: set search_path for the session
SET search_path TO app, public;
SELECT * FROM users;

-- Fix 4: verify the table exists and which schema
SELECT table_schema, table_name FROM information_schema.tables
WHERE table_name = 'users';
-- Or: \\dt users  (in psql)`,
    steps: [
      "Read the error exactly: relation users does not exist - note the case (unquoted vs quoted)",
      "List tables in your schemas: SELECT table_schema, table_name FROM information_schema.tables WHERE table_name = 'users'; or in psql use \\dt",
      "Check your search_path: SHOW search_path; - if the table is in app but search_path is $user, public, add app",
      "Try qualifying the table: SELECT * FROM app.users; or public.users",
      "If the identifier is mixed-case and quoted in CREATE, quote it consistently: SELECT * FROM \"Users\"",
      "Fix search_path permanently: ALTER DATABASE mydb SET search_path TO app, public;"
    ],
    faqs: [
      {q: "What is search_path and why does it matter?", a: "search_path is the list of schemas PostgreSQL searches for unqualified names. Default: $user, public. If your table is in a different schema (e.g. app.users) and app is not in search_path, unqualified SELECT fails with 42P01."},
      {q: "Why does \"Users\" fail but users works?", a: "PostgreSQL folds unquoted names to lowercase (Users to users). Quoted names preserve case exactly. If the table was created as users, quoted \"Users\" looks for a table literally named with capital U - which does not exist."},
      {q: "What is the difference between 42P01 and 42703?", a: "42P01 is undefined_table (relation does not exist). 42703 is undefined_column (column does not exist). Both are syntax-class errors but different objects."},
      {q: "I see the table in pgAdmin but my query fails. Why?", a: "pgAdmin and your connection may use different search_paths. Check SHOW search_path; in your psql session. Try qualifying: public.users or your_schema.users."},
      {q: "How do I fix this in Supabase?", a: "Supabase puts user tables in the public schema, but RLS and search_path settings can differ for API roles. Explicitly SET search_path = public; or qualify: public.users."}
    ],
    deepDive: [
      {
        heading: 'Reading the 42P01 message',
        blocks: [
          `PostgreSQL uses "relation" for tables, views, sequences, and foreign tables. So \`relation "users" does not exist\` can mean any of these objects is missing in the current search_path.`,
          `The name's case matters: unquoted users folds to lowercase, quoted "Users" looks for exact case. If CREATE TABLE used "Users", you must query "Users" - not users.`
        ]
      },
      {
        heading: 'Diagnostic: search_path and where the table lives',
        blocks: [
          `Run \`SHOW search_path;\` - default is "$user", public. If your table is in a schema like app.users and app is not in search_path, unqualified SELECT * FROM users fails.`,
          `Find where the table actually is: \`SELECT table_schema, table_name FROM information_schema.tables WHERE table_name = 'users';\`. This lists every schema containing that table name.`
        ]
      },
      {
        heading: 'pgAdmin vs psql: different search_path',
        blocks: [
          `pgAdmin and psql can have different search_paths, especially after reconnecting. A query that works in pgAdmin may fail in psql - and vice versa.`,
          `Fix: always qualify table names with schema: \`SELECT * FROM app.users\`. Or set search_path explicitly: \`SET search_path TO app, public;\` at the start of your session or in the connection string.`
        ]
      },
      {
        heading: 'Supabase and RLS gotcha',
        blocks: [
          `Supabase puts user tables in public, but API roles (anon, authenticated) may have a different search_path or RLS policies. A relation exists in public but is not visible to the role.`,
          `Fix: explicitly set search_path in your Supabase client, or qualify: \`SELECT * FROM public.users\`. Check RLS policies - a policy might exclude the rows, but that raises no error (empty result), not 42P01.`
        ]
      }
    ],
    related: ['postgresql-column-does-not-exist', 'mysql-error-1146-table-doesnt-exist'],
    searchKeywords: ["postgresql relation does not exist", "postgres error 42p01", "postgresql table does not exist", "postgres search_path", "postgresql relation error"]
  },
  {
    slug: 'mysql-error-1146-table-doesnt-exist',
    title: "Fix MySQL ERROR 1146: Table Doesn't Exist",
    exactMessage: "ERROR 1146 (42S02): Table 'mydb.users' doesn't exist",
    metaTitle: "Fix MySQL ERROR 1146: Table 'x.y' doesn't exist (42S02)",
    metaDescription: "Fix MySQL ERROR 1146 (42S02) table doesn't exist. Check spelling, database selection, case sensitivity and migrations with real queries.",
    shortAnswer: "MySQL ERROR 1146 means the table named in your query does not exist in the currently selected database, or it exists under a different name (case sensitivity on Linux). Fix it by checking SHOW TABLES;, qualifying with the right database (db.table), or applying the migration that creates the table.",
    cause: "MySQL resolves unqualified table names against the current database (selected by USE or the connection string). If no table by that name exists in that database, ERROR 1146 fires. Causes: typo, table was dropped, wrong database selected (USE other_db), case-sensitivity mismatch on Linux (MySQL on Linux is case-sensitive for table names by default), migration not applied in this environment, or query for table in different schema. The error message names both database and table.",
    badCode: `-- Wrong: table was renamed or dropped
SELECT * FROM users;
-- ERROR 1146 (42S02): Table 'mydb.users' doesn't exist

-- Wrong: case sensitivity on Linux
SELECT * FROM Users;
-- ERROR 1146: Table 'mydb.Users' doesn't exist
-- (the actual table is 'users', lowercase)

-- Wrong: wrong database selected
USE analytics;
SELECT * FROM users;
-- ERROR 1146: Table 'analytics.users' doesn't exist
-- (users lives in 'mydb', not 'analytics')`,
    goodCode: `-- Fix 1: list tables in current database
SHOW TABLES;
-- or: SELECT table_name FROM information_schema.tables
--     WHERE table_schema = DATABASE();

-- Fix 2: qualify with the right database
SELECT * FROM mydb.users;

-- Fix 3: switch to the right database first
USE mydb;
SELECT * FROM users;

-- Fix 4: case sensitivity - use the exact case stored
SELECT * FROM users;   -- not Users

-- Fix 5: check if migration was applied
SELECT * FROM information_schema.tables
WHERE table_schema = 'mydb' AND table_name = 'users';

-- Fix 6: if table truly missing, run migration or create:
-- CREATE TABLE users (...);`,
    steps: [
      "Check SHOW TABLES; in the current database - confirms the table name and case",
      "Look at the error message: it names db.table - verify both are correct",
      "If the DB is wrong, switch with USE correct_db; or qualify: SELECT * FROM correct_db.users;",
      "On Linux, MySQL table names are case-sensitive by default - use the exact case shown by SHOW TABLES",
      "If the table should have been created by a migration, verify it ran: SELECT * FROM information_schema.tables WHERE table_name = 'users';",
      "If truly missing, run the migration or restore from backup"
    ],
    faqs: [
      {q: "Why does the table exist in phpMyAdmin but not in my query?", a: "You are likely connected to a different database or server. Check SELECT DATABASE(); in your query session, and verify the db.table name in the error."},
      {q: "Is MySQL table name case-sensitive?", a: "On Linux, yes (default lower_case_table_names=0). On Windows, no (lower_case_table_names=1). On macOS, case-insensitive but preserved (2). Check with SHOW VARIABLES LIKE 'lower_case_table_names';"},
      {q: "What is the difference between ERROR 1146 and 1049?", a: "1146 = table does not exist (42S02). 1049 = database does not exist (42000). Check the object named in the error: Table vs database."},
      {q: "How do I find where a table lives?", a: "Run SELECT table_schema FROM information_schema.tables WHERE table_name = 'users'; - this lists every schema containing that table name."},
      {q: "Does ERROR 1146 happen in Docker?", a: "Yes - a common cause is connecting to the container's DB before the init script creates the table. Check docker logs for errors in init.sql; the API may need to wait or retry."}
    ],
    deepDive: [
      {
        heading: 'Reading the 1146 message',
        blocks: [
          `The message names both the database and the table: "Table 'mydb.users' doesn't exist". That tells you which database MySQL was using and which table it could not find.`,
          `If the database name is unexpected, that is your cause - you are on the wrong database. If the table name looks right but the case is different (Users vs users), that is the Linux case-sensitivity issue.`
        ]
      },
      {
        heading: 'Diagnostic: which tables exist and where',
        blocks: [
          `Run \`SHOW TABLES;\` in the current database - this lists all tables. Or \`SELECT table_schema, table_name FROM information_schema.tables WHERE table_name = 'users';\` to find the table across all schemas.`,
          `Check which database you are on: \`SELECT DATABASE();\` - if it is not what you expect, USE the correct one or qualify: \`SELECT * FROM correct_db.users;\`.`
        ]
      },
      {
        heading: 'Docker and init scripts',
        blocks: [
          `A very common pattern: docker-compose starts MySQL, your API connects before the init.sql has finished creating tables, and the first query fires 1146. The container is up but the schema is not.`,
          `Fix: add a healthcheck (mysqladmin ping) and retry logic in your app, or wait for the init.sql to finish before exposing the app. Also verify the init.sql ran: docker logs <container> | grep -i "init".`
        ]
      },
      {
        heading: 'Case sensitivity on Linux',
        blocks: [
          `MySQL on Linux is case-sensitive for table names by default (lower_case_table_names=0). On Windows, it folds to lowercase (1). On macOS, it is case-insensitive but preserved (2).`,
          `If your app was developed on macOS or Windows, a query SELECT * FROM Users might work locally but fail on Linux. Use lowercase everywhere: SELECT * FROM users.`
        ]
      }
    ],
    related: ['mysql-error-1049-unknown-database', 'mysql-error-1054-unknown-column'],
    searchKeywords: ["mysql error 1146", "table doesn't exist mysql", "mysql error 1146 42s02", "mysql table not found", "mysql table does not exist fix"]
  },
  {
    slug: 'mysql-error-1064-sql-syntax',
    title: "Fix MySQL ERROR 1064: SQL Syntax Error (42000)",
    exactMessage: "ERROR 1064 (42000): You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near 'FORM users' at line 1",
    metaTitle: "Fix MySQL ERROR 1064: SQL Syntax Error (42000)",
    metaDescription: "Fix MySQL ERROR 1064 (42000) SQL syntax error. Find the exact typo from the 'near X' pointer and fix reserved words, quotes and missing commas with real queries.",
    shortAnswer: "MySQL ERROR 1064 means the SQL parser could not understand part of your query. The message names the exact position: 'near X' is the token where parsing broke. Look at the token BEFORE X - it is almost always a typo (FORM instead of FROM), a reserved word used as an identifier (order, group), a missing comma, or an unclosed quote.",
    cause: "MySQL parses your query before executing. When it hits a token it cannot place in the grammar, it stops and reports ERROR 1064. The 'near X' pointer shows the token where the parser was confused - not necessarily the token that is wrong. For example, a missing comma before X makes X look like the problem, but the fix is the comma. The 'at line N' part tells you the line in multi-line queries.",
    badCode: `-- Wrong 1: typo (FORM instead of FROM)
SELECT * FORM users;

-- Wrong 2: reserved word as identifier without backticks
SELECT * FROM order WHERE id = 1;

-- Wrong 3: missing comma in SELECT list
SELECT id name FROM users;

-- Wrong 4: unclosed quote
SELECT * FROM users WHERE name = 'samrat;

-- Wrong 5: wrong quote type
SELECT * FROM users WHERE id = "1";  -- double quotes mean identifier, not string`,
    goodCode: `-- Fix 1: correct the keyword
SELECT * FROM users;

-- Fix 2: quote reserved words with backticks
SELECT * FROM \`order\` WHERE id = 1;

-- Fix 3: add the comma
SELECT id, name FROM users;

-- Fix 4: close the quote
SELECT * FROM users WHERE name = 'samrat';

-- Fix 5: use single quotes for strings
SELECT * FROM users WHERE id = '1';
SELECT * FROM \`users\` WHERE id = '1';`,
    steps: [
      "Read the 'near X at line N' part - X is the token where the parser stopped",
      "Look at the token BEFORE X - a missing comma, unclosed paren, or unclosed quote is usually the real fix",
      "Check for typos in SQL keywords (FORM, SELET, WHER, GRUOP, ORDER BY misspelled)",
      "If the identifier is a reserved word (order, group, table, user, key, range), wrap it in backticks: \`order\`",
      "Verify string quotes are balanced - a missing ' turns the rest of the query into one string",
      "Use prepared statements for user-supplied values to avoid quote issues entirely"
    ],
    faqs: [
      {q: "What does 'near X' mean in ERROR 1064?", a: "X is the token where the parser got confused. The actual mistake is often the token just before X - a missing comma, unclosed paren, or unclosed quote."},
      {q: "How do I fix a reserved word used as a table or column name?", a: "Wrap it in backticks: SELECT * FROM \`order\`; or rename it (orders, order_items). MySQL reserves ORDER, GROUP, TABLE, USER, KEY, INDEX, RANGE, and about 200 more."},
      {q: "Why does the error point to a token that looks fine?", a: "ERROR 1064 points to the position where the grammar broke, not necessarily the wrong token. If you see 'near FROM' and the FROM looks right, check the SELECT list before FROM - a missing comma causes it."},
      {q: "Does ERROR 1064 have different codes for different syntax problems?", a: "No - 1064 is a catch-all for any parse error. The 'near X' pointer is your only clue. Some specific issues get their own codes (1054 unknown column, 1146 table not exist)."},
      {q: "I get 1064 only in production, not locally. Why?", a: "Different MySQL versions or sql_mode settings. A query that parses on MySQL 5.7 may fail on 8.0 if it uses a newly reserved word. Run SELECT @@version; SELECT @@sql_mode; on both and compare."}
    ],
    related: ['mysql-error-1054-unknown-column', 'postgresql-column-does-not-exist'],
    deepDive: [
      {
        heading: 'Reading the 1064 pointer like a pro',
        blocks: [
          `The message "near 'X' at line N" gives you two coordinates: the exact token (X) and the line (N). If N is 1 on a single-line query, X is your only clue. If N > 1, jump to line N of your query first - the mistake may be on that line or the one before it.`,
          `Try this: copy the query, put the caret (^) under the X position, then count backwards - a missing comma, an unclosed parenthesis, or an unclosed single quote usually appears within 10 characters of the pointer.`
        ]
      },
      {
        heading: 'Reserved words that cause 1064 most often',
        blocks: [
          `ORDER, GROUP, TABLE, USER, KEY, INDEX, RANGE, ROWS, LEAD, LAG, CUME_DIST, PERCENT_RANK are reserved in MySQL 8.0 and 5.7. Using them as column or table names without backticks triggers 1064 immediately.`,
          `The full list is ~250 words - check with \`SELECT word FROM information_schema.keywords WHERE reserved = 1;\` or the MySQL manual. Wrap any of them in backticks: \`order\`, \`group\`.`
        ]
      },
      {
        heading: 'Quote handling: single, double, backtick',
        blocks: [
          `Single quotes (') - string literals: WHERE name = 'samrat'. Double quotes (") - identifier quoting in ANSI mode, but MySQL default treats them as strings; use backticks for identifiers instead. Backticks (\`) - identifiers: SELECT * FROM \`order\`.`,
          `If you set ANSI_QUOTES in sql_mode, double quotes become identifier quoting - a query like WHERE name = "samrat" then fails because "samrat" is treated as a column name. Check your sql_mode.`
        ]
      },
      {
        heading: 'Prepared statements prevent 1064 from user input',
        blocks: [
          `When a user input is pasted directly into SQL, an apostrophe breaks the query: \`WHERE name = 'O'Brien'\` becomes a 1064 because the second ' closes the string. Also a classic SQL injection vector.`,
          `Use prepared statements: MySQL 8.0 with \`PREPARE stmt FROM 'SELECT * FROM users WHERE name = ?';\` and \`EXECUTE stmt USING @name;\`. Every language driver (JDBC, PyMySQL, mysql2, PDO) has parameterized queries - always use them for user input.`
        ]
      }
    ],
    searchKeywords: ["mysql error 1064", "mysql syntax error 42000", "you have an error in your sql syntax", "mysql 1064 fix", "mysql near from syntax error"]
  },
  {
    slug: 'mysql-error-2002-cant-connect-localhost',
    title: "Fix MySQL ERROR 2002: Can't Connect to Local Server",
    exactMessage: "ERROR 2002 (HY000): Can't connect to local MySQL server through socket '/var/run/mysqld/mysqld.sock' (2)",
    metaTitle: "Fix MySQL ERROR 2002: Can't Connect to Local Server",
    metaDescription: "Fix MySQL ERROR 2002 (HY000) 'Can't connect to local MySQL server'. Check server status, socket path, port and Docker networking with real commands.",
    shortAnswer: "MySQL ERROR 2002 means the client could not reach the server on the local Unix socket (or TCP port). The most common cause is that mysqld is not running - check with systemctl status mysql. If it is running, the socket path in your client config does not match the one mysqld actually created, or you are inside Docker where mysqld runs in another container.",
    cause: "When you run mysql -u root -p without -h, the client uses the Unix socket path compiled into it (usually /var/run/mysqld/mysqld.sock on Linux or /tmp/mysql.sock on macOS). ERROR 2002 means nothing listens there. Causes: mysqld not started, service crashed, socket path configured differently in my.cnf (custom datadir), or Docker where you must use TCP. The message shows the exact socket path the client tried - that is your first clue.",
    badCode: `-- Wrong 1: mysqld is not running
$ mysql -u root -p
ERROR 2002 (HY000): Can't connect to local MySQL server through socket
  '/var/run/mysqld/mysqld.sock' (2)

-- Wrong 2: socket path mismatch (custom my.cnf)
$ mysql -u root -p
-- my.cnf has socket=/tmp/mysql.sock but client defaults to /var/run/mysqld/mysqld.sock

-- Wrong 3: connecting from host while MySQL is in Docker
$ mysql -u root -p
-- ERROR 2002 - the client tries the local socket, not the container

-- Wrong 4: mysqld crashed (check the error log)
$ sudo tail /var/log/mysql/error.log`,
    goodCode: `-- Fix 1: start mysqld
$ sudo systemctl start mysql
$ sudo systemctl status mysql

-- Fix 2: find the actual socket path
$ sudo find / -type s -name "mysqld.sock" 2>/dev/null
$ mysql --socket=/path/to/mysqld.sock -u root -p

-- Fix 3: for Docker, connect via TCP
$ mysql -h 127.0.0.1 -P 3306 -u root -p

-- Fix 4: check what port mysqld is listening on
$ sudo ss -tlnp | grep mysqld

-- Fix 5: verify the server error log for crash reasons
$ sudo tail -50 /var/log/mysql/error.log`,
    steps: [
      "Check server status: sudo systemctl status mysql (or mariadb on RHEL)",
      "If not running, start it: sudo systemctl start mysql - then check status again",
      "Find the actual socket: sudo find / -type s -name 'mysqld.sock' 2>/dev/null",
      "Connect using the right socket: mysql --socket=/actual/path -u root -p",
      "If inside Docker, use TCP: mysql -h 127.0.0.1 -P 3306 -u root -p (not socket)",
      "Check mysqld error log for crash reasons: sudo tail /var/log/mysql/error.log"
    ],
    faqs: [
      {q: "What is a Unix socket and why does MySQL use it?", a: "A Unix domain socket is a file-based IPC endpoint - faster than TCP for local connections. MySQL creates /var/run/mysqld/mysqld.sock by default. When you run mysql without -h, it uses the socket; with -h 127.0.0.1 it uses TCP."},
      {q: "How do I know if mysqld is running?", a: "Run sudo systemctl status mysql. Active (running) means it is up. If inactive, start it: sudo systemctl start mysql. Check error log at /var/log/mysql/error.log for crashes."},
      {q: "I am in Docker and my app cannot connect. What now?", a: "MySQL in one container, app in another. Use the service name as host: mysql -h mysql-service -P 3306. Or use the host machine IP: mysql -h host.docker.internal. Never use localhost inside a container - it refers to the container itself."},
      {q: "What is the difference between ERROR 2002 and 2003?", a: "2002 is the local socket (Unix file) failed. 2003 is the TCP connection failed (host/port unreachable). Both mean the client could not reach mysqld but via different transport."},
      {q: "How do I change the default socket path?", a: "Edit /etc/mysql/mysql.conf.d/mysqld.cnf on the server: [mysqld] socket=/custom/path/mysqld.sock. Restart mysqld. Then clients use mysql --socket=/custom/path/mysqld.sock. Or set socket= in your client config file."}
    ],
    related: ['mysql-error-1045-access-denied', 'mysql-error-1049-unknown-database'],
    deepDive: [
      {
        heading: 'Confirming whether mysqld is actually running',
        blocks: [
          `On systemd systems: \`sudo systemctl status mysql\` (Ubuntu/Debian) or \`sudo systemctl status mysqld\` (RHEL/CentOS). Active (running) means the daemon is up. Look for "Active: active (running)" and "since <timestamp>".`,
          `Check for multiple instances: \`ps aux | grep mysqld\`. If you see no process, the server is down. If you see one but the client fails, they may use different configs (different socket paths).`
        ]
      },
      {
        heading: 'Finding the actual socket path',
        blocks: [
          `The error message shows the socket the client TRIED - not the one mysqld created. Run \`sudo find / -type s -name "*.sock" 2>/dev/null | grep mysql\` to find the actual one. Common paths: /var/run/mysqld/mysqld.sock (Ubuntu), /var/lib/mysql/mysql.sock (some custom installs), /tmp/mysql.sock (macOS Homebrew).`,
          `Also check the server config: \`grep -r socket /etc/mysql/\`. Whichever path appears, connect with \`mysql --socket=<path> -u root -p\`.`
        ]
      },
      {
        heading: 'Docker networking: never use localhost from another container',
        blocks: [
          `Inside a Docker container, localhost means the container itself - not the host. If MySQL is in one container and your app in another, use the service name: \`mysql -h mysql-db -P 3306 -u root -p\`. Compose sets up DNS automatically.`,
          `If MySQL is on the host and the app is in a container, use \`host.docker.internal\` (Docker Desktop, macOS/Windows) or the docker bridge IP (Linux: \`hostname -I\` on the host).`
        ]
      },
      {
        heading: 'Crash reasons: read the mysqld error log',
        blocks: [
          `If mysqld keeps stopping, the reason is in the error log: /var/log/mysql/error.log (Ubuntu) or /var/log/mysqld.log (RHEL). Common crash causes: out-of-memory (killed by kernel), corrupted InnoDB redo log, missing datadir permissions.`,
          `Run \`sudo tail -100 /var/log/mysql/error.log | grep -i error\` and look for the last error before the crash. Restart with \`sudo systemctl restart mysql\` - if it fails immediately, the log will show why.`
        ]
      }
    ],
    searchKeywords: ["mysql error 2002", "can't connect to local mysql server", "mysql error 2002 hy000", "mysql socket error", "mysql can't connect through socket"]
  },
  {
    slug: 'mysql-error-1048-column-cannot-be-null',
    title: "Fix MySQL ERROR 1048: Column Cannot Be Null",
    exactMessage: "ERROR 1048 (23000): Column 'email' cannot be null",
    metaTitle: "Fix MySQL ERROR 1048: Column Cannot Be Null (23000)",
    metaDescription: "Fix MySQL ERROR 1048 (23000) column cannot be null. Find the NOT NULL column, add a value, use a DEFAULT, or check ORM null handling with real queries.",
    shortAnswer: "MySQL ERROR 1048 means you tried to insert or update a column to NULL, but that column has a NOT NULL constraint. Fix by providing a value in the INSERT/UPDATE, setting a DEFAULT in the schema, or checking your ORM is not sending null for an unset field. Never relax NOT NULL without understanding the data.",
    cause: "MySQL enforces NOT NULL at write time. When the INSERT omits a NOT NULL column without a DEFAULT, or the UPDATE explicitly sets it to NULL, MySQL raises 1048 (in strict mode - default in 5.7+). In non-strict mode it silently uses an implicit default (empty string for strings, 0 for numbers) - you rarely want that. The message names the exact column that violated the constraint.",
    badCode: `-- Wrong 1: omitting NOT NULL column (no default)
CREATE TABLE users (id INT PRIMARY KEY, email VARCHAR(255) NOT NULL);
INSERT INTO users (id) VALUES (1);
-- ERROR 1048 (23000): Column 'email' cannot be null

-- Wrong 2: explicit NULL in INSERT
INSERT INTO users (id, email) VALUES (1, NULL);

-- Wrong 3: UPDATE to NULL
UPDATE users SET email = NULL WHERE id = 1;

-- Wrong 4: ORM sends null for unset field
-- user = User.objects.create(name='samrat')  # email defaults to null`,
    goodCode: `-- Fix 1: provide a value
INSERT INTO users (id, email) VALUES (1, 'a@x.com');

-- Fix 2: add DEFAULT to schema
ALTER TABLE users MODIFY email VARCHAR(255) NOT NULL DEFAULT '';
INSERT INTO users (id) VALUES (1);  -- uses default ''

-- Fix 3: exclude column from UPDATE
UPDATE users SET name = 'samrat' WHERE id = 1;

-- Fix 4: for ORM, set explicit default in model
-- Prisma: email String @default("")
-- Django: email = models.CharField(max_length=255, default='')
-- Laravel: $table->string('email')->default('');

-- Verify NOT NULL columns and defaults:
SHOW CREATE TABLE users;`,
    steps: [
      "Read the error - it names the exact column that cannot be null",
      "Run SHOW CREATE TABLE users to see which columns are NOT NULL and their DEFAULT",
      "Add a value to your INSERT: INSERT INTO users (id, email) VALUES (1, 'a@x.com')",
      "If you want a default: ALTER TABLE users MODIFY email VARCHAR(255) NOT NULL DEFAULT ''",
      "Check your ORM - ensure it sends a default for unset fields, not null",
      "Never disable strict mode to hide the error - it will silently corrupt data with empty strings"
    ],
    faqs: [
      {q: "What is the difference between NOT NULL and DEFAULT?", a: "NOT NULL forbids NULL values. DEFAULT supplies a value when the column is omitted. Together they mean: you must provide a value OR the default is used. Without a default, NOT NULL forces you to always pass a value."},
      {q: "Why does it work in dev but fail in prod?", a: "Dev may run non-strict mode (or SQLite) where NULL is inserted as empty string silently. Prod runs MySQL 5.7+ in strict mode where 1048 fires. Check SELECT @@sql_mode; on both environments."},
      {q: "How do I fix 1048 in Django, Prisma, or Laravel?", a: "Django: add default='' to the model field or pass email='' when creating. Prisma: @default('') in schema. Laravel: ->default('') in migration. All three: prefer setting a sensible default over disabling NOT NULL."},
      {q: "Should I remove the NOT NULL constraint to fix this?", a: "No - NOT NULL protects data integrity. Removing it means future bugs silently insert nulls into columns that should never be null. Add a DEFAULT instead, or fix the code to always supply a value."},
      {q: "What is MySQL strict mode?", a: "Strict mode turns implicit data conversions (NULL to empty string, string to 0) into errors. It is on by default in MySQL 5.7+ (STRICT_TRANS_TABLES). Keep it on - disabling it hides real bugs."}
    ],
    related: ['mysql-error-1062-duplicate-entry', 'mysql-error-1452-foreign-key-constraint'],
    deepDive: [
      {
        heading: 'Finding which columns are NOT NULL and their defaults',
        blocks: [
          `Run \`SHOW CREATE TABLE users;\` - the CREATE TABLE output marks every NOT NULL column and shows any DEFAULT. Example: \`email varchar(255) NOT NULL DEFAULT ''\` means email is required but defaults to empty string when omitted.`,
          `For a quick list: \`SELECT column_name, is_nullable, column_default FROM information_schema.columns WHERE table_name = 'users';\`. This shows every column's nullable status and default side by side.`
        ]
      },
      {
        heading: 'Strict mode vs non-strict mode: why silent corruption happens',
        blocks: [
          `In non-strict mode (STRICT_TRANS_TABLES disabled), MySQL silently converts NULL to empty string for a NOT NULL VARCHAR column - the INSERT succeeds with data you did not intend. This masks bugs.`,
          `Check your mode: \`SELECT @@sql_mode;\`. Modern MySQL 5.7+ enables STRICT_TRANS_TABLES by default. If you see it missing on some server, that server is silently corrupting data. Never re-enable non-strict mode just to make 1048 go away.`
        ]
      },
      {
        heading: 'ORM behavior: Django, Prisma, Laravel',
        blocks: [
          `Django: \`User.objects.create(name='samrat')\` inserts NULL for email if email has no default. Fix: add \`default=''\` to the model field or always pass email. Prisma: required fields at the schema level must be provided - use \`@default('')\` if optional.`,
          `Laravel: \`User::create(['name' => 'samrat'])\` inserts NULL for email if the migration has \`->nullable(false)\` and no default. Fix: add \`->default('')\` to the migration. All three ORMs let NULL through if the DB allows it - the fix is at the model/schema level.`
        ]
      },
      {
        heading: 'Migration strategy: adding NOT NULL to existing tables',
        blocks: [
          `Adding NOT NULL to a column that already has NULL rows fails with a different error (1138 or 1264 depending on mode). First backfill: \`UPDATE users SET email = 'unknown@example.com' WHERE email IS NULL;\`, then \`ALTER TABLE users MODIFY email VARCHAR(255) NOT NULL;\`.`,
          `For large tables, do it in a migration script with explicit backfill - never rely on strict mode to catch historical nulls. Lock the table only for the final ALTER, not the backfill.`
        ]
      }
    ],
    searchKeywords: ["mysql error 1048", "column cannot be null mysql", "mysql error 1048 23000", "mysql not null constraint", "mysql column cannot be null fix"]
  },
  {
    slug: 'postgresql-password-authentication-failed',
    title: "Fix PostgreSQL: password authentication failed for user",
    exactMessage: "FATAL: password authentication failed for user \"postgres\"",
    metaTitle: "Fix PostgreSQL: password authentication failed (28P01)",
    metaDescription: "Fix PostgreSQL 'password authentication failed for user' (28P01). Check pg_hba.conf, SCRAM-SHA-256, docker env and ALTER USER with real commands.",
    shortAnswer: "PostgreSQL 'password authentication failed' (SQLSTATE 28P01) means the password you sent did not match the one in pg_authid. Causes: wrong password, pg_hba.conf uses a different auth method (peer/trust/md5/scram-sha-256) than your client sends, or the user does not exist. The server does NOT tell you which - check pg_hba.conf and your connection string.",
    cause: "PostgreSQL checks authentication in two stages: pg_hba.conf decides the auth method (trust, reject, md5, scram-sha-256, peer, ident) based on user, database, and client IP; then the method verifies the password. If the method is peer and you connect from a local shell user different from the DB user, it fails. If the method is scram-sha-256 and the client (older JDBC driver, old libpq) sends md5, it fails. Docker containers created before PG 14 default to md5; newer ones default to scram-sha-256.",
    badCode: `-- Wrong 1: wrong password
$ psql -U postgres
Password for user postgres:
psql: error: FATAL: password authentication failed for user "postgres"

-- Wrong 2: pg_hba.conf mismatch - peer auth used but user connects via TCP
$ psql -h 127.0.0.1 -U postgres
-- FATAL: no pg_hba.conf entry for host "127.0.0.1" or password authentication failed

-- Wrong 3: docker container pre-PG14 with scram default but old client
$ docker run postgres:13
-- pg_hba has scram-sha-256, JDBC driver sends md5 -> auth fails

-- Wrong 4: user does not exist
$ psql -U samrat
-- FATAL: password authentication failed for user "samrat"`,
    goodCode: `-- Fix 1: reset the password as the postgres superuser
$ sudo -u postgres psql
ALTER USER postgres WITH PASSWORD 'new_pw';

-- Fix 2: check pg_hba.conf auth method for your connection type
$ sudo grep -v '^#' /etc/postgresql/15/main/pg_hba.conf | grep -v '^$'

-- Fix 3: for Docker, use the correct POSTGRES_PASSWORD env
$ docker run -e POSTGRES_PASSWORD=mypass postgres:16

-- Fix 4: force md5 for legacy clients
-- postgresql.conf: password_encryption = md5
-- then: ALTER USER postgres WITH PASSWORD 'new';
-- reload config

-- Fix 5: verify user exists
$ sudo -u postgres psql -c "SELECT usename FROM pg_user;"

-- Fix 6: reload pg_hba after edits
$ sudo systemctl reload postgresql`,
    steps: [
      "Confirm the user exists: sudo -u postgres psql -c 'SELECT usename FROM pg_user;'",
      "If user exists but password fails, reset it: ALTER USER postgres WITH PASSWORD 'new_pw';",
      "Check pg_hba.conf auth method for your connection type (local = Unix socket, host = TCP)",
      "Match the method: peer means shell user must equal DB user; md5/scram requires password",
      "For Docker: check POSTGRES_PASSWORD env, use the same password",
      "Reload config: sudo systemctl reload postgresql (or SELECT pg_reload_conf();)"
    ],
    faqs: [
      {q: "What is the difference between md5 and scram-sha-256?", a: "Both are password hashes. md5 is weaker and old. scram-sha-256 is the modern default (PG 14+). The client and server must agree - older JDBC/psycopg2 drivers may send md5 only. Set password_encryption=md5 in postgresql.conf for legacy clients."},
      {q: "How do I change the auth method in pg_hba.conf?", a: "Edit /etc/postgresql/15/main/pg_hba.conf (version path varies). Change the METHOD column from peer to scram-sha-256 (or md5). Reload: sudo systemctl reload postgresql. Never use trust in production - it accepts any password."},
      {q: "Why does psql work locally but my app fails?", a: "Local psql uses peer auth (shell user = DB user) which needs no password. Your app uses TCP - pg_hba.conf has a different rule for host connections requiring md5/scram. Add a host line for your app's IP range: host all all 127.0.0.1/32 scram-sha-256."},
      {q: "What does 'no pg_hba.conf entry for host' mean?", a: "pg_hba.conf has no rule matching your client IP, user, or database. Add a line: host all all <IP>/32 scram-sha-256 (replace <IP>). Then reload with sudo systemctl reload postgresql."},
      {q: "How do I reset the postgres password if I am locked out?", a: "Edit pg_hba.conf to set the local line to trust: local all postgres trust. Reload config. Connect with psql -U postgres (no password). ALTER USER postgres WITH PASSWORD 'new_pw'. Set trust back to scram-sha-256. Reload again."}
    ],
    related: ['mysql-error-1045-access-denied', 'postgresql-relation-does-not-exist'],
    deepDive: [
      {
        heading: 'pg_hba.conf: the actual auth rules',
        blocks: [
          `pg_hba.conf is evaluated top-to-bottom, first match wins. Columns: TYPE (local/host/hostssl), DATABASE, USER, ADDRESS, METHOD. A typical local line: \`local all postgres peer\` means "Unix socket, any db, user postgres, peer auth". A host line: \`host all all 127.0.0.1/32 scram-sha-256\` means "TCP from localhost, any db, any user, password via SCRAM".`,
          `Find your file: \`sudo -u postgres psql -c "SHOW hba_file;"\`. Edit it, then \`sudo systemctl reload postgresql\`. A reload (not restart) re-reads pg_hba without dropping connections.`
        ]
      },
      {
        heading: 'Password encryption: scram-sha-256 vs md5',
        blocks: [
          `PG 14+ defaults to scram-sha-256 (stronger). But older clients (JDBC < 42.2.10, psycopg2 < 2.8, older Go pq) only speak md5. When server is scram and client is md5, auth fails with 28P01 - and the error message does not tell you why.`,
          `Fix for legacy clients: \`password_encryption = md5\` in postgresql.conf, reload, then \`ALTER USER postgres WITH PASSWORD 'new';\` to rehash existing passwords as md5. This works for PG 14+ too - passwords are stored in whichever format the server is configured for.`
        ]
      },
      {
        heading: 'Docker postgres: env vars and volume traps',
        blocks: [
          `When you run \`docker run -e POSTGRES_PASSWORD=mypass postgres:16\`, the env var sets the password ONLY on first container creation (empty data volume). If you change the env var later, the password in the running database is unchanged - you must ALTER USER manually.`,
          `If POSTGRES_PASSWORD is not set, the container exits. Check with \`docker logs <container>\` - it usually says "POSTGRES_PASSWORD is required". Use \`POSTGRES_HOST_AUTH_METHOD=trust\` for local dev only, never production.`
        ]
      },
      {
        heading: 'Recovery: locked out of postgres user',
        blocks: [
          `Edit pg_hba.conf: change the \`local all postgres\` line to \`local all postgres trust\` (temporary). Reload: \`sudo systemctl reload postgresql\`. Connect: \`sudo -u postgres psql\` (no password needed). Run \`ALTER USER postgres WITH PASSWORD 'new_pw';\`. Set the auth method back to scram-sha-256. Reload again.`,
          `This works because trust accepts any connection for that specific user/database/type combination. It is a break-glass procedure - revert immediately after. Never leave trust in production.`
        ]
      }
    ],
    searchKeywords: ["postgresql password authentication failed", "postgres error 28p01", "psql password authentication failed", "postgres docker password", "pg_hba.conf authentication"]
  },
  {
    slug: 'mysql-error-1215-cannot-add-foreign-key',
    title: "Fix MySQL ERROR 1215: Cannot Add Foreign Key Constraint",
    exactMessage: "ERROR 1215 (HY000): Cannot add foreign key constraint",
    metaTitle: "Fix MySQL ERROR 1215: Cannot Add Foreign Key Constraint",
    metaDescription: "Fix MySQL ERROR 1215 'Cannot add foreign key constraint'. Find type, charset, engine or index mismatches with real commands and SHOW ENGINE INNODB STATUS.",
    shortAnswer: "MySQL ERROR 1215 means the foreign key you tried to ADD could not be created. This is a schema-time error (not insert-time - that is 1452). The usual causes are type mismatch between child and parent column (INT vs BIGINT, unsigned vs signed), charset or collation mismatch on VARCHAR keys, missing index on the referenced column, different storage engines (InnoDB vs MyISAM), or ON DELETE SET NULL on a NOT NULL column.",
    cause: "MySQL enforces seven rules for a foreign key: both columns must be the same type (INT vs BIGINT is rejected), same signed/unsigned, same charset and collation, both tables must be InnoDB, the referenced column must have an index (usually the primary key), the constraint name must be unique in the schema, and ON DELETE/UPDATE SET NULL requires the child column to allow NULL. ERROR 1215 is generic - MySQL logs the specific reason in SHOW ENGINE INNODB STATUS under LATEST FOREIGN KEY ERROR.",
    badCode: `-- Wrong 1: type mismatch
CREATE TABLE users (id INT PRIMARY KEY);
CREATE TABLE orders (user_id BIGINT, FOREIGN KEY (user_id) REFERENCES users(id));
-- ERROR 1215 (HY000): Cannot add foreign key constraint

-- Wrong 2: unsigned vs signed
CREATE TABLE users (id INT UNSIGNED PRIMARY KEY);
CREATE TABLE orders (user_id INT, FOREIGN KEY (user_id) REFERENCES users(id));

-- Wrong 3: charset mismatch on VARCHAR
-- parent: VARCHAR(64) CHARACTER SET utf8mb4
-- child: VARCHAR(64) CHARACTER SET latin1

-- Wrong 4: MyISAM parent (FK not supported)
CREATE TABLE users (id INT PRIMARY KEY) ENGINE=MyISAM;
CREATE TABLE orders (user_id INT, FOREIGN KEY (user_id) REFERENCES users(id));

-- Wrong 5: referenced column has no index
CREATE TABLE users (code VARCHAR(20));
CREATE TABLE orders (user_code VARCHAR(20),
  FOREIGN KEY (user_code) REFERENCES users(code));  -- users.code not indexed`,
    goodCode: `-- Fix 1: match the types exactly
CREATE TABLE orders (
  user_id BIGINT,
  FOREIGN KEY (user_id) REFERENCES users(id)
);  -- users.id must also be BIGINT

-- Fix 2: match signed/unsigned
-- Both INT UNSIGNED, or both INT

-- Fix 3: match charset and collation
-- Both VARCHAR(...) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci

-- Fix 4: both tables must be InnoDB
ALTER TABLE users ENGINE=InnoDB;
ALTER TABLE orders ENGINE=InnoDB;

-- Fix 5: index the referenced column first
CREATE INDEX idx_users_code ON users (code);
-- then add the FK

-- Diagnostic: read the exact reason
SHOW ENGINE INNODB STATUS;
-- Look for LATEST FOREIGN KEY ERROR - it names the exact reason

-- Check both column types side by side
SHOW COLUMNS FROM users LIKE 'id';
SHOW COLUMNS FROM orders LIKE 'user_id';`,
    steps: [
      "Run SHOW ENGINE INNODB STATUS; and read the LATEST FOREIGN KEY ERROR section - MySQL prints the exact reason",
      "Compare column types: SHOW COLUMNS FROM child LIKE 'col'; SHOW COLUMNS FROM parent LIKE 'col'; - types, signed/unsigned, charset must match exactly",
      "Check engine: SHOW TABLE STATUS LIKE 'parent'; SHOW TABLE STATUS LIKE 'child'; - both must be InnoDB",
      "Verify the referenced column has an index: SHOW INDEX FROM parent; - look for the column",
      "Fix the mismatch: ALTER the column type, add index, change engine",
      "Retry the ALTER TABLE ADD CONSTRAINT"
    ],
    faqs: [
      {q: "What is the difference between ERROR 1215 and 1452?", a: "1215 is schema-time - the foreign key definition itself is invalid (types do not match, index missing, wrong engine). 1452 is insert-time - the schema is fine but the parent row is missing. Read the error: 1215 happens on CREATE/ALTER TABLE, 1452 happens on INSERT/UPDATE."},
      {q: "How do I find the specific reason for ERROR 1215?", a: "Run SHOW ENGINE INNODB STATUS and read the LATEST FOREIGN KEY ERROR section. MySQL prints the exact failed condition (e.g. 'Referenced column X not found', 'Check constraint failed', 'Field type mismatch'). This is the only reliable diagnostic."},
      {q: "Can I add a foreign key when the referenced column is not indexed?", a: "No - the parent column must have an index (usually the primary key or a unique key). CREATE INDEX idx_parent_col ON parent (col); first, then add the FK. InnoDB requires the index for FK referential integrity."},
      {q: "Why does 1215 happen on InnoDB when MyISAM does not support foreign keys at all?", a: "MyISAM silently accepts FK syntax but does not enforce it. When you try to add an FK to a MyISAM table, InnoDB parser rejects it with 1215. Convert both tables to InnoDB first: ALTER TABLE t ENGINE=InnoDB;."},
      {q: "Can I use ON DELETE SET NULL on a NOT NULL column?", a: "No - SET NULL requires the child column to accept NULL values. If the column is NOT NULL, the FK cannot use SET NULL. Either make the column nullable or use ON DELETE CASCADE instead."}
    ],
    related: ['mysql-error-1452-foreign-key-constraint', 'mysql-error-1062-duplicate-entry'],
    deepDive: [
      {
        heading: 'SHOW ENGINE INNODB STATUS: the only reliable diagnostic',
        blocks: [
          `ERROR 1215 is a generic catch-all. The specific reason is written to the InnoDB status log. Run \`SHOW ENGINE INNODB STATUS;\` and scroll to the section "LATEST FOREIGN KEY ERROR". It usually appears within the first 200 lines of the output.`,
          `The LATEST FOREIGN KEY ERROR section names exactly what failed - for example: "Foreign key constraint fails", "Referenced column X not found", "Field type mismatch", or "Checksum mismatch". This is your pinpoint.`
        ]
      },
      {
        heading: 'The 7 rules for a valid foreign key',
        blocks: [
          `Both columns must be the same type (INT = INT, not INT vs BIGINT). Both must be the same signed/unsigned. VARCHAR columns must have the same charset and collation. Both tables must be InnoDB (MyISAM does not support FK). The referenced column must have an index (usually the primary key). The constraint name must be unique in the schema. And ON DELETE/UPDATE SET NULL requires the child column to allow NULL.`,
          `Any one of these failing produces 1215. The LATEST FOREIGN KEY ERROR section in SHOW ENGINE INNODB STATUS names which rule was violated - read it before guessing.`
        ]
      },
      {
        heading: 'Type and charset matching in practice',
        blocks: [
          `Compare \`SHOW COLUMNS FROM users LIKE 'id';\` with \`SHOW COLUMNS FROM orders LIKE 'user_id';\`. The "Type" column must match exactly: INT vs BIGINT, INT UNSIGNED vs INT, VARCHAR(64) utf8mb4 vs VARCHAR(64) latin1 are all mismatches.`,
          `For VARCHAR, also check the collation: \`SHOW FULL COLUMNS FROM users LIKE 'email';\` shows the Collation column. Both columns must have the same charset AND collation. Fix: ALTER TABLE orders MODIFY user_code VARCHAR(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;.`
        ]
      },
      {
        heading: 'The engine and index gotcha',
        blocks: [
          `MyISAM tables parse FK syntax but do not enforce it - and creating an FK from an InnoDB child to a MyISAM parent fails with 1215. Check: \`SHOW TABLE STATUS LIKE 'users';\` - Engine column must be InnoDB. Convert: \`ALTER TABLE users ENGINE=InnoDB;\`.`,
          `The parent column must have an index. If your parent FK points at a non-primary unique column without an index, run \`CREATE INDEX idx_col ON parent (col);\` first, then add the FK. InnoDB requires this index for referential integrity checks.`
        ]
      }
    ],
    searchKeywords: ["mysql error 1215", "cannot add foreign key constraint", "mysql foreign key 1215", "mysql 1215 hy000", "mysql add foreign key error"]
  },
  {
    slug: 'mysql-error-1366-incorrect-integer-value',
    title: "Fix MySQL ERROR 1366: Incorrect Integer Value",
    exactMessage: "ERROR 1366 (HY000): Incorrect integer value: '' for column 'age' at row 1",
    metaTitle: "Fix MySQL ERROR 1366: Incorrect Integer Value (HY000)",
    metaDescription: "Fix MySQL ERROR 1366 'Incorrect integer value'. Find the empty string, quoted number or out-of-range value and convert it properly with real SQL fixes.",
    shortAnswer: "MySQL ERROR 1366 means you are sending a value that cannot be converted to an integer column - most often an empty string '' or a quoted number like '6029'. With strict mode on (the default), MySQL refuses the implicit conversion. Fix it by sending NULL instead of '', stripping quotes from numeric CSV fields, or converting the value in your INSERT.",
    cause: "In strict mode (STRICT_TRANS_TABLES), MySQL rejects any value that cannot be implicitly converted to the column's integer type. An empty string '' for an INT column is the top cause - many apps, CSV importers and form handlers send '' for 'no value' when they should send NULL. Other causes: a CSV field wrapped in double quotes (\"6029\" becomes a string with literal quotes), a value outside the column range (999 into TINYINT which maxes at 127 signed), or a non-numeric string in a numeric column. In non-strict mode MySQL silently converts '' to 0 - which hides the bug and corrupts data.",
    badCode: `-- Wrong 1: empty string for an INT column
INSERT INTO users (name, age) VALUES ('samrat', '');
-- ERROR 1366 (HY000): Incorrect integer value: '' for column 'age' at row 1

-- Wrong 2: quoted number from a CSV field
INSERT INTO products (name, price_cents) VALUES ('shirt', '"6029"');
-- ERROR 1366: Incorrect integer value: '"6029"' for column 'price_cents'

-- Wrong 3: value outside TINYINT range
-- column is TINYINT (max 127 signed)
INSERT INTO flags (level) VALUES (999);
-- ERROR 1366: Out of range value for column 'level'

-- Wrong 4: non-numeric text
INSERT INTO users (age) VALUES ('twenty');`,
    goodCode: `-- Fix 1: send NULL instead of empty string
INSERT INTO users (name, age) VALUES ('samrat', NULL);
-- (age column must be nullable)

-- Fix 2: convert '' to NULL in SQL
INSERT INTO users (name, age)
VALUES ('samrat', NULLIF('', ''));

-- Fix 3: strip the literal quotes in CSV import
LOAD DATA INFILE 'data.csv' INTO TABLE products
FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"'
LINES TERMINATED BY '\\n'
(name, @price)
SET price_cents = CAST(@price AS SIGNED);

-- Fix 4: widen the column for large values
ALTER TABLE flags MODIFY level SMALLINT;

-- Fix 5: validate in the app before insert
-- Python: int(value) if value else None
-- JS: value === '' ? null : Number(value)`,
    steps: [
      "Read the error - it names the exact column and the offending value ('' or '6029')",
      "Check the column type: SHOW COLUMNS FROM users LIKE 'age'; - confirm INT, TINYINT, etc.",
      "If the value is an empty string, send NULL instead (or use NULLIF('', '') in SQL)",
      "If the value has literal quotes from CSV, fix the LOAD DATA FIELDS ENCLOSED BY clause or strip quotes",
      "If the value is out of range, widen the column: ALTER TABLE t MODIFY col SMALLINT/BIGINT",
      "Never disable strict mode to hide 1366 - it will silently store 0 for empty strings"
    ],
    faqs: [
      {q: "Why does an empty string '' fail for an INT column?", a: "MySQL strict mode does not implicitly convert '' to 0. An empty string is a valid value for a VARCHAR column but not for INT - send NULL instead, or use NULLIF('', '') in the query."},
      {q: "What is the difference between 1366 and 1264?", a: "1366 is 'incorrect value' - a non-numeric string or empty string that cannot be parsed as an integer. 1264 is 'out of range' - a number that parsed fine but exceeds the column's max (e.g. 999 into TINYINT)."},
      {q: "Does MariaDB behave the same way?", a: "MariaDB 10.4+ logs WARNING 1366 in strict mode instead of failing the insert - it coerces to 0 and continues. Check your MariaDB version and sql_mode; do not rely on this behavior."},
      {q: "How do I fix 1366 during CSV import?", a: "Use OPTIONALLY ENCLOSED BY '\"' in LOAD DATA so MySQL strips the quotes. For empty numeric fields, use a session variable and NULLIF: SET price = NULLIF(@price, '')."},
      {q: "Should I disable strict mode to fix 1366?", a: "No. Non-strict mode silently converts '' to 0, which corrupts numeric data. Fix the input instead - send NULL for missing values, validate in the app layer."}
    ],
    related: ['mysql-error-1048-column-cannot-be-null', 'mysql-error-1292-incorrect-datetime-value'],
    deepDive: [
      {
        heading: 'Empty string vs NULL: the real cause',
        blocks: [
          `Most 1366 errors come from one pattern: a form or CSV has an empty field, the code sends '' to an INT column, and strict mode rejects it. The fix is not to convert '' to 0 - it is to send NULL, because "no value" and "zero" are different things.`,
          `In SQL: INSERT INTO users (name, age) VALUES ('samrat', NULLIF('', '')). In Python: int(value) if value else None. In JS: value === '' ? null : Number(value). All three send NULL for an empty field - no 1366.`
        ]
      },
      {
        heading: 'CSV import: the quoted number trap',
        blocks: [
          `When a CSV field is wrapped in double quotes like \"6029\", LOAD DATA reads it as a string that includes the quote characters. CAST('\"6029\"' AS SIGNED) fails with 1366. The fix is in the LOAD DATA clause: FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '\"' - MySQL strips the quotes before conversion.`,
          `Verify your CSV first: \`head -3 data.csv\` shows whether fields are quoted. Then run LOAD DATA with ENCLOSED BY. For mixed files, use a session variable and SET col = CAST(NULLIF(@col, '') AS SIGNED).`
        ]
      },
      {
        heading: 'Out of range: 1366 vs 1264',
        blocks: [
          `Both are integer problems but different: 1366 means the value cannot be parsed as an integer at all ('' or 'abc'). 1264 means it parsed but exceeds the column range - 999 into TINYINT (max 127 signed, 255 unsigned), or 50000 into SMALLINT (max 32767).`,
          `Check the column: \`SHOW COLUMNS FROM flags LIKE 'level';\` shows the type. Widen it: \`ALTER TABLE flags MODIFY level SMALLINT;\` or use INT. If you need arbitrary size, use BIGINT.`
        ]
      },
      {
        heading: 'ORM and driver behavior',
        blocks: [
          `Django sends '' for an unfilled IntegerField if the form is bound with an empty value - model validation catches it before SQL, but \`Model.objects.create(age='')\` skips validation and hits 1366. Prisma requires Int at the type level, so it usually catches this. Laravel's Eloquent casts '' to 0 silently in some versions.`,
          `Always validate at the boundary: Django forms with \`clean_age\`, Pydantic models with Optional[int], Laravel FormRequest rules 'nullable|integer'. Send NULL, not ''.`
        ]
      }
    ],
    searchKeywords: ["mysql error 1366", "incorrect integer value mysql", "mysql error 1366 hy000", "mysql empty string integer", "mysql 1366 fix"]
  },
  {
    slug: 'mysql-error-1292-incorrect-datetime-value',
    title: "Fix MySQL ERROR 1292: Incorrect Datetime Value",
    exactMessage: "ERROR 1292 (22007): Incorrect datetime value: '2025-07-20 20:40:61' for column 'created_at' at row 1",
    metaTitle: "Fix MySQL ERROR 1292: Incorrect Datetime Value (22007)",
    metaDescription: "Fix MySQL ERROR 1292 'Incorrect datetime value'. Catch invalid seconds (61), wrong formats and empty dates with real SQL fixes and validation tips.",
    shortAnswer: "MySQL ERROR 1292 means the date or datetime string you sent is not a valid calendar value - most often seconds = 61 (valid range is 00-59), a month of 13, or an empty string for a DATE column. Fix it by validating the timestamp before insert, using STR_TO_DATE with an explicit format, or sending NULL for empty dates.",
    cause: "In strict mode, MySQL validates dates and datetimes against the calendar. Seconds must be 00-59, months 01-12, days valid for the month (no Feb 30). A value like '2025-07-20 20:40:61' fails because 61 seconds is impossible. Other causes: empty string '' for a DATE column, a format MySQL does not recognise ('20/07/2025' instead of '2025-07-20'), a TIMESTAMP beyond its 2038-01-19 limit, or a bad value from a CSV import. In non-strict mode MySQL converts invalid dates to '0000-00-00' - which hides the bug.",
    badCode: `-- Wrong 1: seconds = 61 (valid is 00-59)
INSERT INTO posts (title, created_at)
VALUES ('hello', '2025-07-20 20:40:61');
-- ERROR 1292 (22007): Incorrect datetime value:
--   '2025-07-20 20:40:61' for column 'created_at' at row 1

-- Wrong 2: empty string for a DATE column
INSERT INTO orders (order_date) VALUES ('');

-- Wrong 3: wrong format (DD/MM/YYYY)
INSERT INTO orders (order_date) VALUES ('20/07/2025');

-- Wrong 4: TIMESTAMP beyond 2038
INSERT INTO events (happened_at) VALUES ('2040-01-01 00:00:00');
-- TIMESTAMP max is 2038-01-19 03:14:07 UTC`,
    goodCode: `-- Fix 1: use a valid timestamp
INSERT INTO posts (title, created_at)
VALUES ('hello', '2025-07-20 20:40:59');

-- Fix 2: send NULL for an empty date
INSERT INTO orders (order_date) VALUES (NULL);

-- Fix 3: convert with an explicit format
INSERT INTO orders (order_date)
VALUES (STR_TO_DATE('20/07/2025', '%d/%m/%Y'));

-- Fix 4: use DATETIME for dates after 2038
ALTER TABLE events MODIFY happened_at DATETIME;

-- Fix 5: validate before insert
-- JS: new Date(str) -> check isNaN before sending
-- Python: datetime.fromisoformat(str) in a try/except`,
    steps: [
      "Read the error - it names the exact bad value and column",
      "Check the value: seconds must be 00-59, month 01-12, day valid for that month",
      "If the source sends '' for an empty date, send NULL instead",
      "If the format is DD/MM/YYYY, convert with STR_TO_DATE('20/07/2025', '%d/%m/%Y')",
      "If the date is beyond 2038, change the column from TIMESTAMP to DATETIME",
      "Validate in the app before insert - do not rely on MySQL to catch bad dates"
    ],
    faqs: [
      {q: "Why does '2025-07-20 20:40:61' fail?", a: "Seconds 61 is impossible - the valid range is 00-59. MySQL rejects it in strict mode. Fix the source that generates the timestamp (a bug in a date formatter or a hand-edited CSV)."},
      {q: "What is the difference between TIMESTAMP and DATETIME?", a: "TIMESTAMP is stored as UTC and has a range of 1970-01-01 to 2038-01-19 (32-bit Unix time limit). DATETIME stores the literal value and has a range of 1000-01-01 to 9999-12-31. Use DATETIME for dates after 2038."},
      {q: "How do I load dates from a CSV with DD/MM/YYYY format?", a: "Use STR_TO_DATE(col, '%d/%m/%Y') in your INSERT or SET clause. For LOAD DATA: SET order_date = STR_TO_DATE(@date, '%d/%m/%Y'). Do not rely on implicit conversion - it depends on the sql_mode."},
      {q: "Can I disable strict mode to fix 1292?", a: "Technically yes, but you should not. Non-strict mode converts invalid dates to '0000-00-00', which then fails later comparisons and confuses every report. Fix the input instead."},
      {q: "How do I validate a date in JavaScript before sending it?", a: "new Date(str) returns Invalid Date if the string cannot be parsed - check isNaN(date.getTime()) before sending. For format checks, use a library like date-fns parse() with an explicit format."}
    ],
    related: ['mysql-error-1366-incorrect-integer-value', 'mysql-error-1048-column-cannot-be-null'],
    deepDive: [
      {
        heading: 'Invalid calendar values: the 1292 checklist',
        blocks: [
          `Check these in order: seconds 00-59, minutes 00-59, hours 00-23, month 01-12, day valid for the month (Feb 29 only in leap years), year 1000-9999 for DATETIME. Any violation produces 1292.`,
          `A quick test: \`SELECT CAST('2025-07-20 20:40:61' AS DATETIME);\` in your MySQL client reproduces the error instantly - no table needed. Use this to validate a value before inserting.`
        ]
      },
      {
        heading: 'TIMESTAMP 2038 limit',
        blocks: [
          `TIMESTAMP is a 32-bit Unix timestamp - max 2147483647 seconds = 2038-01-19 03:14:07 UTC. A value beyond that fails with 1292 on insert (or out-of-range 1264 depending on version).`,
          `Fix: change the column type. \`ALTER TABLE events MODIFY happened_at DATETIME;\` DATETIME stores the literal date with no 2038 limit (range 1000-9999). For new tables, prefer DATETIME unless you specifically need timezone conversion.`
        ]
      },
      {
        heading: 'STR_TO_DATE: explicit format conversion',
        blocks: [
          `If your input is DD/MM/YYYY (common in CSV, Excel exports, and some locales), MySQL's implicit parser rejects it. Use \`STR_TO_DATE('20/07/2025', '%d/%m/%Y')\` to convert explicitly - the format string tells MySQL exactly how to read it.`,
          `For LOAD DATA: \`LOAD DATA INFILE 'orders.csv' INTO TABLE orders FIELDS TERMINATED BY ',' (id, @date) SET order_date = STR_TO_DATE(@date, '%d/%m/%Y');\` This is the reliable way to import dates in any format.`
        ]
      },
      {
        heading: 'Application-level validation: the real fix',
        blocks: [
          `By the time MySQL raises 1292, the bad value is already in your INSERT. The fix belongs at the boundary: JavaScript \`isNaN(new Date(str).getTime())\`, Python \`datetime.fromisoformat\` in try/except, Go \`time.Parse(time.RFC3339, s)\`. Reject or default to NULL before it reaches SQL.`,
          `For form inputs, use a date picker that emits ISO 8601 (YYYY-MM-DDTHH:MM:SS). For CSV, validate each date column during the import script and log the bad rows - do not let MySQL be your only validation layer.`
        ]
      }
    ],
    searchKeywords: ["mysql error 1292", "incorrect datetime value mysql", "mysql error 1292 22007", "mysql invalid date fix", "mysql str_to_date"]
  },
  {
    slug: 'mysql-error-1205-lock-wait-timeout',
    title: "Fix MySQL ERROR 1205: Lock Wait Timeout Exceeded",
    exactMessage: "ERROR 1205 (HY000): Lock wait timeout exceeded; try restarting transaction",
    metaTitle: "Fix MySQL ERROR 1205: Lock Wait Timeout Exceeded",
    metaDescription: "Fix MySQL ERROR 1205 lock wait timeout exceeded. Find the blocking transaction, kill it, break up large updates and tune innodb_lock_wait_timeout.",
    shortAnswer: "MySQL ERROR 1205 means a transaction waited longer than innodb_lock_wait_timeout (default 50 seconds) for a row lock held by another transaction. Find the blocking session in information_schema.innodb_trx, kill it if idle, or break your large UPDATE into smaller batches that commit incrementally.",
    cause: "InnoDB uses row-level locks. When transaction A updates a row, transaction B that tries to update the same row waits for A to commit or roll back. If A never commits (an idle connection with an open transaction, a slow query, a forgotten commit in application code), B hits the 50-second default and fails with 1205. Common causes: long-running UPDATE/DELETE in a batch job, an application that opens a transaction and waits on an HTTP call inside it, a reporting query holding locks, or two transactions updating rows in opposite order (deadlock-like pattern).",
    badCode: `-- Wrong 1: application opens a transaction and never commits
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
-- (HTTP call to payment gateway happens here - takes 60 seconds)
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
-- meanwhile, another session's UPDATE on id = 1 waits 50s then fails:
-- ERROR 1205 (HY000): Lock wait timeout exceeded; try restarting transaction

-- Wrong 2: one huge UPDATE holding locks for minutes
UPDATE orders SET status = 'archived' WHERE created_at < '2024-01-01';
-- locks every matched row until the whole statement finishes

-- Wrong 3: two sessions updating in opposite order
-- Session A: UPDATE t SET x=1 WHERE id=1; then id=2
-- Session B: UPDATE t SET x=1 WHERE id=2; then id=1
-- both wait on each other until timeout`,
    goodCode: `-- Fix 1: find the blocking transaction
SELECT trx_id, trx_mysql_thread_id, trx_started,
       trx_tables_locked, trx_rows_locked
FROM information_schema.innodb_trx
ORDER BY trx_started;

-- Fix 2: kill the idle blocker (replace 12345 with the thread id)
KILL 12345;

-- Fix 3: break large updates into batches
UPDATE orders SET status = 'archived'
WHERE created_at < '2024-01-01'
LIMIT 1000;
-- repeat until 0 rows affected, committing between batches

-- Fix 4: raise the timeout for a heavy job (session only)
SET SESSION innodb_lock_wait_timeout = 120;

-- Fix 5: keep transactions short - commit before external calls
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
COMMIT;
-- do the HTTP call OUTSIDE the transaction
BEGIN;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;`,
    steps: [
      "Run SELECT * FROM information_schema.innodb_trx ORDER BY trx_started; to find the oldest transaction",
      "Check trx_started - a transaction older than a few seconds is usually the blocker",
      "Get its thread id (trx_mysql_thread_id) and kill it: KILL <thread_id>",
      "Review your code: is a transaction left open during an HTTP call or a long computation?",
      "Break large UPDATE/DELETE into batches of 1000 rows with LIMIT and commit between them",
      "If a specific job legitimately needs more time, SET SESSION innodb_lock_wait_timeout = 120 for that session"
    ],
    faqs: [
      {q: "What is innodb_lock_wait_timeout?", a: "The number of seconds a transaction waits for a row lock before failing with 1205. Default is 50 seconds. Check with SELECT @@innodb_lock_wait_timeout; and set per session with SET SESSION innodb_lock_wait_timeout = 120."},
      {q: "How do I find what is blocking my query?", a: "SELECT * FROM information_schema.innodb_trx; lists every open transaction with its start time, thread id and locked rows. The oldest one is usually the blocker. Also check the processlist for long-running queries."},
      {q: "Can I just increase the timeout?", a: "Increasing innodb_lock_wait_timeout only delays the failure - it does not fix the cause. If the blocker never commits, you will hit 1205 again at 120 seconds instead of 50. Find and fix the long transaction."},
      {q: "What is the difference between 1205 and a deadlock (1213)?", a: "1205 is a timeout - you waited and the other transaction simply did not finish. 1213 is a deadlock - InnoDB detected a cycle and rolled back one transaction immediately. For 1213 the fix is to retry; for 1205 the fix is to find the idle blocker."},
      {q: "How do I break up a large UPDATE safely?", a: "Add LIMIT: UPDATE t SET ... WHERE ... LIMIT 1000; run it in a loop until affected rows = 0, committing after each batch. This releases row locks incrementally instead of holding them for the whole update."}
    ],
    related: ['mysql-error-1215-cannot-add-foreign-key', 'mysql-error-1452-foreign-key-constraint'],
    deepDive: [
      {
        heading: 'Finding the blocker with innodb_trx',
        blocks: [
          `Run \`SELECT trx_id, trx_mysql_thread_id, trx_started, trx_rows_locked, trx_query FROM information_schema.innodb_trx ORDER BY trx_started;\`. The oldest trx_started is almost always the transaction holding the lock.`,
          `trx_query shows the last SQL that transaction ran - if it is NULL, the transaction is idle (open but doing nothing) and is the top suspect. Kill it with \`KILL <trx_mysql_thread_id>\`.`
        ]
      },
      {
        heading: 'The idle transaction anti-pattern',
        blocks: [
          `An application opens BEGIN, runs an UPDATE, then makes an HTTP call or a long computation before COMMIT. The row stays locked for the entire call - any other session touching that row waits and hits 1205 after 50 seconds.`,
          `Fix: commit before the external call. If you need atomicity across the call, use a saga pattern or an outbox table - never hold a database transaction open across network I/O.`
        ]
      },
      {
        heading: 'Batching: commit every 1000 rows',
        blocks: [
          `A single \`UPDATE orders SET status = 'archived' WHERE created_at < '2024-01-01'\` on 2 million rows holds locks for minutes. Replace it with a loop: \`UPDATE ... LIMIT 1000;\` commit, repeat until affected rows is 0.`,
          `In application code: while (affected > 0) { affected = execute("UPDATE ... LIMIT 1000"); commit(); }. In a stored procedure use REPEAT ... UNTIL ROW_COUNT() = 0. Locks are held for milliseconds per batch instead of minutes.`
        ]
      },
      {
        heading: 'Lock ordering and deadlock avoidance',
        blocks: [
          `If session A updates rows in order (1, 2) and session B in order (2, 1), both wait on each other. InnoDB detects the cycle and rolls back one with 1213 - but if one session is just slow, you get 1205 instead.`,
          `Fix: always acquire locks in a consistent order (e.g. ascending primary key). In application code, sort the ids before updating. For multi-row updates, use a single statement with ORDER BY id so InnoDB locks in a predictable order.`
        ]
      }
    ],
    searchKeywords: ["mysql error 1205", "lock wait timeout exceeded", "mysql 1205 hy000", "mysql innodb lock wait", "mysql kill blocking transaction"]
  },
  {
    slug: 'postgresql-error-22p02-invalid-input-syntax',
    title: "Fix PostgreSQL ERROR 22P02: invalid input syntax for type",
    exactMessage: "ERROR: invalid input syntax for type integer: \"abc\"",
    metaTitle: "Fix PostgreSQL 22P02: invalid input syntax for type",
    metaDescription: "Fix PostgreSQL 22P02 invalid input syntax for type. See how empty strings, wrong formats and CSV imports fail type parsing, with real queries and fixes.",
    shortAnswer: "PostgreSQL 22P02 means a value could not be parsed into the column's data type - most often an empty string '' sent to an integer column, a non-numeric text like 'abc', or a CSV field with quotes. Unlike MySQL, Postgres never silently coerces bad input. Fix it by sending NULL for empty values, converting with CAST, or validating at the application boundary.",
    cause: "PostgreSQL rejects any value that cannot be parsed as the target type - there is no implicit coercion like MySQL. An empty string '' is a valid TEXT but not a valid INTEGER; '19.99' is valid NUMERIC but fails for INTEGER; 'abc' fails for any numeric type. Common sources: Excel CSV exports that turn empty cells into '', ORM code that sends '' for an unfilled integer field, a foreign key column whose type changed from text to integer while old data remains, or a Unicode BOM at the start of a CSV file. The error message names the exact offending value in quotes.",
    badCode: `-- Wrong 1: empty string for an integer column
INSERT INTO users (name, age) VALUES ('samrat', '');
-- ERROR: invalid input syntax for type integer: ""

-- Wrong 2: fractional value into an integer column
INSERT INTO invoice (subtotal) VALUES (19.99);
-- ERROR: invalid input syntax for type integer: "19.99"

-- Wrong 3: non-numeric text from a CSV or form
INSERT INTO orders (user_id) VALUES ('Build');
-- ERROR: invalid input syntax for type integer: "Build"

-- Wrong 4: CSV with BOM - the first value has an invisible prefix
-- COPY users FROM 'data.csv' CSV;
-- ERROR: invalid input syntax for type integer: "\\ufeff1"`,
    goodCode: `-- Fix 1: send NULL instead of empty string
INSERT INTO users (name, age) VALUES ('samrat', NULL);

-- Fix 2: use the right type for fractional values
ALTER TABLE invoice ALTER COLUMN subtotal TYPE NUMERIC(10,2);

-- Fix 3: convert explicitly where safe
INSERT INTO orders (user_id)
VALUES (CAST('42' AS INTEGER));

-- Fix 4: guard against empty strings with NULLIF
SELECT CAST(NULLIF($1, '') AS INTEGER);

-- Fix 5: strip the BOM before COPY
-- In Python: open(file, encoding='utf-8-sig')
COPY users FROM 'data.csv' CSV;

-- Fix 6: find the bad rows before import
SELECT id, age FROM staging_users
WHERE age !~ '^[0-9]+$';`,
    steps: [
      "Read the error - it quotes the exact bad value ('' or '19.99' or 'abc')",
      "Check the column type: \\d users in psql, or information_schema.columns",
      "If the value is '', send NULL instead - Postgres will not coerce it for you",
      "If the value is fractional into an integer column, change the column type to NUMERIC",
      "If the value is text from a CSV, validate with a regex before import: WHERE col !~ '^[0-9]+$'",
      "If a Unicode BOM is present, open the CSV with utf-8-sig encoding"
    ],
    faqs: [
      {q: "Why does MySQL accept '' but PostgreSQL does not?", a: "MySQL (non-strict) silently coerces '' to 0. PostgreSQL never coerces - it rejects any value that cannot be parsed as the target type. This is safer but means you must send NULL explicitly for missing values."},
      {q: "How do I convert a text column to integer safely?", a: "Use USING with a guard: ALTER TABLE t ALTER COLUMN c TYPE INTEGER USING (NULLIF(c, '')::integer); Test the cast first with SELECT NULLIF(c, '')::integer FROM t WHERE c !~ '^[0-9]+$'; to find bad rows."},
      {q: "What is 22P02 vs 42883?", a: "22P02 is invalid_text_representation - the value exists but cannot be parsed as the type. 42883 is undefined_function - no operator or cast exists for the types you used. Both are type errors but different stages."},
      {q: "How do I import a CSV with empty numeric cells?", a: "PostgreSQL COPY treats an empty field as NULL only if you use the FORCE_NULL option: COPY t FROM 'file.csv' CSV FORCE_NULL (age). Without it, '' is passed as text and fails for integer columns."},
      {q: "Why does the error say 'invalid input syntax for type integer' but my column is BIGINT?", a: "The parser message uses the base type name. BIGINT parsing delegates to the integer parser, so the message says integer. The fix is the same - send NULL or a valid numeric string."}
    ],
    related: ['postgresql-column-does-not-exist', 'mysql-error-1366-incorrect-integer-value'],
    deepDive: [
      {
        heading: 'PostgreSQL never coerces: unlike MySQL',
        blocks: [
          `MySQL in non-strict mode converts '' to 0, '19.99' to 20, 'abc' to 0. PostgreSQL does none of that - it raises 22P02 immediately. This is a feature, not a bug: silent conversion corrupts data.`,
          `The practical consequence: always send NULL for missing values, use NUMERIC for fractional numbers, and validate text before casting. If you are migrating from MySQL, this is the #1 source of unexpected failures.`
        ]
      },
      {
        heading: 'Finding bad rows before the import fails',
        blocks: [
          `Load your CSV into a staging table with all TEXT columns first. Then find rows that will fail: \`SELECT id, age FROM staging WHERE age !~ '^[0-9]+$';\`. Fix or exclude them, then cast into the real table.`,
          `For a CAST migration: \`ALTER TABLE t ALTER COLUMN c TYPE INTEGER USING (CASE WHEN c ~ '^[0-9]+$' THEN c::integer ELSE NULL END);\` - rows that fail become NULL instead of aborting the migration.`
        ]
      },
      {
        heading: 'CSV BOM: the invisible 22P02 cause',
        blocks: [
          `Windows editors (Notepad, Excel) often save UTF-8 files with a BOM - a 3-byte prefix at the start of the file. PostgreSQL reads it as part of the first value: \\ufeff1 is not a valid integer.`,
          `Fix: open the file with utf-8-sig in Python (\`open(path, encoding='utf-8-sig')\`), or strip the BOM with \`sed -i '1s/^\\xef\\xbb\\xbf//' data.csv\` on Linux. Then re-run COPY.`
        ]
      },
      {
        heading: 'ORM traps: empty string for IntegerField',
        blocks: [
          `Django: \`User.objects.create(age='')\` bypasses form validation and sends '' to an integer column - 22P02. Prisma catches it at the type level (Int does not accept ''). Laravel: \`$user->age = ''\` sends an empty string unless the model casts it.`,
          `Fix at the boundary: Django forms with \`clean_age\` returning None for '', Pydantic \`Optional[int]\` with a validator, Laravel \`$casts = ['age' => 'integer']\` and nullable rules. Convert '' to NULL before the ORM sees it.`
        ]
      }
    ],
    searchKeywords: ["postgresql 22p02", "invalid input syntax for type integer", "postgres error 22p02", "postgresql invalid input syntax", "postgres cast integer error"]
  },
  {
    slug: 'mysql-error-1136-column-count-mismatch',
    title: "Fix MySQL ERROR 1136: Column Count Doesn't Match Value Count",
    exactMessage: "ERROR 1136 (21S01): Column count doesn't match value count at row 1",
    metaTitle: "Fix MySQL ERROR 1136: Column Count Doesn't Match",
    metaDescription: "Fix MySQL ERROR 1136 'Column count doesn't match value count'. Align your INSERT column list with VALUES, fix INSERT...SELECT and migration scripts with real SQL.",
    shortAnswer: "MySQL ERROR 1136 means the number of columns in your INSERT (or the target table in INSERT...SELECT) does not equal the number of values you supplied. Fix it by counting the columns and values - a missing comma, a multi-row VALUES with uneven rows, or an INSERT...SELECT with a different column count are the usual causes.",
    cause: "The INSERT statement must list N columns and supply exactly N values per row. ERROR 1136 fires when they differ: INSERT INTO users (a, b) VALUES (1) - 2 columns, 1 value; or INSERT INTO users (a, b) VALUES (1, 2), (3) - second row has 1 value; or INSERT INTO users (a, b) SELECT x FROM other - SELECT returns 1 column for 2 targets. A trailing comma in the column list or the values list also shifts the count. In INSERT...SELECT, the SELECT list count must match the target column count exactly.",
    badCode: `-- Wrong 1: 2 columns, 1 value
INSERT INTO users (name, email) VALUES ('samrat');
-- ERROR 1136 (21S01): Column count doesn't match value count at row 1

-- Wrong 2: multi-row VALUES with uneven rows
INSERT INTO users (name, email) VALUES
  ('a', 'a@x.com'),
  ('b');  -- second row missing email
-- ERROR 1136: Column count doesn't match value count at row 2

-- Wrong 3: INSERT...SELECT column count mismatch
INSERT INTO users (name, email)
SELECT username FROM old_users;
-- ERROR 1136: 2 target columns, SELECT returns 1

-- Wrong 4: trailing comma in the column list
INSERT INTO users (name, email,) VALUES ('a', 'a@x.com');`,
    goodCode: `-- Fix 1: match the counts
INSERT INTO users (name, email) VALUES ('samrat', 'samrat@x.com');

-- Fix 2: every row must have the same number of values
INSERT INTO users (name, email) VALUES
  ('a', 'a@x.com'),
  ('b', 'b@x.com');

-- Fix 3: SELECT the same number of columns
INSERT INTO users (name, email)
SELECT username, email FROM old_users;

-- Fix 4: remove the trailing comma
INSERT INTO users (name, email) VALUES ('a', 'a@x.com');

-- Diagnostic: verify the table's columns
SHOW COLUMNS FROM users;

-- For a migration script, check the SELECT first
SELECT username, email FROM old_users LIMIT 1;`,
    steps: [
      "Count the columns in the INSERT column list: (name, email) = 2",
      "Count the values in the first VALUES row: ('a') = 1 - they must match",
      "For multi-row VALUES, check every row - each must have the same count",
      "For INSERT...SELECT, run the SELECT alone and count its columns",
      "Remove trailing commas in either list - they shift the count",
      "Run SHOW COLUMNS FROM table to confirm the actual column list"
    ],
    faqs: [
      {q: "Why does the error say 'at row 1' when the problem is elsewhere?", a: "Row 1 is the first VALUES row. If the count matches on row 1 but fails on row 2, the message says 'at row 2'. Always check the row number - it points to the first mismatched row."},
      {q: "What is the difference between 1136 and 1054?", a: "1136 is a count mismatch - the number of columns and values differ. 1054 is an unknown column name - a column in your list does not exist. 1054 names the bad column; 1136 tells you to count."},
      {q: "Can INSERT...SELECT cause 1136 even with matching names?", a: "Yes - the SELECT list must have the same number of expressions as the target column list. Column names do not matter, only the count. If SELECT has 3 columns and the target has 2, 1136 fires."},
      {q: "How do I fix 1136 in a LOAD DATA statement?", a: "LOAD DATA maps fields to columns positionally. If your CSV has 5 fields and the table has 6 columns, add a session variable for the missing one: LOAD DATA ... (id, name, @skip, email) SET ... . Or list fewer columns explicitly: (id, name, email)."},
      {q: "Does a DEFAULT value let me omit a column from the VALUES list?", a: "No - you must still list every column you are inserting, with the same number of values. To use a DEFAULT, either list the column and pass DEFAULT, or omit the column from both the column list and the values list."}
    ],
    related: ['mysql-error-1064-sql-syntax', 'mysql-error-1048-column-cannot-be-null'],
    deepDive: [
      {
        heading: 'Counting columns and values: the 30-second check',
        blocks: [
          `Write the column list and the first VALUES row on two lines and count: columns (a, b, c) = 3, values (1, 2, 3) = 3. If they differ, you have 1136. For multi-row VALUES, count each row - the error names the first row where the count differs.`,
          `A common trap: a trailing comma. \`(a, b,)\` looks like 2 columns but MySQL sees 3 items with the last empty - count 3 vs 2 values. Remove the trailing comma.`
        ]
      },
      {
        heading: 'INSERT...SELECT: column counts must align',
        blocks: [
          `\`INSERT INTO users (name, email) SELECT username FROM old_users\` fails because the target has 2 columns and the SELECT returns 1. The names do not matter - only the count. Fix: \`SELECT username, email FROM old_users\`.`,
          `Always run the SELECT alone first and count its columns. If it returns * from a wide table, list the columns explicitly to control the count: \`SELECT username, email, created_at FROM old_users\`.`
        ]
      },
      {
        heading: 'Migration script with truncated field lists',
        blocks: [
          `Exported SQL dumps sometimes have truncated field lists when a script edits them - a missing column name or value shifts every subsequent row. The error points at the first affected row.`,
          `Diff the dump against \`SHOW CREATE TABLE\` to see what is missing. For large dumps, load into a staging table with all TEXT columns first, then INSERT INTO real_table SELECT with the exact column list.`
        ]
      },
      {
        heading: 'LOAD DATA: positional field mapping',
        blocks: [
          `LOAD DATA maps CSV fields to columns in order. If the CSV has 5 fields and you list 6 columns, 1136 fires. Use session variables for fields you want to skip: \`LOAD DATA ... INTO TABLE t (id, name, @skip, email)\`.`,
          `Or list fewer columns: \`LOAD DATA ... INTO TABLE t (id, name, email)\` - the remaining columns take their DEFAULT. Verify the CSV field count first: \`awk -F',' '{print NF}' data.csv | sort -u\`.`
        ]
      }
    ],
    searchKeywords: ["mysql error 1136", "column count doesn't match value count", "mysql 1136 21s01", "mysql insert column count", "mysql 1136 fix"]
  },
  {
    slug: 'mysql-error-1264-out-of-range-value',
    title: "Fix MySQL ERROR 1264: Out of Range Value for Column",
    exactMessage: "ERROR 1264 (22003): Out of range value for column 'age' at row 1",
    metaTitle: "Fix MySQL ERROR 1264: Out of Range Value for Column",
    metaDescription: "Fix MySQL ERROR 1264 (22003) out of range value. Widen TINYINT/SMALLINT, fix UNSIGNED negatives, DECIMAL precision and auto-increment ceiling with real SQL.",
    shortAnswer: "MySQL ERROR 1264 means a number you sent does not fit the column's numeric range. TINYINT maxes at 127 signed (255 unsigned), SMALLINT at 32,767, INT at ~2.1 billion, and DECIMAL(5,2) only holds 3 digits before the decimal. In strict mode MySQL rejects the value; in non-strict mode it silently clamps it - which corrupts data. Fix by widening the column type or fixing the value at source.",
    cause: "Every MySQL numeric type has a fixed range. ERROR 1264 fires when the value exceeds it: a TINYINT receiving 999, an INT reaching its 2,147,483,647 ceiling, a negative number into an UNSIGNED column, a DECIMAL(5,2) receiving 1000.00 (p - s = 3 digits before the decimal), or a SUM() that overflows the result type. There is also an auto-increment ceiling: an INT primary key cannot advance past ~2.1 billion. Note: this is different from ERROR 1366 (incorrect value) - 1264 is a valid number that is too large; 1366 is a value that cannot be parsed as a number at all.",
    badCode: `-- Wrong 1: TINYINT (max 127 signed) receives 999
INSERT INTO flags (level) VALUES (999);
-- ERROR 1264 (22003): Out of range value for column 'level' at row 1

-- Wrong 2: negative value into UNSIGNED column
INSERT INTO inventory (quantity) VALUES (-5);
-- quantity is INT UNSIGNED - no room below zero
-- ERROR 1264: Out of range value for column 'quantity' at row 1

-- Wrong 3: DECIMAL(5,2) holds only 3 digits before decimal
INSERT INTO invoice (amount) VALUES (1000.00);
-- ERROR 1264: Out of range value for column 'amount' at row 1

-- Wrong 4: arithmetic / SUM overflow
SELECT SUM(big_count) FROM events;
-- ERROR 1264 if the sum exceeds the result column type

-- Wrong 5: auto-increment ceiling
-- INT primary key reached 2147483647 - next insert fails with 1264`,
    goodCode: `-- Fix 1: widen the column to match real data
ALTER TABLE flags MODIFY level SMALLINT;   -- max 32,767
-- or INT if you need larger

-- Fix 2: drop UNSIGNED if negatives are legitimate
ALTER TABLE inventory MODIFY quantity INT;

-- Fix 3: widen DECIMAL precision
ALTER TABLE invoice MODIFY amount DECIMAL(10,2);  -- 8 digits before decimal

-- Fix 4: cast the operand to a wider type before the math
SELECT SUM(CAST(big_count AS DECIMAL(20,0))) FROM events;

-- Fix 5: migrate INT primary key to BIGINT (auto-increment ceiling)
ALTER TABLE events MODIFY id BIGINT AUTO_INCREMENT;

-- Diagnostic: check the current type and range
SHOW COLUMNS FROM flags LIKE 'level';
-- Check auto-increment near ceiling:
SELECT AUTO_INCREMENT FROM information_schema.TABLES
WHERE TABLE_NAME = 'events';`,
    steps: [
      "Read the error - it names the column and the offending value",
      "Check the column type: SHOW COLUMNS FROM flags LIKE 'level'; - TINYINT, SMALLINT, INT, DECIMAL?",
      "Compare the value against the type range: TINYINT 127/255, SMALLINT 32,767, INT ~2.1B",
      "If the data is real, widen the column: ALTER TABLE t MODIFY col SMALLINT/BIGINT",
      "If the value is wrong (parsing bug, misplaced decimal), fix it at source - widening just hides the bug",
      "For auto-increment ceiling, migrate the key to BIGINT: ALTER TABLE t MODIFY id BIGINT AUTO_INCREMENT"
    ],
    faqs: [
      {q: "What is the difference between ERROR 1264 and 1366?", a: "1264 is out of range - a valid number (999) that exceeds TINYINT's max (127). 1366 is incorrect value - a value that cannot be parsed as a number at all ('' or 'abc'). 1264 means widen the column; 1366 means send a valid value or NULL."},
      {q: "Why did my INSERT silently save a different number?", a: "You are in non-strict sql_mode. MySQL clamps 999 to 127 and turns the error into a warning - the insert succeeds with wrong data. Enable STRICT_TRANS_TABLES (default since MySQL 5.7) so it fails loudly instead."},
      {q: "How do I fix a negative value into an UNSIGNED column?", a: "If negatives are legitimate (refunds, adjustments), drop UNSIGNED: ALTER TABLE t MODIFY col INT;. If negatives are bugs, fix the source. UNSIGNED is only for columns that are truly never negative."},
      {q: "What is the auto-increment ceiling?", a: "An INT primary key can only hold up to 2,147,483,647. Once the counter reaches that, the next INSERT fails with 1264. High-churn tables hit it with far fewer live rows because gaps are not reused. Fix: ALTER TABLE t MODIFY id BIGINT AUTO_INCREMENT;."},
      {q: "How do I check how close my auto-increment is to the ceiling?", a: "Run SELECT AUTO_INCREMENT FROM information_schema.TABLES WHERE TABLE_NAME = 'your_table';. If it is near 2147483647 for an INT column, migrate to BIGINT before it fails in production."}
    ],
    related: ['mysql-error-1366-incorrect-integer-value', 'mysql-error-1048-column-cannot-be-null'],
    deepDive: [
      {
        heading: 'The 5 scenarios that produce ERROR 1264',
        blocks: [
          `ByteBase's reference breaks 1264 into five distinct causes, each with a different fix: value exceeds the integer type, negative into UNSIGNED, DECIMAL(p,s) precision overflow, arithmetic/aggregate overflow, and auto-increment ceiling.`,
          `Identify which one you hit by checking the column type and the value in the error message. A TINYINT receiving 999 is scenario 1 (widen the column). A DECIMAL(5,2) receiving 1000.00 is scenario 3 (widen the precision). An INT id at 2.1B is scenario 5 (migrate to BIGINT).`
        ]
      },
      {
        heading: 'Strict mode vs silent clamping',
        blocks: [
          `In non-strict sql_mode, MySQL converts 1264 into a warning and quietly clamps the value to the column limit - 999 becomes 127 for TINYINT. The INSERT "succeeds" with data you did not intend.`,
          `Under STRICT_TRANS_TABLES (on by default since MySQL 5.7), the INSERT fails loudly with 1264. ByteBase's advice: "A loud error beats silent data corruption every time." Keep strict mode on and fix the column or the value.`
        ]
      },
      {
        heading: 'Auto-increment ceiling: the 2.1 billion wall',
        blocks: [
          `An INT primary key stops at 2,147,483,647. Because auto-increment never reuses gaps left by deleted rows, a high-churn table reaches the wall with far fewer than 2.1 billion live rows. The next INSERT fails with 1264.`,
          `Fix: ALTER TABLE events MODIFY id BIGINT AUTO_INCREMENT;. Check early with SELECT AUTO_INCREMENT FROM information_schema.TABLES WHERE TABLE_NAME = 'events';. If it is above ~1.5 billion, plan the migration now - not after the outage.`
        ]
      },
      {
        heading: 'Arithmetic overflow: the column is fine, the expression is not',
        blocks: [
          `Sometimes the column type is correct but the SUM() or multiplication overflows the result type. Example: SUM(big_count) where big_count is INT and the total exceeds 2.1 billion.`,
          `Cast the operand before the math: SELECT SUM(CAST(big_count AS DECIMAL(20,0))) FROM events;. Or widen the result column if you store the aggregate. MySQL's DECIMAL(20,0) holds 20 digits - enough for almost any aggregate.`
        ]
      }
    ],
    searchKeywords: ["mysql error 1264", "out of range value for column", "mysql error 1264 22003", "mysql tinyint overflow", "mysql auto increment ceiling"]
  },
  {
    slug: 'mysql-error-1213-deadlock-found',
    title: "Fix MySQL ERROR 1213: Deadlock Found When Trying to Get Lock",
    exactMessage: "ERROR 1213 (40001): Deadlock found when trying to get lock; try restarting transaction",
    metaTitle: "Fix MySQL ERROR 1213: Deadlock Found When Getting Lock",
    metaDescription: "Fix MySQL ERROR 1213 deadlock. Read SHOW ENGINE INNODB STATUS, find the lock cycle, reorder writes and add retry logic with real SQL and application code.",
    shortAnswer: "MySQL ERROR 1213 means InnoDB detected a lock cycle between two or more transactions and rolled one back to break it. This is not a bug - it is normal under concurrency. Fix it by reading SHOW ENGINE INNODB STATUS for the lock cycle, acquiring locks in a consistent order, keeping transactions short, and adding retry logic in your application for the transaction that was rolled back.",
    cause: "InnoDB uses row-level locks. When transaction A holds a lock that B needs, and B holds a lock that A needs, neither can proceed - a deadlock. InnoDB detects the cycle automatically and rolls back the transaction with the smallest amount of work (usually fewer rows modified). The application receives ERROR 1213. Common patterns: two transactions updating rows in opposite order (A: 1 then 2; B: 2 then 1), a transaction upgrading an S lock to an X lock while another holds a conflicting request, or gap locks on secondary indexes. Deadlocks are a normal consequence of concurrent transactions - the fix is not to eliminate them entirely but to make them rare and handle them gracefully.",
    badCode: `-- Wrong 1: opposite lock order between two sessions
-- Session A:
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;
-- Session B (simultaneously):
BEGIN;
UPDATE accounts SET balance = balance - 50 WHERE id = 2;
UPDATE accounts SET balance = balance + 50 WHERE id = 1;
COMMIT;
-- One of them gets:
-- ERROR 1213 (40001): Deadlock found when trying to get lock

-- Wrong 2: S lock then X lock upgrade
-- Session A: SELECT * FROM t WHERE id = 1 LOCK IN SHARE MODE;
-- Session B: DELETE FROM t WHERE id = 1;  (wants X lock, blocks)
-- Session A: DELETE FROM t WHERE id = 1;  (wants X lock, deadlock)

-- Wrong 3: long transaction holding many row locks
BEGIN;
UPDATE orders SET status = 'processing';  -- full table scan, holds many locks
-- ... slow application code ...
COMMIT;
-- another session touching any of those rows may deadlock`,
    goodCode: `-- Fix 1: read the deadlock cycle
SHOW ENGINE INNODB STATUS;
-- Look for LATEST DETECTED DEADLOCK section -
-- it prints WAITING and HOLDS for both transactions

-- Fix 2: acquire locks in a consistent order (ascending id)
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;
-- Other session must use the SAME order: id 1 then id 2

-- Fix 3: sort ids before multi-row updates
-- Instead of: UPDATE t SET ... WHERE id IN (3, 1, 2);
-- Do:         UPDATE t SET ... WHERE id IN (1, 2, 3) ORDER BY id;

-- Fix 4: keep transactions short - no HTTP calls inside
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
COMMIT;
-- do external call OUTSIDE the transaction
BEGIN;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;

-- Fix 5: retry the rolled-back transaction (application level)
-- Python example:
-- for attempt in range(3):
--     try:
--         run_transaction()
--         break
--     except DeadlockError:
--         time.sleep(0.1 * (attempt + 1))`,
    steps: [
      "Run SHOW ENGINE INNODB STATUS and read the LATEST DETECTED DEADLOCK section - it names both transactions and the exact lock cycle",
      "Identify the two transactions and the rows they were touching - the WAITING and HOLDS lines show the lock mode and index",
      "If both transactions touch the same rows in different order, enforce a consistent order (ascending primary key)",
      "Keep transactions short - never hold a transaction open across an HTTP call or long computation",
      "Add retry logic in your application: catch deadlock (1213), sleep briefly, retry the whole transaction",
      "For gap-lock deadlocks on secondary indexes, review the query plan - a missing index causes broader locking"
    ],
    faqs: [
      {q: "Is ERROR 1213 a bug in MySQL?", a: "No. Deadlocks are a normal consequence of concurrent transactions. InnoDB detects them automatically and rolls back one transaction to break the cycle. The application receives 1213 - it should retry. The goal is to make deadlocks rare, not impossible."},
      {q: "How do I read the deadlock details?", a: "Run SHOW ENGINE INNODB STATUS and find LATEST DETECTED DEADLOCK. It shows both transactions, the SQL they were running, the index used, and the lock modes (WAITING / HOLDS). This is the only reliable way to see the exact cycle."},
      {q: "What is the difference between 1213 and 1205?", a: "1213 is a deadlock - InnoDB detected a cycle and rolled back one transaction immediately. 1205 is a lock wait timeout - you waited (default 50s) for a lock that was never released. 1213 requires retry; 1205 requires finding the idle blocker."},
      {q: "Should I just disable deadlock detection?", a: "No. innodb_deadlock_detect=OFF makes MySQL wait for innodb_lock_wait_timeout instead of rolling back immediately - it turns fast deadlocks into slow timeouts. Keep detection on."},
      {q: "How do I add retry logic for 1213?", a: "Wrap the whole transaction in a loop: catch the deadlock error, sleep briefly (with jitter), and retry. Retry 3-5 times. The transaction that InnoDB rolled back is usually the smaller one - it is safe to retry from scratch."}
    ],
    related: ['mysql-error-1205-lock-wait-timeout', 'mysql-error-1215-cannot-add-foreign-key'],
    deepDive: [
      {
        heading: 'Reading the LATEST DETECTED DEADLOCK section',
        blocks: [
          `SHOW ENGINE INNODB STATUS prints a section called LATEST DETECTED DEADLOCK. It shows two transactions: TRANSACTION 1 (often the one that was rolled back) and TRANSACTION 2. For each, you see the SQL it was running, the index used, and the lock modes - WAITING and HOLDS.`,
          `The key lines are WAITING and HOLDS. If transaction A HOLDS lock on row 1 and WAITS for row 2, while B HOLDS row 2 and WAITS for row 1 - that is the cycle. The fix is to make both touch rows in the same order (usually ascending primary key).`
        ]
      },
      {
        heading: 'Consistent lock ordering: the primary fix',
        blocks: [
          `The classic deadlock pattern is two transactions updating rows in opposite order: A does id 1 then id 2, B does id 2 then id 1. Both wait for each other. The fix is trivial: both use ascending id order.`,
          `For multi-row updates, add ORDER BY id: UPDATE accounts SET balance = balance - 100 WHERE id IN (2, 1) ORDER BY id;. In application code, sort the ids before issuing the update. This eliminates the most common deadlock pattern.`
        ]
      },
      {
        heading: 'Short transactions: never hold a lock across I/O',
        blocks: [
          `A transaction that opens, runs an UPDATE, then makes an HTTP call holds the row lock for the entire network round-trip - seconds or minutes. Any other transaction touching that row blocks, and if two such transactions collide, deadlock.`,
          `Fix: commit before the external call. If you need atomicity across the call, use a saga pattern or an outbox table. The rule: no HTTP, no file I/O, no sleep inside a database transaction.`
        ]
      },
      {
        heading: 'Retry logic: the only way to handle deadlocks',
        blocks: [
          `InnoDB rolls back the smaller transaction to break the cycle - your application receives 1213. It is safe (and expected) to retry the entire transaction from the beginning.`,
          `Python: catch DeadlockError, sleep 0.1 * attempt seconds, retry up to 3-5 times. Java: catch SQLException with error code 1213, retry. The brief jitter prevents both transactions from retrying at the same instant and deadlocking again.`
        ]
      }
    ],
    searchKeywords: ["mysql error 1213", "deadlock found when trying to get lock", "mysql 1213 40001", "mysql deadlock fix", "innodb deadlock retry"]
  },
  {
    slug: 'mysql-error-2006-server-has-gone-away',
    title: "Fix MySQL ERROR 2006: MySQL Server Has Gone Away",
    exactMessage: "ERROR 2006 (HY000): MySQL server has gone away",
    metaTitle: "Fix MySQL ERROR 2006: MySQL Server Has Gone Away",
    metaDescription: "Fix MySQL ERROR 2006 'MySQL server has gone away'. Check wait_timeout, max_allowed_packet, connection reuse and Docker networking with real commands.",
    shortAnswer: "MySQL ERROR 2006 means the client lost its connection to mysqld - most often because the server timed out and closed it (default wait_timeout is 8 hours), or you tried to send a packet larger than max_allowed_packet. Fix by increasing wait_timeout, raising max_allowed_packet, checking your connection pool for stale connections, or pinging the connection before use.",
    cause: "The server closes a connection when it is idle longer than wait_timeout (default 28,800 seconds = 8 hours). The next query on that connection fails with 2006. Other causes: a packet larger than max_allowed_packet (default 64 MB in MySQL 8.0; 4 MB in older versions) triggers an immediate disconnect; the server was restarted; a DBA killed the thread with KILL; the network dropped an idle TCP connection; or a PHP/Java/Node connection pool handed out a stale connection that the server had already closed. On Windows, the client may not detect the disconnect until it tries to read the response - the error surfaces later than expected.",
    badCode: `-- Wrong 1: connection idle longer than wait_timeout
-- Connection opened at 9:00, no queries until 18:00 (9 hours later)
SELECT * FROM users;
-- ERROR 2006 (HY000): MySQL server has gone away

-- Wrong 2: packet larger than max_allowed_packet
INSERT INTO files (data) VALUES (<a 100 MB blob>);
-- max_allowed_packet is 64 MB in MySQL 8.0
-- ERROR 2006: MySQL server has gone away

-- Wrong 3: stale connection from a pool
-- App gets connection C from pool; C was closed by server 10 minutes ago
-- App runs query on C -> ERROR 2006
-- (a fresh connection would work - this is a pool staleness bug)

-- Wrong 4: server restarted while client held a connection
-- App keeps connection open across a MySQL restart
-- First query after restart -> ERROR 2006`,
    goodCode: `-- Fix 1: check current timeouts
SHOW VARIABLES LIKE 'wait_timeout';
SHOW VARIABLES LIKE 'max_allowed_packet';

-- Fix 2: raise wait_timeout (session or global)
SET GLOBAL wait_timeout = 86400;  -- 24 hours
-- or in my.cnf:
-- [mysqld]
-- wait_timeout = 86400

-- Fix 3: raise max_allowed_packet for large blobs
SET GLOBAL max_allowed_packet = 268435456;  -- 256 MB
-- or in my.cnf:
-- max_allowed_packet = 256M

-- Fix 4: ping the connection before use (application level)
-- Python (mysql-connector):
-- conn.ping(reconnect=True)
-- Java (JDBC): connection.isValid(2)
-- Node (mysql2): pool.query handles reconnect automatically

-- Fix 5: enable auto-reconnect on the client
-- mysql CLI: mysql --reconnect
-- JDBC: autoReconnect=true in connection string

-- Fix 6: check if the server is actually up
SHOW STATUS LIKE 'Uptime';
-- Uptime near 0 means the server just restarted - that was the cause`,
    steps: [
      "Check wait_timeout: SHOW VARIABLES LIKE 'wait_timeout'; - default 28,800 seconds (8 hours)",
      "Check max_allowed_packet: SHOW VARIABLES LIKE 'max_allowed_packet'; - if your query sends a larger packet, that is the cause",
      "Check server uptime: SHOW STATUS LIKE 'Uptime'; - if it is tiny, the server restarted and dropped all connections",
      "If the error comes from a connection pool, configure the pool to validate connections before handing them out (ping / isValid)",
      "Raise wait_timeout and max_allowed_packet in my.cnf if your workload needs it - then restart mysqld",
      "In application code, enable auto-reconnect or add a retry-once loop for 2006"
    ],
    faqs: [
      {q: "What is the default wait_timeout in MySQL?", a: "28,800 seconds (8 hours) for interactive clients. For non-interactive connections it is also 28,800 by default in modern MySQL. Check with SHOW VARIABLES LIKE 'wait_timeout';."},
      {q: "Why does 2006 happen only in production, not locally?", a: "Production has connection pools that hold idle connections longer than wait_timeout. Locally you open a fresh connection per query. The pool is handing out a connection the server already closed - configure pool validation."},
      {q: "What is the difference between 2006 and 2013?", a: "2006 is 'server has gone away' - the connection was closed before the query (timeout, kill, restart). 2013 is 'lost connection during query' - the connection died while the query was running (network drop, server crash, packet too large)."},
      {q: "How do I fix 2006 in Docker?", a: "Docker containers often restart and drop connections. Use a connection pool with validation, or increase wait_timeout. If the app and MySQL are in different containers, the network may also drop idle connections - enable TCP keepalive."},
      {q: "Can auto-reconnect fix 2006 automatically?", a: "Yes for simple cases - mysql CLI has --reconnect, JDBC has autoReconnect=true, and most pool libraries validate connections. But auto-reconnect cannot recover a transaction that was already open - the transaction is lost. Always design for retry."}
    ],
    related: ['mysql-error-2002-cant-connect-localhost', 'mysql-error-1205-lock-wait-timeout'],
    deepDive: [
      {
        heading: 'wait_timeout: the 8-hour default that bites production',
        blocks: [
          `MySQL closes idle connections after wait_timeout seconds - 28,800 by default (8 hours). A connection pool that keeps connections open overnight will hand out dead connections the next morning, and the first query fails with 2006.`,
          `Check: SHOW VARIABLES LIKE 'wait_timeout';. Raise it: SET GLOBAL wait_timeout = 86400; (24 hours) or put wait_timeout = 86400 in my.cnf [mysqld]. Also set interactive_timeout if you use the CLI interactively.`
        ]
      },
      {
        heading: 'max_allowed_packet: the large-packet disconnect',
        blocks: [
          `If a single query sends more data than max_allowed_packet, mysqld disconnects immediately - the client sees 2006. Default is 64 MB in MySQL 8.0, but 4 MB in MySQL 5.6 and earlier.`,
          `Check: SHOW VARIABLES LIKE 'max_allowed_packet';. Raise: SET GLOBAL max_allowed_packet = 268435456; (256 MB) and persist in my.cnf. For large BLOB/LOAD DATA imports, 256 MB or 1 GB is common.`
        ]
      },
      {
        heading: 'Connection pool staleness: the hidden 2006 cause',
        blocks: [
          `A pool opens 10 connections at startup, hands them out, gets them back. Some sit idle for hours and the server closes them. Next time the pool hands one out, the query fails with 2006 - even though a fresh connection would work.`,
          `Fix: configure pool validation. Python (SQLAlchemy): pool_pre_ping=True. Java (HikariCP): connectionTestQuery="SELECT 1". Node (mysql2): enableKeepAlive and validation. The pool checks the connection before handing it out.`
        ]
      },
      {
        heading: 'Server restart and KILL: the other 2006 causes',
        blocks: [
          `If mysqld restarts (crash, upgrade, maintenance), every open connection is dropped. The next query on any of them fails with 2006. Check SHOW STATUS LIKE 'Uptime'; - if it is seconds or minutes, the server just restarted.`,
          `A DBA can also run KILL <thread_id> or mysqladmin kill - the client sees 2006. Check the processlist and the DBA's maintenance log. For applications, the fix is always the same: retry the query on a fresh connection.`
        ]
      }
    ],
    searchKeywords: ["mysql error 2006", "mysql server has gone away", "mysql error 2006 hy000", "mysql 2006 fix", "mysql wait_timeout"]
  },
  {
    slug: 'mysql-error-1406-data-too-long',
    title: "Fix MySQL ERROR 1406: Data Too Long for Column",
    exactMessage: "ERROR 1406 (22001): Data too long for column 'bio' at row 1",
    metaTitle: "Fix MySQL ERROR 1406: Data Too Long for Column (22001)",
    metaDescription: "Fix MySQL ERROR 1406 'Data too long for column'. Widen VARCHAR, migrate to TEXT, check character set length and truncate safely with real SQL.",
    shortAnswer: "MySQL ERROR 1406 means the string you are inserting exceeds the column's declared length - e.g. 100 characters into VARCHAR(50). In strict mode MySQL rejects the value; in non-strict mode it silently truncates it. Fix by widening the column (VARCHAR(255) or TEXT), checking that the character set does not multiply the byte length (utf8mb4), or truncating the value at the application layer before insert.",
    cause: "A VARCHAR(N) holds N characters - but the byte length depends on the character set. utf8mb4 can use up to 4 bytes per character, so a VARCHAR(50) column holds only 50 characters but may consume up to 200 bytes; if the row's total byte length exceeds the row size limit, MySQL may still reject or truncate. The error names the column and the row - the value in that column is longer than the declared length. Common sources: a user bio longer than the column, a CSV field with an embedded newline, a URL or JSON string longer than expected, or a character set mismatch that turns 1 character into 4 bytes.",
    badCode: `-- Wrong 1: 100-character string into VARCHAR(50)
INSERT INTO users (bio) VALUES ('<100-character string>');
-- ERROR 1406 (22001): Data too long for column 'bio' at row 1

-- Wrong 2: CSV field with embedded newline exceeds column
LOAD DATA INFILE 'users.csv' INTO TABLE users;
-- a bio field contains a newline -> longer than VARCHAR(255)
-- ERROR 1406: Data too long for column 'bio' at row 1

-- Wrong 3: utf8mb4 4-byte emoji into VARCHAR(50)
-- 50 emoji = 200 bytes; if the column is VARCHAR(50) and the row
-- has other columns, the total row size may exceed the limit
INSERT INTO posts (content) VALUES ('<50 emoji>');

-- Wrong 4: non-strict mode silently truncates
-- SET SESSION sql_mode = '';
-- INSERT INTO users (bio) VALUES ('<100 chars>');  -- succeeds with truncation
-- the data is silently cut - no error!`,
    goodCode: `-- Fix 1: widen the column
ALTER TABLE users MODIFY bio VARCHAR(255);
-- or TEXT if you need up to 65,535 bytes

-- Fix 2: use TEXT for long free-form fields
ALTER TABLE users MODIFY bio TEXT;         -- 65,535 bytes
-- MEDIUMTEXT: 16 MB, LONGTEXT: 4 GB

-- Fix 3: truncate in the application before insert
-- Python: bio = bio[:50]
-- JS: bio = bio.slice(0, 50)
-- SQL: INSERT INTO users (bio) VALUES (LEFT('...', 50));

-- Fix 4: check the character set and byte length
SHOW FULL COLUMNS FROM users LIKE 'bio';
-- look at Type and Collation - utf8mb4 uses up to 4 bytes/char

-- Fix 5: for CSV, strip or replace newlines in the field
-- LOAD DATA ... FIELDS TERMINATED BY ',' LINES TERMINATED BY '\\n'
-- use OPTIONALLY ENCLOSED BY '"' and handle embedded newlines
-- with a preprocessing step

-- Verify the current length before insert
SELECT CHAR_LENGTH('...'), LENGTH('...');  -- chars vs bytes`,
    steps: [
      "Read the error - it names the column and the row; check the value's length",
      "Check the column type: SHOW FULL COLUMNS FROM users LIKE 'bio'; - VARCHAR(50)? TEXT?",
      "Compare the value's character length (CHAR_LENGTH) with the column's declared length",
      "If the data is real and needs more room, widen the column: ALTER TABLE t MODIFY bio VARCHAR(255) or TEXT",
      "If the value should be shorter, truncate at the application layer: bio[:50] in Python, slice(0,50) in JS",
      "Check the character set - utf8mb4 uses up to 4 bytes per character; a VARCHAR(50) with 50 emoji is 200 bytes"
    ],
    faqs: [
      {q: "What is the difference between VARCHAR and TEXT?", a: "VARCHAR(N) stores up to N characters inline with the row; TEXT stores a pointer to an off-row buffer and holds up to 65,535 bytes. Use VARCHAR for short strings with a known max, TEXT for long free-form fields like bios or descriptions."},
      {q: "Why does utf8mb4 cause 1406 on short columns?", a: "utf8mb4 uses up to 4 bytes per character. A VARCHAR(50) holds 50 characters but up to 200 bytes. If the row's total byte length exceeds MySQL's row size limit (~65,535 bytes for the row), a long multi-byte value can still fail - widen the column or use TEXT."},
      {q: "Does non-strict mode fix 1406?", a: "It hides it - non-strict mode silently truncates the value and inserts the shortened string. That is data loss. Keep strict mode on and fix the column or truncate explicitly in the application."},
      {q: "How do I truncate a string in SQL before insert?", a: "Use LEFT(): INSERT INTO users (bio) VALUES (LEFT('long string', 50));. Or do it in the application: bio[:50] in Python, bio.slice(0, 50) in JS. Explicit truncation is safer than silent truncation."},
      {q: "Why does my CSV import fail with 1406?", a: "A field contains an embedded newline, a comma inside quotes, or a longer value than the column allows. Use OPTIONALLY ENCLOSED BY '\"' in LOAD DATA to handle embedded delimiters, and preprocess to truncate or reject overlong fields."}
    ],
    related: ['mysql-error-1366-incorrect-integer-value', 'mysql-error-1292-incorrect-datetime-value'],
    deepDive: [
      {
        heading: 'VARCHAR(N): N characters, not N bytes',
        blocks: [
          `VARCHAR(50) holds 50 characters - but the byte length depends on the character set. With utf8mb4, each character can use 1-4 bytes. 50 emoji = 50 characters but 200 bytes.`,
          `Check both: SELECT CHAR_LENGTH(value), LENGTH(value); - CHAR_LENGTH counts characters, LENGTH counts bytes. Compare with the column's declared length in SHOW FULL COLUMNS.`
        ]
      },
      {
        heading: 'VARCHAR vs TEXT: when to widen vs migrate',
        blocks: [
          `If the maximum length is known and short (names, emails, URLs), widen VARCHAR: ALTER TABLE t MODIFY col VARCHAR(255). If the field is free-form and unbounded (bios, descriptions, comments), migrate to TEXT.`,
          `TEXT holds 65,535 bytes, MEDIUMTEXT 16 MB, LONGTEXT 4 GB. The trade-off: TEXT columns are stored off-row, so a full table scan reads more data. Use TEXT only for fields that genuinely need it.`
        ]
      },
      {
        heading: 'Strict mode: truncation vs rejection',
        blocks: [
          `In strict mode (default since 5.7), 1406 fails the INSERT - the row is rejected. In non-strict mode, MySQL truncates the value to the column length and inserts it, with only a warning.`,
          `Truncation is data loss - the user's bio is silently cut. Keep strict mode on and handle overlong values at the application layer: truncate explicitly, reject with a validation error, or widen the column.`
        ]
      },
      {
        heading: 'CSV imports: embedded newlines and delimiters',
        blocks: [
          `A CSV field with an embedded newline (a multi-line bio) can span multiple LOAD DATA "lines" - the parser splits it incorrectly and the field appears longer than it is. Use OPTIONALLY ENCLOSED BY '"' so MySQL treats quoted fields as one value.`,
          `For fields that are genuinely too long, preprocess the CSV: truncate or reject rows where the field length exceeds the column. A validation pass before LOAD DATA saves a failed import.`
        ]
      }
    ],
    searchKeywords: ["mysql error 1406", "data too long for column", "mysql error 1406 22001", "mysql varchar too long", "mysql 1406 fix"]
  },
  {
    slug: 'postgresql-error-23503-foreign-key-violation',
    title: "Fix PostgreSQL ERROR 23503: Foreign Key Violation",
    exactMessage: "ERROR: insert or update on table \"orders\" violates foreign key constraint \"fk_user\"\nDETAIL: Key (user_id)=(999) is not present in table \"users\".",
    metaTitle: "Fix PostgreSQL 23503: Foreign Key Violation",
    metaDescription: "Fix PostgreSQL ERROR 23503 foreign key violation. Find missing parent rows, cross-session visibility issues and fix insert order with real SQL and DETAIL line.",
    shortAnswer: "PostgreSQL ERROR 23503 means you are inserting or updating a row in a child table whose foreign key value does not exist in the parent table. The DETAIL line names the exact conflicting value and parent table - read it first. Fix by inserting the parent row first, committing the parent transaction before the child insert, or checking that both tables are in the same database and schema.",
    cause: "PostgreSQL enforces foreign key constraints at write time. When you insert orders.user_id = 999 and users has no row with id 999, it raises 23503. Unlike MySQL's 1452, PostgreSQL always includes a DETAIL line: 'Key (user_id)=(999) is not present in table users' - that is your pinpoint. Common causes: the parent row was never inserted, the parent was inserted in a different uncommitted transaction (invisible to your session), the parent exists in a different database or schema, or bulk import put child rows before parents. There is also a subtle case: creating a foreign key on existing data that has orphans fails with 23503 even before any insert.",
    badCode: `-- Wrong 1: parent row does not exist
INSERT INTO orders (user_id, total) VALUES (999, 50.00);
-- ERROR: insert or update on table "orders" violates foreign key constraint "fk_user"
-- DETAIL: Key (user_id)=(999) is not present in table "users".

-- Wrong 2: parent in another uncommitted transaction
-- Session A: BEGIN; INSERT INTO users (id) VALUES (999);  (not committed)
-- Session B: INSERT INTO orders (user_id, total) VALUES (999, 50.00);
-- ERROR 23503 - Session B cannot see A's uncommitted row

-- Wrong 3: parent exists in another database/schema
-- users.999 exists in database 'dev', but orders is in 'prod'
-- INSERT INTO prod.orders (user_id) VALUES (999);
-- ERROR 23503 in prod

-- Wrong 4: creating FK on existing orphaned data
ALTER TABLE orders ADD CONSTRAINT fk_user
  FOREIGN KEY (user_id) REFERENCES users (id);
-- ERROR 23503 if any orders.user_id has no matching users.id`,
    goodCode: `-- Fix 1: insert the parent first (same session, committed)
INSERT INTO users (id, email) VALUES (999, 'new@x.com');
INSERT INTO orders (user_id, total) VALUES (999, 50.00);

-- Fix 2: commit the parent transaction before the child insert
-- Session A: BEGIN; INSERT INTO users (id) VALUES (999); COMMIT;
-- Session B: INSERT INTO orders (user_id, total) VALUES (999, 50.00);

-- Fix 3: pick an existing parent id
SELECT id FROM users LIMIT 1;
INSERT INTO orders (user_id, total) VALUES (1, 50.00);

-- Fix 4: find orphan rows before adding an FK
SELECT o.* FROM orders o
LEFT JOIN users u ON u.id = o.user_id
WHERE u.id IS NULL;

-- Fix 5: delete or re-parent orphans, then add the FK
DELETE FROM orders WHERE user_id NOT IN (SELECT id FROM users);
ALTER TABLE orders ADD CONSTRAINT fk_user
  FOREIGN KEY (user_id) REFERENCES users (id);

-- Diagnostic: use the DETAIL line - it names the exact value and table
-- Also: SELECT * FROM users WHERE id = 999; to confirm existence`,
    steps: [
      "Read the DETAIL line - it names the exact value (999) and the parent table (users) that is missing",
      "Verify: SELECT * FROM users WHERE id = 999; - if 0 rows, the parent is missing",
      "If the parent exists in another session, check that the transaction is committed - uncommitted rows are invisible",
      "Insert the parent first (same session), commit, then insert the child",
      "For bulk imports, use parent-first ordering; or disable triggers briefly and verify orphans with LEFT JOIN",
      "For adding an FK to existing tables, first clean orphans: DELETE from child where NOT EXISTS in parent"
    ],
    faqs: [
      {q: "What does the DETAIL line in 23503 mean?", a: "It names the exact conflicting value and the parent table that does not contain it: 'Key (user_id)=(999) is not present in table users'. That tells you which parent row to insert or which child value to correct - no separate diagnostic needed."},
      {q: "Why does 23503 fire even though the parent exists?", a: "The parent may exist in a different session's uncommitted transaction (invisible to yours), in a different database or schema, or under a different case/whitespace in a VARCHAR key. Check the same connection and the same database."},
      {q: "How is PostgreSQL 23503 different from MySQL 1452?", a: "Both are foreign key insert-time failures. MySQL 1452 gives a long message naming the constraint; PostgreSQL 23503 adds a DETAIL line with the exact value. The fix is the same: insert the parent first, commit, then the child."},
      {q: "Why does adding a foreign key to existing tables fail with 23503?", a: "The existing data has orphan rows - child values with no matching parent. PostgreSQL validates existing rows when you add the constraint. Clean orphans first with a LEFT JOIN, then add the FK."},
      {q: "How do I import CSV with foreign keys safely?", a: "Import parents before children. If the order is fixed, load into staging tables with no FKs, then INSERT INTO real tables in parent-first order. Or disable foreign key triggers temporarily: SET session_replication_role = replica; - then re-enable and verify."}
    ],
    related: ['postgresql-duplicate-key-unique-constraint', 'postgresql-column-does-not-exist'],
    deepDive: [
      {
        heading: 'The DETAIL line: PostgreSQL gives you the answer',
        blocks: [
          `Unlike MySQL, PostgreSQL 23503 always includes a DETAIL line: "Key (user_id)=(999) is not present in table users". That names the exact column, value, and parent table. No need to run SHOW ENGINE INNODB STATUS or any diagnostic command.`,
          `Read the DETAIL first. Then verify: SELECT * FROM users WHERE id = 999;. If 0 rows, insert the parent. If 1 row, the parent exists - then the problem is cross-session visibility or a different database.`
        ]
      },
      {
        heading: 'Cross-session visibility: the uncommitted parent',
        blocks: [
          `PostgreSQL uses MVCC - each session sees only committed data. If session A inserts the parent but has not committed, session B's foreign key check cannot see that row and raises 23503. This is a common surprise when the parent insert and child insert are in different connections.`,
          `Fix: commit the parent transaction before the child insert, or do both in the same transaction on the same connection. If using an ORM, make sure parent and child writes are in the same unit of work.`
        ]
      },
      {
        heading: 'Adding a foreign key to existing tables: orphan cleanup',
        blocks: [
          `ALTER TABLE orders ADD CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id) validates every existing row. If any orders.user_id has no matching users.id, it fails with 23503 - even before you insert anything new.`,
          `Find orphans with LEFT JOIN: SELECT o.* FROM orders o LEFT JOIN users u ON u.id = o.user_id WHERE u.id IS NULL;. Delete or re-parent them, then add the constraint. For large tables, do the cleanup in batches.`
        ]
      },
      {
        heading: 'Bulk import and session_replication_role',
        blocks: [
          `For CSV imports where parent/child order cannot be controlled, PostgreSQL offers a session-level bypass: SET session_replication_role = replica; disables FK triggers for the session. Load everything, then verify orphans and set it back to origin.`,
          `This is powerful but dangerous - it allows orphan rows. Always follow with a LEFT JOIN orphan check before setting session_replication_role back to origin. Prefer parent-first ordering when possible.`
        ]
      }
    ],
    searchKeywords: ["postgresql error 23503", "foreign key violation postgres", "postgres 23503", "postgresql foreign key constraint", "postgres insert violates foreign key"]
  }

];
