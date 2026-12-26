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
  },
  {
    slug: 'linux-no-space-left-on-device',
    title: "Fix Linux: No space left on device",
    exactMessage: `cp: error writing '/var/backups/db.sql': No space left on device`,
    metaTitle: "Fix Linux No Space Left on Device (Disk Full)",
    metaDescription: "Fix Linux 'No space left on device'. Check df -h and df -i, find large files with du, clear journal logs and prune Docker with real commands.",
    shortAnswer: "Linux 'No space left on device' means the target filesystem has no free blocks or has run out of inodes. Check df -h (blocks) and df -i (inodes), find the biggest directories with du -xh --max-depth=1 / | sort -h, clean old logs, vacuum journald (journalctl --vacuum-size=200M) and prune Docker (docker system prune -a).",
    cause: "Writes fail with ENOSPC when either data blocks or inode entries are exhausted on that filesystem. Blocks fill from logs, backups, Docker images, or a runaway app. Inodes fill from millions of tiny files (sessions, cache, mail). Another hidden cause: a deleted file still held open by a process keeps its blocks allocated until the process closes it.",
    badCode: `# Wrong 1: filesystem is full - writes fail
$ cp db.sql /var/backups/
cp: error writing '/var/backups/db.sql': No space left on device

# Wrong 2: inodes exhausted (df -h looks fine)
$ touch /var/spool/postfix/newfile
touch: cannot touch '/var/spool/postfix/newfile': No space left on device
$ df -h /
/dev/sda1  50G  30G  20G  60% /
$ df -i /
/dev/sda1  3.2M  3.2M  0  100% /    # inodes full

# Wrong 3: deleted file still open by a process
$ rm /var/log/huge.log
$ df -h /   # space not freed
# process still holds the fd open

# Wrong 4: Docker images and containers fill /var/lib/docker`,
    goodCode: `# Fix 1: check blocks and inodes
$ df -h
$ df -i

# Fix 2: find the biggest directories
$ sudo du -xh --max-depth=1 / | sort -h | tail -15
$ sudo du -xh /var/log | sort -h | tail

# Fix 3: clean logs safely
$ sudo journalctl --vacuum-size=200M
$ sudo truncate -s 0 /var/log/syslog
$ sudo apt clean && sudo apt autoremove -y

# Fix 4: prune Docker
$ docker system prune -a --volumes
$ du -sh /var/lib/docker/* | sort -h | tail

# Fix 5: deleted but still open files (space not freed after rm)
$ sudo lsof +L1 | head
# restart the process holding the file, or truncate it:
$ sudo truncate -s 0 /proc/<pid>/fd/<fd>

# Fix 6: inode exhaustion - find directories with millions of files
$ sudo find / -xdev -type f | awk -F/ '{print "/"$2"/"$3"/"$4}' | sort | uniq -c | sort -rn | head`,
    steps: [
      "Check both limits: df -h (blocks) and df -i (inodes)",
      "Find the largest directories: sudo du -xh --max-depth=1 / | sort -h | tail",
      "Vacuum journald logs: sudo journalctl --vacuum-size=200M",
      "Prune Docker: docker system prune -a --volumes",
      "Check for deleted-but-open files: sudo lsof +L1 (space not freed after rm)",
      "For inodes: find the directory with millions of tiny files and clear it"
    ],
    faqs: [
      {q: "Why is the disk full when df -h shows free space?", a: "Either inodes are exhausted (check df -i), or the write targets a different filesystem (/tmp, /var), or a deleted file is still held open by a process - check lsof +L1."},
      {q: "I deleted a big file but space did not free up. Why?", a: "A process still has the file open. The blocks stay allocated until the process closes it. Run sudo lsof +L1 to see deleted files; restart that process or truncate via /proc/<pid>/fd/<fd>."},
      {q: "What is the safest way to free space quickly?", a: "Start with the biggest known space hogs: journalctl --vacuum-size=200M, docker system prune -a, apt clean, truncate old rotated logs, and clear app caches. Avoid rm -rf on unknown directories."},
      {q: "How do I check inode usage per directory?", a: "Use find: sudo find / -xdev -type f | awk -F/ '{print \"/\"$2\"/\"$3}' | sort | uniq -c | sort -rn | head. Or check a specific dir with: find /var/spool -type f | wc -l."},
      {q: "Why does Docker cause disk full so often?", a: "Images, build cache, stopped containers and volumes all live in /var/lib/docker. Old images pile up across deploys. docker system prune -a --volumes removes unused ones; check with docker system df."}
    ],
    related: ['linux-killed-process-out-of-memory', 'linux-read-only-file-system'],
    deepDive: [
      {
        heading: 'df -h vs df -i: blocks vs inodes',
        blocks: [
          "df -h shows block usage (GB), df -i shows inode usage (file count). A filesystem can be 60% used by blocks and 100% used by inodes - writes fail in both cases.",
          "If df -h is full, clean large files (logs, backups, Docker). If df -i is full, clean millions of small files (session files, cache, queue spool)."
        ]
      },
      {
        heading: 'Finding the biggest directories fast',
        blocks: [
          "sudo du -xh --max-depth=1 / | sort -h | tail -15 lists the top directories by size. Add --exclude=/proc --exclude=/sys to skip virtual filesystems. Drill into the biggest with the same command.",
          "For logs specifically: sudo du -xh /var/log | sort -h | tail. Rotated files like syslog.1, auth.log.2.gz pile up if logrotate is not configured."
        ]
      },
      {
        heading: 'Deleted files still holding space: lsof +L1',
        blocks: [
          "When a process holds an open file descriptor and the file is deleted, the blocks remain allocated. df shows full; du does not find the file (it has no path).",
          "sudo lsof +L1 lists open deleted files. Fix: restart the process, or truncate the fd: sudo truncate -s 0 /proc/<pid>/fd/<fd>. Common culprits: nginx logs, database WAL files, log shippers."
        ]
      },
      {
        heading: 'Docker, journald and snap cleanup',
        blocks: [
          "Docker: docker system prune -a --volumes removes all unused images, containers, networks, volumes. Check usage first with docker system df. Build cache: docker builder prune.",
          "systemd journal: sudo journalctl --disk-usage shows size; sudo journalctl --vacuum-size=200M caps it. Snap keeps old revisions: snap list --all and sudo snap set system refresh.retain=2."
        ]
      }
    ],
    searchKeywords: ["linux no space left on device", "no space left on device fix", "linux disk full", "df -h inodes full", "lsof deleted file space"]
  },
  {
    slug: 'linux-ssh-permission-denied-publickey',
    title: "Fix Linux: SSH Permission denied (publickey)",
    exactMessage: `git@github.com: Permission denied (publickey).\nfatal: Could not read from remote repository.`,
    metaTitle: "Fix Linux SSH Permission denied (publickey)",
    metaDescription: "Fix Linux SSH 'Permission denied (publickey)'. Check key permissions, ssh-agent, authorized_keys and ssh -v debugging with real commands.",
    shortAnswer: "SSH 'Permission denied (publickey)' means the server did not accept any key you offered. Usual causes: the key is not loaded (ssh-add), the public key is not in ~/.ssh/authorized_keys (or GitHub/GitLab), wrong file permissions (private key must be 600, ~/.ssh 700), or you are connecting as the wrong user. Debug with ssh -vT.",
    cause: "During publickey auth, the client offers keys from ssh-agent and ~/.ssh; the server accepts only a key listed in the target user's ~/.ssh/authorized_keys (or in GitHub's settings). Failures happen at any of these points: key not added to the agent, wrong key file used, permissions too open (sshd refuses), wrong username, or key not registered on the server. The client message hides which key was offered - use ssh -v to see the full handshake.",
    badCode: `# Wrong 1: key not loaded / not registered
$ ssh -T git@github.com
git@github.com: Permission denied (publickey).
# key exists locally but was never added to GitHub

# Wrong 2: permissions too open - sshd refuses the key
$ ls -ld ~/.ssh ~/.ssh/id_rsa
drwxr-xr-x 2 user user 4096 ~/.ssh
-rw-r--r-- 1 user user 1679 ~/.ssh/id_rsa    # 644 - too open
$ ssh user@server
Permission denied (publickey).

# Wrong 3: wrong user
$ ssh root@server   # key is for deploy user, not root

# Wrong 4: key not loaded into agent
$ ssh-add -l
The agent has no identities.`,
    goodCode: `# Fix 1: fix permissions exactly
$ chmod 700 ~/.ssh
$ chmod 600 ~/.ssh/id_ed25519        # private key
$ chmod 644 ~/.ssh/id_ed25519.pub    # public key
$ chmod 600 ~/.ssh/authorized_keys

# Fix 2: load the key into the agent
$ eval "$(ssh-agent -s)"
$ ssh-add ~/.ssh/id_ed25519
$ ssh-add -l   # shows the fingerprint

# Fix 3: register the public key
# GitHub/GitLab: paste ~/.ssh/id_ed25519.pub into Settings -> SSH Keys
# Server: cat ~/.ssh/id_ed25519.pub | ssh user@host 'cat >> ~/.ssh/authorized_keys'

# Fix 4: test with verbose output
$ ssh -T git@github.com
$ ssh -vT git@github.com   # shows which keys are offered and rejected

# Fix 5: force a specific key
$ ssh -i ~/.ssh/id_ed25519 user@server
# or in ~/.ssh/config:
# Host server
#   HostName 203.0.113.10
#   User deploy
#   IdentityFile ~/.ssh/id_ed25519`,
    steps: [
      "Test with verbose SSH: ssh -vT git@github.com or ssh -vvv user@server — it shows every key offered and why it was rejected",
      "Check permissions: chmod 700 ~/.ssh, chmod 600 private keys, chmod 644 .pub, chmod 600 authorized_keys",
      "Check the key is loaded: ssh-add -l (empty means none loaded; add with ssh-add ~/.ssh/<key>)",
      "Confirm the public key is registered on the server/GitHub for the right user",
      "Verify you connect as the correct user (deploy vs root vs ubuntu)",
      "On the server, check sshd: sudo sshd -T | grep -i pubkey and /var/log/auth.log"
    ],
    faqs: [
      {q: "How do I know which key SSH is trying?", a: "Run ssh -vT git@github.com. It prints lines like 'Offering public key: /home/user/.ssh/id_ed25519' and 'Server accepts key: ...'. The one that fails tells you what is registered or offered incorrectly."},
      {q: "Why do permissions matter so much for SSH keys?", a: "sshd refuses private keys readable by others (StrictModes). The private key must be 600, ~/.ssh 700, authorized_keys 600/644. Group or world write on home directory also breaks StrictModes."},
      {q: "Do I need ssh-agent?", a: "Not strictly. You can use ssh -i ~/.ssh/id_ed25519 directly. The agent saves you from typing passphrases repeatedly and lets multiple tools (git, ssh, scp) share loaded keys."},
      {q: "What if authorized_keys is correct but access is still denied?", a: "Check /var/log/auth.log (Debian/Ubuntu) or /var/log/secure (RHEL). Look for 'Authentication refused: bad ownership or modes'. Also verify PubkeyAuthentication yes in /etc/ssh/sshd_config."},
      {q: "How do I fix this for GitHub specifically?", a: "Add the .pub file to GitHub Settings -> SSH and GPG keys -> New SSH key. Test with ssh -T git@github.com — it should print 'Hi username! You have successfully authenticated'."}
    ],
    related: ['linux-permission-denied', 'linux-no-space-left-on-device'],
    deepDive: [
      {
        heading: 'Reading ssh -v output',
        blocks: [
          "ssh -vT prints: 'Connecting to github.com', 'identity file ~/.ssh/id_ed25519', 'Offering public key', 'Server accepts key' or 'send_pubkey_test: no mutual signature algorithm'. The last failed line is your clue.",
          "If it says 'no such identity', the file is missing at that path. If it says 'Permissions 0644 for ... are too open', fix chmod. If it says 'Server accepts key' but still denied, the server-side authorized_keys or user is wrong."
        ]
      },
      {
        heading: 'StrictModes: exact permissions SSH requires',
        blocks: [
          "~/.ssh must be 700 (owned by the user). Private keys 600. authorized_keys 600 or 644. Home directory must NOT be group/world writable.",
          "sshd logs 'Authentication refused: bad ownership or modes for file /home/user/.ssh/authorized_keys' in auth.log when this fails. Fix the modes with chmod/chown."
        ]
      },
      {
        heading: 'ssh-agent and ssh-add',
        blocks: [
          "eval \"$(ssh-agent -s)\" starts the agent in the current shell. ssh-add ~/.ssh/id_ed25519 loads the key (asks for passphrase once). ssh-add -l lists loaded keys.",
          "Agents are per-session. For persistence across logins, add the key to ~/.ssh/config with IdentityFile or use a desktop keyring integration."
        ]
      },
      {
        heading: 'Server side: authorized_keys and sshd_config',
        blocks: [
          "The public key must be appended to /home/<user>/.ssh/authorized_keys on the server (one key per line). sshd only reads it if PubkeyAuthentication yes (default) and the user has a valid shell (not /usr/sbin/nologin).",
          "Check the logs: /var/log/auth.log (Ubuntu), /var/log/secure (RHEL), or journalctl -u ssh. They show exactly why the key was rejected."
        ]
      }
    ],
    searchKeywords: ["ssh permission denied publickey", "git permission denied publickey", "linux ssh publickey fix", "ssh key permission denied", "ssh -v permission denied publickey"]
  },
  {
    slug: 'linux-read-only-file-system',
    title: "Fix Linux: Read-only file system",
    exactMessage: `touch: cannot touch '/var/log/app.log': Read-only file system`,
    metaTitle: "Fix Linux: Read-only File System Error",
    metaDescription: "Fix Linux 'Read-only file system'. Remount with mount -o remount,rw, check dmesg for I/O errors and fix fstab with real commands.",
    shortAnswer: "Linux 'Read-only file system' means the filesystem was mounted read-only, either by option (ro in mount/fstab) or automatically by the kernel after disk I/O errors (ext4 errors=remount-ro). Check dmesg for I/O errors, then remount with sudo mount -o remount,rw / - if the disk is failing, back up and run fsck first.",
    cause: "The kernel mounts a filesystem read-only (ro) in three common situations: it was configured with ro in /etc/fstab or mount options, the disk hit I/O errors and ext4 remounted it ro to prevent corruption, or a cloud disk resize left the filesystem in an inconsistent state. Running out of space during a write can also trigger emergency read-only on some filesystems.",
    badCode: `# Wrong 1: writing to a filesystem remounted ro after I/O errors
$ touch /var/log/app.log
touch: cannot touch '/var/log/app.log': Read-only file system

# Wrong 2: fstab has ro option
# /etc/fstab
UUID=abc... / ext4 ro,relatime 0 1

# Wrong 3: cloud disk resized but filesystem not grown -> errors + ro
# growpart done, resize2fs missing -> filesystem errors

# Wrong 4: ignoring dmesg and trying to chmod/chown
$ chmod 777 /var/log
# still Read-only file system - permissions are irrelevant here`,
    goodCode: `# Fix 1: check for I/O errors in kernel log first
$ sudo dmesg -T | tail -50
$ sudo dmesg -T | grep -i -E "error|i/o|ext4|read-only"

# Fix 2: remount read-write on the spot
$ sudo mount -o remount,rw /

# Fix 3: check mount options and filesystem state
$ findmnt /
$ mount | grep ' / '
$ sudo tune2fs -l /dev/sda1 | grep -i state

# Fix 4: if ext4 is in error state, run fsck from rescue/offline
$ sudo umount /dev/sda1
$ sudo fsck -y /dev/sda1

# Fix 5: check fstab for ro option
$ cat /etc/fstab
# change ro -> defaults,rw if it was a mistake
$ sudo mount -o remount,rw /

# Fix 6: cloud disk resize - grow partition and filesystem
$ sudo growpart /dev/sda 1
$ sudo resize2fs /dev/sda1`,
    steps: [
      "Check dmesg for I/O errors: sudo dmesg -T | tail -50 (look for ext4 errors, I/O error, remounting read-only)",
      "Check the mount options: findmnt / or mount | grep ' / ' (is it ro?)",
      "Try remount read-write: sudo mount -o remount,rw /",
      "If remount fails or errors exist, check disk health: smartctl -a /dev/sda (if available)",
      "For cloud disks, verify partition vs filesystem size: lsblk, df -h (growpart + resize2fs if needed)",
      "If the filesystem is corrupted, schedule fsck: unmount or boot rescue, run sudo fsck -y /dev/sda1"
    ],
    faqs: [
      {q: "Why did my filesystem become read-only by itself?", a: "ext4 mounts with errors=remount-ro by default: on a serious I/O error it remounts read-only to prevent further corruption. Check dmesg for the first error before you remount rw."},
      {q: "Is mount -o remount,rw / safe?", a: "It is safe only if the read-only state was due to mount options, not disk errors. If dmesg shows I/O errors, remounting rw may worsen corruption - back up and fsck first."},
      {q: "How do I check if the disk is failing?", a: "sudo smartctl -a /dev/sda (install smartmontools). Look at Reallocated_Sector_Ct and the SMART overall health line. Failing disks also show I/O errors in dmesg."},
      {q: "What if / is read-only and I cannot fix fstab?", a: "Boot into rescue mode (cloud console or single-user), mount the root filesystem from the rescue environment, fix /etc/fstab or run fsck, then reboot."},
      {q: "Why does resize2fs matter after growing a cloud disk?", a: "The partition table and filesystem both need to grow. growpart grows the partition; resize2fs grows ext4. Skipping resize2fs leaves filesystem errors and read-only states."}
    ],
    related: ['linux-no-space-left-on-device', 'linux-permission-denied'],
    deepDive: [
      {
        heading: 'Why Linux remounts read-only: errors=remount-ro',
        blocks: [
          "ext4 has the errors=remount-ro mount option by default. When the kernel hits a serious filesystem error (bad block, metadata corruption), it remounts ro to protect data instead of continuing and corrupting further.",
          "That is why dmesg is mandatory before remounting rw: the read-only state is a symptom. Look for 'EXT4-fs error', 'I/O error' or 'Remounting filesystem read-only' lines."
        ]
      },
      {
        heading: 'Remount rw on the spot',
        blocks: [
          "sudo mount -o remount,rw / remounts the root filesystem read-write without unmounting. Same for other mount points: sudo mount -o remount,rw /var.",
          "If it fails with 'mount: / is busy' or errors, the filesystem is not clean or a process holds files. lsof +D /var (or fuser -vm /var) finds what is using it."
        ]
      },
      {
        heading: 'Cloud disks: growpart and resize2fs',
        blocks: [
          "After expanding a cloud disk (EBS, GCP PD), the partition and filesystem must be grown manually on most Linux images: sudo growpart /dev/sda 1 then sudo resize2fs /dev/sda1.",
          "Skipping resize2fs leaves the filesystem at the old size even if the disk is bigger. df -h and lsblk reveal the mismatch."
        ]
      },
      {
        heading: 'fstab mistakes and emergency mode',
        blocks: [
          "A wrong UUID or typo in /etc/fstab can drop the system into emergency mode at boot. Test fstab changes with sudo mount -a before rebooting.",
          "Keep a rescue console/SSH session open before editing fstab or systemd units. If the system fails to boot, the cloud serial console lets you mount rw and fix the file."
        ]
      }
    ],
    searchKeywords: ["linux read-only file system", "read-only file system fix", "remount rw linux", "ext4 remount read-only", "linux filesystem read only"]
  },
  {
    slug: 'linux-service-failed-to-start',
    title: "Fix Linux: Job for service failed (systemctl)",
    exactMessage: `Job for nginx.service failed because the control process exited with error code.\nSee "systemctl status nginx.service" and "journalctl -xeu nginx.service" for details.`,
    metaTitle: "Fix Linux Job for X.service Failed (systemctl)",
    metaDescription: "Fix Linux 'Job for X.service failed'. Read systemctl status and journalctl -xeu, fix config and permission errors with real systemd commands.",
    shortAnswer: "systemd reports 'Job for X.service failed' when the service process exited with an error code, timed out, or failed a condition. The real error is in systemctl status X and journalctl -xeu X. Common causes: config syntax error, port already in use, permission denied, wrong ExecStart path or User, and missing daemon-reload after editing the unit.",
    cause: "systemd runs the ExecStart command and waits for the service to stay active. If the process exits non-zero immediately, the job is marked failed and the unit enters failed state. The wrapper message does not include the app's real error - it is in the journal. Editing a unit file without systemctl daemon-reload also causes stale definitions and confusing failures.",
    badCode: `# Wrong 1: restart blindly without reading the error
$ sudo systemctl start nginx
Job for nginx.service failed because the control process exited with error code.
See "systemctl status nginx.service" and "journalctl -xeu nginx.service" for details.

# Wrong 2: config syntax error (nginx -t not run)
$ sudo systemctl restart nginx   # fails again

# Wrong 3: port 80 already used by another process
# nginx exits with bind() to 0.0.0.0:80 failed (98: Address already in use)

# Wrong 4: unit edited but daemon-reload not run
$ sudo vim /etc/systemd/system/myapp.service
$ sudo systemctl restart myapp   # still old ExecStart

# Wrong 5: wrong User or missing binary in ExecStart
ExecStart=/usr/local/bin/node /srv/app/index.js
# node is at /usr/bin/node -> 203/EXEC error`,
    goodCode: `# Fix 1: read the real error
$ sudo systemctl status nginx --no-pager -l
$ sudo journalctl -xeu nginx --no-pager -n 50

# Fix 2: test config before restarting
$ sudo nginx -t
$ sudo apachectl configtest
$ node -c /srv/app/index.js

# Fix 3: check the port is free
$ sudo ss -tulnp | grep :80

# Fix 4: reload systemd after editing a unit
$ sudo systemctl daemon-reload
$ sudo systemctl restart myapp

# Fix 5: verify ExecStart path and user
# /etc/systemd/system/myapp.service
# [Service]
# User=www-data
# WorkingDirectory=/srv/app
# ExecStart=/usr/bin/node /srv/app/index.js
$ sudo systemd-analyze verify /etc/systemd/system/myapp.service

# Fix 6: check permissions on the app files
$ sudo chown -R www-data:www-data /srv/app
$ sudo systemctl start myapp
$ sudo systemctl enable myapp`,
    steps: [
      "Read the real error: sudo systemctl status <service> --no-pager -l",
      "Read the journal for the service: sudo journalctl -xeu <service> -n 50",
      "Test the service config directly (nginx -t, apachectl configtest, php-fpm -t, etc.)",
      "Check for port conflict: sudo ss -tulnp | grep :<port>",
      "Check ExecStart, User and WorkingDirectory in the unit file; verify the binary path with which",
      "Run sudo systemctl daemon-reload after any unit edit, then restart"
    ],
    faqs: [
      {q: "Where do I see the actual error?", a: "systemctl status prints the last few log lines and the exit code. journalctl -xeu <service> -n 50 shows the full journal for the unit with explanations. That is where the real error (config, permission, port) appears."},
      {q: "What does code=exited, status=203/EXEC mean?", a: "203/EXEC means systemd could not execute the binary in ExecStart - wrong path, not executable, or the interpreter is missing (e.g. /usr/bin/node not installed). Check the path with which node."},
      {q: "Why did my unit change not take effect?", a: "systemd caches unit files. After editing /etc/systemd/system/<name>.service, run sudo systemctl daemon-reload before restart. Otherwise the old ExecStart/User is used."},
      {q: "What does 'Main PID: ... (code=exited, status=1/FAILURE)' mean?", a: "The service process exited with code 1. The application itself failed - config error, missing dependency, port conflict. Read journalctl -xeu for the app's output."},
      {q: "How do I make my service start on boot?", a: "sudo systemctl enable <service>. It creates the symlink in the target directory. Use enable --now to enable and start in one command."}
    ],
    related: ['linux-port-already-in-use', 'linux-permission-denied'],
    deepDive: [
      {
        heading: 'systemctl status vs journalctl -xeu',
        blocks: [
          "systemctl status <svc> shows the unit state, Main PID, exit code, and last 10 log lines. journalctl -xeu <svc> shows the full history with -x explanations and -e jump to the end - the real error is here.",
          "For a quick loop while fixing: sudo journalctl -xeu nginx -n 50 --no-pager. After fixing, restart and check systemctl is-active nginx."
        ]
      },
      {
        heading: 'Config test before restart',
        blocks: [
          "Every daemon has a config test: nginx -t, apachectl configtest, php-fpm -t, sshd -t, postfix check, mysqld --validate-config. Run it before restart - it catches syntax errors in seconds.",
          "In CI/deploy scripts, run the config test as a pre-restart step. If the test fails, do not restart - leave the running service untouched."
        ]
      },
      {
        heading: 'ExecStart, User and WorkingDirectory',
        blocks: [
          "ExecStart must be an absolute path to an executable. If the app uses relative files, set WorkingDirectory=/srv/app. The service runs as User= (default root, which is wrong for most apps).",
          "203/EXEC usually means wrong path or missing binary. Check with which <binary> and ls -l <path>. Also ensure the User has read+execute on the app directory."
        ]
      },
      {
        heading: 'daemon-reload after unit changes',
        blocks: [
          "systemd reads unit files at start/reload. After editing /etc/systemd/system/<svc>.service, run sudo systemctl daemon-reload. Without it, systemctl uses the old definition.",
          "Verify the parsed unit: systemd-analyze verify /etc/systemd/system/<svc>.service. It reports syntax and ordering problems before you restart."
        ]
      }
    ],
    searchKeywords: ["job for service failed", "systemctl service failed", "linux service failed to start", "journalctl -xeu service", "systemd service failed"]
  },
  {
    slug: 'linux-fork-cannot-allocate-memory',
    title: "Fix Linux: fork: Cannot allocate memory",
    exactMessage: `bash: fork: retry: Resource temporarily unavailable\nbash: fork: Cannot allocate memory`,
    metaTitle: "Fix Linux: fork: Cannot Allocate Memory",
    metaDescription: "Fix Linux 'fork: Cannot allocate memory'. Check ulimit -u, memory with free -h, kill runaway processes and tune sysctl and cgroup limits with real commands.",
    shortAnswer: "Linux 'fork: Cannot allocate memory' means the kernel could not create a new process - either physical memory is exhausted, the process/thread limit (ulimit -u, cgroup pids.max) is reached, or kernel.pid_max is exhausted. Check free -h, ulimit -u, ps -eLf | wc -l and cat /sys/fs/cgroup/pids.current, then kill runaway processes or raise the limits.",
    cause: "fork() needs memory for the new process, a free PID slot, and a thread slot under the user's limits. Failures happen when: RAM + swap is full (often with heavy swapping), ulimit -u (max user processes) is hit, a systemd unit's TasksMax or a Docker container's pids.max is reached, kernel.pid_max is exhausted, or thousands of zombie/thread-heavy processes pile up. The 'retry: Resource temporarily unavailable' line means the kernel retried and still could not allocate.",
    badCode: `# Wrong 1: memory exhausted (no swap or swap full)
$ free -h
              total   used   free   shared  buff/cache  available
Mem:           1.9G   1.9G   20M    ...         ...        40M
Swap:          0B     0B     0B
$ ls
bash: fork: Cannot allocate memory

# Wrong 2: ulimit -u too low for the user (e.g. 64)
$ ulimit -u
64
# app tries to spawn workers -> fork fails

# Wrong 3: container pids limit reached
$ docker run --pids-limit=100 ...
# inside: fork: Resource temporarily unavailable

# Wrong 4: runaway thread/process leak
$ ps -eLf | wc -l
120000   # threads across processes -> pid_max pressure

# Wrong 5: systemd TasksMax default on some distros`,
    goodCode: `# Fix 1: check memory and swap
$ free -h
$ sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
$ sudo mkswap /swapfile && sudo swapon /swapfile
$ echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# Fix 2: find the memory hogs and kill them
$ ps aux --sort=-%mem | head -15
$ sudo kill -9 <pid>

# Fix 3: check process/thread limits
$ ulimit -u
$ ps -eLf | wc -l
$ cat /sys/fs/cgroup/pids.current /sys/fs/cgroup/pids.max 2>/dev/null

# Fix 4: raise limits where appropriate
# /etc/security/limits.conf
# * soft nproc 65535
# * hard nproc 65535
# systemd service:
# [Service]
# TasksMax=infinity
$ sudo systemctl daemon-reload

# Fix 5: raise kernel pid_max if needed
$ sysctl kernel.pid_max
$ sudo sysctl -w kernel.pid_max=4194304
$ echo 'kernel.pid_max=4194304' | sudo tee -a /etc/sysctl.conf

# Fix 6: Docker pids limit
$ docker run --pids-limit=512 ...
# or in compose: pids_limit: 512`,
    steps: [
      "Check memory: free -h — if available is near 0 and swap is 0, add swap",
      "Find top memory users: ps aux --sort=-%mem | head -15, kill the runaway",
      "Check the per-user process limit: ulimit -u and current thread count: ps -eLf | wc -l",
      "Check cgroup limits: cat /sys/fs/cgroup/pids.current and pids.max",
      "Raise limits in /etc/security/limits.conf (nproc), systemd TasksMax, Docker --pids-limit",
      "If kernel.pid_max is exhausted, raise it via sysctl and verify with ps -eLf | wc -l"
    ],
    faqs: [
      {q: "What is the difference between this and the OOM killer?", a: "OOM killer kills an existing process with SIGKILL when memory runs out. 'fork: Cannot allocate memory' means the kernel could not create a new process - the system is at its limit right now. Both can happen together."},
      {q: "Why does ulimit -u cause fork failures?", a: "ulimit -u is the max number of processes/threads a user can have. If the user already has that many, fork() fails with EAGAIN. Check with ps -eLf | wc -l and raise nproc in limits.conf if legitimate."},
      {q: "Does Docker cause this?", a: "Yes. Containers have a pids.max cgroup limit (Docker --pids-limit). If the container hits it, fork fails inside. Check /sys/fs/cgroup/pids.current vs pids.max and raise --pids-limit."},
      {q: "What are zombie processes and do they count?", a: "Zombies still occupy a PID slot until the parent reaps them. Thousands of zombies can exhaust the PID limit. Check with ps aux | awk '$8 == \"Z\"' and fix the parent process."},
      {q: "How do I increase the max processes for a user?", a: "Edit /etc/security/limits.conf: username soft nproc 65535 and hard nproc 65535. For systemd services, TasksMax in the unit (or infinity). Re-login or systemctl daemon-reload."}
    ],
    related: ['linux-killed-process-out-of-memory', 'linux-no-space-left-on-device'],
    deepDive: [
      {
        heading: 'Memory exhaustion vs PID/thread exhaustion',
        blocks: [
          "fork() needs two resources: memory (copy-on-write stack/heap) and a PID/thread slot. If free memory (and swap) is 0, fork fails. If ulimit -u / pids.max / pid_max is reached, fork also fails - even when memory is fine.",
          "Look at the exact message: 'Cannot allocate memory' with free -h near 0 -> memory. 'Resource temporarily unavailable' while free -h shows plenty -> PID/process limit."
        ]
      },
      {
        heading: 'ulimit -u and limits.conf',
        blocks: [
          "ulimit -u shows the soft limit for max user processes. Check the hard limit with ulimit -Hu. To raise permanently, edit /etc/security/limits.conf for the user (or * for all) and re-login.",
          "systemd services do not use PAM limits by default - set TasksMax= in the unit file instead: [Service] TasksMax=infinity or a specific number."
        ]
      },
      {
        heading: 'Containers: cgroup pids.max',
        blocks: [
          "Inside a Docker/Kubernetes container, the PID limit comes from the cgroup: /sys/fs/cgroup/pids.max. Docker --pids-limit and Kubernetes pod spec set it. When current == max, fork fails.",
          "Check with cat /sys/fs/cgroup/pids.current /sys/fs/cgroup/pids.max. Raise --pids-limit (Docker), pids_limit (Compose), or the pod resource limits (Kubernetes)."
        ]
      },
      {
        heading: 'kernel.pid_max and thread leaks',
        blocks: [
          "kernel.pid_max is the system-wide PID ceiling (default 32768 on old kernels, higher on modern). A thread leak (Java/Node spawning unlimited threads) can exhaust it. Check ps -eLf | wc -l and top -H.",
          "Raise: sysctl -w kernel.pid_max=4194304 and persist in /etc/sysctl.conf. Fix the thread leak first - limits should not be the only guard."
        ]
      }
    ],
    searchKeywords: ["linux fork cannot allocate memory", "bash fork cannot allocate memory", "fork resource temporarily unavailable", "linux ulimit -u", "docker fork cannot allocate memory"]
  },
  {
    slug: 'linux-dns-temporary-failure-name-resolution',
    title: "Fix Linux: Temporary failure in name resolution (DNS)",
    exactMessage: `ssh: Could not resolve hostname api.example.com: Temporary failure in name resolution`,
    metaTitle: "Fix Linux: Temporary Failure in Name Resolution (DNS)",
    metaDescription: "Fix Linux 'Temporary failure in name resolution' and 'Could not resolve host'. Check /etc/resolv.conf, systemd-resolved and DNS port 53 with real commands.",
    shortAnswer: "Linux 'Temporary failure in name resolution' means the system could not reach a DNS server or got no answer. Check /etc/resolv.conf for valid nameservers, verify systemd-resolved is running (resolvectl status), test with dig @8.8.8.8, and ensure outbound port 53 UDP/TCP is not blocked by a firewall or VPN.",
    cause: "The resolver reads /etc/resolv.conf (or talks to systemd-resolved stub at 127.0.0.53) to query DNS. Failure happens when resolv.conf is empty or points to an unreachable nameserver, systemd-resolved crashed or NetworkManager overwrote the file, the firewall/VPN blocks port 53, or the container has no DNS config. The message 'Temporary failure' specifically means no DNS server replied (timeout), as opposed to NXDOMAIN where the server replied 'no such domain'.",
    badCode: `# Wrong 1: empty or broken /etc/resolv.conf
$ cat /etc/resolv.conf
# nameserver lines missing or pointing to unreachable IP

# Wrong 2: systemd-resolved not running
$ systemctl status systemd-resolved
# inactive (dead)

# Wrong 3: Docker container with no DNS
$ docker run --network none alpine ping google.com
ping: bad address 'google.com'

# Wrong 4: firewall blocks UDP/TCP 53
$ ufw status
# 53/udp DENY

# Wrong 5: VPN left a dead DNS server in resolv.conf
$ curl https://api.github.com
curl: (6) Could not resolve host: api.github.com`,
    goodCode: `# Fix 1: check and set valid nameservers
$ cat /etc/resolv.conf
$ echo "nameserver 1.1.1.1" | sudo tee /etc/resolv.conf
$ echo "nameserver 8.8.8.8" | sudo tee -a /etc/resolv.conf

# Fix 2: restart systemd-resolved
$ sudo systemctl restart systemd-resolved
$ resolvectl status

# Fix 3: test DNS directly (bypasses resolv.conf)
$ dig @1.1.1.1 google.com +short
$ nslookup google.com 8.8.8.8

# Fix 4: allow DNS through firewall
$ sudo ufw allow 53
$ sudo ufw allow out 53/udp

# Fix 5: check which resolver is used
$ resolvectl query google.com
$ getent hosts google.com

# Fix 6: Docker container DNS
$ docker run --dns 1.1.1.1 alpine nslookup google.com`,
    steps: [
      "Test if it is DNS: ping 1.1.1.1 (IP works, domain fails = DNS problem)",
      "Check /etc/resolv.conf: must contain valid nameserver lines",
      "Check systemd-resolved: systemctl status systemd-resolved and resolvectl status",
      "Test direct DNS: dig @1.1.1.1 google.com or nslookup google.com 8.8.8.8",
      "Check firewall/VPN: ufw status or iptables -L -n | grep 53 — port 53 must be allowed out",
      "Restart resolver: sudo systemctl restart systemd-resolved (or NetworkManager)"
    ],
    faqs: [
      {q: "What is the difference between 'Temporary failure in name resolution' and 'Name or service not known'?", a: "Temporary failure means no DNS server answered (timeout / unreachable). Name or service not known (NXDOMAIN) means a server answered but the domain does not exist. First fix DNS connectivity; second check the domain spelling."},
      {q: "Why is my /etc/resolv.conf getting overwritten?", a: "NetworkManager or systemd-resolved regenerates it. Do not edit manually if systemd-resolved is active — configure DNS in /etc/systemd/resolved.conf or nmcli connection modify ipv4.dns."},
      {q: "What is 127.0.0.53?", a: "The systemd-resolved local stub listener. /etc/resolv.conf points to 127.0.0.53 when resolved is active. If resolved is down, queries to 127.0.0.53 fail with temporary failure."},
      {q: "How do I fix DNS inside Docker?", a: "By default Docker uses the host's resolv.conf or 8.8.8.8/8.8.4.4. If the host has a custom DNS, pass --dns 1.1.1.1 or configure daemon.json dns array. For user-defined networks, use --dns."},
      {q: "Why does VPN break DNS?", a: "VPN clients often replace /etc/resolv.conf with internal DNS servers. When the VPN disconnects uncleanly, the dead nameserver remains. Restart NetworkManager or rewrite resolv.conf with public DNS."}
    ],
    related: ['linux-connection-timed-out', 'linux-ssh-permission-denied-publickey'],
    deepDive: [
      {
        heading: 'ping IP vs ping domain: isolating DNS',
        blocks: [
          "Run `ping 1.1.1.1` and `ping google.com`. If the IP replies but the domain fails, DNS is the problem. If both fail, it is network/routing, not DNS.",
          "For HTTP: `curl -v https://1.1.1.1` vs `curl -v https://cloudflare.com`. The first skips DNS; if it connects, DNS is confirmed as the issue."
        ]
      },
      {
        heading: 'systemd-resolved and the 127.0.0.53 stub',
        blocks: [
          "On modern Ubuntu/Fedora, /etc/resolv.conf is a symlink to /run/systemd/resolve/stub-resolv.conf with `nameserver 127.0.0.53`. The real upstream DNS is configured in /etc/systemd/resolved.conf.",
          "`resolvectl status` shows per-link DNS servers and whether the stub is active. `systemctl restart systemd-resolved` fixes a stuck stub; `resolvectl flush-caches` clears cached bad answers."
        ]
      },
      {
        heading: 'Firewall, port 53 and VPN leftovers',
        blocks: [
          "DNS uses UDP 53 (and TCP 53 for large responses/zone transfers). `sudo ufw status` or `sudo iptables -L -n -v | grep 53` reveals DROP rules. Allow outbound 53/udp.",
          "VPN clients often push internal DNS. After disconnect, check /etc/resolv.conf for unreachable private IPs. Use `resolvectl status` to see per-interface DNS."
        ]
      },
      {
        heading: 'Docker and container DNS',
        blocks: [
          "Containers inherit DNS from the host's /etc/resolv.conf or Docker's embedded DNS (127.0.0.11) on user-defined networks. If the host uses 127.0.0.53 (systemd-resolved), containers cannot reach it - Docker falls back to 8.8.8.8.",
          "Fix: `docker run --dns 1.1.1.1` or add `dns` in /etc/docker/daemon.json. For compose, set `dns: [1.1.1.1]` in the service."
        ]
      }
    ],
    searchKeywords: ["linux temporary failure in name resolution", "could not resolve host linux", "ubuntu dns resolution failed", "linux dns fix", "resolvectl dns error"]
  },
  {
    slug: 'linux-connection-timed-out',
    title: "Fix Linux: Connection timed out",
    exactMessage: `curl: (7) Failed to connect to 203.0.113.5 port 443 after 30000 ms: Connection timed out`,
    metaTitle: "Fix Linux: Connection Timed Out (Firewall & Routing)",
    metaDescription: "Fix Linux 'Connection timed out'. Test port reachability with nc, check ufw/iptables/firewalld, verify ip route and cloud security groups with real commands.",
    shortAnswer: "Linux 'Connection timed out' means the TCP SYN got no reply - packets are dropped by a firewall, routing is wrong, or the remote host is down. Test with nc -zv <host> <port>, check local firewall (ufw/iptables/firewalld), verify ip route, and check cloud security groups.",
    cause: "When a client connects, the kernel sends a TCP SYN and waits for SYN-ACK. If a firewall uses DROP (not REJECT), the packet silently disappears and the client waits until timeout (~30s-130s depending on tool). Common causes: outbound firewall blocking the port, missing NAT/route, cloud security group not allowing the port, remote server down, or asymmetric routing.",
    badCode: `# Wrong 1: port blocked by outbound firewall
$ curl https://203.0.113.5
curl: (7) Failed to connect to 203.0.113.5 port 443: Connection timed out

# Wrong 2: iptables DROP rule on OUTPUT chain
$ sudo iptables -L OUTPUT -n
DROP tcp -- 0.0.0.0/0 203.0.113.5 tcp dpt:443

# Wrong 3: no route / wrong gateway
$ ip route
default via 10.0.0.1 dev eth0
# 10.0.0.1 is down -> all external traffic times out

# Wrong 4: AWS Security Group / cloud firewall not allowing egress
# instance cannot reach external API

# Wrong 5: remote service is behind a firewall dropping SYN
$ nc -zv 203.0.113.5 443
nc: connect to 203.0.113.5 port 443 (tcp) failed: Connection timed out`,
    goodCode: `# Fix 1: test port reachability
$ nc -zv -w 5 203.0.113.5 443
$ timeout 5 bash -c "</dev/tcp/203.0.113.5/443" && echo open || echo closed

# Fix 2: check local firewall (ufw/iptables/firewalld)
$ sudo ufw status verbose
$ sudo iptables -L -n -v
$ sudo firewall-cmd --list-all

# Fix 3: allow outbound port
$ sudo ufw allow out to 203.0.113.5 port 443 proto tcp
$ sudo iptables -I OUTPUT -p tcp -d 203.0.113.5 --dport 443 -j ACCEPT

# Fix 4: check routing and gateway reachability
$ ip route
$ ping -c 2 10.0.0.1
$ traceroute -T -p 443 203.0.113.5

# Fix 5: check cloud security groups / NACL
# AWS: Security Group outbound 443, NACL inbound/outbound ephemeral ports
# GCP: firewall egress rule

# Fix 6: check conntrack table if traffic drops randomly
$ sysctl net.netfilter.nf_conntrack_count net.netfilter.nf_conntrack_max`,
    steps: [
      "Test the port directly: nc -zv -w 5 <host> <port> (timeout = packet dropped or host down)",
      "Check local firewall: sudo ufw status verbose or sudo iptables -L -n -v",
      "Check routing: ip route and ping the default gateway",
      "Trace the path: traceroute -T -p <port> <host> (shows where packets stop)",
      "Check cloud firewall/security groups (AWS SG, GCP firewall, Hetzner firewall)",
      "If local host, check conntrack table and service listening with ss -tulnp"
    ],
    faqs: [
      {q: "What is the difference between Connection refused and Connection timed out?", a: "Refused means the host replied with RST immediately (port closed / no listener). Timed out means no reply at all (firewall DROP, host unreachable, route missing). Timeout usually means a firewall or routing issue."},
      {q: "Why does nc take so long to fail?", a: "TCP retransmits SYN with exponential backoff until the OS timeout (~60-130s) or your -w timeout. With DROP rules there is no RST, so the client must wait. Use nc -zv -w 5 to cap it."},
      {q: "How do I check if the remote host is even up?", a: "ping <host> and traceroute <host>. If ping fails too, the host/network is down. If ping works but port 443 times out, a firewall is dropping that specific port."},
      {q: "Why does curl fail with timeout on HTTPS but HTTP works?", a: "Port 443 is blocked by a firewall while port 80 is allowed. Test with nc -zv host 80 and nc -zv host 443 to compare."},
      {q: "What is conntrack full?", a: "If net.netfilter.nf_conntrack_count reaches nf_conntrack_max, the kernel drops new connections (often seen as timeouts). Raise: sysctl -w net.netfilter.nf_conntrack_max=262144."}
    ],
    related: ['linux-dns-temporary-failure-name-resolution', 'linux-port-already-in-use'],
    deepDive: [
      {
        heading: 'iptables DROP vs REJECT',
        blocks: [
          "DROP silently discards the packet — the client gets no reply and waits until timeout. REJECT sends ICMP port-unreachable or TCP RST immediately — the client sees Connection refused.",
          "That is why a DROP rule produces 'Connection timed out' while a REJECT rule produces 'Connection refused'. Check `iptables -L -n -v` for DROP rules matching your destination/port."
        ]
      },
      {
        heading: 'Routing and traceroute',
        blocks: [
          "`ip route` shows the default gateway. If the gateway is unreachable, all external connections time out. `ping 10.0.0.1` (or the gateway IP) confirms layer-3 reachability.",
          "`traceroute -T -p 443 <host>` uses TCP SYN (like curl) and shows the last hop that responded. The hop after which stars (* * *) appear is likely dropping the packet."
        ]
      },
      {
        heading: 'Cloud security groups and NAT gateways',
        blocks: [
          "In AWS, Security Groups are stateful for allowed traffic: outbound 443 must be allowed (default is all allowed), and NACLs are stateless — you must allow inbound/outbound ephemeral ports 1024-65535 for responses.",
          "In private subnets, instances need a NAT Gateway/Instance for outbound internet. Without a route 0.0.0.0/0 -> NAT, all outbound TCP times out."
        ]
      },
      {
        heading: 'conntrack table full: random timeouts under load',
        blocks: [
          "The kernel tracks every connection in the conntrack table. When it fills (`nf_conntrack_count` == `nf_conntrack_max`), new packets are dropped — timeouts under load.",
          "Check: `sysctl net.netfilter.nf_conntrack_count net.netfilter.nf_conntrack_max`. Raise: `sysctl -w net.netfilter.nf_conntrack_max=262144` and persist in /etc/sysctl.conf."
        ]
      }
    ],
    searchKeywords: ["linux connection timed out", "curl connection timed out", "linux firewall timeout", "nc connection timed out", "ubuntu connection timed out"]
  },
  {
    slug: 'linux-ssl-certificate-problem',
    title: "Fix Linux: SSL certificate problem (unable to get local issuer certificate)",
    exactMessage: `curl: (60) SSL certificate problem: unable to get local issuer certificate`,
    metaTitle: "Fix Linux SSL Certificate Problem (CA Certificates)",
    metaDescription: "Fix Linux 'SSL certificate problem: unable to get local issuer certificate'. Update ca-certificates, fix system clock, add corporate CA and debug with openssl.",
    shortAnswer: "Linux 'SSL certificate problem: unable to get local issuer certificate' means curl/OpenSSL could not verify the server certificate because the root CA is missing from the local trust store, the intermediate cert is not sent by the server, or the system clock is wrong. Fix by updating ca-certificates, checking the date, or adding the corporate CA to /usr/local/share/ca-certificates and running update-ca-certificates.",
    cause: "TLS verification builds a chain from the server cert to a trusted root CA in /etc/ssl/certs (CA bundle). Verification fails if the server does not send the intermediate certificate, the root CA is not in the local store (old ca-certificates package), a corporate proxy does TLS interception with its own CA, or the system clock is far off so the cert appears expired/not-yet-valid.",
    badCode: `# Wrong 1: outdated ca-certificates package
$ curl https://api.example.com
curl: (60) SSL certificate problem: unable to get local issuer certificate

# Wrong 2: server missing intermediate certificate (chain incomplete)
$ openssl s_client -connect api.example.com:443 -servername api.example.com
# Certificate chain: only leaf cert, no intermediate

# Wrong 3: wrong system clock (cert appears expired)
$ date
Mon Jan  1 00:00:00 UTC 1970
$ curl https://example.com
curl: (60) SSL certificate problem: certificate is not yet valid

# Wrong 4: corporate MITM proxy cert not trusted
# proxy presents cert signed by Corp-Root-CA, which is not in /etc/ssl/certs

# Wrong 5: "fix" by disabling verification (DANGEROUS)
$ curl -k https://api.example.com`,
    goodCode: `# Fix 1: update CA certificates
$ sudo apt update && sudo apt install -y ca-certificates
$ sudo update-ca-certificates --fresh

# RHEL/CentOS/Fedora:
$ sudo dnf install -y ca-certificates
$ sudo update-ca-trust force-enable

# Fix 2: inspect the chain with openssl
$ openssl s_client -connect api.example.com:443 -servername api.example.com -showcerts </dev/null

# Fix 3: fix system time (NTP)
$ date -u
$ sudo timedatectl set-ntp true
$ sudo systemctl restart systemd-timesyncd

# Fix 4: trust a corporate/internal CA
$ sudo cp corp-root-ca.crt /usr/local/share/ca-certificates/corp-root-ca.crt
$ sudo update-ca-certificates

# Verify it is in the bundle:
$ awk -v cmd='openssl x509 -noout -subject' '/BEGIN/{close(cmd)};{print | cmd}' < /etc/ssl/certs/ca-certificates.crt

# Fix 5: per-command CA file (without modifying system store)
$ curl --cacert /path/to/ca.pem https://api.example.com

# Fix 6: Node.js uses its own CA store - add NODE_EXTRA_CA_CERTS
$ NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt node app.js`,
    steps: [
      "Check the system date: date -u — a wrong clock causes cert validation failures",
      "Update CA certificates: sudo apt install --reinstall ca-certificates && sudo update-ca-certificates",
      "Inspect the server chain: openssl s_client -connect host:443 -servername host -showcerts",
      "Check if the server sends the intermediate cert (chain length >= 2)",
      "If behind a corporate proxy, export the proxy root CA to /usr/local/share/ca-certificates/ and run update-ca-certificates",
      "Never use curl -k in production — fix the CA trust instead"
    ],
    faqs: [
      {q: "Why does curl fail but the browser works?", a: "Browsers use their own trust store (or OS keychain) and often auto-fetch missing intermediates. curl uses /etc/ssl/certs/ca-certificates.crt (OpenSSL). A missing intermediate or corporate CA affects curl/Node but not the browser."},
      {q: "How do I update CA certificates on Ubuntu/Debian?", a: "sudo apt update && sudo apt install --reinstall ca-certificates && sudo update-ca-certificates --fresh. It rebuilds /etc/ssl/certs/ca-certificates.crt from /usr/share/ca-certificates and /usr/local/share/ca-certificates."},
      {q: "How do I add a custom CA certificate?", a: "Copy the .crt file to /usr/local/share/ca-certificates/ (must end in .crt, PEM format) and run sudo update-ca-certificates. For a single command, use curl --cacert /path/to/ca.crt."},
      {q: "Why does Node.js still fail after update-ca-certificates?", a: "Node bundles its own Mozilla CA store, not the system store. Use NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt to add the system store, or pass --use-openssl-ca in older Node."},
      {q: "Does SSL_CERT_FILE work?", a: "Yes for OpenSSL-based tools (curl, Python, Go with some configs): export SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt. It overrides the default CA bundle path."}
    ],
    related: ['linux-dns-temporary-failure-name-resolution', 'linux-connection-timed-out'],
    deepDive: [
      {
        heading: 'openssl s_client: inspect the chain',
        blocks: [
          "`openssl s_client -connect api.example.com:443 -servername api.example.com -showcerts </dev/null` prints the full chain: leaf cert, intermediate(s), and root if sent. 'Verify return code: 0 (ok)' means the chain validates against the local store.",
          "If it says 'Verify return code: 20 (unable to get local issuer certificate)', the intermediate or root CA is missing locally or not sent by the server."
        ]
      },
      {
        heading: 'Intermediate certificate missing',
        blocks: [
          "Servers must send the intermediate certificate (not the root). Some misconfigured servers send only the leaf — browsers fetch the intermediate via AIA, curl does not.",
          "Fix on the server side: include the fullchain.pem (leaf + intermediate) in nginx/ssl_certificate or apache SSLCertificateChainFile. Test with openssl s_client."
        ]
      },
      {
        heading: 'Corporate proxy: trust the MITM root CA',
        blocks: [
          "Corporate proxies intercept TLS and re-sign with their own CA. The proxy CA must be in the trust store: /usr/local/share/ca-certificates/corp-root.crt + update-ca-certificates.",
          "For tools with bundled CAs (Node, Java, Python requests with certifi): set NODE_EXTRA_CA_CERTS, Java truststore (keytool -importcert), or REQUESTS_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt."
        ]
      },
      {
        heading: 'Never disable verification in production',
        blocks: [
          "curl -k, NODE_TLS_REJECT_UNAUTHORIZED=0, Python verify=False disable TLS verification completely — any MITM can read/modify traffic. Fine for one-off debugging against a local server, never for production.",
          "Instead: distribute the internal CA properly, fix the server chain, or use --cacert / SSL_CERT_FILE for the specific tool."
        ]
      }
    ],
    searchKeywords: ["linux ssl certificate problem", "unable to get local issuer certificate", "curl ssl certificate error", "update-ca-certificates", "ubuntu ca certificates ssl"]
  },
  {
    slug: 'linux-apt-could-not-get-lock',
    title: "Fix Ubuntu: Could not get lock /var/lib/dpkg/lock-frontend",
    exactMessage: `E: Could not get lock /var/lib/dpkg/lock-frontend. It is held by process 12345 (apt-get)`,
    metaTitle: "Fix Ubuntu/Debian: Could Not Get Lock /var/lib/dpkg/lock",
    metaDescription: "Fix 'Could not get lock /var/lib/dpkg/lock-frontend'. Wait for apt/unattended-upgrades, kill stale apt process and remove stale locks safely with real commands.",
    shortAnswer: "Ubuntu/Debian 'Could not get lock /var/lib/dpkg/lock-frontend' means another apt/dpkg process holds the package manager lock — usually unattended-upgrades, a previous apt run, or cloud-init auto-updates. Wait for it to finish (ps aux | grep apt), or kill the stuck process if no apt is running, then run sudo dpkg --configure -a before installing again.",
    cause: "dpkg/apt uses lock files (/var/lib/dpkg/lock, lock-frontend, /var/lib/apt/lists/lock) to prevent concurrent package operations. The lock is held during any apt install/upgrade/autoremove, including background services like unattended-upgrades on Ubuntu and cloud-init boot-time updates. If a previous apt process was killed mid-run, or the system rebooted during an upgrade, the lock may remain or dpkg may be in a half-configured state.",
    badCode: `# Wrong 1: running apt while unattended-upgrades is running
$ sudo apt install nginx
E: Could not get lock /var/lib/dpkg/lock-frontend. It is held by process 12345 (apt-get)

# Wrong 2: deleting lock files while apt is still running
$ sudo rm /var/lib/dpkg/lock-frontend
# apt process is still holding the lock; dpkg state can corrupt

# Wrong 3: previous apt was killed mid-install
# system left in half-configured state
$ sudo apt install nginx
E: dpkg was interrupted, you must manually run 'sudo dpkg --configure -a'

# Wrong 4: cloud-init running apt on first boot`,
    goodCode: `# Fix 1: see which process holds the lock
$ ps aux | grep -E 'apt|dpkg|unattended'
$ sudo fuser -v /var/lib/dpkg/lock-frontend

# Fix 2: if it is unattended-upgrades, wait a minute or stop it
$ sudo systemctl stop unattended-upgrades
# or wait: sudo lsof /var/lib/dpkg/lock-frontend

# Fix 3: if apt is stuck with no activity, kill it
$ sudo kill 12345
$ sudo kill -9 12345   # if it does not die

# Fix 4: finish interrupted dpkg state
$ sudo dpkg --configure -a
$ sudo apt --fix-broken install

# Fix 5: remove stale locks ONLY if no apt process is running
$ ps aux | grep -E 'apt|dpkg'
# if nothing printed:
$ sudo rm /var/lib/apt/lists/lock
$ sudo rm /var/cache/apt/archives/lock
$ sudo rm /var/lib/dpkg/lock-frontend
$ sudo rm /var/lib/dpkg/lock

# Fix 6: disable auto-updates temporarily during maintenance
# /etc/apt/apt.conf.d/20auto-upgrades
# APT::Periodic::Unattended-Upgrade "0";`,
    steps: [
      "Check the holding process: ps aux | grep -E 'apt|dpkg' and fuser -v /var/lib/dpkg/lock-frontend",
      "If unattended-upgrades is running, wait 1-2 minutes or stop it: sudo systemctl stop unattended-upgrades",
      "If the process is stuck, kill it: sudo kill <pid> (then -9 if needed)",
      "Finish any interrupted dpkg state: sudo dpkg --configure -a",
      "Only if no apt/dpkg process is running, remove stale locks in /var/lib/dpkg and /var/lib/apt/lists",
      "Retry: sudo apt update && sudo apt install <package>"
    ],
    faqs: [
      {q: "Is it safe to delete the lock files?", a: "Only when you confirmed no apt/dpkg process is running (ps aux | grep apt is empty). Deleting while a process holds the lock can leave dpkg in an inconsistent state. Prefer waiting or killing the process first."},
      {q: "What is unattended-upgrades?", a: "A background apt service on Ubuntu that installs security updates automatically. It takes the lock periodically, usually for seconds to a couple of minutes. Check with systemctl status unattended-upgrades."},
      {q: "What does 'dpkg was interrupted' mean?", a: "A previous dpkg run was killed or crashed mid-install. Run sudo dpkg --configure -a to finish it, then sudo apt --fix-broken install for missing dependencies."},
      {q: "Why does it keep happening on a fresh cloud VM?", a: "cloud-init runs apt update/install on first boot to install packages and set up the instance. Wait a minute or check cloud-init status --wait before running apt."},
      {q: "Can I disable auto-upgrades permanently?", a: "Yes: edit /etc/apt/apt.conf.d/20auto-upgrades and set APT::Periodic::Unattended-Upgrade \"0\"; or systemctl disable --now unattended-upgrades. Still apply security patches manually."}
    ],
    related: ['linux-service-failed-to-start', 'linux-no-space-left-on-device'],
    deepDive: [
      {
        heading: 'What holds the lock: fuser and lsof',
        blocks: [
          "`sudo fuser -v /var/lib/dpkg/lock-frontend` prints the PID and command holding the file. `sudo lsof /var/lib/dpkg/lock-frontend` gives the same with more detail.",
          "The error message already includes the PID and process name: It is held by process 12345 (apt-get). Check `ps -p 12345 -o pid,cmd` to see what it is."
        ]
      },
      {
        heading: 'dpkg half-configured state',
        blocks: [
          "If apt/dpkg was killed mid-operation, packages are left in 'half-configured' state. apt refuses new installs until fixed.",
          "Fix: `sudo dpkg --configure -a` finishes pending configuration. Then `sudo apt --fix-broken install` resolves unmet dependencies. This is safer than deleting locks."
        ]
      },
      {
        heading: 'The four lock files',
        blocks: [
          "dpkg: /var/lib/dpkg/lock and /var/lib/dpkg/lock-frontend. apt lists: /var/lib/apt/lists/lock. apt cache: /var/cache/apt/archives/lock.",
          "All must be free to run an apt install. The error names the exact one held. Check ps for any apt/dpkg process before removing any lock file."
        ]
      },
      {
        heading: 'Cloud-init and unattended-upgrades timing',
        blocks: [
          "Fresh Ubuntu cloud VMs run cloud-init apt operations on first boot. `cloud-init status --wait` blocks until it finishes — useful in provisioning scripts.",
          "unattended-upgrades runs via apt-daily.timer / apt-daily-upgrade.timer (systemd timers). Check `systemctl list-timers apt-daily*` and stop/disable if you need deterministic apt runs."
        ]
      }
    ],
    searchKeywords: ["could not get lock /var/lib/dpkg/lock-frontend", "ubuntu apt lock error", "dpkg lock frontend", "apt could not get lock", "ubuntu apt-get lock fix"]
  },
  {
    slug: 'linux-cron-job-not-running',
    title: "Fix Linux: Cron job not running (debug & fix)",
    exactMessage: `/bin/sh: 1: /home/deploy/backup.sh: not found\n/bin/bash^M: bad interpreter: No such file or directory`,
    metaTitle: "Fix Linux: Cron Job Not Running (Troubleshooting)",
    metaDescription: "Fix Linux cron job not executing. Check CRLF line endings (^M), use absolute paths in PATH, verify permissions and inspect /var/log/syslog cron logs.",
    shortAnswer: "Linux cron job not running is usually caused by one of: CRLF (^M) line endings in the script (edited on Windows), relative paths or missing PATH in cron's minimal environment, missing execute permission on the script, or wrong crontab schedule. Log output with >> /tmp/cron.log 2>&1 and check /var/log/syslog or journalctl -u cron.",
    cause: "cron runs jobs with a minimal environment: PATH is usually /usr/bin:/bin (no /usr/local/bin, no nvm/cargo paths), HOME is set, but user profile files (.bashrc) are not loaded. Scripts edited on Windows have CRLF (\\r\\n) line endings — the shebang becomes /bin/bash^M which does not exist. Output/errors are emailed (often nowhere on servers), so failures are silent unless you redirect logs.",
    badCode: `# Wrong 1: CRLF line endings from Windows
$ file backup.sh
backup.sh: Bourne-Again shell script, ASCII text executable, with CRLF line terminators
$ /home/deploy/backup.sh
/bin/bash^M: bad interpreter: No such file or directory

# Wrong 2: relative path or PATH missing node/python from nvm
# crontab:
0 2 * * * cd /srv/app && node backup.js
# cron PATH is /usr/bin:/bin; nvm node is in ~/.nvm/versions/node/... -> not found

# Wrong 3: script not executable and invoked as ./backup.sh
0 2 * * * /home/deploy/backup.sh
# Permission denied (no x bit)

# Wrong 4: no log redirection -> errors vanish
0 2 * * * /home/deploy/backup.sh
# output emailed to local mail (often unread) or lost

# Wrong 5: % in crontab is treated as newline
0 2 * * * date +%Y-%m-%d >> /var/log/date.log
# % must be escaped as \\% in crontab`,
    goodCode: `# Fix 1: convert CRLF to LF
$ sed -i 's/\\r$//' /home/deploy/backup.sh
$ dos2unix /home/deploy/backup.sh   # if dos2unix installed
$ file /home/deploy/backup.sh       # should say ASCII text executable (no CRLF)

# Fix 2: use absolute paths and set PATH in the script/crontab
$ which node
/usr/bin/node
# In crontab:
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
0 2 * * * /usr/bin/node /srv/app/backup.js >> /var/log/backup.log 2>&1

# Fix 3: make the script executable
$ chmod +x /home/deploy/backup.sh
# or invoke explicitly: /bin/bash /home/deploy/backup.sh

# Fix 4: always redirect output for debugging
0 2 * * * /home/deploy/backup.sh >> /tmp/backup.log 2>&1

# Fix 5: escape % in crontab
0 2 * * * date +\\%Y-\\%m-\\%d >> /var/log/date.log

# Fix 6: check cron logs
$ grep CRON /var/log/syslog | tail -20
$ journalctl -u cron -n 50 --no-pager
$ systemctl status cron`,
    steps: [
      "Confirm the cron daemon is running: systemctl status cron (or crond on RHEL)",
      "Check the cron log: grep CRON /var/log/syslog | tail -20 or journalctl -u cron",
      "Run the exact command from the crontab manually in a shell to test it",
      "Fix CRLF line endings: sed -i 's/\\r$//' script.sh and verify with file script.sh",
      "Use absolute paths for binaries (which node, which python3) and scripts",
      "Add >> /tmp/cron.log 2>&1 to the crontab line to capture output and errors"
    ],
    faqs: [
      {q: "Why does my script work manually but fail in cron?", a: "cron runs with a minimal environment: PATH is /usr/bin:/bin, user profile (~/.bashrc) is not loaded. Use absolute binary paths or set PATH= at the top of the crontab."},
      {q: "What is the ^M bad interpreter error?", a: "The script has Windows CRLF line endings. The shebang becomes /bin/bash^M (with a carriage return) which does not exist. Fix with sed -i 's/\\r$//' script.sh or dos2unix."},
      {q: "Where do cron logs go?", a: "Debian/Ubuntu: /var/log/syslog (grep CRON). RHEL/CentOS: /var/log/cron. systemd systems: journalctl -u cron. If no log appears at all, the cron daemon may not be running."},
      {q: "Why is my cron job not running at all?", a: "Check the schedule syntax (5 fields: min hour dom month dow), check crontab -l for the user that owns the job, ensure the script is executable, and confirm cron service is active. Also check /etc/cron.allow / cron.deny."},
      {q: "How do I run a job every 5 minutes?", a: "*/5 * * * * /path/to/script.sh. Cron syntax: minute hour day-of-month month day-of-week. */5 means every 5th minute. Use crontab.guru to verify schedules."}
    ],
    related: ['linux-permission-denied', 'linux-service-failed-to-start'],
    deepDive: [
      {
        heading: 'CRLF line endings: the ^M trap',
        blocks: [
          "Windows editors save lines ending with \\r\\n (CRLF). The kernel reads the shebang `/bin/bash\\r` as the interpreter path — which does not exist, so it prints `bad interpreter: No such file or directory`.",
          "Detect: `file script.sh` shows 'with CRLF line terminators'. Fix: `sed -i 's/\\r$//' script.sh` or `dos2unix script.sh`. Verify with `head -1 script.sh | od -c` — no \\r before \\n."
        ]
      },
      {
        heading: 'cron minimal environment and PATH',
        blocks: [
          "cron starts jobs with PATH=/usr/bin:/bin (varies by distro) and does not source ~/.bashrc or ~/.profile. Tools in /usr/local/bin, ~/.nvm, ~/.local/bin are not found unless you set PATH.",
          "Put `PATH=/usr/local/bin:/usr/bin:/bin` at the top of crontab (applies to all jobs) or in the script itself: `export PATH=...`. Use absolute paths for the script and the interpreter."
        ]
      },
      {
        heading: 'Capturing output: >> log 2>&1',
        blocks: [
          "By default cron emails stdout/stderr to the local user. On servers there may be no MTA, so errors are lost. Add `>> /tmp/cron.log 2>&1` to the crontab line to capture everything.",
          "For production, log with rotation or use logger: `/path/script.sh 2>&1 | logger -t mybackup`. Then check `journalctl -t mybackup`."
        ]
      },
      {
        heading: 'Special characters in crontab: %',
        blocks: [
          "In crontab, `%` is treated as a newline — commands with `date +%Y-%m-%d` break. Escape it as `\\%`: `date +\\%Y-\\%m-\\%d`.",
          "Other cron syntax: `*/5 * * * *` every 5 min, `@daily`, `@reboot`, `MAILTO=email` at top. Test with https://crontab.guru to verify the schedule before deploying."
        ]
      }
    ],
    searchKeywords: ["linux cron job not running", "cron job not executing", "bad interpreter no such file or directory cron", "crontab not working", "cron path issue"]
  },
  {
    slug: 'linux-user-not-in-sudoers',
    title: "Fix Linux: user is not in the sudoers file",
    exactMessage: `deploy is not in the sudoers file. This incident will be reported.`,
    metaTitle: "Fix Linux: User Is Not in the Sudoers File",
    metaDescription: "Fix 'user is not in the sudoers file'. Add the user to the sudo or wheel group, edit sudoers safely with visudo, and configure NOPASSWD with real commands.",
    shortAnswer: "Linux 'user is not in the sudoers file' means the user is not allowed to run sudo. On Debian/Ubuntu, add the user to the sudo group as root (usermod -aG sudo username). On RHEL/Fedora, add to wheel. Or add a rule with visudo - never edit /etc/sudoers directly. Log out and back in for the group change to apply.",
    cause: "sudo checks /etc/sudoers and /etc/sudoers.d to decide who may run commands as root. Membership in the sudo group (Debian/Ubuntu) or wheel group (RHEL/Fedora) is granted via a sudoers rule. If the user is in neither, sudo prints this message and logs the attempt as an incident. Common causes: a newly created user not added to the group, a cloud image with a custom user, a container running as non-root, or a sudoers edit that removed the group rule.",
    badCode: `# Wrong 1: new user never added to sudo group
$ sudo whoami
[sudo] password for deploy:
deploy is not in the sudoers file. This incident will be reported.

# Wrong 2: RHEL/Fedora - user not in wheel
$ sudo dnf update
user is not in the sudoers file.

# Wrong 3: editing /etc/sudoers directly with vim
$ sudo vim /etc/sudoers   # dangerous - a syntax error can break sudo
# and the user is still not listed

# Wrong 4: added to group but did not re-login
$ usermod -aG sudo deploy
$ sudo whoami   # old session still lacks the group
user is not in the sudoers file.`,
    goodCode: `# Fix 1: Debian/Ubuntu - as root, add to sudo group
# (use su or console as root)
$ su -
# usermod -aG sudo deploy
# id deploy   # should list sudo in groups

# Fix 2: RHEL/Fedora - add to wheel
# usermod -aG wheel deploy

# Fix 3: add a specific sudoers rule with visudo
$ sudo visudo -f /etc/sudoers.d/deploy
# deploy ALL=(ALL:ALL) ALL
# or passwordless:
# deploy ALL=(ALL) NOPASSWD: ALL

# Fix 4: verify syntax and permissions
$ sudo visudo -c          # check syntax
$ ls -l /etc/sudoers /etc/sudoers.d/deploy

# Fix 5: re-login or start a new session to pick up the group
$ newgrp sudo
$ groups
$ sudo whoami`,
    steps: [
      "Read the error — it names the user that lacks sudo rights",
      "On Debian/Ubuntu switch to root (su -) and add the user to sudo: usermod -aG sudo username",
      "On RHEL/Fedora add to wheel: usermod -aG wheel username",
      "For per-user rules, edit with visudo -f /etc/sudoers.d/username — never edit /etc/sudoers directly",
      "Validate the sudoers syntax: sudo visudo -c",
      "Re-login (or run newgrp sudo) so the new group membership takes effect"
    ],
    faqs: [
      {q: "Why do I need to re-login after adding to sudo group?", a: "Group membership is read at login. The current shell still has the old group list. Log out and back in, or run newgrp sudo to start a shell with the new group."},
      {q: "How do I add a user to sudoers without logging out?", a: "Run newgrp sudo in the current terminal (opens a subshell with the group). Or use su - username to start a fresh login session for that user."},
      {q: "Why is editing /etc/sudoers directly dangerous?", a: "A syntax error in /etc/sudoers can break sudo for everyone — including root — locking you out of admin access. Always use visudo (it validates before saving) or drop files in /etc/sudoers.d/."},
      {q: "What is the difference between sudo and wheel groups?", a: "Debian/Ubuntu default sudoers grants sudo to members of group sudo (%sudo ALL=(ALL:ALL) ALL). RHEL/Fedora grants it to group wheel. Use the group that exists on your distro."},
      {q: "How do I allow passwordless sudo for a user?", a: "Create /etc/sudoers.d/username with: username ALL=(ALL) NOPASSWD: ALL. Use visudo -f to edit. Note: NOPASSWD removes the password prompt — use only for CI/deploy users and restrict allowed commands where possible."}
    ],
    related: ['linux-permission-denied', 'linux-ssh-permission-denied-publickey'],
    deepDive: [
      {
        heading: 'How sudo decides who is allowed',
        blocks: [
          "sudo reads /etc/sudoers and every file in /etc/sudoers.d/. The default on Ubuntu includes `%sudo ALL=(ALL:ALL) ALL` — any member of the sudo group can run commands as root. On RHEL it is `%wheel ALL=(ALL) ALL`.",
          "Run `sudo -l -U username` (as root) to see what a user is allowed. `id username` shows the groups the user currently belongs to."
        ]
      },
      {
        heading: 'visudo vs editing /etc/sudoers directly',
        blocks: [
          "visudo locks the file and runs a syntax check on save. A typo in a direct edit can make sudo unusable, leaving you unable to administer the machine. Use `visudo` or `visudo -f /etc/sudoers.d/username` for drop-in rules.",
          "Drop-in files in /etc/sudoers.d/ must have mode 440 and no dot in the filename (sudo ignores files with a '.'). `sudo visudo -c` validates all of them."
        ]
      },
      {
        heading: 'Group membership: why re-login is needed',
        blocks: [
          "The kernel associates a session with the groups from login time. `usermod -aG sudo deploy` updates /etc/group, but an existing SSH session does not see the new group. `id` still shows the old groups.",
          "Fix: log out and back in, or use `newgrp sudo` (spawns a shell with the updated group). Verify with `groups` or `id`."
        ]
      },
      {
        heading: 'NOPASSWD and least privilege',
        blocks: [
          "`deploy ALL=(ALL) NOPASSWD: ALL` removes the password prompt — needed for CI/CD deploys but powerful. Prefer limiting to specific commands: `deploy ALL=(root) NOPASSWD: /bin/systemctl restart myapp`.",
          "Check every allowed command with `sudo -l`. Audit /etc/sudoers.d periodically — stale NOPASSWD rules are a common escalation path."
        ]
      }
    ],
    searchKeywords: ["user is not in the sudoers file", "sudoers file fix", "add user to sudoers", "ubuntu sudoers error", "linux sudo permission denied"]
  },
  {
    slug: 'linux-too-many-open-files',
    title: "Fix Linux: Too many open files (ulimit -n)",
    exactMessage: `socket(): Too many open files`,
    metaTitle: "Fix Linux: Too Many Open Files (ulimit -n)",
    metaDescription: "Fix Linux 'Too many open files'. Raise ulimit -n, set limits.conf and systemd LimitNOFILE, and find leaked file descriptors with lsof and /proc/PID/fd.",
    shortAnswer: "Linux 'Too many open files' means a process hit its file descriptor limit (ulimit -n, default often 1024). Fix by raising the limit for the shell (ulimit -n 65535), permanently in /etc/security/limits.conf (soft/hard nofile), for systemd services with LimitNOFILE=, or by fixing the leak found with lsof -p PID.",
    cause: "Each open file, socket, pipe and eventfd consumes a file descriptor. The per-process soft limit (ulimit -Sn, default 1024 on many distros) and hard limit (ulimit -Hn) cap them. The kernel-wide limit is fs.file-max. When a process opens more than its soft limit, new open()/socket()/accept() calls fail with EMFILE 'Too many open files'. Leaks (unclosed files, sockets not closed, connections not released) and high concurrency (web server, DB pool) are the usual reasons.",
    badCode: `# Wrong 1: default soft limit 1024 too low for a web server
$ ulimit -n
1024
# under load:
socket(): Too many open files

# Wrong 2: raised only in the current shell
$ ulimit -n 65535
$ sudo systemctl restart nginx   # service still runs with old limit

# Wrong 3: only raised soft limit, hard limit still 1024
$ ulimit -Sn 4096
ulimit: open files: cannot modify limit: Operation not permitted

# Wrong 4: leak - app opens files/sockets and never closes
$ ls /proc/12345/fd | wc -l
64000
# over hours the count grows until EMFILE`,
    goodCode: `# Fix 1: check soft and hard limits
$ ulimit -Sn
$ ulimit -Hn

# Fix 2: raise for the current shell (up to the hard limit)
$ ulimit -n 65535

# Fix 3: permanent per-user limit in /etc/security/limits.conf
# /etc/security/limits.conf
# * soft nofile 65535
# * hard nofile 65535
# (or for a specific user: deploy soft nofile 65535)
# changes apply after re-login

# Fix 4: systemd services - LimitNOFILE in the unit
# /etc/systemd/system/nginx.service.d/override.conf
# [Service]
# LimitNOFILE=65535
$ sudo systemctl daemon-reload
$ sudo systemctl restart nginx
$ cat /proc/$(pidof nginx | awk '{print $1}')/limits | grep 'open files'

# Fix 5: check the kernel-wide limit
$ sysctl fs.file-max
$ sudo sysctl -w fs.file-max=2097152

# Fix 6: find the leak for a running process
$ ls /proc/<pid>/fd | wc -l
$ sudo lsof -p <pid> | wc -l
$ sudo lsof -p <pid> | grep -E 'socket|REG' | sort | uniq -c | sort -rn | head`,
    steps: [
      "Read the error — it names the call that failed (socket(), open(), accept())",
      "Check the current limit: ulimit -Sn and ulimit -Hn (soft vs hard)",
      "Raise for the current shell: ulimit -n 65535 (must be <= hard limit)",
      "Make it permanent in /etc/security/limits.conf (soft/hard nofile) and re-login",
      "For daemons, set LimitNOFILE in the systemd unit and daemon-reload + restart",
      "If the limit was already high, find the leak: lsof -p PID | wc -l and /proc/PID/fd"
    ],
    faqs: [
      {q: "What is the difference between soft and hard ulimit?", a: "Soft limit (ulimit -Sn) is what the process gets by default; hard limit (ulimit -Hn) is the ceiling a process can raise to. Users cannot raise above the hard limit without root. Set both in limits.conf."},
      {q: "Why does systemd ignore /etc/security/limits.conf?", a: "limits.conf is applied by PAM at login sessions. systemd starts services directly, not through PAM. Use LimitNOFILE=65535 in the unit file (or a drop-in) instead."},
      {q: "How do I find which process is leaking file descriptors?", a: "ls /proc/PID/fd | wc -l shows the count. sudo lsof -p PID lists what is open. A growing socket count often means HTTP connections are not closed/reused; growing REG count means files are not closed."},
      {q: "What is fs.file-max?", a: "The kernel-wide maximum number of open files across all processes. If it is reached, the whole system gets Too many open files. Check with sysctl fs.file-max; raise with sysctl -w fs.file-max=2097152."},
      {q: "Is 65535 a safe limit?", a: "For a busy web server or database, 65535 or 1048576 is common. Each open fd uses some kernel memory, so raising it does not cost user-space RAM until used. For services, set LimitNOFILE= and monitor actual usage."}
    ],
    related: ['linux-fork-cannot-allocate-memory', 'linux-killed-process-out-of-memory'],
    deepDive: [
      {
        heading: 'Soft vs hard limits and limits.conf',
        blocks: [
          "ulimit -Sn is the soft limit (effective per process), ulimit -Hn is the hard limit (max the user can set). A shell can raise soft up to hard; only root or limits.conf can raise hard.",
          "limits.conf applies to PAM login sessions. Entries: `* soft nofile 65535` and `* hard nofile 65535`. Re-login (or new SSH session) is required. Verify inside the new session with ulimit -n."
        ]
      },
      {
        heading: 'systemd LimitNOFILE for daemons',
        blocks: [
          "systemd units do not inherit limits.conf. Use a drop-in: /etc/systemd/system/nginx.service.d/override.conf with [Service] LimitNOFILE=65535. Then systemctl daemon-reload && systemctl restart nginx.",
          "Verify the effective limit of the running process: cat /proc/PID/limits | grep 'open files'. It shows soft and hard limits for that process."
        ]
      },
      {
        heading: 'Finding the leak: lsof and /proc/PID/fd',
        blocks: [
          "ls /proc/PID/fd | wc -l counts open descriptors. sudo lsof -p PID shows the files, sockets, pipes. Group by type: lsof -p PID | grep socket | wc -l.",
          "Common leaks: HTTP client not closing responses, DB connections not released, FileStream not closed, log files kept open across rotations. Code review the open/close pairs."
        ]
      },
      {
        heading: 'fs.file-max and high-scale servers',
        blocks: [
          "fs.file-max is the system-wide cap. Check sysctl fs.file-max. Raise: sysctl -w fs.file-max=2097152 and persist in /etc/sysctl.conf.",
          "For high-concurrency proxies (nginx, Envoy) also check worker_connections (nginx) and fs.inotify.max_user_watches if using file watchers. Each layer has its own limit."
        ]
      }
    ],
    searchKeywords: ["linux too many open files", "ulimit -n too many open files", "emfile linux fix", "limits.conf nofile", "systemd limitnofile"]
  },
  {
    slug: 'linux-git-dubious-ownership',
    title: "Fix Git: detected dubious ownership in repository",
    exactMessage: `fatal: detected dubious ownership in repository at '/srv/app'`,
    metaTitle: "Fix Git: Detected Dubious Ownership in Repository",
    metaDescription: "Fix Git 'detected dubious ownership in repository'. Chown the repo to your user or add safe.directory with real commands for Docker, sudo and mounted volumes.",
    shortAnswer: "Git 2.35+ refuses to run in a repository owned by a different user (often root, Docker, or a mounted volume). Fix it by changing ownership: sudo chown -R $USER:$USER /path/to/repo, or mark the path safe: git config --global --add safe.directory /path/to/repo. Avoid safe.directory '*' in production.",
    cause: "Git validates that the repository directory is owned by the current user before reading config, hooks or objects. This was added in Git 2.35 (CVE-2022-24765) to prevent a malicious repo owned by another local user from running code as you. If the repo is owned by root (after sudo operations, Docker volume mounts, or container UID mismatch), Git aborts with 'dubious ownership'.",
    badCode: `# Wrong 1: repo owned by root after Docker or sudo
$ git status
fatal: detected dubious ownership in repository at '/srv/app'
To add an exception for this directory, call:
    git config --global --add safe.directory /srv/app

# Wrong 2: mounted volume from container with different UID
# host uid 1000, container uid 0 -> files owned by root

# Wrong 3: CI runner as different user than repo owner
# job runs as gitlab-runner, repo files owned by deploy -> dubious ownership

# Wrong 4: blindly adding '*' on a shared server
$ git config --global --add safe.directory '*'`,
    goodCode: `# Fix 1: fix ownership (best for your own repos)
$ sudo chown -R $USER:$USER /srv/app
$ git status

# Fix 2: mark one directory safe (when ownership cannot change)
$ git config --global --add safe.directory /srv/app
$ git status

# Fix 3: system-wide for a shared deploy path
$ sudo git config --system --add safe.directory /srv/app

# Fix 4: Docker - run container as your UID
$ docker run -u $(id -u):$(id -g) -v "$PWD/app:/app" ...

# Fix 5: verify config
$ git config --global --get-all safe.directory

# Fix 6: restrict safe.directory to exact paths (no wildcard)
$ git config --global --unset-all safe.directory
$ git config --global --add safe.directory /srv/app`,
    steps: [
      "Read the error — it prints the exact repo path and the safe.directory command",
      "Check ownership: ls -ld /srv/app and ls -l /srv/app/.git",
      "If it is your repo, fix ownership: sudo chown -R $USER:$USER /srv/app",
      "If ownership must stay (shared volume/container), add only that path: git config --global --add safe.directory /srv/app",
      "For Docker, run as your UID: -u $(id -u):$(id -g) so files are owned by you",
      "Never use safe.directory '*' on a multi-user server — it disables the protection globally"
    ],
    faqs: [
      {q: "Why did Git start showing this after an update?", a: "Git 2.35 (2022) added the ownership check for CVE-2022-24765. Repos owned by another user were previously accepted; now Git refuses unless the path is listed in safe.directory."},
      {q: "Is safe.directory safe?", a: "Yes for a specific path you trust. It tells Git to allow that directory even though the owner differs. Avoid '*' (all directories) — that re-opens the vulnerability on a shared machine."},
      {q: "Why does this happen in Docker?", a: "Container processes often run as root (uid 0) while files on the mounted volume are owned by your host uid. Git sees a different owner and refuses. Fix: run the container with -u $(id -u):$(id -g) or chown inside the container to match."},
      {q: "How do I fix it for WSL or mounted Windows drives?", a: "On /mnt/c mounts, ownership is often root or a virtual UID. Add the path to safe.directory: git config --global --add safe.directory /mnt/c/projects/repo. Do not chown huge mounted trees."},
      {q: "Where is safe.directory stored?", a: "In your global gitconfig (~/.gitconfig) as a multi-value key. View with git config --global --get-all safe.directory. System-wide config is /etc/gitconfig (git config --system)."}
    ],
    related: ['linux-ssh-permission-denied-publickey', 'linux-permission-denied'],
    deepDive: [
      {
        heading: 'Why Git 2.35 added the ownership check',
        blocks: [
          "CVE-2022-24765: on multi-user machines, a malicious local user could create a repo whose .git/config or hooks run code when another user runs git commands inside it. Git now checks that the repo owner matches the current user.",
          "The error message explicitly suggests `git config --global --add safe.directory <path>`. That is the intended way to allow a trusted repo with a different owner."
        ]
      },
      {
        heading: 'chown vs safe.directory: which to use',
        blocks: [
          "If the repo is yours and ownership drifted (sudo edits, cp -r), chown -R $USER:$USER fixes it cleanly. This is the best fix for normal development repos.",
          "If ownership cannot change (mounted volumes, container, shared deploy dir), add the exact path with safe.directory. Avoid safe.directory '*', which disables the protection for every repo."
        ]
      },
      {
        heading: 'Docker volumes and UID mismatch',
        blocks: [
          "Docker containers often run as root while the host user is 1000. Bind-mounted files become root-owned. Run containers as your user: docker run -u $(id -u):$(id -g), and set USER in the Dockerfile for images.",
          "For docker-compose: user: '\${UID}:\${GID}' or build with matching UID. Check ownership on the host: ls -ln file — numeric UID reveals the mismatch."
        ]
      },
      {
        heading: 'CI/CD and shared servers',
        blocks: [
          "CI runners (GitLab Runner, GitHub Actions self-hosted) often run as a different user than the checkout owner. Add only the workspace path to safe.directory in the runner config or job setup, not '*'.",
          "Check `git config --list --show-origin | grep safe` to see where safe.directory entries are defined (global vs system). Remove stale entries with --unset-all."
        ]
      }
    ],
    searchKeywords: ["git detected dubious ownership", "fatal detected dubious ownership in repository", "git safe.directory", "git dubious ownership docker", "git ownership fix"]
  },
  {
    slug: 'linux-exec-format-error',
    title: "Fix Linux: cannot execute binary file: Exec format error",
    exactMessage: `bash: ./server: cannot execute binary file: Exec format error`,
    metaTitle: "Fix Linux: Cannot Execute Binary File (Exec Format Error)",
    metaDescription: "Fix Linux 'cannot execute binary file: Exec format error'. Check CPU architecture with file and uname -m, add a shebang for scripts, and use qemu or buildx.",
    shortAnswer: "Linux 'Exec format error' means the kernel cannot recognize the file as an executable for this CPU. Usual causes: wrong architecture (ARM64 binary on x86_64 or vice versa), a script without a shebang line (#!), a truncated/empty file, or a CRLF shebang. Check with file ./binary and uname -m, then use the correct build, add #!/bin/bash, or run via qemu-user-static.",
    cause: "The kernel reads the first bytes of an executable to identify the format (ELF magic, #! shebang, etc.). If the ELF architecture does not match uname -m (aarch64 vs x86_64), or a script has no #! line, or the file is corrupted, execve() fails with ENOEXEC and the shell prints Exec format error. Docker images built for the wrong platform and downloaded prebuilt binaries are frequent triggers.",
    badCode: `# Wrong 1: ARM64 binary on x86_64
$ ./app
bash: ./app: cannot execute binary file: Exec format error
$ file ./app
./app: ELF 64-bit LSB executable, ARM aarch64

# Wrong 2: script without shebang
$ cat deploy.sh
echo hello
$ ./deploy.sh
bash: ./deploy.sh: cannot execute binary file: Exec format error

# Wrong 3: CRLF shebang from Windows
$ head -1 deploy.sh | od -c
0000000 / b i n / b a s h \\r \\n
# /bin/bash with carriage return -> interpreter not found

# Wrong 4: empty or truncated download
$ ls -l app
-rwxr-xr-x 1 user user 0 app`,
    goodCode: `# Fix 1: check architecture and file type
$ uname -m            # x86_64 or aarch64
$ file ./app
$ readelf -h ./app | grep -E 'Class|Machine'

# Fix 2: add shebang to scripts (first line)
#!/usr/bin/env bash
# or:
#!/bin/bash

# Fix 3: strip CRLF
$ sed -i 's/\\r$//' deploy.sh
$ chmod +x deploy.sh

# Fix 4: rebuild or obtain matching architecture
# Docker: build with --platform
$ docker buildx build --platform linux/amd64 -t app .
$ docker run --platform linux/amd64 app

# Fix 5: run foreign arch via qemu (binfmt registration)
$ sudo apt install qemu-user-static binfmt-support
$ ./arm64-binary   # now runs via qemu-aarch64`,
    steps: [
      "Run file ./binary — it prints the ELF architecture (x86-64, ARM aarch64, etc.)",
      "Compare with uname -m — the binary architecture must match the host CPU",
      "If it is a script, check the first line has a valid shebang (#!) and no CRLF",
      "Strip CRLF: sed -i 's/\\r$//' script.sh and chmod +x script.sh",
      "If the binary is for another architecture, rebuild for the target or use docker buildx --platform",
      "To run foreign-arch binaries locally: install qemu-user-static and binfmt-support"
    ],
    faqs: [
      {q: "How do I tell if a binary is for ARM or x86?", a: "Run file ./binary — it shows the architecture (x86-64, ARM aarch64). Or readelf -h ./binary | grep Machine (Advanced Micro Devices X86-64 vs AArch64)."},
      {q: "Why does a script give Exec format error?", a: "The file has no shebang (#!) line at the top, or the shebang has Windows CRLF endings making the interpreter path invalid. Add #!/bin/bash and strip CRLF."},
      {q: "Why does my Docker container fail with Exec format error?", a: "The image was built for a different platform than the host (e.g. arm64 image on amd64 host). Build with --platform linux/amd64 or run with --platform matching the host."},
      {q: "Can I run an ARM binary on x86_64?", a: "Yes with qemu-user-static and binfmt_misc. Install qemu-user-static (and binfmt-support on older distros); the kernel then delegates foreign-arch ELF to qemu transparently."},
      {q: "Is Exec format error the same as Permission denied?", a: "No. Permission denied means the file lacks +x or the mount is noexec. Exec format error means the file has +x but the kernel cannot parse it as an executable for this CPU."}
    ],
    related: ['linux-cannot-open-shared-object-file', 'bash-command-not-found'],
    deepDive: [
      {
        heading: 'file, uname -m and readelf checks',
        blocks: [
          "`file ./binary` prints ELF 64-bit LSB executable, x86-64 (or ARM aarch64). `uname -m` prints the host CPU. If they do not match, that is Exec format error.",
          "`readelf -h ./binary` shows the ELF header: Machine, Class. For scripts, `head -1 script.sh | od -c` reveals CRLF or missing shebang."
        ]
      },
      {
        heading: 'Shebang and CRLF for scripts',
        blocks: [
          "A shell/python script must start with `#!/bin/bash` or `#!/usr/bin/env python3`. Without it, executing ./script.sh is ambiguous and the kernel returns ENOEXEC.",
          "Windows CRLF makes the shebang `/bin/bash\\r` — the interpreter does not exist, and older bash reports bad interpreter / Exec format error. Fix: sed -i 's/\\r$//' script.sh."
        ]
      },
      {
        heading: 'Docker platform mismatch',
        blocks: [
          "Images are architecture-specific. Pulling or building an arm64 image on an amd64 host (or vice versa) produces Exec format error when the entrypoint runs.",
          "Use `docker buildx build --platform linux/amd64` for multi-arch builds. To run an arm64 container on amd64: `docker run --platform linux/arm64` (uses emulation via binfmt if installed)."
        ]
      },
      {
        heading: 'qemu-user-static and binfmt_misc',
        blocks: [
          "binfmt_misc lets the kernel delegate unknown binary formats to a userspace interpreter. qemu-user-static registers handlers for arm, aarch64, riscv64, etc.",
          "Install: `sudo apt install qemu-user-static binfmt-support`. Then `./arm64-binary` runs transparently. Check registration with `ls /proc/sys/fs/binfmt_misc/`."
        ]
      }
    ],
    searchKeywords: ["cannot execute binary file exec format error", "linux exec format error", "bash exec format error", "docker exec format error", "arm binary on x86"]
  },
  {
    slug: 'linux-network-is-unreachable',
    title: "Fix Linux: Network is unreachable",
    exactMessage: `connect: Network is unreachable`,
    metaTitle: "Fix Linux: Network Is Unreachable (Routing)",
    metaDescription: "Fix Linux 'Network is unreachable'. Check interface state and IP with ip addr, default route with ip route, restart NetworkManager or netplan, and fix DHCP.",
    shortAnswer: "Linux 'Network is unreachable' means the kernel has no route to the destination — typically no default gateway or the interface has no IP address. Check ip addr (interface UP with IPv4?) and ip route (default via gateway?). Bring the interface up, renew DHCP, restart NetworkManager, or fix the default route.",
    cause: "Before sending a packet, the kernel checks the routing table. If no route matches the destination (no default route and no specific route), it fails immediately with ENETUNREACH. Common causes: interface is DOWN or NO-CARRIER, no IP assigned (DHCP failed), default route missing or pointing to an unreachable gateway, netplan/NetworkManager misconfiguration, or an IPv4-only route with an IPv6 target.",
    badCode: `# Wrong 1: interface has no IP
$ ip -br addr
eth0  DOWN
$ ping 8.8.8.8
connect: Network is unreachable

# Wrong 2: no default route
$ ip route
$ curl https://example.com
curl: (7) Failed to connect: Network is unreachable

# Wrong 3: wrong gateway / subnet
$ ip route
default via 10.0.0.254 dev eth0
# gateway is outside the subnet or dead

# Wrong 4: netplan typo after reboot
$ cat /etc/netplan/01-netcfg.yaml
# wrong interface name or address`,
    goodCode: `# Fix 1: check link and addresses
$ ip -br link
$ ip -br addr
$ sudo ip link set eth0 up

# Fix 2: request an IP via DHCP
$ sudo dhclient -v eth0
$ ip -4 addr show eth0

# Fix 3: inspect and add the default route
$ ip route
$ sudo ip route add default via 192.168.1.1 dev eth0
# temporary until reboot

# Fix 4: restart NetworkManager / apply netplan
$ sudo systemctl restart NetworkManager
$ nmcli device status
$ sudo netplan apply

# Fix 5: verify connectivity
$ ping -c 2 8.8.8.8
$ ip route get 8.8.8.8`,
    steps: [
      "Check interface state and IP: ip -br link and ip -br addr (is the interface UP with an IPv4 address?)",
      "Check the routing table: ip route (is there a default via gateway?)",
      "Bring the interface up if down: sudo ip link set <iface> up",
      "Request DHCP: sudo dhclient -v <iface> (or nmcli connection up)",
      "Restart NetworkManager or apply netplan: systemctl restart NetworkManager / netplan apply",
      "Verify with ping 8.8.8.8 and ip route get 8.8.8.8"
    ],
    faqs: [
      {q: "What is the difference between Network is unreachable and Connection timed out?", a: "Network unreachable means the kernel has no route at all — the packet is not sent (ENETUNREACH). Timed out means the packet was sent but no reply came back. Routing is broken in the first case; firewall/drop in the second."},
      {q: "Why does my cloud instance have no default route?", a: "The ENI/NIC may not have DHCP configured, or the subnet route table is missing 0.0.0.0/0 to the internet gateway. Check cloud console networking and whether the interface has an IP."},
      {q: "How do I add a default route temporarily?", a: "sudo ip route add default via 192.168.1.1 dev eth0. This is not persistent — after reboot it disappears. For persistence use netplan/NetworkManager or /etc/network/interfaces."},
      {q: "Why is my interface NO-CARRIER?", a: "The physical link is down — cable unplugged, VM NIC disconnected, or virtual switch port down. Check the VM/cloud console; ethtool eth0 can show link detected: yes/no."},
      {q: "How do I see where a packet would go?", a: "ip route get 8.8.8.8 prints the chosen route and interface. If it says Network is unreachable, there is no matching route in the table."}
    ],
    related: ['linux-connection-timed-out', 'linux-dns-temporary-failure-name-resolution'],
    deepDive: [
      {
        heading: 'ip addr and ip route: the routing table',
        blocks: [
          "`ip -br addr` shows interfaces and their IPs compactly. `ip route` shows the routing table — look for `default via <gateway> dev <iface>`. Without a default route, external destinations fail with Network is unreachable.",
          "`ip route get 8.8.8.8` shows the exact route the kernel would use. If it errors with unreachable, there is no matching route — fix the default route or the interface IP."
        ]
      },
      {
        heading: 'DHCP failures and interface state',
        blocks: [
          "`ip -br link` shows UP/DOWN/NO-CARRIER. A NO-CARRIER interface has no physical link (VM NIC disconnected or cable). DOWN means administratively down — `sudo ip link set eth0 up`.",
          "If UP but no IP, DHCP failed: `sudo dhclient -v eth0` or `nmcli connection up eth0`. Check logs with `journalctl -u NetworkManager` or `journalctl -u systemd-networkd`."
        ]
      },
      {
        heading: 'NetworkManager vs netplan configuration',
        blocks: [
          "Ubuntu server uses netplan YAML in /etc/netplan/ to generate NetworkManager or networkd config. Validate and apply: `sudo netplan try` (auto-reverts if connectivity is lost) or `sudo netplan apply`.",
          "NetworkManager: `nmcli device status`, `nmcli connection show`. A typo in interface name or wrong gateway in netplan causes no-route after reboot."
        ]
      },
      {
        heading: 'Cloud and container route issues',
        blocks: [
          "In AWS/GCP/Azure, the subnet route table must have 0.0.0.0/0 to the internet gateway (public) or NAT gateway (private). Without it, instances have no default route even with an IP.",
          "In Docker, containers without a network (`--network none`) have no routes at all. User-defined networks add a default gateway; check with `docker exec <c> ip route`."
        ]
      }
    ],
    searchKeywords: ["linux network is unreachable", "connect network is unreachable", "ubuntu network unreachable", "linux no default route", "ip route network unreachable"]
  }

];
