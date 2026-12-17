import { defineConfig } from 'vitepress';

export default defineConfig({
  lang: 'en-GB',
  title: 'PageAtlantic',
  description: 'Documentation for PageAtlantic CMS and PageAtlantic Manager for DirectAdmin. By Techtix Global.',
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon-180.png' }],
    ['link', { rel: 'preload', href: '/fonts/Manrope-latin.woff2', as: 'font', type: 'font/woff2', crossorigin: '' }],
    ['meta', { name: 'theme-color', content: '#0A1128' }],
    ['meta', { property: 'og:title', content: 'PageAtlantic documentation' }],
    ['meta', { property: 'og:description', content: 'Install, run and extend PageAtlantic CMS, and manage it across a DirectAdmin server.' }],
  ],
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'PageAtlantic',
    nav: [
      { text: 'Guide', link: '/guide/introduction' },
      { text: 'Install', link: '/guide/installation' },
      { text: 'DirectAdmin', link: '/manager/introduction' },
      { text: 'Developers', link: '/developers/theme-development' },
      { text: 'Releases', link: '/releases/signing-contract' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: 'Getting started',
          items: [
            { text: 'Introduction', link: '/guide/introduction' },
            { text: 'Installation', link: '/guide/installation' },
            { text: 'Configuration', link: '/guide/configuration' },
            { text: 'Going to production', link: '/guide/production' },
            { text: "What's new", link: '/guide/whats-new' },
          ],
        },
        {
          text: 'Hosting',
          items: [
            { text: 'DirectAdmin', link: '/guide/deployment-directadmin' },
            { text: 'cPanel', link: '/guide/deployment-cpanel' },
            { text: 'Apache & other servers', link: '/guide/apache-and-servers' },
            { text: 'Scheduled tasks (cron)', link: '/guide/cron' },
            { text: 'Email', link: '/guide/email' },
            { text: 'Performance', link: '/guide/performance' },
          ],
        },
        {
          text: 'Running your site',
          items: [
            { text: 'Users & permissions', link: '/guide/permissions' },
            { text: 'Branding', link: '/guide/branding' },
            { text: 'Content types', link: '/guide/content-types' },
            { text: 'Custom fields', link: '/guide/custom-fields' },
            { text: 'Plugins', link: '/developers/plugins' },
            { text: 'SEO, sitemap & crawlers', link: '/guide/seo' },
            { text: 'Moving content between sites', link: '/guide/import-export' },
            { text: 'Backups', link: '/guide/backups' },
            { text: 'Updates', link: '/guide/updates' },
            { text: 'Migrating from WordPress', link: '/guide/wordpress-migration' },
          ],
        },
        {
          text: 'Reference',
          items: [
            { text: 'Security', link: '/guide/security' },
            { text: 'Troubleshooting', link: '/guide/troubleshooting' },
          ],
        },
      ],
      '/manager/': [
        {
          text: 'PageAtlantic Manager',
          items: [
            { text: 'Introduction', link: '/manager/introduction' },
            { text: 'Installation', link: '/manager/installation' },
            { text: 'DirectAdmin integration', link: '/manager/directadmin-integration' },
            { text: 'Operations', link: '/manager/operations' },
            { text: 'Updating & uninstalling', link: '/manager/uninstalling' },
          ],
        },
        {
          text: 'Reference',
          items: [
            { text: 'Security model', link: '/manager/security' },
            { text: 'Release manifests', link: '/manager/release-manifest' },
            { text: 'Test plan', link: '/manager/testing' },
          ],
        },
      ],
      '/developers/': [
        {
          text: 'Developers',
          items: [
            { text: 'Theme development', link: '/developers/theme-development' },
            { text: 'Block development', link: '/developers/block-development' },
            { text: 'Plugins', link: '/developers/plugins' },
            { text: 'Hooks & extensions', link: '/developers/extensions' },
            { text: 'Command line', link: '/developers/manager-cli' },
            { text: 'Testing', link: '/developers/testing' },
          ],
        },
      ],
      '/releases/': [
        {
          text: 'Releases',
          items: [
            { text: 'Signing contract', link: '/releases/signing-contract' },
            { text: 'Verifying a download', link: '/releases/verifying' },
          ],
        },
      ],
    },
    search: { provider: 'local' },
    outline: { level: [2, 3] },
    footer: {
      message: 'PageAtlantic is built by Techtix Global and hosted by HostAtlantic.',
      copyright: '© Techtix Global',
    },
  },
});
