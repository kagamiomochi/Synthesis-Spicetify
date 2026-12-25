#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-only
// Sets up Synthesis Spicetify's local side: the Wisp server (wisp-js), started at login, and the placeholder folder.
//
//   node setup.mjs install [--wisp-only [--host ADDRESS]] [--port 6001] [--folder PATH]
//       full setup (default): install wisp-js with npm, register autostart, and prepare the placeholder folder
//       (default: "Synthesis" in the Music folder) with a marker file that tells its path to the extension
//       --wisp-only: only install wisp-js and register autostart (no placeholder folder; --folder is not allowed)
//       --host ADDRESS (with --wisp-only only): the address the server listens on (default: 127.0.0.1, this machine only).
//           Use 0.0.0.0 to let other machines connect, so that this machine can serve as a public Wisp for them.
//   node setup.mjs uninstall                    remove autostart and stop the server (the folder is kept)
//
// Needs Node.js 22.12+ (npm comes with it). Autostart: systemd (Linux), launchd (macOS),
// Task Scheduler (Windows). This script is not needed after the install.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";

const NAME = "synthesis-spicetify";
const WISP_PACKAGE = "@mercuryworkshop/wisp-js";
const WISP_VERSION = "0.5.3"; // pinned; bump deliberately
const DEFAULT_HOST = "127.0.0.1";
const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "::1"]);
const UNIT = `${NAME}-wisp.service`;
const LAUNCHD_LABEL = "io.github.kagamiomochi.synthesis-spicetify-wisp";
const TASK_NAME = "SynthesisSpicetifyWisp";
const FOLDER_NAME = "Synthesis";
const MARKER_FILE = ".synthesis-placeholders"; // keep in sync with src/placeholders/marker.js

const home = os.homedir();
const win = process.platform === "win32";
const dataDir = path.join(
  win ? (process.env.LOCALAPPDATA ?? path.join(home, "AppData", "Local")) : (process.env.XDG_DATA_HOME ?? path.join(home, ".local", "share")),
  NAME,
);
const installDir = path.join(dataDir, "wisp-js");
const packageDir = path.join(installDir, "node_modules", ...WISP_PACKAGE.split("/"));
const entry = path.join(packageDir, "src", "bin", "server_cli.mjs");

const die = (message) => {
  console.error(message);
  process.exit(1);
};

// Runs a program. With check=false, failures are ignored and the output is hidden.
function run(cmd, args, check = true) {
  if (check) console.log(`+ ${[cmd, ...args].join(" ")}`);
  const result = spawnSync(cmd, args, { stdio: check ? "inherit" : "ignore" });
  if (check && result.status !== 0) die(`Command failed: ${cmd}`);
  return result.status === 0;
}

const quiet = (cmd, args) => run(cmd, args, false);
const unlink = (file) => fs.rmSync(file, { force: true });

function installedVersion() {
  try {
    return JSON.parse(fs.readFileSync(path.join(packageDir, "package.json"), "utf8")).version;
  } catch {
    return null;
  }
}

function installWisp() {
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < 22 || (major === 22 && minor < 12)) die(`Node.js ${process.versions.node} is too old. Install Node.js 22.12 or newer.`);
  if (installedVersion() === WISP_VERSION && fs.existsSync(entry)) return;

  fs.mkdirSync(installDir, { recursive: true });
  // One command string so that npm(.cmd) also works on Windows. --ignore-scripts avoids a native build step.
  const command = `npm install --prefix "${installDir}" ${WISP_PACKAGE}@${WISP_VERSION} --ignore-scripts --no-audit --no-fund`;
  console.log(`+ ${command}`);
  if (spawnSync(command, { shell: true, stdio: "inherit" }).status !== 0) die("npm install failed. Is npm installed?");
  if (!fs.existsSync(entry)) die(`The Wisp server was not found in ${installDir} after npm install.`);
}

// ---------------------------------------------------------------------------
// Placeholder folder: created here so that the extension can learn its full path from the marker file
// ---------------------------------------------------------------------------

// The user's Music folder: the real one where the OS can tell (XDG user dirs on Linux, a possibly redirected
// folder on Windows), otherwise ~/Music.
function musicDir() {
  const fallback = path.join(home, "Music");
  const ask = (cmd, args) => {
    const result = spawnSync(cmd, args, { encoding: "utf8", timeout: 10000 });
    return result.status === 0 ? result.stdout.trim() : "";
  };
  let found = "";
  if (win) found = ask("powershell", ["-NoProfile", "-Command", "[Environment]::GetFolderPath('MyMusic')"]);
  else if (process.platform === "linux") found = ask("xdg-user-dir", ["MUSIC"]);
  // xdg-user-dir answers with $HOME itself when the Music directory is not configured
  return path.isAbsolute(found) && path.resolve(found) !== path.resolve(home) ? found : fallback;
}

function preparePlaceholderFolder(folderOption) {
  const folder = path.resolve(folderOption ?? path.join(musicDir(), FOLDER_NAME));
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, MARKER_FILE), `${JSON.stringify({ version: 1, path: folder }, null, 2)}\n`);
  console.log(`Placeholder folder: ${folder}`);
  console.log("In Spotify, choose this folder in the folder dialog of the extension; Spotify's own dialog is then not needed.");
}

// ---------------------------------------------------------------------------
// Linux: systemd user unit
// ---------------------------------------------------------------------------

const unitDir = path.join(process.env.XDG_CONFIG_HOME ?? path.join(home, ".config"), "systemd", "user");
const systemctl = (...args) => run("systemctl", ["--user", ...args]);
const systemctlQuiet = (...args) => quiet("systemctl", ["--user", ...args]);

// Quotes one word of an ExecStart= line.
const systemdQuote = (s) => `"${s.replace(/[\\"]/g, (c) => `\\${c}`).replace(/%/g, "%%").replace(/\$/g, "$$$$")}"`;

function removeUnits(names) {
  for (const name of names) {
    if (!fs.existsSync(path.join(unitDir, name))) continue;
    systemctlQuiet("disable", "--now", name);
    unlink(path.join(unitDir, name));
  }
  systemctlQuiet("daemon-reload");
}

function installLinux(command) {
  if (!quiet("systemctl", ["--version"])) {
    console.log(`systemd was not found. Start the server yourself, for example from your session's autostart:\n  ${command.join(" ")}`);
    return;
  }
  fs.mkdirSync(unitDir, { recursive: true });
  fs.writeFileSync(
    path.join(unitDir, UNIT),
    `[Unit]
Description=Wisp server for Synthesis Spicetify

[Service]
ExecStart=${command.map(systemdQuote).join(" ")}
Restart=on-failure

[Install]
WantedBy=default.target
`,
  );
  systemctl("daemon-reload");
  systemctl("enable", UNIT);
  systemctl("restart", UNIT); // also picks up new settings on a re-install
  console.log(`Logs: journalctl --user -u ${UNIT}`);
}

// ---------------------------------------------------------------------------
// macOS: LaunchAgent
// ---------------------------------------------------------------------------

const plistPath = path.join(home, "Library", "LaunchAgents", `${LAUNCHD_LABEL}.plist`);
const launchdTarget = () => `gui/${process.getuid()}/${LAUNCHD_LABEL}`;
const escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function installMacos(command) {
  const log = path.join(dataDir, "wisp.log");
  fs.mkdirSync(path.dirname(plistPath), { recursive: true });
  fs.writeFileSync(
    plistPath,
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${LAUNCHD_LABEL}</string>
  <key>ProgramArguments</key>
  <array>
${command.map((word) => `    <string>${escapeXml(word)}</string>`).join("\n")}
  </array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ProcessType</key><string>Background</string>
  <key>StandardOutPath</key><string>${escapeXml(log)}</string>
  <key>StandardErrorPath</key><string>${escapeXml(log)}</string>
</dict>
</plist>
`,
  );
  quiet("launchctl", ["bootout", launchdTarget()]); // replaces an older install, ignored when not loaded
  // bootout can return before the job is gone, and bootstrap then fails; retry briefly.
  for (let i = 0; i < 5; i++) {
    if (quiet("launchctl", ["bootstrap", `gui/${process.getuid()}`, plistPath])) return;
    sleep(500);
  }
  run("launchctl", ["bootstrap", `gui/${process.getuid()}`, plistPath]); // last try, with its error shown
  console.log(`Log: ${log}`);
}

// ---------------------------------------------------------------------------
// Windows: scheduled task that runs at login
// ---------------------------------------------------------------------------

function stopWindows() {
  quiet("schtasks", ["/End", "/TN", TASK_NAME]);
}

function installWindows(command) {
  stopWindows();
  const user = escapeXml(process.env.USERDOMAIN ? `${process.env.USERDOMAIN}\\${process.env.USERNAME}` : process.env.USERNAME);
  // conhost --headless runs the console program without any window. powershell -WindowStyle Hidden
  // is ignored when Windows Terminal is the default terminal app, which leaves a visible window.
  const winQuote = (s) => `"${s}"`; // Windows paths cannot contain double quotes
  const conhostArgs = `--headless ${command.map(winQuote).join(" ")}`;
  const xml = `<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <Triggers>
    <LogonTrigger><Enabled>true</Enabled><UserId>${user}</UserId></LogonTrigger>
  </Triggers>
  <Principals>
    <Principal id="Author">
      <UserId>${user}</UserId>
      <LogonType>InteractiveToken</LogonType>
      <RunLevel>LeastPrivilege</RunLevel>
    </Principal>
  </Principals>
  <Settings>
    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <StartWhenAvailable>true</StartWhenAvailable>
    <RestartOnFailure><Interval>PT1M</Interval><Count>3</Count></RestartOnFailure>
    <ExecutionTimeLimit>PT0S</ExecutionTimeLimit>
    <Hidden>true</Hidden>
    <Enabled>true</Enabled>
  </Settings>
  <Actions Context="Author">
    <Exec>
      <Command>conhost.exe</Command>
      <Arguments>${escapeXml(conhostArgs)}</Arguments>
    </Exec>
  </Actions>
</Task>
`;
  const xmlPath = path.join(os.tmpdir(), `${TASK_NAME}.xml`);
  // schtasks wants UTF-16 with a byte order mark.
  fs.writeFileSync(xmlPath, Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(xml, "utf16le")]));
  try {
    run("schtasks", ["/Create", "/TN", TASK_NAME, "/XML", xmlPath, "/F"]);
  } finally {
    unlink(xmlPath);
  }
  run("schtasks", ["/Run", "/TN", TASK_NAME]);
}

// ---------------------------------------------------------------------------

function install(port, folder, wispOnly, host) {
  installWisp();
  if (!wispOnly) preparePlaceholderFolder(folder);
  const command = [process.execPath, entry, "-H", host, "-P", String(port), "-L", "WARN"];
  if (process.platform === "darwin") installMacos(command);
  else if (win) installWindows(command);
  else if (process.platform === "linux") installLinux(command);
  else die(`Unsupported platform: ${process.platform}. Start the server yourself:\n  ${command.join(" ")}`);
  if (LOOPBACK_HOSTS.has(host)) {
    console.log(`Installed. The Wisp server starts at login and listens on ws://localhost:${port}/`);
  } else {
    console.log(`Installed. The Wisp server starts at login and listens on ${host}:${port} (reachable from other machines).`);
    console.log("Add its address to the Public Wisp proxies in the extension's settings. Spotify only allows plain ws:// to localhost,");
    console.log("so from another machine use wss:// (put a TLS reverse proxy in front of this port).");
    console.log("Warning: this server has no authentication. Open the port only to networks you trust (firewall / VPN).");
  }
  console.log("The Node.js path is recorded now, so run install again after moving or replacing Node.js.");
}

function uninstall() {
  if (process.platform === "darwin") {
    quiet("launchctl", ["bootout", launchdTarget()]);
    unlink(plistPath);
  } else if (win) {
    stopWindows();
    quiet("schtasks", ["/Delete", "/TN", TASK_NAME, "/F"]);
  } else if (process.platform === "linux") {
    removeUnits([UNIT]);
  }
  console.log("Removed the autostart entry and stopped the server.");
}

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    port: { type: "string", default: "6001" },
    folder: { type: "string" },
    host: { type: "string" },
    "wisp-only": { type: "boolean", default: false },
  },
});
const port = Number(values.port);
if (!Number.isInteger(port) || port < 1 || port > 65535) die(`Invalid port: ${values.port}`);

if (values["wisp-only"] && values.folder !== undefined) die("--folder cannot be used with --wisp-only (no placeholder folder is prepared).");

if (values.host !== undefined && !values["wisp-only"]) die("--host can only be used with --wisp-only (the placeholder folder needs the server on this machine).");
if (values.host !== undefined && !values.host.trim()) die("--host needs an address, for example 0.0.0.0.");

if (positionals[0] === "install") install(port, values.folder, values["wisp-only"], values.host?.trim() ?? DEFAULT_HOST);
else if (positionals[0] === "uninstall") uninstall();
else die("Usage: node setup.mjs install [--wisp-only [--host ADDRESS]] [--port 6001] [--folder PATH] | uninstall");
