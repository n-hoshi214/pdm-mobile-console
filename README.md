# PDM Mobile Console

<img src="docs/pmc-logo.svg" alt="PMC diamond logo" width="72">

A compact, mobile-first companion web UI for **Proxmox Datacenter Manager (PDM)**. It puts the resource selector, navigation and VM/LXC actions at the bottom of a phone screen, and retains a desktop administration layout.

## Screenshots

English mobile interface captured in demo mode. All displayed nodes, guests and task data are synthetic.

### Mobile (one-handed layout)

<img src="docs/screenshots/mobile.png" alt="Mobile dashboard with bottom navigation and action controls" width="320">

## Features
- PDM resource overview, nodes, VM/LXC, storage, PBS and task history
- 10-second automatic status refresh in monitoring views while visible; paused during editing, detail dialogs, native console and advanced actions. Data freshness follows PDM's collection/cache interval.
- Guest status, power operations, supported configuration changes, migration and snapshots
- Bottom navigation and action sheets for one-handed use, light/dark themes
- Native PDM consoles: PVE/PBS host shells, LXC terminals, VM noVNC and VM serial consoles
- English and Japanese interface; browser language is detected initially and the chosen language is saved locally
- Categorized API management: bulk guest actions and cross-remote migration, host power, PBS backup metadata, task logs, package updates, Ceph and SDN status, access/permission audit, PDM system status and views
- Existing PDM authentication, user-specific permissions and one-time server-side confirmation bound to the exact operation and parameters
- Full official PDM administration workspace inside PMC for functions not directly exposed by the companion UI

This is an independent companion, not an official Proxmox product. Open **Official PDM workspace** from Actions or Advanced actions for credential-sensitive functions such as user/ACL changes, passwords, remote registration, API tokens, certificate private-key upload, network configuration and other operations not directly exposed. That isolated iframe uses the official PDM UI and its own session; the companion does not forward credentials or implement a general-purpose HTTP proxy. Some native features may require opening the official interface in a separate tab, particularly browser authentication flows. It has been developed against PDM 1.2.1; compatibility with other versions requires validation.

## Language

Choose **English** or **日本語** from the Actions menu at the bottom on mobile, or the language selector in the desktop header. The choice is retained on this device. PDM-provided API descriptions and raw response data are displayed as provided.

## Native consoles (PMC)

The console opens the official PDM viewer inside a full-screen dialog, with an optional separate-tab view. It does not run arbitrary commands itself, proxy a raw shell API, or store SSH keys. PDM's own authentication and `Sys.Console` checks remain in effect. The native PDM UI requires its own sign-in. Tap **Sign in to PDM here** in the terminal dialog, authenticate in the embedded official PDM page, then tap **Return to terminal**. PMC does not read the embedded login form, passwords or native PDM cookies. A QEMU serial console requires a configured serial port; noVNC provides the graphical console.

Set `PDM_UI_URL` to a trusted HTTPS native PDM endpoint, preferably a separate same-site origin accessible only on your private management network. Configure a trusted reverse proxy that supports WebSockets and verifies the PDM upstream certificate. If you embed the viewer, keep the native viewer's frame policy restricted to the PMC origin. No credential is passed in the viewer URL. The application restricts iframe sources to the configured native PDM origin. The demo shows simulated console targets without opening any connection.

## Local development (no live PDM)

Python 3.11+ and Node.js for JS syntax checks. Runtime uses Python standard library and plain HTML/CSS/JS.

```sh
python3 demo.py --bind 127.0.0.1 --port 8080
# open http://127.0.0.1:8080
python3 -m unittest discover -s tests -v
node --check app.js
# Optional offline Chromium/Chrome mobile layout regression:
python3 tests/check_responsive.py
```

The demo intentionally uses synthetic data. It never contacts a PDM server. Do not enter real credentials into the demo. To exercise additional supported operations in the demo, supply PDM's installed API viewer data as a local, untracked file:

```sh
PDM_SCHEMA_FILE=/path/to/apidoc.js python3 demo.py
```

The small test fixture is synthetic. The production operation metadata is loaded at runtime from the installed official PDM API viewer, not from a bundled copy.

## Production layout

Browser -> trusted private HTTPS reverse proxy -> loopback HTTP console -> certificate-validated HTTPS to PDM API.

1. Install Python and ensure the PDM API viewer file (from the installed PDM docs package) is accessible. For remote deployment, obtain the API viewer from the exact PDM version and store outside Git.
2. Copy `deploy/console.env.example` to `/etc/pdm-mobile-console/console.env`, set the public-facing HTTPS origin, PDM DNS/port, trusted CA or pinned self-signed PDM public certificate, and optional native PDM UI URL. Verify certificates and hostnames against the PDM host. Never turn off TLS validation.
3. Place the tested Git release in a versioned directory, link `/opt/pdm-mobile-console/current` to the chosen release, adapt `deploy/pdm-mobile-console.service`, and start it with systemd. Keep the previous release for rollback.
4. Configure your trusted, private HTTPS reverse proxy to forward to the loopback listener (default 19080). Do not publish the management interface to the Internet. Use network/VPN access controls and PDM least-privilege accounts.
5. Verify health, login, actual resource listing, and unauthorized request rejection. Test mutations on a disposable guest only. Roll back by restoring the previous release symlink and restarting just this console service.

No PDM password, certificate private key, personal hostname, API token, or backup content belongs in Git. Login sessions are memory-only; PDM still enforces authorization. Two-factor authentication challenges currently require the official PDM UI. This early project requires security review before wider production use.

## License
MIT. See [LICENSE](LICENSE).
