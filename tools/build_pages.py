"""Generate the Nsure landing pages and 404 page.

Reuses the header and footer from index.html, so after changing either,
re-run from the repo root:  python3 tools/build_pages.py .
Page content lives in the PAGES list below."""
import json, os, re, sys, html as H

ROOT = sys.argv[1]
URL = "https://nsure.tech/"
PHONE_TEL = "tel:+94789916619"
PHONE = "078 991 6619"
WHATSAPP = "https://wa.me/94789916619?text=Hi%20Nsure%2C%20I%27d%20like%20a%20demo%20of%20Nsure%20Telemetry."

index = open(os.path.join(ROOT, "index.html")).read()


def block(start, end):
    return index[index.index(start):index.index(end) + len(end)]


def relink(s):
    s = s.replace('href="#top"', 'href="../"')
    s = re.sub(r'href="#(live|telemetry|solutions|industries|faq)"', r'href="../#\1"', s)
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
        "desc": "Live GPS vehicle and fleet tracking for businesses in Sri Lanka. Track vehicles on a live map, replay trips and get alerts on your phone. Call 078 991 6619.",
        "eyebrow": "Nsure Telemetry · Sri Lanka",
        "h1": "GPS vehicle tracking in Sri Lanka",
        "lead": "Nsure Telemetry is live GPS fleet tracking built for Sri Lankan businesses. See every vehicle on a live map, replay any trip, and get an alert on your phone the moment something needs you.",
        "intro_h2": "Built for fleets on Sri Lankan roads",
        "intro": [
            "Nsure Telemetry is the first product from Nsure. A GPS tracker in each vehicle sends its position over the local mobile network, and you follow your whole fleet live from your phone or computer.",
            "It is set up for how fleets work here: an app in English and Sinhala, Sri Lanka time on every report, speeds and limits in km/h, and trackers that connect over local networks such as Dialog and Mobitel.",
            "Whether you run a few delivery vans in Colombo or buses and lorries across the island, you can see where every vehicle is, where it has been, and what needs your attention.",
        ],
        "list_h2": "Everything you need to track your vehicles",
        "list": [
            ("Live fleet map", "Every vehicle on one map with its status: moving, idling, stopped, offline or in alarm."),
            ("Trip history and route replay", "Replay any trip and get trip, stop, event and zone-visit reports in Excel or CSV."),
            ("Geozones and speed limits", "Draw zones and road corridors with their own speed limits and get entry and exit events."),
            ("Alerts on your phone", "Get a push alert for speeding, zones, ignition, services due or tracker alarms."),
            ("Drivers and maintenance", "Link drivers with RFID or iButton cards and get service reminders by distance or engine hours."),
            ("Team access and share links", "Give each person the right access and share a vehicle's live location with a customer."),
        ],
        "faq": [
            ("Does Nsure GPS tracking work across Sri Lanka?", "Trackers send their position over the mobile network, so they work wherever the vehicle has 2G or 4G coverage. If a tracker briefly loses signal, it keeps its positions and sends them when it reconnects."),
            ("Is Nsure Telemetry available in Sinhala?", "Yes. Each person can choose English or Sinhala, and their menus, reports and alerts follow that choice."),
            ("Which GPS trackers can I use?", "GT06-family trackers, such as the Concox WeTrack Lite, and H02 trackers. If you already have trackers, tell us the model and we will check it for you."),
            ("How do I start tracking my vehicles?", "Call or WhatsApp Nsure on 078 991 6619 to book a demo. We will show you the platform and help you set up trackers for your vehicles."),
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
            ("Vehicles that look like vehicles", "Lorries, tippers, buses, vans, cars, bikes and three-wheelers each have their own icon, and it turns with the road."),
        ],
        "faq": [
            ("How often does the map update?", "Positions are shown within seconds of the tracker sending them, so the live map stays up to date as vehicles move."),
            ("Can I share a vehicle's live location?", "Yes. You can create a share link that lets someone follow a vehicle live, for as long as you choose, from an hour to a week. You can stop it at any time."),
            ("Can I control what each person sees?", "Yes. Each company has owners, admins, managers and viewers, and managers and viewers can be limited to specific vehicle groups."),
        ],
    },
    {
        "slug": "trip-history-reports",
        "crumb": "Trip history and reports",
        "title": "Vehicle Trip History, Route Replay & Reports | Nsure",
        "desc": "Replay any vehicle trip on the map and run trip, stop, event and zone-visit reports with Nsure Telemetry. Six months of history, with Excel and CSV downloads.",
        "eyebrow": "Trip history and reports",
        "h1": "Trip history, route replay and reports",
        "lead": "See exactly where a vehicle went, where it stopped and for how long, then turn your fleet's data into reports you can export and share.",
        "intro_h2": "Every trip, recorded and ready to replay",
        "intro": [
            "Nsure Telemetry keeps six months of history for every vehicle. Pick a vehicle and a period, open a trip and watch it drive the route again on the map.",
            "Every position is checked before it is saved. Readings with no GPS fix, impossible speeds or bad dates are filtered out, duplicates are ignored, and odometer, engine hours and overspeed are worked out for you.",
            "GPS points often land beside the road. Nsure matches the path to the road the vehicle drove, so a replay is easy to read. Download any report to Excel or CSV for your records.",
        ],
        "list_h2": "Reports included",
        "list": [
            ("Route replay", "Play back any route on the map and see where the vehicle was at each moment."),
            ("Trips", "Every journey with start and end, distance, duration and speed."),
            ("Stops", "Where each vehicle stopped and for how long."),
            ("Trips your way", "End a trip when the vehicle stops, when the engine goes off, or when it gets from one zone to another."),
            ("Events", "Alarms, ignition, overspeeding, zone and online or offline events in one list."),
            ("Zone visits", "When each vehicle entered and left your geozones, and how long it stayed."),
        ],
        "faq": [
            ("Can I replay a vehicle's route?", "Yes. Choose a vehicle and a period, open a trip and press play. You see its speed and the time at each point."),
            ("Which formats can I export?", "Excel and CSV, for every report."),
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
            "When a vehicle enters, leaves or crosses a zone, Nsure records an event. It can alert your phone, and every visit is in the zone-visits report.",
        ],
        "list_h2": "Geofencing features",
        "list": [
            ("Circles, polygons and road corridors", "Draw zones that fit depots, sites, areas and the roads between them."),
            ("Speed limits per zone", "Set a different limit for a school zone, a yard or a highway corridor."),
            ("Enter, exit and crossing events", "Every time a vehicle enters, leaves or crosses a zone, it is recorded."),
            ("Zone alerts", "Get a push alert when a vehicle enters or leaves. Pick which vehicles each zone applies to."),
            ("Zone-visit reports", "See when each vehicle arrived, left and how long it stayed."),
        ],
        "faq": [
            ("What is vehicle geofencing?", "Geofencing means drawing virtual boundaries on the map. When a tracked vehicle enters or leaves one, you get an event or alert."),
            ("Can a zone have its own speed limit?", "Yes. Each geozone, including road corridors, can have its own speed limit, so overspeeding is judged by where the vehicle is."),
            ("Can I get an alert when a vehicle leaves a zone?", "Yes. Switch on zone alerts in Settings and you get a push notification when a vehicle leaves."),
        ],
    },
    {
        "slug": "vehicle-tracking-alerts",
        "crumb": "Vehicle alerts",
        "title": "Vehicle Tracking Alerts on Your Phone | Nsure Telemetry",
        "desc": "Get a push alert for speeding, geozones, ignition, services due and tracker alarms with Nsure Telemetry, on Android, iPhone and computers.",
        "eyebrow": "Alerts",
        "h1": "Vehicle alerts on your phone",
        "lead": "Speeding, leaving a zone, a power cut at the tracker: know the moment it happens, and switch off the alerts you don't need.",
        "intro_h2": "Know first, not last",
        "intro": [
            "Nsure Telemetry watches every vehicle and sends a push alert when something needs you. Tap the alert and the vehicle opens on the map.",
            "Settings has one switch for each type of alert. Repeats are held back, so one long stretch of speeding doesn't fill your phone.",
            "Alerts reach everyone in your company who can see that vehicle, each in their own language. On iPhone, add Nsure to your Home Screen to receive them.",
        ],
        "list_h2": "What you can be alerted about",
        "list": [
            ("Speeding", "Against your company's limit, or the limit of the zone or route the vehicle is on."),
            ("Zone entry and exit", "When a vehicle arrives at or leaves a yard, site or customer."),
            ("Ignition on and off", "Know when vehicles start and stop."),
            ("Tracker alarms", "Alarms raised by the tracker, such as power cut or SOS, where the tracker supports them."),
            ("Services due", "When a vehicle reaches the distance or engine hours you set."),
            ("Tracker offline", "When a tracker stops reporting, and when it comes back."),
        ],
        "faq": [
            ("How are alerts delivered?", "As push notifications to phones and computers. They are also listed in the app, so you can look back at what happened."),
            ("Can I choose which alerts I get?", "Yes. Your company switches each type of alert on or off in Settings."),
            ("Do push alerts work on iPhone?", "Yes. Add Nsure to your Home Screen on iPhone, then turn on alerts in Settings."),
        ],
    },
]

ALL = {p["slug"]: p for p in PAGES}
# App screenshot on each page: (file in assets/app, is it a phone screen, alt text)
SHOTS = {
    "gps-vehicle-tracking-sri-lanka": ("dashboard", False, "Nsure Telemetry dashboard: a live map of demo vehicles between Kegalle and Kandy"),
    "fleet-tracking": ("dashboard", False, "Nsure Telemetry dashboard: a live map with seven demo vehicles and their status"),
    "trip-history-reports": ("replay", False, "Trip replay in Nsure Telemetry: a demo lorry driving its recorded route to Kandy"),
    "geofencing": ("replay", False, "Zones shown as circles on the Nsure Telemetry map, with a demo trip passing through them"),
    "vehicle-tracking-alerts": ("phone-alerts", True, "Alerts in Nsure Telemetry on a phone: speeding, zone entry and exit, power cut and service due"),
}


def shot(slug):
    name, phone, alt = SHOTS[slug]
    if phone:
        return f'''<div class="show__pic--phone"><div class="phone"><img src="../assets/app/{name}-640.webp" width="640" height="1385" alt="{esc(alt)}" loading="lazy" decoding="async" /></div></div>'''
    return (f'''<div class="window"><div class="window__bar" aria-hidden="true"><i></i><i></i><i></i><span>app.nsure.tech</span></div>'''
            f'''<img src="../assets/app/{name}-1100.webp" srcset="../assets/app/{name}-1100.webp 1100w, ../assets/app/{name}-2000.webp 2000w" sizes="90vw" width="2000" height="1250" alt="{esc(alt)}" loading="lazy" decoding="async" /></div>''')
RELATED_SUMMARY = {
    "gps-vehicle-tracking-sri-lanka": "Live GPS tracking for Sri Lankan fleets.",
    "fleet-tracking": "Every vehicle on one live map.",
    "trip-history-reports": "Route replay, trips, stops and exports.",
    "geofencing": "Zones, road corridors and speed limits.",
    "vehicle-tracking-alerts": "Speeding, zones and alarms on your phone.",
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
        <a href="../#live" class="btn btn--ghost btn--lg">Try the live demo</a>
      </div>
    </section>

    <section class="section" aria-labelledby="intro-title">
      <div class="split">
        <h2 class="section__title" id="intro-title">{esc(p['intro_h2'])}</h2>
        <div class="prose">
{intro_html}
        </div>
      </div>
      <div class="page-shot">{shot(p['slug'])}</div>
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
      <h2 class="cta__title" id="demo-title">See your own vehicles on this map</h2>
      <p>Call or message us and tell us what you run. We'll show you Nsure Telemetry and set up your vehicles for you.</p>
      <div class="cta__actions">
        <a href="{PHONE_TEL}" class="btn btn--dark btn--lg">Call {PHONE}</a>
        <a href="{WHATSAPP}" class="btn btn--light btn--lg" target="_blank" rel="noopener">Chat on WhatsApp</a>
      </div>
    </section>
  </main>

{FOOTER}

  <div class="callbar"><a href="{PHONE_TEL}" class="btn btn--brand">Call {PHONE}</a><a href="{WHATSAPP}" class="btn btn--wa" target="_blank" rel="noopener">WhatsApp</a></div>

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
