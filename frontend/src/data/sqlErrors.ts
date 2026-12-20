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
    related: ['mysql-error-1146-table-doesnt-exist', 'postgresql-column-does-not-exist'],
    searchKeywords: ["mysql error 1054", "unknown column in field list", "mysql error 1054 42s22", "mysql unknown column fix", "mysql column does not exist"]
  },
  {
    slug: 'mysql-error-1452-foreign-key-constraint',
    title: "Fix MySQL ERROR 1452: Foreign Key Constraint Fails",
    exactMessage: "ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails (`shop`.`orders`, CONSTRAINT `fk_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`))",
    metaTitle: "Fix MySQL ERROR 1452: Foreign Key Constraint Fails",
    metaDescription: "Fix MySQL ERROR 1452 'Cannot add or update a child row'. Find missing parent rows and fix insert order and data types with real queries.",
    shortAnswer: "MySQL ERROR 1452 means you are trying to insert or update a row in a child table whose foreign key value does not exist in the parent table. Fix it by inserting the parent row first, using an existing parent id, or checking that the child and parent columns have matching data types and collations.",
    cause: "A foreign key constraint requires that every value in the child column matches a row in the parent's referenced column. If you insert orders.user_id = 999 when users has no row with id 999, MySQL rejects the statement. Common causes: inserting child before parent, parent row was deleted, id type mismatch (INT vs BIGINT, unsigned vs signed), collation mismatch on CHAR/VARCHAR columns, or bulk load with out-of-order rows. The error message names the child table, constraint, and referenced parent table.",
    badCode: `-- Wrong: inserting a child whose parent does not exist
INSERT INTO orders (user_id, total) VALUES (999, 50.00);
-- ERROR 1452 (23000): Cannot add or update a child row:
--   a foreign key constraint fails (shop.orders,
--   CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users (id))

-- Wrong: deleting parent with children (no ON DELETE CASCADE)
DELETE FROM users WHERE id = 1;
-- ERROR 1451 if referenced, or the delete is blocked by constraint`,
    goodCode: `-- Fix 1: insert the parent first
INSERT INTO users (id, email) VALUES (999, 'new@x.com');
INSERT INTO orders (user_id, total) VALUES (999, 50.00);

-- Fix 2: pick an existing parent id
INSERT INTO orders (user_id, total) VALUES (1, 50.00);

-- Fix 3: verify parent exists before inserting
INSERT INTO orders (user_id, total)
SELECT 999, 50.00 FROM users WHERE id = 999;

-- Fix 4: check data types and collations match
SHOW COLUMNS FROM orders LIKE 'user_id';
SHOW COLUMNS FROM users LIKE 'id';

-- Fix 5: for deletes, use ON DELETE CASCADE
ALTER TABLE orders
  ADD CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users (id)
  ON DELETE CASCADE;`,
    steps: [
      "Read the error: it names the child table, constraint name, and parent table - verify those match your schema",
      "Check if the parent value exists: SELECT * FROM users WHERE id = 999;",
      "If the parent is missing, insert it first - or change the child to use an existing id",
      "Compare column types: SHOW COLUMNS FROM orders LIKE 'user_id'; vs SHOW COLUMNS FROM users LIKE 'id'; - types (INT, BIGINT, UNSIGNED) and collations must match",
      "If this is a bulk load, disable foreign_key_checks temporarily (not recommended for production) or sort the data parent-first",
      "For deletes, consider ON DELETE CASCADE or delete children first"
    ],
    faqs: [
      {q: "Can I disable foreign key checks temporarily?", a: "Yes: SET FOREIGN_KEY_CHECKS = 0; before bulk insert, then 1 after. But never leave it off - it allows orphan rows and breaks referential integrity. Use only for controlled imports."},
      {q: "Why does the error fire even though the parent exists?", a: "Type mismatch: if users.id is INT UNSIGNED but orders.user_id is INT, MySQL refuses the foreign key. Or collation mismatch on VARCHAR. Compare SHOW COLUMNS output for both columns."},
      {q: "How do I fix orphan rows that are already in the table?", a: "Find them with SELECT * FROM orders WHERE user_id NOT IN (SELECT id FROM users); then delete or re-parent them. Then add the constraint."},
      {q: "What is the difference between ERROR 1451 and 1452?", a: "1452 is cannot add or update a child row (insert/update failure). 1451 is cannot delete or update a parent row (delete failure because children exist). Both are foreign key violations."},
      {q: "Should I use ON DELETE CASCADE?", a: "Cascade is convenient for dependent children (orders.user_id to users.id), dangerous when you want to preserve history. Consider ON DELETE SET NULL or soft-delete instead for audit trails."}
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
    related: ['mysql-error-1049-unknown-database', 'mysql-error-1054-unknown-column'],
    searchKeywords: ["mysql error 1146", "table doesn't exist mysql", "mysql error 1146 42s02", "mysql table not found", "mysql table does not exist fix"]
  }
];
