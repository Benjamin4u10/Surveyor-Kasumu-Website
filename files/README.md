# Ogun State Coordinate Converter

Plain JavaScript (ES modules), no dependencies, no framework. Works identically
in the browser (Vite/React) and in Node, so it's safe to use now and move to
a backend later without changes.

## Install

Copy the `src/` folder into your project, e.g. as `src/lib/geo/`:

```
your-project/
  src/
    lib/
      geo/
        constants.js
        ellipsoid.js
        transverseMercator.js
        datumShift.js
        ogunConverter.js
        index.js
```

## Usage

```js
import {
  nnoToUtmMinna,          // state-wide fit (fast, but ~3m misclosure - see below)
  nnoToUtmMinnaLocal,      // LOCAL fit (recommended for actual survey work)
  utmMinnaToNno,
  utmMinnaToNnoLocal,
  at6LocalToUtmMinna,
  utmMinnaToAt6Local,
  utmMinnaToWgs84LatLon,
  wgs84LatLonToUtmMinna,
  utmMinnaToWgs84Utm,
  wgs84UtmToUtmMinna,
} from './lib/geo/index.js';

// RECOMMENDED for survey work: local fit using nearest control points
nnoToUtmMinnaLocal({ northing: 335647.724, easting: 114213.219 });
// -> {
//   northing: 777576.030, easting: 549166.628,
//   rmse: 0.505,   // misclosure in metres for THIS specific fit
//   pointsUsed: [ {name: 'OWODE/CCS2.ZT1205', distance: 11708}, ... ]
// }

// Faster but looser: state-wide fit (all 32 control points averaged)
nnoToUtmMinna({ northing: 335647.724, easting: 114213.219 });
// -> { northing: 777576.390, easting: 549168.639 }
// (no rmse/pointsUsed returned - it's a fixed global transform)

// UTM Minna zone 31N -> NNO grid, local fit
utmMinnaToNnoLocal({ northing: 777576.030, easting: 549166.628 });

// AT6 (Obantoko) local station offset -> UTM Minna (uses local fit internally)
at6LocalToUtmMinna({ northing: 4494.821, easting: 5376.253 });
// -> { northing: 793528.874, easting: 543822.201, rmse: 0.505, pointsUsed: [...] }

// UTM Minna zone 31N -> WGS84 lat/lon (for Google Maps / Google Earth)
utmMinnaToWgs84LatLon({ northing: 793512.885, easting: 543838.542 });
// -> { latDeg: 7.1797, lonDeg: 3.3963 }

// UTM Minna zone 31N -> WGS84 UTM zone 31N (to type directly into
// Google Earth with Show Lat/Long set to "Universal Transverse Mercator")
utmMinnaToWgs84Utm({ northing: 793512.885, easting: 543838.542 });
// -> { northing: 793632.148, easting: 543750.341 }
```

Every function has a `...To...` inverse (see `ogunConverter.js`), so all four
systems (NNO, UTM Minna, AT6 local, WGS84) can convert to and from each other.

## Local fit vs state-wide fit - use local for real survey work

**Use `nnoToUtmMinnaLocal` / `utmMinnaToNnoLocal` for anything survey-grade.**
The plain `nnoToUtmMinna` / `utmMinnaToNno` functions use ONE fixed
transform derived from averaging all 32 control points across the entire
state. That's fast and simple, but it averages away real local variation in
distortion, producing ~2.96m RMSE.

`nnoToUtmMinnaLocal(point, k)` instead finds the `k` nearest control points
to wherever you're actually working and fits a fresh transform from just
those, every time you call it. Because nearby points share almost the same
local distortion, this tracks reality far more closely:

| Method | Misclosure (RMSE) |
|---|---|
| State-wide fit (32 points) | ~2.96 m |
| Local fit, nearest 6 points | ~0.1 - 0.5 m (varies by area) |
| Local fit, nearest 4 points | often < 0.2 m, but less redundancy to catch a bad point |

Both local and state-wide functions return the same shape input/output for
northing/easting, but the local versions additionally return `rmse` (the
misclosure for that specific fit) and `pointsUsed` (which control points and
how far away, in metres) - **check these every time**. A `rmse` that jumps
above ~1m, or a `pointsUsed` list with unexpectedly large distances, is a
signal you're working somewhere the control network is sparse or a nearby
row might be one of the undetected data-entry errors - worth manually
cross-checking against the source document before trusting the result.

Default `k=6` balances stability (enough points to have some redundancy)
against locality (not so many that you're back to averaging over a wide
area). For very tight clusters of control points, `k=4` can tighten the fit
further; for sparse areas, you may need to raise `k` and expect a larger
`rmse`.


## How each conversion works

| Conversion | Method |
|---|---|
| NNO ↔ UTM Minna (local, recommended) | 2D conformal (Helmert) fit using only the nearest `k` control points to the query location. Misclosure typically 0.1-0.5m. |
| NNO ↔ UTM Minna (state-wide) | Same Helmert method, but fit once across all 32 control points. Simpler/faster, but ~2.96m misclosure. |
| AT6 local ↔ UTM Minna | Local offset added to AT6's own NNO origin, then routed through the local Helmert fit (nearest control points to AT6). |
| UTM Minna ↔ WGS84 (lat/lon or UTM) | Genuine datum shift: geodetic → geocentric (X,Y,Z) → apply Minna→WGS84 translation (ΔX=−92, ΔY=−93, ΔZ=122) → geocentric → geodetic. Then re-projected to UTM if needed. |

## AT6 now uses the local fit by default

Earlier drafts of this module used AT6's own single-point offset, then
briefly switched to routing AT6 through the state-wide fit. Both are now
superseded: `at6LocalToUtmMinna` uses the **local fit** (nearest control
points to AT6/Obantoko), which is both more accurate (0.5m RMSE vs. either
of the earlier approaches) and consistent with how every other NNO-space
conversion in this module now works.

## Accuracy and known limitations

- **Even the local fit is bounded by source-data quality.** The control
  point table was transcribed from a photographed document. Five rows were
  detected and excluded as clear transcription errors (residuals of
  600m-28km against the rest of the fit). Any *undetected* small errors in
  the remaining 32 rows will show up as an unexpectedly high `rmse` on
  whichever local fit happens to use that row - always check `rmse` and
  `pointsUsed`, and cross-check against the original document if a value
  looks off.
- Local fits need at least 3-4 nearby control points to be meaningful. In
  parts of Ogun State where the table's control points are sparse, `k`
  neighbours may end up spanning a wider area than ideal, and `rmse` will
  rise accordingly - the function will still run, but treat the result with
  more caution and consider it a flag to source additional local control
  points if this matters for a specific job.
- The Minna→WGS84 shift (ΔX=−92, ΔY=−93, ΔZ=122) is a commonly published
  approximate 3-parameter shift, accurate to roughly ±1-3m locally. It is
  NOT locally fitted the way the NNO↔UTM Minna conversion now is - it's a
  national-average constant. For legal/cadastral/boundary-dispute work,
  verify against the parameters currently endorsed by the Office of the
  Surveyor-General of the Federation (OSGOF) rather than relying on this
  alone.
- This is **not** the mathematically exact NNO ↔ UTM conversion (that would
  require NNO's official projection parameters — central meridian, false
  origin, scale factor — directly from OSGOF, and a proper two-step
  reprojection rather than a curve fit). The local Helmert fit gets very
  close in practice (well under a metre in well-covered areas) but remains
  an approximation, not an exact closed-form transformation.

## Running the tests

```
npm test
```

23 checks: forward conversions against known values, round-trip consistency
(convert A→B→A and confirm you land back where you started) for every
conversion pair, an RMSE check across all 32 clean control points, and a
direct local-vs-state-wide misclosure comparison.
