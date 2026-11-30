# Apache, LiteSpeed and nginx

## Apache / LiteSpeed

`public/.htaccess` routes every request that is not a real file to `public/index.php`, disables
directory listings and prevents script execution. Requirements: `mod_rewrite` and
`AllowOverride All` (or at least `FileInfo Options Indexes Limit`) for the document root.

Recommended virtual host:

```apache
<VirtualHost *:443>
    ServerName www.example.com
    DocumentRoot /var/www/pageatlantic/public
    <Directory /var/www/pageatlantic/public>
        AllowOverride All
        Require all granted
    </Directory>
    # Defence in depth even though storage/ is outside the document root:
    <Directory /var/www/pageatlantic/storage>
        Require all denied
    </Directory>
</VirtualHost>
```

## nginx (VPS)

```nginx
server {
    listen 443 ssl http2;
    server_name www.example.com;
    root /var/www/pageatlantic/public;
    index index.php;
    client_max_body_size 64m;

    location / { try_files $uri /index.php$is_args$args; }
    location ~ ^/index\.php$ {
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $document_root/index.php;
        fastcgi_pass unix:/run/php/php8.3-fpm.sock;
    }
    location ~ \.php$ { return 404; }
    location ~ /\. { deny all; }
}
```

## Uploads and limits

Set `upload_max_filesize` and `post_max_size` (e.g. 64M) in PHP; PageAtlantic's own limit is
under **Settings → Publishing**. `memory_limit` of 256M is recommended for image processing.

## Subdirectory installs

PageAtlantic works in a subdirectory (e.g. `https://example.com/site/`). Set `APP_URL` to the
full address including the subdirectory; generated links, cookies and redirects follow it.
