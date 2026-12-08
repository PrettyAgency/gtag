# GT Ag Services website

One-page static website for GT Ag Services (gtag.com.au), agronomy advice and farm inputs in Tolga, Atherton Tablelands QLD.

Plain HTML, CSS and JavaScript. No build step, no framework, no ASP.NET. Ready for IIS 10.

## Structure

```
index.html              The page (meta tags, Open Graph, LocalBusiness JSON-LD)
404.html                Branded not-found page (wired up in web.config)
web.config              IIS: compression, caching, MIME types, security headers, 404
robots.txt              Allows all, points to the sitemap
sitemap.xml             Home page with image entries
site.webmanifest        Icons and theme colour
favicon.ico
assets/css/styles.css   All styles
assets/js/main.js       Scroll journey, menu, form validation (no dependencies)
assets/img/             WebP photos (800w and 1296w), paddock layers, logos, icons, OG image
```

## GitHub Pages preview

The repo is published at https://prettyagency.github.io/gtag/ (Pages source: `main`, root). All asset paths are relative, so the same files work in that `/gtag/` subfolder and at the root of the IIS site. `.nojekyll` tells Pages to serve the files as-is.

On the preview, the canonical URL and the social share image still point at https://www.gtag.com.au/, so search engines treat the live domain as the real site and the share image appears once the site is live there.

## Deploying to IIS

1. Create (or point) the IIS site at a folder containing everything in this repo.
2. Set the application pool to **No Managed Code**.
3. Make sure the server has the **Static Content Compression** role feature installed (Server Manager > Web Server > Performance).
4. HTTPS and the www redirect: if Cloudflare already handles "Always Use HTTPS" and the bare domain redirect, nothing else is needed. If not, install the IIS URL Rewrite module and uncomment the `<rewrite>` block in `web.config`. Uncommenting it without the module installed gives a 500.19 error.
5. Once HTTPS is confirmed on both hostnames, uncomment the `Strict-Transport-Security` header in `web.config`.

Deploying is a file copy. Changing `web.config` reloads only this site's configuration; no `iisreset` or app pool recycle is needed.

`web.config` also blocks `.git`, `.md` and other repo files, so copying the whole repository into the web root is safe.

### Caching

HTML, robots.txt and sitemap.xml cache for 5 minutes. Everything under `/assets/` caches for a year (`immutable`). When you change a CSS, JS or image file, bump its `?v=` number in `index.html` (for example `styles.css?v=2`) so browsers fetch the new copy.

## The enquiry form

The form validates in the browser, then sends in one of two ways:

- **Needed before launch:** set `data-endpoint` on `<form id="enquiry">` to any URL that accepts a `POST` of `multipart/form-data` and returns a 2xx status, for example a form service (Formspree, Basin, Web3Forms) or a small handler on the server. The visitor then sees the success state in the page, or an error message with the phone number if sending fails.
- **While `data-endpoint` is empty**, a valid enquiry shows the "did not send, please call 07 4095 5570" message. There is deliberately no email fallback: no email address is published anywhere on the site, to keep it away from spam harvesters.

Fields posted: `name`, `farm`, `email`, `phone`, `topic`, `message`, plus a hidden `website` honeypot field that should be empty (bots fill it in; the script drops those).

If the endpoint is on another domain, its origin is already allowed by `connect-src 'self' https:` in the Content-Security-Policy.

## Content to confirm before launch

- **Address:** most listings give 8 Albrecht Street, **Tolga QLD 4882**; the NRI directory says Atherton 4883. The site, JSON-LD and map links use Tolga 4882.
- **Photos:** the four field photos came from the existing gtag.com.au banner slider and are captioned "Photo: GT Ag Services".
- **Weather link:** points to the Bureau of Meteorology Atherton forecast.

## After launch

- Submit `https://www.gtag.com.au/sitemap.xml` in Google Search Console.
- Make sure the Google Business Profile uses the same name, address and phone number as the site (NAP consistency).
- Validate the structured data at https://search.google.com/test/rich-results.

## Accessibility and motion

The scroll journey switches off for visitors with "reduce motion" turned on, on very short or very tall screens, and when JavaScript is off; they get a static hero instead. All controls are real links and buttons, the menu closes on Escape, and form errors are announced and focus the first problem field.
