# SEO setup for nsure.tech

The site already has titles, descriptions, canonical URLs, structured data,
`sitemap.xml`, `robots.txt`, share images and a 404 page. These steps need
your own Google accounts and have to be done by you.

## 1. Put the site live
Deploy this branch to https://nsure.tech. Check that these open:
- https://nsure.tech/sitemap.xml
- https://nsure.tech/robots.txt
- https://nsure.tech/gps-vehicle-tracking-sri-lanka/
- https://nsure.tech/some-page-that-does-not-exist (should show the Nsure 404 page)

## 2. Google Search Console
1. Go to https://search.google.com/search-console and add a **Domain** property for `nsure.tech`.
2. Verify it by adding the TXT record Google gives you at your domain's DNS provider.
3. Open **Sitemaps** and submit `https://nsure.tech/sitemap.xml`.
4. Use **URL inspection** on the home page and each landing page, then **Request indexing**.
5. Check back after a week: **Pages** shows what's indexed, **Performance** shows the searches you appear for.

## 3. Google Business Profile
Create a profile at https://business.google.com for **Nsure**:
- Category: GPS tracking service (or Fleet management service)
- Phone: 078 991 6619, website: https://nsure.tech
- Service area: the parts of Sri Lanka you cover

This is the fastest way to appear when people search "nsure" or "GPS tracking near me".

## 4. Links from other sites
Every trustworthy site that links to nsure.tech helps it rank. Start with:
- LinkedIn and Facebook pages for Nsure, linking to the website
- Sri Lankan business directories
- Customers, partners and tracker suppliers who can mention you

Send the profile links to whoever maintains the site so they can be added to
the structured data (`sameAs`).

## 5. Bing
Import the site from Search Console at https://www.bing.com/webmasters.

## When you add or change pages
- Landing pages are generated: edit `tools/build_pages.py`, then run
  `python3 tools/build_pages.py .` from the repo root.
- Add new pages to `sitemap.xml` and update the `<lastmod>` dates.
