# PageAtlantic Manager

PageAtlantic Manager is a DirectAdmin plugin that lets hosting customers install and
look after PageAtlantic websites from their control panel, and gives server administrators
a single view of every installation on the server.

## For customers

- **One-click install** on any domain or sub-domain, with a dedicated database created
  automatically.
- **Updates** — automatic security updates or one-click updates, always with a backup
  first and an automatic rollback if anything fails.
- **Backups and restores**, **cloning** to a staging site, and **health checks**.
- **One-click sign-in** to the PageAtlantic admin.

## For administrators and resellers

- A server-wide **inventory** of every PageAtlantic installation, version and health
  state, with bulk updates.
- **Policies** for automatic updates and backups per package or reseller.
- A verified **package cache**, so installs don't download the same release repeatedly.
- **Signed releases only**: the plugin refuses any package whose Ed25519 signature or
  checksum doesn't verify against the PageAtlantic keys.

## How it works

Every page runs as the signed-in DirectAdmin account. Anything that needs root — reading
account details, creating databases, caching packages — is handed to a small root
worker started by cron, which re-checks permissions against DirectAdmin's own data.
Website files are always written as the website's own account.

Next: [Installation](./installation).
