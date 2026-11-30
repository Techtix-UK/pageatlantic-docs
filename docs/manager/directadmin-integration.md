# DirectAdmin integration

This page lists every way the plugin touches DirectAdmin, which parts are covered by the
official documentation (docs.directadmin.com, read November 2026), and what to check on each
server. No undocumented change is made to DirectAdmin and no skin file is modified.

## Plugin structure (documented)

| Item | Use | Source |
| --- | --- | --- |
| `plugin.conf` keys `name`, `version`, `author`, `active` | identity | developer/plugins/structure |
| `menu_admin`, `menu_reseller`, `menu_user` → `images/menu_*.json` | Evolution pluggable menus | developer/plugins/pluggable_menus |
| `admin/`, `reseller/`, `user/` with an executable `index.html` | the three interfaces | structure |
| Scripts run as the account that made the request | privilege model | structure |
| `*.raw` scripts print the full HTTP response | JSON progress, backup download, CSV export | developer/plugins/raw_mode |
| `QUERY_STRING` and `POST` environment variables, plus `USERNAME` | request data | customizing-workflow/writing-a-plugin |
| `hooks/admin_txt.html` etc. | classic menu links | structure |
| `images/*_icon.svg` | icons | structure |
| `hooks/user_create_post.sh`, `user_destroy_post.sh`, `user_modify_post.sh`, `user_suspend_post.sh`, `user_activate_post.sh` | keep facts current, clean up after deleted accounts | developer/hooks |
| `plugins_allow` / `plugins_deny` | package and account access | customizing-workflow#plugins |

**Check on each server:**

- **Extra Features placement.** The menu JSON uses the category name "Extra Features".
  Grouping by name is not documented; if Evolution shows a separate category, rename it in
  `images/menu_*.json`.
- **Lifecycle scripts.** `scripts/install.sh`, `update.sh` and `uninstall.sh` follow the
  usual plugin convention, but their names are not documented. If Plugin Manager does not
  run them, run `install.sh` by hand.

## The DirectAdmin API

| Call | When | How it is authenticated |
| --- | --- | --- |
| `CMD_API_DATABASES` (GET list; POST `action=create`, `name`, `user`, `passwd`, `passwd2`; POST `action=delete`, `select0`) | creating and removing databases the manager owns | the temporary, account-scoped login key from `da api-url --user=<account>` (documented under developer/api) |

That is the only API command used. Domains, sub-domains, PHP versions and SSL status come
from DirectAdmin's data files (below), so no undocumented read endpoint is needed.

`CMD_API_DATABASES` is a long-standing legacy endpoint, but it is **not on the current
documentation pages**. The worker therefore checks that it works for a real account (a
read-only list call) before automatic database creation is offered. The result is shown under
**Admin → Releases and cache**. If the check fails, customers use "existing database" mode
and nothing breaks.

No administrator password or long-lived login key is stored. `da api-url` issues a key that
expires after 24 hours; the worker asks for one for each account and keeps it in memory only.

## Data files read by the root worker

| File | Fields used |
| --- | --- |
| `data/users/<u>/user.conf` (documented) | `usertype`, `creator`, `package`, `email`, `suspended`, `quota`, `mysql`, `plugins_allow`, `plugins_deny` |
| `data/users/<u>/user.usage` | `quota`, `mysql` usage (shown as unknown if missing) |
| `data/users/<u>/domains.list` | the account's domains |
| `data/users/<u>/domains/<d>.subdomains` | sub-domain labels |
| `data/users/<u>/domains/<d>.conf` | `ssl`, `php1_select` |
| `data/users/<u>/domains/<d>.cert` | certificate expiry (parsed with OpenSSL) |
| `custombuild/options.conf` (documented) | `phpN_release`, `phpN_mode`, `webserver` |
| `data/admin/admin.list` (install only) | administrators to add to `pa-manager-admin` |

Every value is validated before use: domain syntax, label syntax and numeric limits. The
results are written to `/var/lib/pageatlantic-manager/facts/<account>.json`, which only that
account can read.

**PHP binary per domain.** The PHP slot (`php1_select`) maps to the release in
`phpN_release`, and the binary is taken from `/usr/local/phpXY/bin/php` (CustomBuild's
layout). The binary is run once with `-r` to confirm its version and extensions. The
system-wide PHP is used only for slot 1 when no versioned binary exists.

**Check on each server.** Compare the facts file for a test account with what DirectAdmin
shows, including PHP version, SSL and sub-domains:
`cat /var/lib/pageatlantic-manager/facts/<account>.json`.

## Document roots

Domains use `~/domains/<domain>/public_html`, and sub-domains use
`~/domains/<domain>/public_html/<sub>`. These are DirectAdmin's defaults. If `private_html`
is a separate directory rather than a link to `public_html`, HTTPS installs are refused with
an explanation. Custom document roots are not supported in 1.0.
