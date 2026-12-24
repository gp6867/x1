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
  }

];
