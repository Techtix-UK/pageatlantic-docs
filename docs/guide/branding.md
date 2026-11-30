# Branding

PageAtlantic is a Techtix Global product and uses the **HostAtlantic brand system**
(colours, typeface and the Atlantic route mark). The source files and guidelines live in the
shared drive: *Techtix Marketing & Creative › 01 — Techtix Brand › Logos › 01 — Current Logo
Pack › 13 HostAtlantic*.

## Product lockup

The PageAtlantic lockup is the HostAtlantic route mark followed by the wordmark
**page**​**atlantic**: "page" in Manrope Medium 500 and "atlantic" in Manrope ExtraBold 800,
tracking −4%, matching how the HostAtlantic wordmark is set. It is rendered in HTML by
`PageAtlantic\Helpers\Brand::lockup()` so it stays sharp at any size, with PNG exports in
`public/assets/brand/` (`pageatlantic-logo-primary*.png`, `pageatlantic-logo-reversed*.png`) and
`logo.png` in the project root.

- **Primary** on white or light backgrounds; **reversed** on Deep Navy or Atlantic Blue.
- Use the bolder favicon drawing (`Brand::mark(..., small: true)`) at 64 px and below.
- Do not recolour, stretch, rotate or add effects to the mark, and never swap the red and green points.

## Colours

| Name | Hex | Use in PageAtlantic |
| --- | --- | --- |
| Atlantic Blue | `#002395` | Primary buttons, links, active tabs, focus |
| North Red | `#DE3831` | Errors and destructive actions, index numbers (sparingly) |
| South Green | `#007A4D` | Success states, completed steps |
| Signal Gold | `#FFB612` | Tiny accents only (notification dot); never text |
| Carbon | `#111111` | Body text and headings |
| Mist | `#F6F7FA` | Page background and light panels |
| Deep Navy | `#0A1128` | Sidebar, dark mode, website footer |
| Route Blue | `#4D6FE8` | Buttons and links in dark mode |

The Tailwind scales in `assets-src/tailwind.config.js` are built around these values
(`atlantic-700` = Atlantic Blue, `atlantic-400` = Route Blue, `navy-950` = Deep Navy,
`navy-50` = Mist, plus `north`, `south`, `signal`, `carbon` and `mist`).

## Typography

Manrope (SIL Open Font Licence) is self-hosted in `public/assets/fonts` and
`public/assets/admin/fonts`: ExtraBold 800 for headings (tracking −2%), Medium 500 for
everything else. Emails fall back to Arial, as the brand guidelines specify.

## Public websites

The administration interface always carries the PageAtlantic identity. Client websites do not:
the Atlantic theme only *defaults* to the brand palette and Manrope, and every value can be
changed under **Appearance → Global styles**. Client logos and favicons come from
**Settings → General**.
