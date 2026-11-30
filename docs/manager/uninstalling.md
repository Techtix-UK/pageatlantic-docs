# Updating and removing the plugin

## Updating the plugin

**Admin → Releases and cache** shows a newer signed version when the manager channel offers
one. To install it, tick the approval box and click **Update**. The root worker then:

1. verifies the manifest and the package (signature and SHA-256), refuses downgrades and
   checks PHP compatibility;
2. archives the current plugin to `/var/lib/pageatlantic-manager/plugin-backups/`;
3. extracts the new version safely and swaps it in;
4. runs `scripts/install.sh --upgrade`;
5. restores the previous version automatically if that check fails.

Configuration (`/etc/pageatlantic-manager`), state (`/var/lib/pageatlantic-manager`), the
package cache, customers' registries, logs and website backups are outside the plugin
directory and are not touched.

Updating the plugin never updates any website.

**Manual recovery:**

```bash
cd /usr/local/directadmin/plugins
mv pageatlantic pageatlantic.broken
mkdir pageatlantic
tar -xzf /var/lib/pageatlantic-manager/plugin-backups/pageatlantic-<old>-<time>.tar.gz -C pageatlantic
bash pageatlantic/scripts/install.sh --upgrade
```

If you upload a newer archive through DirectAdmin's Plugin Manager instead, it runs
`scripts/update.sh`. Check the archive's published SHA-256 first, because Plugin Manager
does not verify signatures.

## Removing the plugin

Use **Plugin Manager → Uninstall**, or as root run `bash scripts/uninstall.sh` and then
delete the plugin directory. Removal:

- deletes `/etc/cron.d/pageatlantic-manager` and the package cache;
- lets DirectAdmin remove the plugin files and menus;
- **keeps** every website, database, database user, website backup and customer registry
  (`~/.pageatlantic-manager`), plus `/etc/pageatlantic-manager` and
  `/var/lib/pageatlantic-manager`.

Websites keep working: they do not depend on the plugin. Reinstalling the plugin picks up the
retained data.

## Removing retained data

Only do this if you will not reinstall the plugin. Run as root:

```bash
rm -rf /etc/pageatlantic-manager /var/lib/pageatlantic-manager /var/cache/pageatlantic-manager
groupdel pa-manager-admin
# Per account (contains each customer's registry, job history, logs and any backups they kept
# after uninstalling a website — tell customers first, or archive these directories):
#   rm -rf /home/<account>/.pageatlantic-manager
```

Databases the manager created belong to the customers' DirectAdmin accounts and stay there.
