# Signing contract — version 1

This is what PageAtlantic CMS, PageAtlantic Manager and `scripts/verify-release.php` verify.
All signatures are **Ed25519**, keys and signatures are **base64**, and "canonical JSON" means:
object keys sorted recursively (byte order), lists kept in order, encoded with PHP
`JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE` and no whitespace.

## Keys

| Role | Where | Signs |
| --- | --- | --- |
| **root** | Offline only (signing workstation / HSM) | Release statements, package hashes, delegation certificates, trust documents |
| **manifest** | Release server, encrypted with `APP_KEY` | Channel manifests only |

Clients ship with the root public key(s) built in (CMS: `config/update-keys.php`; Manager:
`config/trusted-keys.json` or `/etc/pageatlantic-manager/trusted-keys.json`). They never learn
a *root* key from the network except through a trust document signed by a root key they
already trust.

## Release statement

```json
{
  "type": "pageatlantic.release", "statement_version": 1,
  "product": "pageatlantic-cms", "version": "1.1.1", "channel": "stable",
  "title": "PageAtlantic 1.1.1", "release_date": "2026-12-01T09:00:00Z",
  "package": { "filename": "pageatlantic-1.1.1.zip", "format": "zip", "size": 2235653, "sha256": "…" },
  "compatibility": { "minimum_php": "8.3", "maximum_php": null, "minimum_upgrade_version": "1.0.0",
                     "minimum_updater_version": 1, "operating_systems": [], "minimum_directadmin": null, "maximum_directadmin": null },
  "database_migration": false,
  "security": { "security_release": true, "severity": "high", "title": "…", "advisory_url": "…", "affected_versions": "<1.1.1", "disclosed_at": "…" }
}
```

- `release_signature` = Ed25519(root, canonical(statement))
- `package_signature` = Ed25519(root, lower-case hex SHA-256). This is the scheme PageAtlantic
  CMS 1.x already verifies.

The server rebuilds the statement from the release it holds and refuses a signature unless
the uploaded statement matches it exactly. Editing any signed field supersedes the signature.

## Delegation certificate

```json
{ "type": "pageatlantic.delegation", "delegation_version": 1, "role": "manifest",
  "key_id": "manifest-2026-12", "public_key": "…", "products": ["pageatlantic-cms", "pageatlantic-directadmin"],
  "issued_by": "release-key-1", "issued_at": "…", "expires_at": "…", "signature": "…" }
```

`signature` = Ed25519(root `issued_by`, canonical(certificate without `signature`)).

## Channel manifest — `/<product>/<channel>.json`

```json
{
  "schema_version": 1, "type": "pageatlantic.manifest",
  "product": "pageatlantic-cms", "channel": "stable",
  "sequence": 57, "generated_at": "…", "metadata_expires_at": "…",
  "signing_key_id": "manifest-2026-12", "delegation": { …certificate… },
  "releases": [ { "version": "1.1.1", "package_url": "https://downloads…/cms/releases/pageatlantic-1.1.1.zip",
                  "package_size": 2235653, "sha256": "…", "signature": "…", "signing_key_id": "release-key-1",
                  "rollout": { "percentage": 25, "salt": "…", "paused": false } | null,
                  "statement": { … }, "release_signature": "…", …display copies of statement fields… } ],
  "withdrawn": [ { "version": "1.1.0", "withdrawn_at": "…", "reason": "…", "replacement_version": "1.1.1" } ],
  "version": "1.1.1", "package_url": "…", "sha256": "…", "signature": "…", "requires_php": "8.3",
  "metadata_signature": "…"
}
```

`metadata_signature` = Ed25519(manifest key, canonical(document without `metadata_signature`)).
The flat `version`/`package_url`/`sha256`/`signature` fields repeat the newest fully-rolled-out
release, so CMS 1.0/1.1 updaters keep working.

### What a client must check

1. `product`, `channel` and `schema_version` match.
2. The delegation's `type`, `role` and `products` are right, it hasn't expired, and it is signed
   by an **active** trusted root key. `key_id` equals `signing_key_id`.
3. `metadata_signature` verifies with the delegated key.
4. `generated_at` is not in the future (5 min skew), `metadata_expires_at` has not passed.
5. `sequence` ≥ the highest accepted. Equal sequence with a different digest is a replay.
6. For every release, `release_signature` verifies over `statement` with an active or
   **retired** (not revoked) root key allowed for the product. Take security-relevant fields
   (version, sha256, size, compatibility, security) **from the statement only**.
7. After download: size and SHA-256 equal the statement, and `signature` verifies over the hex
   hash.

A manifest key can therefore withhold, roll out, pause or withdraw releases, but it cannot
introduce or alter one.

## Rollout bucket

`bucket = int(hex(sha256(salt + ":" + lower(installation_id)))[0:8], 16) mod 100`. A release
is offered when `bucket < percentage` and not `paused`. Clients without an installation ID
are not offered partial rollouts.

## Trust document — `/keys.json`

```json
{ "type": "pageatlantic.trust", "trust_version": 1, "sequence": 3, "issued_at": "…",
  "keys": [ { "id": "release-key-1", "role": "root", "algorithm": "ed25519", "public_key": "…",
              "status": "active" | "retired" | "revoked", "products": […], "expires_at": null } ],
  "signatures": [ { "key_id": "release-key-1", "signature": "…" } ] }
```

Each signature = Ed25519(key, canonical(document without `signatures`)). Clients apply a
document only if its `sequence` is higher than the last one applied and at least one signature
comes from a key they **currently** trust as active. A new key can't vouch for itself.
`retired` keeps old releases valid but signs nothing new. `revoked` invalidates everything the
key signed.
