"""Generate the Nsure landing pages and 404 page.

Reuses the header and footer from index.html, so after changing either,
re-run from the repo root:  python3 tools/build_pages.py .
Page content lives in the PAGES list below."""
import json, os, re, sys, html as H

ROOT = sys.argv[1]
URL = "https://nsure.tech/"
PHONE_TEL = "tel:+94789916619"
PHONE = "078 991 6619"

index = open(os.path.join(ROOT, "index.html")).read()


def block(start, end):
    return index[index.index(start):index.index(end) + len(end)]


def relink(s):
    s = s.replace('href="#top"', 'href="../"')
    s = re.sub(r'href="#(telemetry|solutions|industries|faq)"', r'href="../#\1"', s)
    s = s.replace('src="assets/', 'src="../assets/')
    s = re.sub(r'href="([a-z0-9-]+/)"', r'href="../\1"', s)
    return s


HEADER = relink(block('  <header class="site-header" id="top">', '  </header>'))
FOOTER = relink(block('  <footer class="footer">', '  </footer>'))
HEADER = HEADER.replace('<header class="site-header" id="top">', '<header class="site-header">')

PAGES = [
    {
        "slug": "gps-vehicle-tracking-sri-lanka",
        "crumb": "GPS vehicle tracking in Sri Lanka",
        "title": "GPS Vehicle Tracking in Sri Lanka | Nsure Telemetry",
        "desc": "Live GPS vehicle and fleet tracking for businesses in Sri Lanka. Track vehicles on a live map, replay trips and get alerts by push, email or SMS. Call 078 991 6619.",
        "eyebrow": "Nsure Telemetry · Sri Lanka",
        "h1": "GPS vehicle tracking in Sri Lanka",
        "lead": "Nsure Telemetry is live GPS fleet tracking built for Sri Lankan businesses. See every vehicle on a live map, replay any trip, and get an alert on your phone the moment something needs you.",
        "intro_h2": "Built for fleets on Sri Lankan roads",
        "intro": [
            "Nsure Telemetry is the first product from Nsure. A GPS tracker in each vehicle sends its position over the local mobile network, and you follow your whole fleet live from your phone or computer.",
            "It is set up for how fleets work here: SMS alerts to Sri Lankan mobile numbers, Sri Lanka time on every report, speeds and limits in km/h, and trackers that connect over local 2G and 4G networks such as Mobitel.",
            "Whether you run a few delivery vans in Colombo or buses and lorries across the island, you can see where every vehicle is, where it has been, and what needs your attention.",
        ],
        "list_h2": "Everything you need to track your vehicles",
        "list": [
            ("Live fleet map", "Every vehicle on one map with its status: moving, idling, stopped, offline or in alarm."),
            ("Trip history and route replay", "Replay any route and get trip, stop and summary reports, exported to Excel or CSV."),
            ("Geozones and speed limits", "Draw zones and road corridors with their own speed limits and get entry and exit events."),
            ("Alerts by push, email or SMS", "Get notified about overspeeding, zones, ignition or alarms, by the channel you choose."),
            ("Drivers and maintenance", "Link drivers with RFID or iButton cards and get service reminders by distance, engine hours or date."),
            ("Team access and share links", "Give each person the right access and share a vehicle's live location with a customer."),
        ],
        "faq": [
            ("Does Nsure GPS tracking work across Sri Lanka?", "Trackers send their position over the mobile network, so they work wherever the vehicle has 2G or 4G coverage. If a tracker briefly loses signal, it keeps its positions and sends them when it reconnects."),
            ("Can I get vehicle alerts by SMS in Sri Lanka?", "Yes. Alerts can be sent by SMS to Sri Lankan mobile numbers, as well as by push notification and email."),
            ("Which GPS trackers can I use?", "Nsure Telemetry works with GT06-family GPS trackers, including the WeTrack Lite, on 2G and 4G networks."),
            ("How do I start tracking my vehicles?", "Call Nsure on 078 991 6619 to book a demo. We will show you the platform and help you set up trackers for your vehicles."),
        ],
    },
    {
        "slug": "fleet-tracking",
        "crumb": "Live fleet tracking",
        "title": "Live GPS Fleet Tracking Software | Nsure Telemetry",
        "desc": "See every vehicle in your fleet on a live map with Nsure Telemetry: status, speed, ignition, driver, odometer and battery, on your phone or computer.",
        "eyebrow": "Live fleet tracking",
        "h1": "Live GPS fleet tracking",
        "lead": "See every vehicle in your fleet on one live map, know its status at a glance, and open any vehicle for the details that matter, from your phone or computer.",
        "intro_h2": "Your whole fleet, live, in one place",
        "intro": [
            "Nsure Telemetry shows each vehicle on a live map as it moves. Status cards tell you at a glance how many vehicles are moving, idling, stationary, offline or raising an alarm, and you can search for a vehicle or follow it as it drives.",
            "Open any vehicle to see its speed, ignition, address, driver, odometer, engine hours, GPS fix, signal, battery and connection. Positions appear within seconds of the tracker sending them.",
            "The dashboard works on phones and computers, in light and dark mode, so you can check on your fleet from the office or the road.",
        ],
        "list_h2": "Fleet tracking features",
        "list": [
            ("Live status for every vehicle", "Moving, idling, stationary, offline and alarm counts, updated in real time."),
            ("Vehicle details at a glance", "Speed, ignition, address, driver, odometer, engine hours, GPS fix, signal and battery."),
            ("Search and follow", "Find any vehicle in seconds and keep the map centred on it while it moves."),
            ("Vehicle groups and team roles", "Organise vehicles into groups and limit managers and viewers to the groups they look after."),
            ("Live location share links", "Send a customer or colleague a link to follow a vehicle live, without an account."),
            ("Tracker commands", "Send commands to a tracker from Settings and see its reply, without sending an SMS."),
        ],
        "faq": [
            ("How often does the map update?", "Positions are shown within seconds of the tracker sending them, so the live map stays up to date as vehicles move."),
            ("Can I share a vehicle's live location?", "Yes. You can create a share link that lets someone follow a vehicle live, and remove it when it is no longer needed."),
            ("Can I control what each person sees?", "Yes. Each company has owners, admins, managers and viewers, and managers and viewers can be limited to specific vehicle groups."),
        ],
    },
    {
        "slug": "trip-history-reports",
        "crumb": "Trip history and reports",
        "title": "Vehicle Trip History, Route Replay & Reports | Nsure",
        "desc": "Replay any vehicle route on the map and run trip, stop, summary, event and zone reports with Nsure Telemetry. Export to Excel, CSV, GPX or KML.",
        "eyebrow": "Trip history and reports",
        "h1": "Trip history, route replay and reports",
        "lead": "See exactly where a vehicle went, where it stopped and for how long, then turn your fleet's data into reports you can export and share.",
        "intro_h2": "Every trip, recorded and ready to replay",
        "intro": [
            "Nsure Telemetry keeps the full history of every vehicle. Pick a vehicle and a time range to replay its route on the map, or run a report to see trips, stops and totals at a glance.",
            "Every position is checked before it is saved. Readings with no GPS fix, impossible speeds or bad dates are filtered out, duplicates are ignored, and odometer, engine hours and overspeed are worked out for you.",
            "Export reports to Excel or CSV for your records, and routes to GPX or KML to open in other mapping tools.",
        ],
        "list_h2": "Reports included",
        "list": [
            ("Route replay", "Play back any route on the map and see where the vehicle was at each moment."),
            ("Trips", "Every journey with start and end, distance, duration and speed."),
            ("Stops", "Where each vehicle stopped and for how long."),
            ("Daily and period summaries", "Distance, average and top speed and engine hours, per day or for any period."),
            ("Events", "Alarms, ignition, overspeeding, zone and online or offline events in one list."),
            ("Zone visits", "When each vehicle entered and left your geozones, and how long it stayed."),
        ],
        "faq": [
            ("Can I replay a vehicle's route?", "Yes. Choose a vehicle and a time range to replay its route on the map, including where it stopped."),
            ("Which formats can I export?", "Reports export to Excel and CSV, and routes export to GPX and KML."),
            ("Is bad GPS data shown in reports?", "No. Positions with no GPS fix, impossible speeds or bad dates are filtered out before they become part of a route, and duplicates are never stored twice."),
        ],
    },
    {
        "slug": "geofencing",
        "crumb": "Geofencing and speed limits",
        "title": "Vehicle Geofencing & Speed Limit Alerts | Nsure Telemetry",
        "desc": "Create geozones as circles, polygons or road corridors with their own speed limits. Get enter, exit and crossing events and zone-visit reports with Nsure Telemetry.",
        "eyebrow": "Geofencing",
        "h1": "Geofencing and speed limits",
        "lead": "Draw the places and roads that matter to your business, set speed limits for them, and know the moment a vehicle enters, leaves or speeds.",
        "intro_h2": "Zones that match how your vehicles really move",
        "intro": [
            "Geozones in Nsure Telemetry can be circles around a depot or customer, polygons around a site or area, or road corridors that follow a route. Each zone can have its own speed limit.",
            "When a vehicle enters, leaves or crosses a zone, Nsure records an event. Turn those events into alerts by push notification, email or SMS, and see every visit in the zone-visits report.",
        ],
        "list_h2": "Geofencing features",
        "list": [
            ("Circles, polygons and road corridors", "Draw zones that fit depots, sites, areas and the roads between them."),
            ("Speed limits per zone", "Set a different limit for a school zone, a yard or a highway corridor."),
            ("Enter, exit and crossing events", "Every time a vehicle enters, leaves or crosses a zone, it is recorded."),
            ("Zone alerts", "Choose which zones and vehicles alert you, and whether by push, email or SMS."),
            ("Zone-visit reports", "See when each vehicle arrived, left and how long it stayed."),
        ],
        "faq": [
            ("What is vehicle geofencing?", "Geofencing means drawing virtual boundaries on the map. When a tracked vehicle enters or leaves one, you get an event or alert."),
            ("Can a zone have its own speed limit?", "Yes. Each geozone, including road corridors, can have its own speed limit, so overspeeding is judged by where the vehicle is."),
            ("Can I get an alert when a vehicle leaves a zone?", "Yes. Set an alert rule for the zone and choose push notification, email or SMS."),
        ],
    },
    {
        "slug": "vehicle-tracking-alerts",
        "crumb": "Push, email and SMS alerts",
        "title": "Vehicle Tracking Alerts by Push, Email & SMS | Nsure",
        "desc": "Get vehicle alerts for overspeeding, geozones, ignition and tracker alarms by push notification, email or SMS, with cooldowns, business hours and a delivery log.",
        "eyebrow": "Alerts",
        "h1": "Vehicle alerts by push, email and SMS",
        "lead": "Get an alert on your phone the moment something needs you, for the vehicles, zones and events you care about, and nothing you don't.",
        "intro_h2": "The right alert, to the right person, at the right time",
        "intro": [
            "In Nsure Telemetry you set alert rules by event type, tracker alarm, geozone, vehicle or vehicle group. Each rule sends its alerts by push notification, email or SMS.",
            "Cooldowns stop the same alert repeating over and over, and a business-hours option keeps alerts to working hours when that is all you need. A delivery log shows every alert that was sent and where it went.",
            "Push notifications work on phones and in browsers. On iPhone, add Nsure to your Home Screen to receive them.",
        ],
        "list_h2": "What you can be alerted about",
        "list": [
            ("Overspeeding", "Speed limits for the fleet or for each geozone and road corridor."),
            ("Geozone entry and exit", "When a vehicle arrives at, leaves or crosses a zone."),
            ("Ignition on and off", "Know when vehicles start and stop."),
            ("Tracker alarms", "Alarms raised by the tracker, such as power cut or SOS, where the tracker supports them."),
            ("Online and offline", "When a tracker stops reporting or comes back online."),
        ],
        "faq": [
            ("How are alerts delivered?", "By push notification to phones and browsers, by email, or by SMS. Each alert rule chooses its channels."),
            ("Can I stop repeated alerts?", "Yes. Each rule can have a cooldown, and alerts can be limited to business hours."),
            ("Do push alerts work on iPhone?", "Yes. Add Nsure to your Home Screen on iPhone, then turn on alerts in Settings."),
        ],
    },
]

ALL = {p["slug"]: p for p in PAGES}
RELATED_SUMMARY = {
    "gps-vehicle-tracking-sri-lanka": "Live GPS tracking for Sri Lankan fleets.",
    "fleet-tracking": "Every vehicle on one live map.",
    "trip-history-reports": "Route replay, trips, stops and exports.",
    "geofencing": "Zones, road corridors and speed limits.",
    "vehicle-tracking-alerts": "Alerts by push, email or SMS.",
}


def esc(s):
    return H.escape(s, quote=True)


def page(p):
    url = f"{URL}{p['slug']}/"
    faq_html = "\n".join(
        f"""        <details>
          <summary>{esc(q)}</summary>
          <p>{esc(a)}</p>
        </details>""" for q, a in p["faq"])
    list_html = "\n".join(
        f"""        <li><h3>{esc(t)}</h3><p>{esc(d)}</p></li>""" for t, d in p["list"])
    intro_html = "\n".join(f"          <p>{esc(x)}</p>" for x in p["intro"])
    related_html = "\n".join(
        f"""        <li><a href="../{s}/">{esc(ALL[s]['crumb'])}<span>{esc(RELATED_SUMMARY[s])}</span></a></li>"""
        for s in ALL if s != p["slug"])
    graph = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": url + "#webpage", "url": url, "name": p["title"], "description": p["desc"],
         "isPartOf": {"@id": URL + "#website"}, "about": {"@id": URL + "#telemetry"},
         "publisher": {"@id": URL + "#organization"}, "breadcrumb": {"@id": url + "#breadcrumb"},
         "primaryImageOfPage": {"@type": "ImageObject", "url": URL + "assets/og-image.jpg"}, "inLanguage": "en"},
        {"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Nsure", "item": URL},
            {"@type": "ListItem", "position": 2, "name": p["crumb"], "item": url}]},
        {"@type": "FAQPage", "@id": url + "#faq", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p["faq"]]},
    ]}
    ld = json.dumps(graph, ensure_ascii=False, indent=2).replace("</", "<\\/")
    t, d = esc(p["title"]), esc(p["desc"])
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#F97316" />
  <title>{t}</title>
  <meta name="description" content="{d}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="{url}" />

  <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml" />
  <link rel="icon" href="../assets/icon-48.png" type="image/png" sizes="48x48" />
  <link rel="icon" href="../assets/icon-192.png" type="image/png" sizes="192x192" />
  <link rel="apple-touch-icon" href="../assets/apple-touch-icon.png" />
  <link rel="manifest" href="../site.webmanifest" />

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Nsure" />
  <meta property="og:url" content="{url}" />
  <meta property="og:title" content="{t}" />
  <meta property="og:description" content="{d}" />
  <meta property="og:image" content="{URL}assets/og-image.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:locale" content="en_US" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{t}" />
  <meta name="twitter:description" content="{d}" />
  <meta name="twitter:image" content="{URL}assets/og-image.jpg" />

  <script type="application/ld+json">
{ld}
  </script>

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="../styles.css" />
</head>
<body>

{HEADER}

  <main>
    <section class="page-hero" aria-labelledby="page-title">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li><a href="../">Nsure</a></li>
          <li aria-current="page">{esc(p['crumb'])}</li>
        </ol>
      </nav>
      <p class="eyebrow">{esc(p['eyebrow'])}</p>
      <h1 class="page-hero__title" id="page-title">{esc(p['h1'])}</h1>
      <p class="page-hero__lead">{esc(p['lead'])}</p>
      <div class="page-hero__actions">
        <a href="{PHONE_TEL}" class="btn btn--brand btn--lg">Call {PHONE}</a>
        <a href="../#telemetry" class="btn btn--ghost btn--lg">See all features</a>
      </div>
    </section>

    <section class="section" aria-labelledby="intro-title">
      <div class="split">
        <h2 class="section__title" id="intro-title">{esc(p['intro_h2'])}</h2>
        <div class="prose">
{intro_html}
        </div>
      </div>
    </section>

    <section class="section section--tint" aria-labelledby="list-title">
      <div class="split">
        <h2 class="section__title" id="list-title">{esc(p['list_h2'])}</h2>
        <ul class="checklist">
{list_html}
        </ul>
      </div>
    </section>

    <section class="section" id="faq" aria-labelledby="faq-title">
      <div class="section__head">
        <p class="eyebrow">FAQ</p>
        <h2 class="section__title" id="faq-title">Common questions</h2>
      </div>
      <div class="faq">
{faq_html}
      </div>
    </section>

    <section class="section section--tint" aria-labelledby="related-title">
      <div class="section__head">
        <p class="eyebrow">Nsure Telemetry</p>
        <h2 class="section__title" id="related-title">More from Nsure Telemetry</h2>
      </div>
      <ul class="related">
{related_html}
      </ul>
    </section>

    <section class="cta" id="demo" aria-labelledby="demo-title">
      <h2 class="cta__title" id="demo-title">See Nsure Telemetry on your own fleet</h2>
      <p>Call us to book a demo and we'll show you live vehicle tracking, trip replay and alerts in action.</p>
      <a href="{PHONE_TEL}" class="btn btn--dark btn--lg">Call {PHONE} <span aria-hidden="true">→</span></a>
    </section>
  </main>

{FOOTER}

  <script src="../script.js"></script>
</body>
</html>
"""


for p in PAGES:
    d = os.path.join(ROOT, p["slug"])
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w").write(page(p))
    print("wrote", p["slug"])

# 404 page
nf = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#F97316" />
  <title>Page not found | Nsure</title>
  <meta name="robots" content="noindex" />
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" />
  <link rel="icon" href="/assets/icon-48.png" type="image/png" sizes="48x48" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/styles.css" />
</head>
<body>
  <main>
    <section class="page-hero notfound">
      <a href="/" aria-label="Nsure home"><img src="/assets/nsure-logo-white.svg" alt="Nsure" width="112" height="25" style="height:26px;width:auto;margin-bottom:48px" /></a>
      <p class="eyebrow">404</p>
      <h1 class="page-hero__title">This page doesn't exist</h1>
      <p class="page-hero__lead">The link may be old or mistyped. Head back to the Nsure home page, or call us on {PHONE}.</p>
      <div class="page-hero__actions">
        <a href="/" class="btn btn--brand btn--lg">Go to the home page</a>
        <a href="{PHONE_TEL}" class="btn btn--ghost btn--lg">Call {PHONE}</a>
      </div>
    </section>
  </main>
</body>
</html>
"""
open(os.path.join(ROOT, "404.html"), "w").write(nf)
print("wrote 404")
