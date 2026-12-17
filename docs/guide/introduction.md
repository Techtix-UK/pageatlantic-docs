# Introduction

PageAtlantic is a content management system for websites that live on ordinary PHP
hosting — the kind managed with DirectAdmin or cPanel. It gives editors a visual page
builder and gives hosting providers something they can install, update and back up safely
at scale.

## What you get

- **Pages and posts** with a block-based visual builder, reusable sections, revisions,
  scheduled publishing and SEO fields.
- **Content types** for your own kinds of content (services, team, projects, events), each
  with its own addresses, list page and fields. See [Content types](./content-types).
- **Plugins** that add blocks, dashboard screens, content types and more, installed from the
  dashboard. See [Plugins](/developers/plugins).
- **Forms** with spam protection and email notifications in your own branding.
- **Media library** with automatic image optimisation.
- **Users, roles and permissions**, two-factor authentication and an audit log.
- **SEO tools**: sitemap, redirects, structured data, robots.txt and llms.txt.
- **Themes and plugins** for developers, plus a command-line interface.
- **Signed updates**: every release is signed offline and verified by your site before it
  is applied, with an automatic backup first.

## Two ways to run it

| | Who it's for | Start here |
| --- | --- | --- |
| **PageAtlantic CMS on its own** | You have a hosting account and want a website | [Installation](./installation) |
| **PageAtlantic Manager** | You run a DirectAdmin server and want customers to install and maintain PageAtlantic themselves | [Manager introduction](/manager/introduction) |

## Requirements at a glance

- PHP 8.3 or newer with the common extensions (`pdo_mysql`, `mbstring`, `gd`, `curl`,
  `zip`, `sodium`, …)
- MySQL 8.0+ or MariaDB 10.6+
- Apache, LiteSpeed or nginx in front of Apache (for `.htaccess`)
- HTTPS (Let's Encrypt is fine)

See [Installation](./installation) for the full list.

## Getting help

- Check [Troubleshooting](./troubleshooting) first.
- Security issues: email **security@pageatlantic.com** — please don't post them publicly.
