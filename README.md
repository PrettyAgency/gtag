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

Enquiries are sent with [FormSubmit](https://formsubmit.co) (free, no account) to **operation@gtag.com.au**, with a copy (`_cc`) to **admin@gtag.com.au**. The email arrives as a table, with the subject "Website enquiry: <topic> - <name>", and replying goes straight to the visitor's email address.

**One-time activation (do this once, on the live domain or the preview):**

1. Submit a test enquiry through the form. The site shows "did not send" this first time; that is expected.
2. FormSubmit emails an activation link to operation@gtag.com.au. Click it.
3. The confirmation email includes a random-looking alias for the address. Replace `operation@gtag.com.au` in `data-endpoint` with that alias (`https://formsubmit.co/ajax/<alias>`), so the operations address no longer appears in the page source.
4. Send another test enquiry and check that it reaches both inboxes.

FormSubmit ties activation to the website domain, so if the first activation was done on the GitHub Pages preview, it may ask again once the site is live on www.gtag.com.au.

`admin@gtag.com.au` stays in a hidden `_cc` field, so it can be seen in the page source. To keep it out completely, remove the `_cc` field and forward operation@ to admin@ in the mail system instead.

If sending fails (or before activation), the visitor sees "Sorry, that did not send" with the phone number. There is no `mailto` fallback and no email address shown on the page.

The form posts as `multipart/form-data` and accepts any endpoint that returns 2xx, so FormSubmit can be swapped for another service or a server handler by changing `data-endpoint`.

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
