# PDM Mobile Console

A compact, mobile-first companion web UI for **Proxmox Datacenter Manager (PDM)**. It puts the resource selector, navigation and VM/LXC actions at the bottom of a phone screen, and retains a desktop administration layout.

## Screenshots

English mobile interface captured in demo mode. All displayed nodes, guests and task data are synthetic.

### Mobile (one-handed layout)

<img src="docs/screenshots/mobile.png" alt="Mobile dashboard with bottom navigation and action controls" width="320">

## Features
- PDM resource overview, nodes, VM/LXC, storage, PBS and task history
- Guest status, power operations, supported configuration changes, migration and snapshots
- Bottom navigation and action sheets for one-handed use, light/dark themes
- English and Japanese interface; browser language is detected initially and the chosen language is saved locally
- Existing PDM authentication, user-specific permissions and server-side operation confirmation

This is an independent companion, not an official Proxmox product. The existing PDM interface remains available for functions this console does not expose (including authentication administration, shell and console). It has been developed against PDM 1.2.1; compatibility with other versions requires validation.

## Language

Choose **English** or **日本語** from the Actions menu at the bottom on mobile, or the language selector in the desktop header. The choice is retained on this device. PDM-provided API descriptions and raw response data are displayed as provided.

## Local development (no live PDM)

Python 3.11+ and Node.js for JS syntax checks. Runtime uses Python standard library and plain HTML/CSS/JS.

```sh
python3 demo.py --bind 127.0.0.1 --port 8080
# open http://127.0.0.1:8080
python3 -m unittest discover -s tests -v
node --check app.js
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
