::: v-pre
# Email (SMTP)

PageAtlantic sends all email through SMTP using PHPMailer — password resets, invitations,
security alerts, form notifications and customer acknowledgements.

Configure under **Settings → Email**:

| Field | Typical value |
| --- | --- |
| Hostname | `mail.example.com` (DirectAdmin/cPanel mailbox) or your provider's SMTP host |
| Port / encryption | 587 + STARTTLS, or 465 + SSL/TLS |
| Username / password | Mailbox address and password (stored encrypted, never displayed or logged) |
| Sender email | An address on your own domain (required for deliverability) |
| Reply-to | Optional |

## Email design

Form notifications, replies to visitors, password resets and invitations use your branding.
Under **Settings → Email → Email design**:

- **Logo**: shown at the top of every email; without one, the website name is shown. By default
  the website logo (Settings → General) is used. Email apps such as Gmail and Outlook do not
  display SVG or WebP images, so if your logo is in one of those formats, upload a PNG or JPG
  (about 400 px wide) as the **email logo**.
- **Colours**: use the website's colours from Appearance → Global styles, or choose an accent
  (top bar and links), button, button text and background colour for emails only.

Use **Preview** to see the design with your current settings before sending anything.

## Testing

Use **Send test email** to confirm delivery. Failures are logged to `storage/logs/mail-*.log`
without credentials.

Deliverability tips: publish SPF, DKIM and DMARC DNS records for the sending domain (your
control panel can generate SPF/DKIM). Transactional providers (Postmark, Mailgun, SES,
Brevo…) work with the same settings.

Form notification templates support `{{form_name}}`, `{{submission_id}}`, `{{submitted_at}}`,
`{{website_name}}` and `{{field.<name>}}`. Values are escaped automatically.
:::
