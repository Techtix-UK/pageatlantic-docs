# Release manifests, signing and the release server

The central PageAtlantic Release Manager is being developed separately. This page is the
contract it must meet. The same format is used for PageAtlantic CMS releases
(`pageatlantic-cms`) and for this plugin (`pageatlantic-directadmin`).

## Endpoints

| Purpose | Default (proposed, not yet live) |
| --- | --- |
| CMS stable | `https://updates.pageatlantic.com/cms/stable.json` |
| CMS beta | `https://updates.pageatlantic.com/cms/beta.json` |
| Plugin | `https://updates.pageatlantic.com/directadmin/stable.json` |
| CMS packages | `https://downloads.pageatlantic.com/cms/releases/pageatlantic-<v>.zip` |
| Plugin packages | `https://downloads.pageatlantic.com/directadmin/releases/pageatlantic-manager-<v>.tar.gz` |

Administrators can change all of these under **Admin → Settings**. HTTPS is required, and
package hosts must be on the "permitted download hosts" list.

## Manifest format

The authoritative specification is **signing contract v1** in the PageAtlantic Release
Manager repository (`docs/signing-contract.md`). In short:

- Each release carries a **statement** (product, version, channel, package size and SHA-256,
  compatibility, security flags) signed **offline by a root key** (`release_signature`), and a
  package signature (Ed25519 over the hex SHA-256, `signature`).
- The manifest itself (`sequence`, `metadata_expires_at`, rollout, `withdrawn`) is signed by
  an **online manifest key**. That key is trusted only through the `delegation` certificate,
  which a root key signs and which expires and is limited to listed products.
- The plugin takes the version, checksum, size and compatibility **from the root-signed
  statement only**. A stolen manifest key can withhold or pause releases, but cannot add or
  change one.
- `rollout` (`percentage`, `salt`, `paused`) is honoured with the installation ID:
  `int(sha256(salt:id)[0:8], 16) mod 100 < percentage`.
- `withdrawn` lists pulled versions, with the reason and replacement, which are shown to
  administrators.

Legacy manifests signed directly by a root key, with no `delegation`, are still accepted.
They come from `tools/release/manifest.php` and from self-hosted release servers.

## Client checks before anything is installed

1. `schema_version`, `product` and `channel` match.
2. The delegation certificate is signed by a trusted, active root key, has not expired and
   covers this product (or, for legacy manifests, the signing key itself is trusted).
3. `metadata_signature` verifies, and every release statement verifies with a root key that
   is active or retired (not revoked).
4. The manifest is fresh, not dated in the future, and not a replay.
5. Every version is valid semver, every package URL is HTTPS on a permitted host, and every
   release has a SHA-256 and signature.
6. The release is compatible: a newer version (no downgrades), `minimum_upgrade_version` at
   or below the installed version, `minimum_php` at or below the domain's PHP.
7. After download, the SHA-256 matches and the package signature verifies.
8. The package is extracted safely and contains the expected product files and version.

Packages in `/var/cache/pageatlantic-manager` are checked again before each use.

## Signing tool (offline release machine)

```bash
# once: create a key pair (keep the .secret file offline, e.g. on a hardware-backed machine)
php tools/release/manifest.php keygen ~/keys release-key-1

# per release
php tools/release/manifest.php release ~/keys/release-key-1.secret release-key-1 pageatlantic-cms 1.1.1 \
    pageatlantic-1.1.1.zip https://downloads.pageatlantic.com/cms/releases/pageatlantic-1.1.1.zip \
    --security --min-php=8.3 --min-upgrade=1.0.0 --changelog=https://docs.pageatlantic.com/releases/1.1.1 > 1.1.1.json

# publish: wrap the entries you want listed, with a new sequence number
jq -s . 1.1.1.json 1.1.0.json > entries.json
php tools/release/manifest.php manifest ~/keys/release-key-1.secret release-key-1 pageatlantic-cms stable 43 entries.json --ttl-days=14 > stable.json
```

The private key must never be stored on a hosting server.

## Key rotation and revocation

Trusted keys are in the plugin's `config/trusted-keys.json`, overridden by
`/etc/pageatlantic-manager/trusted-keys.json`. The `/etc` file is used only when it is owned
by root.

**Rotation:**

1. Generate `release-key-2`.
2. Ship a plugin update whose `config/trusted-keys.json` contains both keys. Ask providers to
   add the new key to `/etc/pageatlantic-manager/trusted-keys.json`.
3. Start signing with `release-key-2` once the new key is widely installed.
4. Later, mark `release-key-1` as `"status": "revoked"`.

**Automatic rotation.** The worker fetches `https://updates.pageatlantic.com/keys.json` (the
`release.trust_url` setting). If the trust document is newer than the last one applied and
carries a signature from a key that is *already* trusted and active, the worker applies it to
`/var/lib/pageatlantic-manager/trust.json` (root-owned). This lets keys be added, retired or
revoked without a plugin update. A new key can never vouch for itself.

**Emergency revocation** (key compromise):

1. Publish a plugin update and a security notice.
2. Ask providers to set the key's status to `"revoked"` in the `/etc` file immediately.
   Manifests and packages signed with a revoked key are refused at once.

Keys can be limited to products with `"products": ["pageatlantic-cms"]`.

## Running your own release server

Any static HTTPS host works. Publish `stable.json` (and optionally `beta.json`) and the
package files, then set the endpoints and permitted download hosts in the plugin settings.
Install your public key as above.
