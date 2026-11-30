# Installing PageAtlantic Manager

## Requirements

See the README. Check that `/usr/local/bin/php` (the PHP that DirectAdmin uses for plugins) is
8.3 or newer:

```bash
/usr/local/bin/php -v
/usr/local/bin/php -m | grep -E 'sodium|curl|zip|posix|phar|mbstring|openssl|json'
```

If it is older, set `php1_release=8.3` (or newer) in CustomBuild and rebuild PHP
(`da build set php1_release 8.3 && da build php`). This does not change any customer's
per-domain PHP version.

## Debian 13 server preparation

DirectAdmin's installer already provides cron, util-linux (`runuser`) and CustomBuild PHP.
Nothing else is needed. The plugin does not install packages and does not restart services.

## Option A — DirectAdmin Plugin Manager (recommended)

1. Build or download `pageatlantic-manager-1.0.0.tar.gz` and check its SHA-256 against the
   value published with the release.
2. In DirectAdmin go to **Admin Level → Plugin Manager → Add Plugin** and upload the archive
   (or give its HTTPS URL).
3. Click **Install**. Plugin Manager extracts the files to
   `/usr/local/directadmin/plugins/pageatlantic/` and runs `scripts/install.sh`.
4. Install the PageAtlantic release signing key (see below), then open
   **PageAtlantic Manager** at Admin Level.

`plugin.conf` deliberately has no `update_url`. Plugin Manager cannot check Ed25519
signatures, so plugin updates go through the signed updater on the
**Releases and cache** page. See [uninstalling.md](uninstalling.md#updating-the-plugin).

## Option B — manual installation as root

```bash
mkdir -p /usr/local/directadmin/plugins/pageatlantic
tar -xzf pageatlantic-manager-1.0.0.tar.gz -C /usr/local/directadmin/plugins/pageatlantic
bash /usr/local/directadmin/plugins/pageatlantic/scripts/install.sh
```

Then make sure `active=yes` and `installed=yes` are set in `plugin.conf`. They are already set
in the archive.

## What `install.sh` does

1. Checks that DirectAdmin exists and that the script is running as root.
2. Checks the PHP version and extensions.
3. Checks for `runuser` and cron.
4. Sets plugin files to `diradmin:diradmin`: directories 755, files 644, entry scripts 755.
5. Creates the `pa-manager-admin` group and adds the accounts in
   `/usr/local/directadmin/data/admin/admin.list` to it.
6. Creates these directories and files:
   - `/etc/pageatlantic-manager` (2770 root:pa-manager-admin), with `config.json` (660)
     and `trusted-keys.json` (644, root only).
   - `/var/lib/pageatlantic-manager`, with `facts`, `spool` and `results` (711), `ledger`
     and `plugin-backups` (700), and `logs` (770, group admins).
   - `/var/cache/pageatlantic-manager` (755, root only).
7. Writes `/etc/cron.d/pageatlantic-manager`, which runs the worker every minute as root.
8. Menus come from `plugin.conf` (`menu_admin`, `menu_reseller`, `menu_user` → `images/menu_*.json`)
   and `hooks/*_txt.html`. Nothing else is registered.
9. Reads account details, checks the DirectAdmin database API and runs `scripts/health.sh`.

Run `bash scripts/health.sh` at any time to repeat the checks.

New DirectAdmin administrators must be added to the group:
`usermod -aG pa-manager-admin <name>`. You can also re-run `install.sh --upgrade`.

## Installing the release signing key

Installs and updates are blocked until at least one trusted key exists. Add the PageAtlantic
production public key to `/etc/pageatlantic-manager/trusted-keys.json` (root only, 644):

```json
{
  "keys": [
    { "id": "release-key-1", "public_key": "BASE64-ED25519-PUBLIC-KEY", "status": "active",
      "products": ["pageatlantic-cms", "pageatlantic-directadmin"] }
  ]
}
```

Keys are only trusted when this file is owned by root. Administrators can edit `config.json`
from the interface but cannot add keys. Rotation and revocation are covered in
[release-manifest.md](release-manifest.md).

## Release endpoints

The defaults are the proposed PageAtlantic service addresses:

- `https://updates.pageatlantic.com/cms/stable.json`
- `https://updates.pageatlantic.com/cms/beta.json`
- `https://updates.pageatlantic.com/directadmin/stable.json`
- downloads from `downloads.pageatlantic.com`

They are not live yet. Until they are, or if you run your own release server, set the
addresses under **Admin → Settings**. Endpoints must use HTTPS, and packages from any host
not on the list are rejected.

## Hosting package permissions

PageAtlantic Manager uses DirectAdmin's own plugin access controls:

- **Packages:** Plugin Manager's per-package enable/disable, which writes `plugins_allow` /
  `plugins_deny` into the package.
- **Individual accounts:** `plugins_allow` / `plugins_deny` in the account's `user.conf`,
  for example `plugins_deny=pageatlantic`.
- **Resellers:** the same keys on the reseller account and the packages they create.

When the plugin is disabled for an account, DirectAdmin hides it and the worker stops that
account's scheduled tasks. The account's websites keep running.

## Verification on a new server

Before enabling the plugin for customers, test on a staging DirectAdmin server with two
unrelated user accounts, one reseller and one admin. See [testing.md](testing.md) for the full
plan. At minimum:

1. Run `bash scripts/health.sh`; everything should be ok, with warnings understood.
2. Check that **Admin → Releases and cache → DirectAdmin integration** shows the database API
   as *Working*. This calls `CMD_API_DATABASES` as a real account through `da api-url --user=`.
3. Check that the menu appears under Extra Features at all three levels.
4. Check that a user plugin page runs as the user: the user's
   `~/.pageatlantic-manager/csrf.key` must be owned by that user.
5. Install, update, back up, restore, clone and uninstall a test website.
6. Try the cross-account tests in [testing.md](testing.md#security-tests).
