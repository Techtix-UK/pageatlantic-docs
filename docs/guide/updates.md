# Updates and release signing

## How updates work

PageAtlantic updates are ZIP packages signed with an Ed25519 key. A site verifies the
package's SHA-256 checksum and signature against the PageAtlantic keys built into
`config/updates.php` (plus `UPDATE_PUBLIC_KEY`, if set) before changing anything.

**Manual updates:** official packages (1.2.0 and later) carry their signature inside the ZIP
(in the archive comment), so on **Updates → Install a signed package manually** you only upload
the ZIP. Older packages still need their separate `.sig` file.

Workflow (**Updates** page, or automatically when an update service is configured):

1. Check for updates (`UPDATE_ENDPOINT`, HTTPS only) and show version, date and changelog.
2. Validate PHP version, file permissions and disk space.
3. Download the package (SSRF-protected, size-limited).
4. Verify checksum and signature.
5. Create a full pre-update backup.
6. Enter maintenance mode.
7. Extract and validate the package in `storage/temporary`.
8. Replace application code only (`app`, `vendor`, `admin`, `resources`, `routes`, `database`,
   `public/index.php`, `public/assets/admin`, core CSS/JS, docs…). **Never touched:** `.env`,
   `storage/` (uploads, backups, logs), `themes/`, `extensions/`, `config/extensions.php`.
9. Run database migrations and re-sync permissions.
10. Verify the installed version.
11. Exit maintenance mode and record the result in the update history.

If any step after file replacement fails, the previous files are moved back and maintenance
mode is lifted. The pre-update backup remains available for database recovery.

If the official update service does not exist yet, leave `UPDATE_ENDPOINT` empty — the
Updates page says update checking is not configured. Signed packages can still be installed
manually when `UPDATE_PUBLIC_KEY` is set.

### Update endpoint response

```json
{
  "version": "1.1.0",
  "release_date": "2027-02-01",
  "changelog": "…",
  "requires_php": "8.3.0",
  "package_url": "https://updates.example.com/pageatlantic-1.1.0.zip",
  "sha256": "<hex>",
  "signature": "<base64 Ed25519 signature of the sha256 hex string>"
}
```

## Producing a release (vendor)

On a development machine with Composer and Node.js:

```bash
cd assets-src && npm ci && npm run build && cd ..
# bump 'version' in config/app.php, then:
php scripts/console.php release:keygen ~/keys          # once; keep the secret key offline
php scripts/console.php release:build dist             # composer install --no-dev into a clean copy
php scripts/console.php release:sign dist/pageatlantic-1.2.0.zip ~/PageAtlantic-Signing/release-key-1.secret release-key-1
php scripts/console.php release:verify dist/pageatlantic-1.1.0.zip dist/pageatlantic-1.1.0.zip.sig <public-key>
```

`release:sign` first embeds the signature in the ZIP (signing the package with an empty archive
comment, so the ZIP stays valid for every tool), then writes `<zip>.sig` over the final file (for
sites older than 1.2.0) and `<zip>.json`. Sign before uploading the package to the Release
Manager, because embedding changes the file's checksum.

Themes and plugins are not part of core updates. To update a theme, go to **Appearance →
Themes**, click **Add a theme**, choose its ZIP and tick **Overwrite the installed theme**. To
update a plugin, go to **Plugins**, click **Add a plugin**, choose its ZIP and tick **Replace the
installed copy**.

## Recovering from a failed update

1. If the site shows the maintenance page, run `php scripts/console.php maintenance:off` or
   delete `storage/maintenance.lock`.
2. Previous application files are kept in `storage/temporary/update-rollback-<date>/` — copy
   them back if needed.
3. Restore the `Before update to …` backup under **Tools → Backups**.
