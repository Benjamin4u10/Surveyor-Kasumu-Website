# Kasumu Taiwo & Co. Ltd - website and Ogun State coordinate converter

React + Vite + Tailwind site. The survey tools (coordinate converter, traverse,
polygon area) run entirely in the browser; there is no server.

```
npm install
npm run dev      # local preview
npm test         # converter + survey maths checks
npm run build    # production build into dist/
```

## Where the maths lives

```
src/utils/
  surveyMath.js          what the site calls: convertCoordinates, traverse, area
  geo/
    constants.js         ellipsoids, datum shift, projection parameters, AT6 origin
    transverseMercator.js  forward / inverse Transverse Mercator
    ellipsoid.js, datumShift.js   Minna <-> WGS84
    ogunConverter.js     the conversions themselves
    controlPoints.js     the 32 published control points (used for checking)
    localFit.js          old fitted transform, kept only for comparison
```

`src/utils/geo/` is plain JavaScript with no dependencies, so it runs the same
in the browser and in Node and can be moved behind an API later without changes.

```js
import {
  nnoToUtmMinna, utmMinnaToNno,
  at6LocalToUtmMinna, utmMinnaToAt6Local,
  utmMinnaToWgs84LatLon, wgs84LatLonToUtmMinna,
  utmMinnaToWgs84Utm, wgs84UtmToUtmMinna,
} from './src/utils/geo/index.js';

nnoToUtmMinna({ northing: 351622.583, easting: 108918.920 });
// -> { northing: 793528.952, easting: 543822.126 }

at6LocalToUtmMinna({ northing: 4494.821, easting: 5376.253 });
// -> { northing: 793528.952, easting: 543822.126 }

utmMinnaToWgs84LatLon({ northing: 793528.952, easting: 543822.126 });
// -> { latDeg: 7.17983719, lonDeg: 3.39610813 }
```

## How each conversion works

| Conversion | Method | Accuracy |
|---|---|---|
| NNO <-> UTM Minna 31N | Exact reprojection. NNO is the Nigeria West Belt grid (EPSG:26391: Transverse Mercator, central meridian 4°30'E, latitude of origin 4°N, scale 0.99975, false easting 230738.26 m) on the same Minna datum as UTM Minna, so the point goes NNO grid -> Minna lat/lon -> UTM zone 31N. | Reproduces the published Ogun State control table to about 3 mm |
| AT6 local <-> NNO | The AT6 values are added to the AT6 station's NNO coordinates (347127.762 N, 103542.667 E). | Exact, given the assumption below |
| UTM Minna <-> WGS84 (lat/lon or UTM) | Datum shift: geodetic -> geocentric -> Minna to WGS84 translation (dX=-92, dY=-93, dZ=122) -> geodetic, then re-projected to UTM if needed. | About +/-1 to 3 m (limit of the published national shift) |

### Why the fitted transform was replaced

Earlier versions converted NNO <-> UTM Minna with a Helmert fit through the
control table (one state-wide fit, later a "local fit" through the nearest 6
points). That was approximating a conversion that has an exact formula: the fit
missed by 0.1 to 3 m depending on location, while the exact reprojection matches
28 of the 32 control points to better than 1 cm.

The four rows that do not match to 1 cm look like single-digit slips in the
transcribed table (OKUN-OWA 94 mm, ODOGBOLU/O.C.S.2T 27 mm, IJU/W.R.1_a 13 mm,
OMU 9 mm). The five rows excluded earlier are confirmed as transcription errors:
each is out by a digit slip (30 m, 700 m, 2.9 km, 10 km, 29.8 km). All nine are
worth correcting against the original document.

## Things to confirm before relying on this for sealed work

- **AT6 orientation.** AT6 local coordinates are treated as offsets measured on
  the NNO grid (parallel to NNO grid north). If AT6 plans are instead oriented
  to UTM grid north, the result differs by about 3.3 m per kilometre from the
  AT6 station (23 m at Obantoko, 7 km out). One point with known
  coordinates in both systems settles it.
- **Minna -> WGS84 shift.** The 3-parameter shift is the commonly published
  national value and is good to a few metres. For boundary or legal work, use
  the parameters currently endorsed by OSGOF. This only affects conversions to
  or from WGS84 / Google Earth; NNO, AT6 and UTM Minna are unaffected.
- **Zone.** UTM values are for zone 31N (0° to 6°E). The site warns when a
  point falls outside it.

## Tests

`npm test` runs 59 checks: all 32 control points in both directions, a
cross-check of the projection against an independent Krueger-series
implementation (agrees to 0.001 mm), the datum shift against an independent
Molodensky implementation, round trips between every pair of systems, input
validation, traverse and area.
