"""Snowpack model v2 - snow depth on the mountains from the season's weather (run daily by .github/workflows/snowpack.yml).

Where:  every ~4 km cell that has one of our peaks (0.04° × 0.055°), at every 250 m of height from 750 m to above its highest peak,
        and for three surfaces: flat ground, a 30° north-facing and a 30° south-facing slope.
Input:  hourly DWD ICON (ICON-D2 2 km, then ICON-EU) via Open-Meteo at that height: temperature (downscaled to the height),
        relative humidity, precipitation, the model's snowfall height, direct + diffuse solar radiation, wind.
Steps every hour (standard methods from snow hydrology):
  1. rain or snow: wet-bulb temperature (Stull 2011) with a smooth 50 % threshold near +1 °C (humidity-dependent partitioning,
     Jennings et al. 2018), averaged with the model's own snowfall height (melting level) when it is available
  2. new snow density from air temperature (Hedstrom & Pomeroy 1998), denser in wind
  3. albedo: fresh snow 0.85, ageing towards 0.5 (faster when melting), reset by new snow (ECMWF-style)
  4. sun on each surface: solar position every hour, direct beam on the 30° N / S slope + diffuse + reflected light
  5. melt: enhanced temperature-index model (Pellicciotti et al. 2005): M = TF·T + SRF·(1−albedo)·radiation when T > 1 °C,
     plus heat from rain; no direct sun below ~12° sun height (ridges around), and below the tree line (1400–1750 m) the forest
     lets through only 45–100 % of the sun (v3, Nov 2026: summits and forests kept too little snow)
  6. liquid water held in the snow (10 %), refreezing at night, the rest runs off
  7. settling: density relaxes towards 300 kg/m³ (cold) / 500 kg/m³ (wet) with a 200 h time scale (Essery 2015, FSM)
  8. satellite check (once a day, before the new day): Copernicus Sentinel-2 snowsat.png + DEM heights/aspects -> per cell, band and
     surface (flat / north / south): seen bare (<10 % snow) -> above 1700 m on open, non-north ground the snow is cleared (<4 %) or
     cut to 35 %; below the tree line or on north slopes only cut to 60 % (the satellite misses snow under trees and in gullies);
     seen white (>60 %) but the model has none -> 10 cm are added
  9. station measurements (ARSO, ~20 mountain stations; newest reading of each, in time order; runs 4× a day): Kalman-filter update at the time of the reading -
     every point keeps an error variance that grows each day and shrinks near stations; the increment spreads with distance and
     height (see analysis())
State is kept in data/snowpack_state.json (the season builds up from 1 October). Output snowpack.json for the page:
the last 7 days, today and 4 forecast days.
Needs: Python 3.9+, numpy + Pillow (only for the satellite check; without them the check is skipped).
"""
import json, math, os, sys, time, datetime, urllib.request, urllib.error, urllib.parse, io

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATE = os.path.join(R, 'data', 'snowpack_state.json'); OUT = os.path.join(R, 'snowpack.json')
API = 'https://api.open-meteo.com/v1/forecast'
UA = {'User-Agent': 'dvatisocaki-snowpack/2.0 (+https://taskrti76.github.io/Slovenija2k-Challenge/)'}
FUT = 5                     # forecast days fetched (today + 4) - covers the 4 days of the weather rating
VER = 3; DLA, DLO = 0.04, 0.055; STEP = 250; LOW = 250; SEASON_START = (10, 1)   # LOW 750 -> 250 (web-v1.05): valleys had no snow
PK = 1.0                    # precipitation (snowfall) multiplier - learned from the ARSO stations day by day (see CAL_*), kept in the state
CAL_RATE, CAL_MIN, CAL_MAX = 0.15, 0.6, 1.8   # per day: PK *= exp(0.15 × mean log((station+5)/(model+5))) over today's readings with snow
INNOV = []                  # today's log((station+5)/(model+5)) before each Kalman update
TF, SRF, TT = 0.05, 0.0094, 1.0          # ETI melt: mm/h/°C, mm/h per W/m², threshold °C
HOR_CZ = 0.208                           # surrounding ridges: no direct sun below ~12° sun height (late autumn / winter days in the valleys)
def canopy(e):                           # forest below the tree line lets through only part of the sun (snow lasts in the forest)
    return 0.45 if e <= 1400 else 1.0 if e >= 1750 else 0.45 + 0.55 * (e - 1400) / 350
SLOPE = 30.0; VARIANTS = (None, 0.0, 180.0)   # flat, north-facing, south-facing (aspect from north, clockwise)
BASE = ['temperature_2m', 'relative_humidity_2m', 'precipitation']
EXTRA = ['snowfall_height', 'direct_radiation', 'diffuse_radiation', 'wind_speed_10m']
CHECK = [('Kredarica', 46.379, 13.849, 2514), ('Kanin (smučišče)', 46.355, 13.475, 2200), ('Kanin (vrh)', 46.358, 13.471, 2580),
         ('Vogel', 46.263, 13.836, 1800), ('Krvavec', 46.297, 14.533, 1750), ('Rudno polje', 46.354, 13.932, 1347)]


def get(url, tries=4):
    for a in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 400: raise
            time.sleep(60 if e.code == 429 else 5 * (a + 1))
        except Exception:
            time.sleep(5 * (a + 1))
    raise RuntimeError('failed: ' + url[:160])


def points():
    P = []
    for f in ('peaks_final.json', 'peaks_extra.json'):
        p = os.path.join(R, 'src', f)
        if os.path.exists(p): P += json.load(open(p, encoding='utf8'))
    C = {}
    for p in P:
        if p.get('lat') is None: continue
        C.setdefault((round(p['lat'] / DLA), round(p['lon'] / DLO)), []).append(p)
    pts = []
    for k in sorted(C):
        v = C[k]; la = sum(q['lat'] for q in v) / len(v); lo = sum(q['lon'] for q in v) / len(v)
        top = max(max(float(q.get('elev') or 0), float(q.get('dem_h') or 0)) for q in v)
        for e in range(LOW, int(top) + STEP, STEP): pts.append([round(la, 4), round(lo, 4), e])
    # valleys and towns far from any peak (Ljubljana, Maribor, Kranj …): a cell at every ARSO snow station more than 8 km from the
    # peak cells (and from each other), up to 250 m above the station - the station's own reading then corrects it every day
    cells = [(p[0], p[1]) for p in pts]
    sp = os.path.join(R, 'data', 'snow_stations.json')
    for q in (json.load(open(sp, encoding='utf8')) if os.path.exists(sp) else []):
        if any(math.hypot((q['lat'] - a) * 111.3, (q['lon'] - b) * 77) < 8 for a, b in cells): continue
        cells.append((q['lat'], q['lon']))
        for e in range(LOW, int(q['alt']) + 2 * STEP, STEP): pts.append([round(q['lat'], 4), round(q['lon'], 4), e])
    return pts


def migrate(st, pts, today):
    """New points (lower bands, station cells) keep the season: old points are copied, new ones are run through the season
    on their own (one fetch of their weather since the season start) up to the saved day."""
    global PK; PK = st.get('pk', 1.0)
    old = {tuple(p): i for i, p in enumerate(st['pts'])}; idx = [old.get(tuple(p)) for p in pts]
    new = [k for k, i in enumerate(idx) if i is None]; done = datetime.date.fromisoformat(st['done'])
    print(f'points: {len(st["pts"])} -> {len(pts)}, {len(new)} new - running them through the season')
    y = done.year if (done.month, done.day) >= SEASON_START else done.year - 1
    start = max(datetime.date(y, *SEASON_START), today - datetime.timedelta(days=90))
    NP = [pts[k] for k in new]; S = [[new_state() for _ in VARIANTS] for _ in NP]; H = {}
    if NP:
        V = BASE + accepted(NP[0]); D = fetch(NP, min(92, max(1, (today - start).days)), 1, V, pause=25)
        times = D[0]['hourly']['time']; nan = [None] * len(times)
        ts = [datetime.datetime.fromisoformat(t).replace(tzinfo=datetime.timezone.utc).timestamp() for t in times]
        for j, x in enumerate(D):
            h = x['hourly']; la, lo, e = NP[j]
            F = (h['temperature_2m'], h.get('relative_humidity_2m') or nan, h['precipitation'], h.get('snowfall_height') or nan,
                 h.get('direct_radiation') or nan, h.get('diffuse_radiation') or nan, h.get('wind_speed_10m') or nan)
            for k, t in enumerate(times):
                d = t[:10]
                if d < start.isoformat() or d > done.isoformat(): continue
                cz, az = sun(ts[k] - 1800, la, lo)
                for vi, asp in enumerate(VARIANTS):
                    hour(S[j][vi], F[0][k], F[1][k], F[2][k], F[3][k], F[4][k], F[5][k], F[6][k], cz, az, e, asp)
                if t[11:13] == '23' and d in st.get('hist', {}): H.setdefault(d, {})[j] = [depth_cm(s) for s in S[j]]
    pos = {k: j for j, k in enumerate(new)}
    pick = lambda arr, k, dflt: arr[idx[k]] if idx[k] is not None else dflt(k)
    st['s'] = [pick(st['s'], k, lambda k: [{a: round(v, 3) for a, v in x.items()} for x in S[pos[k]]]) for k in range(len(pts))]
    st['pv'] = [pick(st.get('pv') or [100.0] * len(idx), k, lambda k: 400.0) for k in range(len(pts))]
    st['ls'] = [pick(st.get('ls') or [None] * len(idx), k, lambda k: None) for k in range(len(pts))]
    st['hist'] = {d: [pick(v, k, lambda k: H.get(d, {}).get(pos[k], [0, 0, 0])) for k in range(len(pts))] for d, v in st.get('hist', {}).items()}
    st.pop('base', None); st['pts'] = pts
    return st


# ---------- physics ----------
def wetbulb(T, RH):     # Stull (2011), °C
    RH = max(5.0, min(100.0, RH))
    return (T * math.atan(0.151977 * (RH + 8.313659) ** 0.5) + math.atan(T + RH) - math.atan(RH - 1.676331)
            + 0.00391838 * RH ** 1.5 * math.atan(0.023101 * RH) - 4.686035)


def snow_fraction(T, RH, zs, e):
    f_tw = 1 / (1 + math.exp(2.2 * (wetbulb(T, RH if RH is not None else 85) - 1.0)))
    if zs is None: return f_tw
    f_zs = max(0.0, min(1.0, (e - zs + 100) / 200))       # 0 at 100 m below the snowfall height, 1 at 100 m above
    return 0.5 * (f_tw + f_zs)


def sun(ts, lat, lon):  # NOAA low-precision solar position -> (cos zenith, azimuth deg from north)
    d = ts / 86400 + 2440587.5 - 2451545.0
    g = math.radians(357.529 + 0.98560028 * d); q = 280.459 + 0.98564736 * d
    L = math.radians(q + 1.915 * math.sin(g) + 0.020 * math.sin(2 * g)); eps = math.radians(23.439 - 0.00000036 * d)
    ra = math.atan2(math.cos(eps) * math.sin(L), math.cos(L)); dec = math.asin(math.sin(eps) * math.sin(L))
    gmst = (18.697374558 + 24.06570982441908 * d) % 24; H = math.radians(gmst * 15 + lon) - ra; f = math.radians(lat)
    cz = math.sin(f) * math.sin(dec) + math.cos(f) * math.cos(dec) * math.cos(H)
    az = math.degrees(math.atan2(-math.sin(H), math.tan(dec) * math.cos(f) - math.sin(f) * math.cos(H))) % 360
    return cz, az


def radiation(gdir, gdif, cz, az, aspect, alb):
    """Shortwave on the surface (W/m²): horizontal for aspect None, else a 30° slope facing `aspect`."""
    gdir = gdir or 0.0; gdif = gdif or 0.0
    if cz <= HOR_CZ: gdir = 0.0                                          # sun behind the surrounding ridges
    if aspect is None: return gdir + gdif
    if cz <= HOR_CZ: dni = 0.0
    else: dni = min(1100.0, gdir / cz)
    b = math.radians(SLOPE); sz = math.sqrt(max(0.0, 1 - cz * cz))
    cos_i = cz * math.cos(b) + sz * math.sin(b) * math.cos(math.radians(az - aspect))
    return dni * max(0.0, cos_i) + gdif * (1 + math.cos(b)) / 2 + (gdir + gdif) * alb * (1 - math.cos(b)) / 2


def new_state(): return {'m': 0.0, 'l': 0.0, 'r': 100.0, 'a': 0.85}   # mass ice (mm), liquid (mm), density, albedo


def hour(s, T, RH, P, zs, gdir, gdif, U, cz, az, e, aspect):
    P = (P or 0.0) * PK
    if T is None: return
    fs = snow_fraction(T, RH, zs, e) if P > 0 else 0.0
    snow, rain = P * fs, P * (1 - fs)
    if snow > 0:
        rho_n = 67.92 + 51.25 * math.exp(T / 2.59)                     # Hedstrom & Pomeroy (1998)
        if U: rho_n += 25 * max(0.0, U - 5)                             # wind-packed
        rho_n = max(50.0, min(250.0, rho_n))
        old = s['m'] + s['l']
        s['r'] = (old + snow) / (old / s['r'] + snow / rho_n) if old > 0 else rho_n
        s['m'] += snow
        s['a'] = s['a'] + (0.85 - s['a']) * min(1.0, snow / 10)           # albedo refresh
    tot = s['m'] + s['l']
    if tot <= 0: return
    if rain > 0: s['l'] += rain
    melting = T > TT
    if melting:
        Q = radiation(gdir, gdif, cz, az, aspect, s['a']) * canopy(e)
        M = max(0.0, TF * T + SRF * (1 - s['a']) * Q) + rain * 4.18 * max(T, 0) / 334
        M = min(M, s['m']); s['m'] -= M; s['l'] += M
        s['a'] = (s['a'] - 0.5) * math.exp(-0.24 / 24) + 0.5
    else:
        s['a'] = max(0.5, s['a'] - 0.008 / 24)
        # strong sun on snow a little below the melt threshold: the surface still melts / sublimates on sunny slopes
        # (shady slopes keep their snow) - half strength, fading out at -4 °C, so the effect shows without dominating
        Mr = 0.0
        if T > -4 and (gdir or 0) > 50:
            Q = radiation(gdir, gdif, cz, az, aspect, s['a']) * canopy(e)
            Mr = min(s['m'], 0.35 * SRF * (1 - s['a']) * Q * (T + 4) / (TT + 4))
            if Mr > 0: s['m'] -= Mr; s['l'] += Mr
        if T < 0 and s['l'] > 0 and Mr <= 0:
            fr = min(s['l'], 0.05 * -T); s['l'] -= fr; s['m'] += fr
    hold = 0.1 * s['m']
    if s['l'] > hold: s['l'] = hold                                      # runoff
    rmax = 500.0 if (melting or s['l'] > 0.01 * s['m']) else 300.0
    if s['r'] < rmax: s['r'] = rmax + (s['r'] - rmax) * math.exp(-1 / 200)
    if s['m'] < 0.1: s.update(new_state())


def depth_cm(s): return round((s['m'] + s['l']) / s['r'] * 100) if s['m'] > 0 else 0


# ---------- satellite check ----------
def satellite_check(pts, S, today, ls=None):
    try:
        import numpy as np
        from PIL import Image
    except ImportError:
        print('satellite check skipped (numpy / Pillow missing)'); return
    mj = os.path.join(R, 'snowsat.json'); mp = os.path.join(R, 'snowsat.png')
    if not (os.path.exists(mj) and os.path.exists(mp)): print('satellite check skipped (no snowsat)'); return
    m = json.load(open(mj))
    if (today - datetime.date.fromisoformat(m['date'])).days > 1: print('satellite check skipped (snowsat from', m['date'], ')'); return
    sat = np.asarray(Image.open(mp).convert('RGB'))[::2, ::2]          # 80 m
    cls, age = sat[..., 0], sat[..., 1]
    w, s_, e_, n = m['bbox']; H, W = cls.shape
    lat = n - (np.arange(H) + 0.5) / H * (n - s_); lon = w + (np.arange(W) + 0.5) / W * (e_ - w)
    LON, LAT = np.meshgrid(lon, lat)
    # DEM z10 mosaic
    Z, TS = 10, 512; N = 2 ** Z
    gx = (LON + 180) / 360 * N * TS
    gy = (1 - np.log(np.tan(np.radians(LAT)) + 1 / np.cos(np.radians(LAT))) / math.pi) / 2 * N * TS
    x0, x1 = int(gx.min() // TS) - 1, int(gx.max() // TS) + 1; y0, y1 = int(gy.min() // TS) - 1, int(gy.max() // TS) + 1
    D = np.full(((y1 - y0 + 1) * TS, (x1 - x0 + 1) * TS), np.nan, np.float32)
    for ty in range(y0, y1 + 1):
        for tx in range(x0, x1 + 1):
            try:
                im = np.asarray(Image.open(io.BytesIO(get(f'https://tiles.mapterhorn.com/{Z}/{tx}/{ty}.webp'))).convert('RGB')).astype(np.float32)
                D[(ty - y0) * TS:(ty - y0 + 1) * TS, (tx - x0) * TS:(tx - x0 + 1) * TS] = im[..., 0] * 256 + im[..., 1] + im[..., 2] / 256 - 32768
            except Exception as ex: print('dem tile', tx, ty, ex)
    ix = (gx - x0 * TS).astype(int); iy = (gy - y0 * TS).astype(int)
    h = D[iy, ix]
    mpp = 40075016 * math.cos(math.radians((s_ + n) / 2)) / (N * TS)
    dzdx = (D[iy, np.minimum(ix + 1, D.shape[1] - 1)] - D[iy, np.maximum(ix - 1, 0)]) / (2 * mpp)
    dzdy = (D[np.minimum(iy + 1, D.shape[0] - 1), ix] - D[np.maximum(iy - 1, 0), ix]) / (2 * mpp)   # +y = south
    slope = np.degrees(np.arctan(np.hypot(dzdx, dzdy)))
    south = np.where(np.hypot(dzdx, dzdy) > 0, -dzdy / np.maximum(np.hypot(dzdx, dzdy), 1e-6), 0)   # +1 = faces south
    ok = (cls > 0) & (age <= 3) & np.isfinite(h)
    # point index for each pixel: same cell + nearest 250 m band
    idx = {}
    for i, (la, lo, e) in enumerate(pts): idx[(round(la / DLA), round(lo / DLO), e)] = i
    ck = np.round(LAT / DLA).astype(int); cl = np.round(LON / DLO).astype(int); band = (np.round((h - LOW) / STEP) * STEP + LOW)
    var = np.where((slope > 15) & (south < -0.5), 1, np.where((slope > 15) & (south > 0.5), 2, 0))
    cnt = {}
    sel = np.nonzero(ok); sdate = datetime.date.fromisoformat(m['date']).toordinal(); old = 0
    LS = [datetime.date.fromisoformat(x).toordinal() if x else 0 for x in (ls or [None] * len(pts))]
    for a, b, c, v, sn, ag in zip(ck[sel], cl[sel], band[sel], var[sel], cls[sel], age[sel]):
        i = idx.get((int(a), int(b), int(c)))
        if i is None: continue
        if sdate - int(ag) <= LS[i]: old += 1; continue        # the satellite saw it before the last snowfall there: the model knows better
        for vv in ({int(v)}):   # each pixel counts only for its own surface (flat = gentle or east/west slopes)
            k = (i, vv); t = cnt.get(k)
            if t is None: cnt[k] = t = [0, 0]
            t[0] += 1; t[1] += sn == 2
    bare = add = 0
    for (i, v), (nn, ns) in cnt.items():
        if nn < 30: continue
        f = ns / nn; st = S[i][v]
        # "bare" from 40-80 m pixels is weak evidence: snow under the forest canopy, in gullies and patches is not seen. Below the
        # tree line (1700 m) and on shady slopes the snow is only thinned; open ground above it is cleared only when clearly bare
        e = pts[i][2]
        if f < 0.10 and st['m'] > 0:
            if e >= 1700 and v != 1 and f < 0.04: st.update(new_state())
            else: k = 0.6 if (e < 1700 or v == 1) else 0.35; st['m'] *= k; st['l'] *= k
            bare += 1
        elif f > 0.60 and st['m'] < 10: st.update({'m': 15.0, 'l': 0.0, 'r': 150.0, 'a': 0.8}); add += 1
    print(f'satellite check ({m["date"]}): {len(cnt)} point-surfaces seen, {bare} set bare, {add} given snow; {old} pixels older than the last snowfall ignored')


# ---------- main ----------
def accepted(probe):
    ok = []
    for v in EXTRA:
        q = {'latitude': probe[0], 'longitude': probe[1], 'elevation': probe[2], 'hourly': ','.join(BASE + [v]), 'forecast_days': 1, 'models': 'icon_seamless'}
        try:
            h = json.loads(get(API + '?' + urllib.parse.urlencode(q, safe=',')))['hourly'].get(v) or []
            if any(x is not None for x in h): ok.append(v)
        except Exception as e: print('variable not available:', v, e)
    return ok


def fetch(pts, past, fut, V, pause=1):
    out = []
    for i in range(0, len(pts), 50):
        part = pts[i:i + 50]
        q = {'latitude': ','.join(str(p[0]) for p in part), 'longitude': ','.join(str(p[1]) for p in part),
             'elevation': ','.join(str(p[2]) for p in part), 'hourly': ','.join(V), 'past_days': past, 'forecast_days': fut,
             'timezone': 'GMT', 'wind_speed_unit': 'ms', 'models': 'icon_seamless'}
        j = json.loads(get(API + '?' + urllib.parse.urlencode(q, safe=',')))
        out += j if isinstance(j, list) else [j]
        time.sleep(pause)   # a long season fetch weighs ~4 Open-Meteo calls per point: stay under 600 a minute
    return out


def arso_obs():
    """ARSO snow stations (vreme.arso.gov.si snow_geojson): measured snow depth, usually the 07:00 reading."""
    try: j = json.loads(get('https://vreme.arso.gov.si/api/1.0/snow_geojson/'))
    except Exception as ex: print('ARSO snow data not available:', ex); return []
    out = []
    for f in j.get('features', []):
        p = f.get('properties', {}); c = (f.get('geometry') or {}).get('coordinates') or [None, None]
        try: alt = float(p.get('altitude'))
        except (TypeError, ValueError): continue
        best = None
        for d in p.get('days', []):
            for tl in d.get('timeline', []):
                v = tl.get('snow')
                try: cm = float(v)
                except (TypeError, ValueError): continue
                best = (tl.get('valid') or d.get('date') or '', cm)
        if best and c[0] is not None:
            out.append({'name': p.get('title', '?'), 'alt': alt, 'lat': c[1], 'lon': c[0], 'cm': best[1], 'valid': best[0]})
    return out


# ---------- Kalman filter / optimal interpolation of station snow depths ----------
# Every model point carries an error variance P (cm², flat surface). It grows each day (model error, more after snowfall)
# and shrinks where a station measures. The analysis is the Kalman update with background covariances
#   B_ab = sqrt(P_a P_b) · (1 + r/L) e^(−r/L) · e^(−(Δz/Lz)²)   (horizontal second-order autoregressive × height correlation,
#   as in operational snow-depth analysis - Brasnett 1999, ECMWF), observation error R = 5² + 5² + (0.15·obs)² cm².
L_H, L_Z = 20.0, 400.0
def corr(la1, lo1, z1, la2, lo2, z2):
    r = math.hypot((la1 - la2) * 111.3, (lo1 - lo2) * 111.3 * math.cos(math.radians(la1)))
    return (1 + r / L_H) * math.exp(-r / L_H) * math.exp(-((z1 - z2) / L_Z) ** 2)


def model_at(pts, val, la, lo, alt):
    """Flat model depth (and point index) at a station: nearest ~4 km cell within 8 km, interpolated between its 250 m levels."""
    cells = {}
    for i, (a, b, e) in enumerate(pts): cells.setdefault((a, b), []).append((e, i))
    best = None
    for (a, b), lv in cells.items():
        r = math.hypot((a - la) * 111.3, (b - lo) * 77)
        if r <= 8 and (best is None or r < best[0]): best = (r, sorted(lv))
    if not best: return None, None
    lv = best[1]
    if alt <= lv[0][0]: return (0.0 if alt < lv[0][0] - 150 else val(lv[0][1])), lv[0][1]
    if alt >= lv[-1][0]: return val(lv[-1][1]), lv[-1][1]
    for (e0, i0), (e1, i1) in zip(lv, lv[1:]):
        if e0 <= alt <= e1:
            f = (alt - e0) / (e1 - e0); return val(i0) * (1 - f) + val(i1) * f, (i0 if f < .5 else i1)


def analysis(pts, cur, PV, obs):
    try: import numpy as np
    except ImportError: print('Kalman update skipped (numpy missing)'); return []
    dflat = lambda i: depth_cm(cur[i][0])
    use = []
    for o in obs:
        mv, mi = model_at(pts, dflat, o['lat'], o['lon'], o['alt'])
        o['model'] = None if mv is None else round(mv)
        if mv is not None: use.append((o, mv, mi))
    if not use: print('Kalman update: no station near a model point'); return []
    n = len(use); sig = np.array([math.sqrt(PV[mi]) for _, _, mi in use])
    y = np.array([o['cm'] - mv for o, mv, _ in use])
    for o, mv, _ in use:                       # calibration signal: where there is snow (station or model), how far off is the model?
        if max(o['cm'], mv) >= 3: INNOV.append(math.log((o['cm'] + 5) / (mv + 5)))
    A = np.zeros((n, n))
    for a in range(n):
        for b in range(n):
            oa, ob = use[a][0], use[b][0]
            A[a, b] = sig[a] * sig[b] * corr(oa['lat'], oa['lon'], oa['alt'], ob['lat'], ob['lon'], ob['alt'])
        A[a, a] += 9 + (0.05 * use[a][0]['cm']) ** 2          # the station is right: ~3 cm + 5 % (spot vs cell)
    Ai = np.linalg.inv(A); w = Ai @ y
    changed = 0
    for i, (la, lo, e) in enumerate(pts):
        bi = np.array([math.sqrt(PV[i]) * sig[j] * corr(la, lo, e, use[j][0]['lat'], use[j][0]['lon'], use[j][0]['alt']) for j in range(n)])
        if bi.max() < 1e-3: continue
        inc = float(bi @ w); PV[i] = max(25.0, PV[i] - float(bi @ Ai @ bi))   # model error >= 5 cm: the next reading still counts
        d = dflat(i); dn = max(0.0, d + inc)
        if abs(dn - d) < 0.5: continue
        changed += 1
        for st in cur[i]:
            ds = depth_cm(st)
            if ds > 5:   # scale the pack (keeps its layering / density)
                k = max(0.0, min(8.0, dn / d if d > 20 else (ds + dn - d) / ds)); st['m'] *= k; st['l'] *= k   # thin flat pack: add the change, don't multiply slopes by a big ratio
                if st['m'] < 0.1: st.update(new_state())
            else:        # (almost) no snow in the model but the station has some: put the missing snow there as settled new snow
                t = ds * dn / d if d > 1 else ds + inc
                if t < 0.5: st.update(new_state())
                elif abs(t - ds) >= 0.5: st.update({'m': t * 2.0, 'l': 0.0, 'r': 200.0, 'a': 0.8})
    for o, mv, mi in use: o['after'] = round(model_at(pts, dflat, o['lat'], o['lon'], o['alt'])[0])
    print(f'Kalman update with {n} stations: {changed} model points changed')
    return [o for o, _, _ in use]


def main():
    pts = points(); today = datetime.datetime.now(datetime.timezone.utc).date()
    st = json.load(open(STATE)) if os.path.exists(STATE) else None
    pk_keep = st.get('pk') if st else None                                   # the learned snowfall multiplier survives a new model version
    if st and st.get('ver') == VER and st.get('pts') != pts: st = migrate(st, pts, today)
    if st and (st.get('ver') != VER or st.get('pts') != pts): print('new model version / points -> new season state'); st = None
    if st is None:
        y = today.year if (today.month, today.day) >= SEASON_START else today.year - 1
        start = max(datetime.date(y, *SEASON_START), today - datetime.timedelta(days=90))
        st = {'ver': VER, 'pts': pts, 'done': (start - datetime.timedelta(days=1)).isoformat(),
              's': [[new_state() for _ in VARIANTS] for _ in pts], 'hist': {}, 'pk': pk_keep or 1.0}
    done = datetime.date.fromisoformat(st['done']); S = st['s']
    PV = st.get('pv') or [100.0] * len(pts)                                  # error variance (cm²) per point, flat surface
    # two runs a day (morning: today's ARSO reading; evening: + the new satellite map). The saved state is "end of today" with a
    # forecast for the rest of the day, so a second run the same day starts again from the end of yesterday (kept in 'base') -
    # nothing is counted twice, today is recomputed with all that is known now.
    yday = today - datetime.timedelta(days=1); base = st.get('base')
    LSN = st.get('ls') or [None] * len(pts)                                   # last day with >= 2 mm of new snow (water), per point
    pk0 = st.get('pk', 1.0)                                                   # snowfall multiplier at the end of yesterday
    if done == today and base and base.get('done') == yday.isoformat():
        S = st['s'] = [[dict(x) for x in row] for row in base['s']]; PV = list(base['pv']); LSN = list(base.get('ls') or LSN); done = yday
        pk0 = base.get('pk', 1.0)
        print('another run today: recomputing today from the end of yesterday')
    if done == yday: st['base'] = {'done': yday.isoformat(), 's': [[dict(x) for x in row] for row in S], 'pv': list(PV), 'ls': list(LSN), 'pk': pk0}
    global PK; PK = pk0; INNOV.clear()
    print(f'snowfall multiplier (learned from the stations): {PK:.3f}')
    if (today - done).days <= 3: satellite_check(pts, S, today, LSN)
    V = BASE + accepted(pts[len(pts) // 2]); print('variables:', V)
    past = min(92, max(1, (today - done).days))
    print(len(pts), 'points ×', len(VARIANTS), 'surfaces; state done', done, '; past_days', past)
    D = fetch(pts, past, FUT, V)
    times = D[0]['hourly']['time']
    ts = [datetime.datetime.fromisoformat(t).replace(tzinfo=datetime.timezone.utc).timestamp() for t in times]
    days = sorted({t[:10] for t in times}); hist = st.get('hist', {})
    out_days = [d for d in sorted(set(hist) | set(days)) if d >= (today - datetime.timedelta(days=7)).isoformat()]
    depth = {d: hist[d] if d in hist else [[0, 0, 0] for _ in pts] for d in out_days}
    nan = [None] * len(times)
    F = []
    for i, x in enumerate(D):
        h = x['hourly']; la, lo, e = pts[i]
        F.append((h['temperature_2m'], h.get('relative_humidity_2m') or nan, h['precipitation'], h.get('snowfall_height') or nan,
                  h.get('direct_radiation') or nan, h.get('diffuse_radiation') or nan, h.get('wind_speed_10m') or nan,
                  [sun(t - 1800, la, lo) for t in ts]))                    # radiation = mean of the previous hour
    cur = [[dict(S[i][vi]) for vi in range(len(VARIANTS))] for i in range(len(pts))]
    prev = [depth_cm(cur[i][0]) for i in range(len(pts))]
    daysnow = [0.0] * len(pts)                                                 # new snow (mm water) of the day so far, flat

    def advance(k0, k1):
        for k in range(k0, k1):
            t = times[k]; d = t[:10]; dd = datetime.date.fromisoformat(d)
            if dd <= done: continue
            for i in range(len(pts)):
                T, RH, P, ZS, GD, GF, U, sp = F[i]; e = pts[i][2]
                for vi, asp in enumerate(VARIANTS):
                    hour(cur[i][vi], T[k], RH[k], P[k], ZS[k], GD[k], GF[k], U[k], sp[k][0], sp[k][1], e, asp)
                if P[k] and T[k] is not None: daysnow[i] += (P[k] or 0) * PK * snow_fraction(T[k], RH[k], ZS[k], e)
            if t[11:13] == '23':
                for i in range(len(pts)):
                    if d in depth: depth[d][i] = [depth_cm(s) for s in cur[i]]
                    if daysnow[i] >= 2.0 and dd <= today: LSN[i] = d
                    daysnow[i] = 0.0
                    if dd <= today:
                        S[i] = [dict(s) for s in cur[i]]
                        dn = depth_cm(cur[i][0]); PV[i] = min(2500.0, PV[i] + 4 + (0.3 * max(0, dn - prev[i])) ** 2); prev[i] = dn
                if dd == yday: st['base'] = {'done': d, 's': [[dict(x) for x in row] for row in S], 'pv': list(PV), 'ls': list(LSN)}

    # stations: each station's newest reading (manual ones 07:00, automatic ones later), assimilated in time order at the hour
    # of the reading, if that is after the saved state (= end of yesterday)
    obs = arso_obs(); used = []; groups = {}
    for o in obs: groups.setdefault(o['valid'][:13], []).append(o)
    tix = {t[:13]: k for k, t in enumerate(times)}
    hrs = [h for h in sorted(groups) if h in tix and datetime.date.fromisoformat(h[:10]) > done]
    k = 0
    for vd in hrs:
        advance(k, tix[vd] + 1); k = tix[vd] + 1
        used += analysis(pts, cur, PV, groups[vd]); print('stations at', vd, 'UTC:', len(groups[vd]))
    if not hrs: print('no new station readings', sorted(groups)[-3:] if groups else '')
    advance(k, len(times))
    last = times[-1][:10]
    if times[-1][11:13] != '23' and last in depth:
        for i in range(len(pts)): depth[last][i] = [depth_cm(s) for s in cur[i]]
    st['s'] = [[{k: round(v, 3) for k, v in x.items()} for x in row] for row in S]
    st['pv'] = [round(v, 1) for v in PV]
    st['done'] = today.isoformat(); st['ls'] = list(LSN)
    # learn: model systematically below the stations -> more snow from the same precipitation, above -> less (slowly, bounded)
    st['pk'] = round(min(CAL_MAX, max(CAL_MIN, PK * math.exp(CAL_RATE * sum(INNOV) / len(INNOV)))), 4) if INNOV else PK
    if INNOV: print(f'calibration: {len(INNOV)} readings, mean log ratio {sum(INNOV) / len(INNOV):+.3f} -> multiplier {PK:.3f} -> {st["pk"]:.3f} (from tomorrow)')
    st['hist'] = {d: depth[d] for d in out_days if d <= today.isoformat()}
    json.dump(st, open(STATE, 'w'), separators=(',', ':'))
    json.dump({'ver': VER, 'gen': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'), 'step': STEP, 'low': LOW,
               'slope': SLOPE, 'pts': pts, 'days': out_days, 'cm': [depth[d] for d in out_days], 'ls': LSN, 'pk': PK,
               'obs': [{k: o.get(k) for k in ('name', 'alt', 'lat', 'lon', 'cm', 'valid', 'model', 'after')} for o in obs]},
              open(OUT, 'w'), separators=(',', ':'))
    t = today.isoformat()
    if t in depth:
        for e in (1500, 2000, 2500):
            v = sorted(depth[t][i][0] for i in range(len(pts)) if pts[i][2] == e)
            if v: print(f'{e} m flat: median {v[len(v)//2]} cm, max {v[-1]} cm ({len(v)} points)')
    if obs:
        print('station            alt   measured   model before -> after (cm, flat, at the station height)')
        for o in sorted([o for o in obs if o.get('model') is not None], key=lambda o: -o['alt']):
            print(f"{o['name'][:18]:18s} {o['alt']:5.0f}  {o['cm']:6.0f}     {o.get('model') if o.get('model') is not None else '-':>6}  -> {o.get('after', '-')}")
    print('wrote', OUT, os.path.getsize(OUT) // 1024, 'kB')


if __name__ == '__main__':
    main()
