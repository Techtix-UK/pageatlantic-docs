# Verifying a download

Every PageAtlantic release is signed offline with an Ed25519 key. PageAtlantic CMS and
PageAtlantic Manager verify this automatically, but you can check a download by hand.

## PageAtlantic public keys

| Key | Public key (base64) | Use |
| --- | --- | --- |
| `release-key-1` | `S9llA+ARAnCtd3RlF26cvZzKv9zyeQHW0+X3cLEuEfI=` | Signs releases |
| `release-key-2` | `dejm0s3rePjxMzC/rcw8LPGgrSGteImCfpfZYBx7bE8=` | Offline backup for key rotation |

The current list, with any rotations or revocations, is published and signed at
[updates.pageatlantic.com/keys.json](https://updates.pageatlantic.com/keys.json).

## Check a package

The release list for each channel is at, for example,
`https://updates.pageatlantic.com/cms/stable.json`. For the version you downloaded, take
the `sha256` and `signature` fields, then:

```bash
# 1. The checksum must match
shasum -a 256 pageatlantic-1.1.1.zip

# 2. The signature is Ed25519 over that lower-case hex checksum
php -r '
$pk  = base64_decode("S9llA+ARAnCtd3RlF26cvZzKv9zyeQHW0+X3cLEuEfI=");
$sig = base64_decode($argv[1]);
$sha = hash_file("sha256", $argv[2]);
echo sodium_crypto_sign_verify_detached($sig, $sha, $pk) ? "VALID\n" : "INVALID\n";
' "<signature from the manifest>" pageatlantic-1.1.1.zip
```

The full format — release statements, delegated manifest keys, rollouts and key
rotation — is described in the [signing contract](./signing-contract).
