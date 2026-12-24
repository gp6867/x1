export interface LinuxError {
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

export const linuxErrors: LinuxError[] = [
  {
    slug: 'bash-command-not-found',
    title: "Fix Linux: bash: command not found",
    exactMessage: "bash: docker: command not found",
    metaTitle: "Fix Linux bash: command not found Error",
    metaDescription: "Fix Linux 'bash: command not found'. Check PATH, install missing packages with apt/dnf, fix executable path and reload shell profile with real commands.",
    shortAnswer: "Linux 'command not found' means the shell cannot locate an executable with that name in any directory listed in $PATH. Fix it by installing the package (sudo apt install <pkg> or sudo dnf install <pkg>), checking that the binary is in $PATH, or running it with its full path (./script.sh or /usr/local/bin/tool).",
    cause: "When you type a command in bash, it searches the directories listed in $PATH for an executable file. If no match is found, bash prints 'command not found'. Common causes: the package is not installed, the binary is installed in a non-standard directory not in $PATH (like ~/.local/bin or /opt/tool/bin), a typo in the command name, the user's shell profile was not reloaded after modifying PATH, or a script lacks a shebang line.",
    badCode: `# Wrong 1: package is not installed
$ docker ps
bash: docker: command not found

# Wrong 2: binary exists but its directory is not in PATH
$ kubectl version
bash: kubectl: command not found
# though /usr/local/bin/kubectl or ~/.local/bin/kubectl exists

# Wrong 3: running a script from current dir without ./
$ myscript.sh
bash: myscript.sh: command not found

# Wrong 4: PATH modified in .bashrc but not reloaded
# you added export PATH="$HOME/.local/bin:$PATH" but did not source it`,
    goodCode: `# Fix 1: install the missing package
$ sudo apt update && sudo apt install -y docker.io      # Debian/Ubuntu
$ sudo dnf install -y docker                           # RHEL/Fedora
$ sudo pacman -S docker                                # Arch

# Fix 2: check where the binary is and add to PATH
$ which docker || find / -name docker 2>/dev/null
$ export PATH="$HOME/.local/bin:$PATH"
$ echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
$ source ~/.bashrc

# Fix 3: run a local script with ./ or bash
$ chmod +x ./myscript.sh
$ ./myscript.sh
# or: bash myscript.sh

# Fix 4: check $PATH and locate the command
$ echo $PATH
$ type docker
$ command -v docker`,
    steps: [
      "Read the error — note the exact command name that was not found",
      "Check if the package is installed: dpkg -l | grep <name> or rpm -qa | grep <name>",
      "Install it if missing: sudo apt install <package> (Debian/Ubuntu) or sudo dnf install <package> (RHEL/Fedora)",
      "Find where the binary actually lives: find /usr /opt /home -name <command> 2>/dev/null",
      "If it is in a non-standard directory, add that directory to $PATH in ~/.bashrc and run source ~/.bashrc",
      "For a local script, run with ./script.sh or bash script.sh"
    ],
    faqs: [
      {q: "Why does a command work in one terminal but not another?", a: "Different shells or a different PATH. One terminal may have sourced ~/.bashrc or ~/.zshrc with an extra PATH entry, or you may be using a different user whose PATH differs."},
      {q: "How do I see which directories are in PATH?", a: "Run echo $PATH. Directories are separated by colons. Bash searches them left to right for the executable. If your tool's directory is missing, add it to PATH."},
      {q: "What is the difference between ./script.sh and script.sh?", a: "./script.sh tells bash to look in the current directory. script.sh (without ./) makes bash search PATH only — the current directory is not in PATH by default for security."},
      {q: "How do I permanently add a directory to PATH?", a: "Add export PATH=\"/path/to/dir:$PATH\" to ~/.bashrc (for Bash) or ~/.zshrc (for Zsh), then run source ~/.bashrc. For system-wide, edit /etc/profile or /etc/environment."},
      {q: "What if command -v still finds nothing after installing?", a: "The shell caches command locations (hash table). Run hash -r to clear the cache. Also check that the package's bin directory is in $PATH."}
    ],
    related: ['linux-permission-denied', 'linux-cannot-open-shared-object-file'],
    deepDive: [
      {
        heading: 'How bash searches for commands',
        blocks: [
          "Bash splits $PATH on colons and checks each directory for an executable file matching the command name. If none is found, it prints 'command not found' — it does not search the current directory unless '.' is in PATH.",
          "Use `type <cmd>` or `command -v <cmd>` to see how bash resolves a command. `which <cmd>` only checks PATH — it misses shell builtins and aliases."
        ]
      },
      {
        heading: 'PATH in bash vs login shell',
        blocks: [
          "~/.bashrc is read by interactive non-login shells; ~/.profile or ~/.bash_profile is read by login shells. If you added PATH to one file but open a login shell, it may not be loaded.",
          "Permanent fix: add the export line to ~/.bashrc AND ~/.profile, or to /etc/profile.d/mytool.sh for all users. Run `source ~/.bashrc` to apply immediately."
        ]
      },
      {
        heading: 'Local scripts and the ./ prefix',
        blocks: [
          "By default, the current directory is not in $PATH. Running `myscript.sh` makes bash search PATH and fail. Use `./myscript.sh` or add current dir (not recommended for security).",
          "The script also needs execute permission: `chmod +x myscript.sh`. Without +x, even ./myscript.sh fails with Permission denied."
        ]
      },
      {
        heading: 'Snap, Flatpak and user-local installs',
        blocks: [
          "Snap packages put binaries in /snap/bin; if that directory is not in PATH, commands installed via snap fail with command not found. Add `/snap/bin` to PATH.",
          "User-local installs (pip --user, cargo, go install, ~/.local/bin) put binaries in ~/.local/bin or ~/go/bin — add those to PATH in ~/.bashrc."
        ]
      }
    ],
    searchKeywords: ["bash command not found", "linux command not found", "command not found fix", "linux path command not found", "ubuntu command not found"]
  },
  {
    slug: 'linux-permission-denied',
    title: "Fix Linux: bash: ./script.sh: Permission denied",
    exactMessage: "bash: ./deploy.sh: Permission denied",
    metaTitle: "Fix Linux Permission Denied (bash: ./script.sh)",
    metaDescription: "Fix Linux 'Permission denied' when running a script or accessing a file. Use chmod +x, check file ownership with ls -l and fix mount noexec with real commands.",
    shortAnswer: "Linux 'Permission denied' on a script means the file lacks execute permission (+x), or the filesystem is mounted noexec, or your user does not have access to the directory/file. Fix it with chmod +x script.sh, check ownership with ls -l, or run it with bash script.sh.",
    cause: "Linux enforces file permissions for owner, group, and others (read r=4, write w=2, execute x=1). To run ./script.sh directly, the file must have execute permission and the current user must match owner/group or be 'other'. Common causes: a script created with a text editor has mode 644 (rw-r--r--) instead of 755 (rwxr-xr-x), the script is on a filesystem mounted with noexec (/tmp, USB drives sometimes), the user does not have traverse (x) permission on a parent directory, or the file is owned by root and only root can execute.",
    badCode: `# Wrong 1: script has no execute bit
$ ls -l deploy.sh
-rw-r--r-- 1 deploy deploy 120 Jan 10 deploy.sh
$ ./deploy.sh
bash: ./deploy.sh: Permission denied

# Wrong 2: filesystem mounted noexec
$ mount | grep noexec
/dev/sdb1 on /mnt/data type ext4 (rw,noexec)
$ /mnt/data/run.sh
bash: /mnt/data/run.sh: Permission denied

# Wrong 3: directory lacks execute permission
$ ls -ld /opt/tools
drw-r--r-- 2 root root 4096 ... /opt/tools
$ /opt/tools/script.sh
bash: /opt/tools/script.sh: Permission denied`,
    goodCode: `# Fix 1: add execute permission
$ chmod +x deploy.sh
$ ls -l deploy.sh
-rwxr-xr-x 1 deploy deploy 120 Jan 10 deploy.sh
$ ./deploy.sh

# Fix 2: run via interpreter without +x
$ bash deploy.sh
$ sh deploy.sh

# Fix 3: set exact mode
$ chmod 755 deploy.sh      # rwxr-xr-x
$ chmod 700 deploy.sh      # only owner can run

# Fix 4: fix ownership if another user should run it
$ sudo chown deploy:deploy deploy.sh

# Fix 5: noexec mount - remount with exec or copy to an exec-enabled path
$ sudo mount -o remount,exec /mnt/data
# or move the script to /usr/local/bin

# Fix 6: check parent directory traverse permission
$ chmod +x /opt/tools   # directory needs +x to enter
$ ls -ld /opt/tools`,
    steps: [
      "Check the file's mode and owner: ls -l script.sh",
      "Add execute permission: chmod +x script.sh (or chmod 755 script.sh)",
      "If it is owned by another user and you do not need ownership change, run it with: sudo ./script.sh or bash script.sh",
      "If the file is on a mounted disk and still fails, check mount options: mount | grep noexec",
      "Ensure every parent directory has execute (x) permission: namei -l /path/to/script.sh",
      "For system-wide scripts, move to /usr/local/bin and chmod 755"
    ],
    faqs: [
      {q: "What is the difference between chmod +x and bash script.sh?", a: "chmod +x marks the file executable so ./script.sh runs it directly using its shebang. bash script.sh passes the file to bash as an argument — no execute bit needed."},
      {q: "Why does ls -l show -rw-r--r--?", a: "That is mode 644: read/write for owner, read-only for group and others. No x bit. chmod +x adds x for all three (or use chmod u+x to add only for owner)."},
      {q: "What is noexec?", a: "A mount option that prevents executing binaries/scripts from that filesystem, even if they have +x. Common on /tmp, /home, and removable drives. Check with mount | grep noexec."},
      {q: "Why do I get Permission denied on a directory?", a: "Directories need the execute (x) bit to enter (cd) or access files inside. Without +x on a parent directory, every file inside is inaccessible."},
      {q: "Should I use chmod 777 to fix this?", a: "No. 777 gives everyone read, write, execute — a major security risk. Use chmod +x or chmod 755 for scripts. Fix ownership instead of granting world write."}
    ],
    related: ['bash-command-not-found', 'linux-port-already-in-use'],
    deepDive: [
      {
        heading: 'Linux file permission numbers: 644 vs 755',
        blocks: [
          "Permissions are octal: read=4, write=2, execute=1 per class (owner, group, other). 644 = rw-r--r-- (regular file, no execute). 755 = rwxr-xr-x (script or executable, everyone can run).",
          "For scripts, `chmod +x file` adds execute to all classes based on umask. `chmod 755 file` sets owner rwx, group/other rx — standard for scripts."
        ]
      },
      {
        heading: 'namei -l: debug every component of a path',
        blocks: [
          "`namei -l /opt/tools/deploy.sh` lists permissions of every parent directory and the file. If any parent directory lacks `x`, the path is blocked — even if the file itself is 755.",
          "Common example: /opt/tools is drw-r--r-- (no x). Fix: `chmod +x /opt/tools` (or 755) so users can traverse it."
        ]
      },
      {
        heading: 'noexec mounts',
        blocks: [
          "A filesystem mounted with `noexec` ignores the execute bit for all files. Check `mount | grep noexec`. Common on /tmp (to prevent malware) and some external drives.",
          "Workarounds: run with `bash script.sh` (interpreter reads the file, no exec needed), copy the script to /usr/local/bin, or remount with exec: `sudo mount -o remount,exec /path`."
        ]
      },
      {
        heading: 'SELinux and AppArmor: the hidden denials',
        blocks: [
          "On RHEL/CentOS/Fedora, SELinux can block execution even when Unix permissions are correct. Check `/var/log/audit/audit.log` or `dmesg | grep denied`. Fix context with `chcon -t bin_t script.sh` or `restorecon`.",
          "AppArmor on Ubuntu can similarly restrict binaries. `journalctl -k | grep DENIED` or `dmesg | grep apparmor` shows denials."
        ]
      }
    ],
    searchKeywords: ["linux permission denied", "bash permission denied script", "chmod +x permission denied", "linux execute permission", "noexec permission denied"]
  },
  {
    slug: 'linux-port-already-in-use',
    title: "Fix Linux: bind: Address already in use",
    exactMessage: "Error: listen tcp 0.0.0.0:8080: bind: address already in use",
    metaTitle: "Fix Linux bind: Address Already in Use",
    metaDescription: "Fix Linux 'Address already in use'. Find the process holding port 8080 with ss or lsof, stop it with kill, or change the port. Real commands included.",
    shortAnswer: "Linux 'Address already in use' means another process is already listening on that TCP/UDP port. Find the PID with sudo ss -tulnp | grep :8080 or sudo lsof -i :8080, then stop it with kill -9 <PID> or change your app's port. This is an OS-level bind error, not an application bug.",
    cause: "When a service calls bind() on a port, the kernel checks if another socket is already bound to that port + address. If yes, bind() returns EADDRINUSE. Causes: an old instance of your app is still running, Docker/systemd/nginx is using the port, another user's process holds it, or a TCP socket is in TIME_WAIT state (rarely blocks with SO_REUSEADDR). Ports below 1024 also require root or CAP_NET_BIND_SERVICE.",
    badCode: `# Wrong 1: old app instance still running
$ ./server
Error: listen tcp 0.0.0.0:8080: bind: address already in use

# Wrong 2: nginx or docker-proxy already using port 80/8080
$ sudo systemctl start myapp
Job for myapp.service failed: bind: address already in use

# Wrong 3: hardcoding port 8080 across multiple services
# two apps both listen on 8080 -> second fails

# Wrong 4: running on privileged port 80 without capability
$ ./server --port 80
bind: permission denied (ports < 1024 need root or CAP_NET_BIND_SERVICE)`,
    goodCode: `# Fix 1: find the process holding the port
$ sudo ss -tulnp | grep :8080
# or:
$ sudo lsof -i :8080

# Example output:
# tcp LISTEN 0 511 0.0.0.0:8080 0.0.0.0:* users:(("node",pid=12345,fd=20))

# Fix 2: stop the blocking process
$ sudo kill -9 12345
# or gracefully:
$ sudo systemctl stop myoldapp

# Fix 3: use a different port
$ ./server --port 8081
# or via env:
$ PORT=8081 ./server

# Fix 4: if it is Docker
$ docker ps --format 'table {{.Names}}\\t{{.Ports}}'
$ docker stop <container-name>

# Fix 5: for port 80 as non-root (Linux capability)
$ sudo setcap 'cap_net_bind_service=+ep' /path/to/your/binary

# Fix 6: check all listening ports
$ sudo ss -tulpn
$ sudo netstat -tulpn | grep LISTEN`,
    steps: [
      "Read the error — note the exact port and bind address (e.g. 0.0.0.0:8080)",
      "Find the process: sudo ss -tulnp | grep :<port> or sudo lsof -i :<port>",
      "Note the PID and process name from the output",
      "Stop the process: sudo kill -9 <PID> (or use systemctl/docker stop)",
      "Or change your application's port (--port 8081 or PORT env var)",
      "If port < 1024, use sudo, a reverse proxy (nginx), or setcap CAP_NET_BIND_SERVICE"
    ],
    faqs: [
      {q: "What is the difference between TCP and UDP ports?", a: "They are separate namespaces — a process can bind TCP 8080 and another bind UDP 8080 without conflict. The error message (tcp/udp) tells you which protocol is blocked. Check with ss -tulnp (t=TCP, u=UDP)."},
      {q: "Why does it say address already in use when no app is running?", a: "Another process (nginx, docker-proxy, systemd socket, another user's app) or a socket in TIME_WAIT state. Run sudo ss -tulnp | grep :<port> to see the exact PID and process."},
      {q: "How do I free a port in TIME_WAIT?", a: "TIME_WAIT sockets cannot be killed — they are kernel-managed. Usually SO_REUSEADDR on the server handles it. If not, wait ~60s, or adjust net.ipv4.tcp_tw_reuse=1 in sysctl."},
      {q: "Why does port 80/443 fail with permission denied?", a: "Ports below 1024 are privileged — only root or processes with CAP_NET_BIND_SERVICE can bind them. Run behind nginx/Caddy on 80/443 and proxy to 8080, or use setcap."},
      {q: "How do I check ports inside Docker?", a: "On the host: sudo ss -tulnp | grep :8080 — docker-proxy appears. Inside container: ss -tulnp or netstat -tulnp. If the container maps -p 8080:80 and host 8080 is taken, Docker fails with bind: address already in use."}
    ],
    related: ['linux-killed-process-out-of-memory', 'linux-permission-denied'],
    deepDive: [
      {
        heading: 'ss vs lsof vs netstat',
        blocks: [
          "`ss -tulnp` (modern) shows TCP/UDP listening sockets with PID (`-p`) and numeric ports (`-n`). `lsof -i :8080` shows the process and file descriptor. `netstat -tulpn` is older but still available.",
          "Always use `sudo` with `-p` — without root, the kernel hides PID/process names of sockets owned by other users."
        ]
      },
      {
        heading: 'Docker: docker-proxy holds the host port',
        blocks: [
          "When you run `docker run -p 8080:80`, the Docker daemon starts docker-proxy on the host listening on 8080. If another container or app wants 8080, bind fails.",
          "Check `docker ps --format 'table {{.Names}}\\t{{.Ports}}'` to see which container maps which host port. Stop the container or remap to a free host port (-p 8081:80)."
        ]
      },
      {
        heading: 'Privileged ports and CAP_NET_BIND_SERVICE',
        blocks: [
          "On Linux, binding ports < 1024 requires root or the capability CAP_NET_BIND_SERVICE. systemd can grant it via AmbientCapabilities=CAP_NET_BIND_SERVICE in the unit file.",
          "Best practice: listen on 3000/8080 as non-root and put nginx or Caddy in front on 80/443."
        ]
      },
      {
        heading: 'TIME_WAIT and SO_REUSEADDR',
        blocks: [
          "After a server closes a TCP connection, the socket stays in TIME_WAIT for ~60s to drain late packets. On restart, bind may fail unless SO_REUSEADDR is set.",
          "Most frameworks (Node, Go, nginx, Java) set SO_REUSEADDR by default. If restart fails immediately, wait 60s or check net.ipv4.tcp_tw_reuse=1 in /etc/sysctl.conf."
        ]
      }
    ],
    searchKeywords: ["linux address already in use", "bind address already in use", "port 8080 already in use", "linux find process on port", "ss lsof port already in use"]
  },
  {
    slug: 'linux-killed-process-out-of-memory',
    title: "Fix Linux: Killed (Out of Memory / OOM Killer)",
    exactMessage: "Killed\n(process 12345 exited with signal 9: Killed)",
    metaTitle: "Fix Linux Process Killed by OOM Killer",
    metaDescription: "Fix Linux 'Killed' process by OOM killer. Check dmesg for out of memory, add swap, set memory limits and optimize app memory with real commands.",
    shortAnswer: "A Linux process showing 'Killed' or exiting with signal 9 is almost always the kernel OOM (Out-Of-Memory) killer terminating it because the system ran out of RAM. Confirm with dmesg -T | grep -i oom or journalctl -k | grep -i killed process. Fix by adding swap, reducing the app's memory usage, or setting systemd MemoryMax limits.",
    cause: "When the system runs out of physical RAM and swap, the Linux kernel invokes the OOM killer. It picks processes based on oom_score (higher = more likely) and sends SIGKILL (signal 9). The process dies immediately without a chance to catch it. Common triggers: memory leak in the application, running too many containers/services on a small VPS, large database queries without limits, or a Java/Node/Python process with no memory cap.",
    badCode: `# Wrong 1: no swap on a 1GB VPS running Postgres + Node + Nginx
$ free -h
              total        used        free      shared  buff/cache   available
Mem:           976Mi       950Mi        10Mi        ...
Swap:            0B          0B          0B
# Node process gets Killed when a big request arrives

# Wrong 2: unbounded container memory
$ docker run -m 0 myapp  # no limit
# eventually host OOMs and kills container or other processes

# Wrong 3: big SQL query loading millions of rows
# Postgres / Node grows to 4GB -> kernel kills it

# Wrong 4: Java heap not capped
# java -jar app.jar  (default heap can grow to 1/4 of RAM; on multi-process host -> OOM)`,
    goodCode: `# Fix 1: confirm OOM kill in kernel log
$ dmesg -T | grep -i -E "oom|killed process"
$ journalctl -k | grep -i "killed process"

# Fix 2: add swap (if no swap configured)
$ sudo fallocate -l 2G /swapfile
$ sudo chmod 600 /swapfile
$ sudo mkswap /swapfile
$ sudo swapon /swapfile
$ echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# Fix 3: limit service memory with systemd
# /etc/systemd/system/myapp.service
# [Service]
# MemoryMax=512M
# MemoryHigh=400M
$ sudo systemctl daemon-reload
$ sudo systemctl restart myapp

# Fix 4: cap container memory
$ docker run --memory="512m" --memory-swap="1g" myapp

# Fix 5: cap Node.js heap
$ node --max-old-space-size=512 server.js

# Fix 6: cap Java heap
$ java -Xms128m -Xmx512m -jar app.jar

# Fix 7: monitor memory
$ free -h
$ ps aux --sort=-%mem | head -10
$ vmstat 1`,
    steps: [
      "Confirm it was OOM killer: dmesg -T | grep -i oom (look for 'Out of memory: Killed process')",
      "Check memory and swap: free -h — if Swap is 0B and Mem is near full, add swap",
      "Find the top memory consumers: ps aux --sort=-%mem | head -10",
      "Cap the offending service with systemd MemoryMax= or container --memory=",
      "For Node: --max-old-space-size; for Java: -Xmx; for PHP-FPM: pm.max_children",
      "Fix leaks or reduce concurrency if usage keeps growing over time"
    ],
    faqs: [
      {q: "How do I know it was the OOM killer and not something else?", a: "dmesg -T | grep -i 'killed process' or journalctl -k | grep -i oom shows 'Out of memory: Killed process <pid> (<name>)'. Signal 9 (SIGKILL) in exit code also points to OOM."},
      {q: "Is adding swap enough?", a: "Swap prevents immediate OOM kills by giving the kernel breathing room, but heavy swapping slows the system (thrashing). It is a safety net — fix the memory usage in the app too."},
      {q: "How much swap should I add?", a: "For a 1-2GB VPS, 1-2GB swap is common. For 4GB+, 2-4GB. Rule of thumb: equal to RAM up to 4GB, then smaller. Swap on SSD is fine but causes wear with heavy use."},
      {q: "Why does my process show 'Killed' with no error log?", a: "SIGKILL cannot be caught — the process dies instantly. The kernel logs the OOM kill in dmesg/journalctl, not in the application log. Always check dmesg."},
      {q: "What is oom_score_adj?", a: "A per-process score (from -1000 to 1000) that influences OOM killer selection. Higher = more likely to be killed. Set lower for critical services: echo -500 > /proc/<pid>/oom_score_adj."}
    ],
    related: ['linux-port-already-in-use', 'bash-command-not-found'],
    deepDive: [
      {
        heading: 'Confirming OOM: dmesg and journalctl',
        blocks: [
          "Run `dmesg -T | grep -i -E 'oom|killed process'`. Look for lines like: `Out of memory: Killed process 12345 (node) total-vm:..., anon-rss:..., file-rss:...`.",
          "On systemd systems, `journalctl -k | grep -i oom` shows the same kernel messages with timestamps. If you see nothing, it may have been a manual `kill -9` or a different failure."
        ]
      },
      {
        heading: 'Adding swap safely',
        blocks: [
          "Create a swapfile: `sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile`. Add to `/etc/fstab`: `/swapfile none swap sw 0 0`.",
          "Check with `free -h` and `swapon --show`. Tune swappiness if needed: `sysctl vm.swappiness=10` (less aggressive swapping) in `/etc/sysctl.conf`."
        ]
      },
      {
        heading: 'systemd MemoryMax: hard cap per service',
        blocks: [
          "In the service unit (`/etc/systemd/system/myapp.service`): `[Service]` `MemoryMax=512M` `MemoryHigh=400M`. MemoryMax is a hard limit — the service gets OOM-killed instead of the whole host.",
          "Run `systemctl daemon-reload && systemctl restart myapp`. Check with `systemctl status myapp` — memory usage and limit appear in the output."
        ]
      },
      {
        heading: 'Runtime heap caps: Node, Java, PHP-FPM',
        blocks: [
          "Node: `node --max-old-space-size=512 server.js` caps the V8 heap. Java: `-Xmx512m` caps the JVM heap. PHP-FPM: `pm.max_children` limits workers; each worker has memory_limit.",
          "Containers: `docker run --memory=512m --memory-swap=1g` sets the container cgroup memory limit — the container is killed if it exceeds it, not the host."
        ]
      }
    ],
    searchKeywords: ["linux killed process out of memory", "oom killer linux", "process killed signal 9", "linux out of memory", "dmesg oom killed"]
  },
  {
    slug: 'linux-cannot-open-shared-object-file',
    title: "Fix Linux: cannot open shared object file (No such file or directory)",
    exactMessage: "error while loading shared libraries: libssl.so.1.1: cannot open shared object file: No such file or directory",
    metaTitle: "Fix Linux: Cannot Open Shared Object File",
    metaDescription: "Fix Linux 'cannot open shared object file'. Locate the missing library, install the package, update ldconfig cache and set LD_LIBRARY_PATH with real commands.",
    shortAnswer: "Linux 'cannot open shared object file' means the dynamic linker (ld.so) cannot find a shared library (.so) required by the binary. Fix it by installing the package that provides the library (apt/dnf), running sudo ldconfig to refresh the linker cache, or setting LD_LIBRARY_PATH to the directory containing the .so.",
    cause: "When a dynamically linked binary starts, the kernel runs the dynamic linker (ld-linux.so), which resolves required libraries from the DT_NEEDED entries using /etc/ld.so.cache, /lib, /usr/lib and LD_LIBRARY_PATH. If a library is missing, has the wrong architecture (32-bit vs 64-bit), the wrong version, or is not in the cache/paths, the loader aborts with 'error while loading shared libraries: libxxx.so: cannot open shared object file'. Common causes: package not installed, library in /usr/local/lib not in ld.so.conf, custom app installed without running ldconfig, or incompatible library version (e.g. libssl.so.1.1 on Ubuntu 22.04 which ships OpenSSL 3).",
    badCode: `# Wrong 1: library package not installed
$ ./myapp
./myapp: error while loading shared libraries: libssl.so.1.1:
cannot open shared object file: No such file or directory

# Wrong 2: library exists in /usr/local/lib but ldconfig not run
$ ls /usr/local/lib/libcustom.so
$ ./myapp
error while loading shared libraries: libcustom.so: cannot open shared object file

# Wrong 3: wrong architecture (32-bit binary, 64-bit lib)
$ file ./myapp
./myapp: ELF 32-bit LSB executable
# needs libc.so.6 (32-bit) but only 64-bit installed

# Wrong 4: LD_LIBRARY_PATH not set for custom lib
$ ./myapp
error while loading shared libraries: libfoo.so: cannot open shared object file`,
    goodCode: `# Fix 1: find which package provides the library
$ apt-file search libssl.so.1.1      # Debian/Ubuntu (apt-file installed)
$ dnf provides "*/libssl.so.1.1"      # RHEL/Fedora

# Fix 2: install the package
$ sudo apt install libssl1.1          # Debian/Ubuntu (if available)
$ sudo dnf install openssl-libs       # RHEL/Fedora

# Fix 3: refresh linker cache after installing a custom library
$ echo '/usr/local/lib' | sudo tee /etc/ld.so.conf.d/local.conf
$ sudo ldconfig

# Fix 4: verify the library is found
$ ldconfig -p | grep libssl
$ ldd ./myapp | grep "not found"

# Fix 5: temporary fix with LD_LIBRARY_PATH
$ LD_LIBRARY_PATH=/opt/mylib/lib ./myapp
# or: export LD_LIBRARY_PATH=/opt/mylib/lib:$LD_LIBRARY_PATH

# Fix 6: check architecture
$ file /lib/x86_64-linux-gnu/libc.so.6
$ file ./myapp  # must match 64-bit vs 32-bit`,
    steps: [
      "Read the missing library name from the error (e.g. libssl.so.1.1)",
      "Check if it exists anywhere: find / -name 'libssl.so.1.1' 2>/dev/null",
      "Find the package that provides it: apt-file search <libname> (Ubuntu) or dnf provides (RHEL)",
      "Install that package: sudo apt install <pkg> or sudo dnf install <pkg>",
      "If you installed a custom library in /usr/local/lib, run sudo ldconfig",
      "Check all missing libs with ldd ./binary | grep 'not found'"
    ],
    faqs: [
      {q: "What is ldd?", a: "ldd (list dynamic dependencies) prints every shared library a binary needs and where it resolves from. Use ldd ./binary | grep 'not found' to see all missing libraries at once."},
      {q: "Why does ldconfig fix it?", a: "ldconfig rebuilds /etc/ld.so.cache — the map the dynamic linker uses to find libraries. If you add a .so to /usr/local/lib or a dir in /etc/ld.so.conf, run ldconfig to register it."},
      {q: "Is LD_LIBRARY_PATH a permanent fix?", a: "No — it is temporary for the current shell/process. For permanent, add the directory to /etc/ld.so.conf.d/mytool.conf and run sudo ldconfig, or use RPATH when building the binary."},
      {q: "What does 'wrong ELF class' mean?", a: "Architecture mismatch: 32-bit binary trying to load a 64-bit library (or vice versa). Install the matching libc6:i386 / libssl:i386 package, or rebuild the binary for the right architecture."},
      {q: "Why do I get libssl.so.1.1 missing on Ubuntu 22.04?", a: "Ubuntu 22.04 ships OpenSSL 3 (libssl.so.3). Older binaries need libssl1.1 from an older repo (focal) — install libssl1.1 or rebuild the binary against OpenSSL 3."}
    ],
    related: ['bash-command-not-found', 'linux-permission-denied'],
    deepDive: [
      {
        heading: 'ldd: see every missing library',
        blocks: [
          "`ldd ./myapp` prints each required library and its resolved path. Lines ending in `=> not found` are missing. Fix them one by one (install package or add to ldconfig).",
          "Warning: `ldd` executes the binary with a special loader — do not run `ldd` on untrusted binaries. Use `objdump -p ./myapp | grep NEEDED` to list dependencies without executing."
        ]
      },
      {
        heading: 'ldconfig and /etc/ld.so.conf.d',
        blocks: [
          "The dynamic linker reads `/etc/ld.so.cache` first. Adding a directory to `/etc/ld.so.conf.d/yourlib.conf` and running `sudo ldconfig` makes it searchable system-wide.",
          "Verify with `ldconfig -p | grep libname`. If the library does not appear, the directory is not in ld.so.conf or the library name/symlink is missing (libfoo.so -> libfoo.so.1)."
        ]
      },
      {
        heading: 'LD_LIBRARY_PATH vs RPATH vs ldconfig',
        blocks: [
          "`LD_LIBRARY_PATH` affects only the current process/session — good for testing, not for system services. systemd services do not inherit shell env unless set in the unit file.",
          "`RPATH`/`RUNPATH` is compiled into the binary (set at build time with `-Wl,-rpath,/opt/lib`). It is the cleanest way for a self-contained app. `ldconfig` is system-wide."
        ]
      },
      {
        heading: 'OpenSSL 3 vs OpenSSL 1.1 on modern Ubuntu',
        blocks: [
          "Ubuntu 22.04+ / Debian 12 ship OpenSSL 3 (libssl.so.3). Binaries compiled against 1.1 (old Node, old MongoDB, old binaries) fail with `libssl.so.1.1: cannot open shared object file`.",
          "Options: install `libssl1.1` from the older repo (security risk — no updates), rebuild the binary, or run in a container based on Ubuntu 20.04."
        ]
      }
    ],
    searchKeywords: ["linux cannot open shared object file", "error while loading shared libraries", "libssl.so.1.1 not found", "linux shared library missing", "ldconfig cannot open shared object"]
  }
];
