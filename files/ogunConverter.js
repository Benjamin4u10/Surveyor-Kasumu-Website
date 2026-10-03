/**
 * ogunConverter.js
 *
 * High-level conversion functions for Ogun State surveying coordinates.
 * This is the file you'll actually import and call from the UI.
 *
 * Covers:
 *   - NNO grid          <-> UTM Minna zone 31N   (Helmert fit, see constants.js)
 *   - AT6 local origin   -> UTM Minna zone 31N   (local-to-station offset)
 *   - UTM Minna zone 31N <-> WGS84 lat/lon        (geocentric datum shift)
 *   - UTM Minna zone 31N <-> WGS84 UTM zone 31N   (datum shift + reprojection)
 *
 * All functions take/return plain {northing, easting} or {latDeg, lonDeg}
 * objects - no framework dependency, safe to use in browser or Node.
 */

import { NNO_TO_UTM_MINNA_HELMERT, AT6_ORIGIN, MINNA_ELLIPSOID, WGS84_ELLIPSOID, UTM_ZONE_31N } from './constants.js';
import { forwardTM, inverseTM } from './transverseMercator.js';
import { minnaToWgs84, wgs84ToMinna } from './datumShift.js';
import { nnoToUtmMinnaLocal, utmMinnaToNnoLocal } from './localFit.js';

export { nnoToUtmMinnaLocal, utmMinnaToNnoLocal };

// ---------------------------------------------------------------------------
// NNO <-> UTM Minna zone 31N  (Helmert fit)
// ---------------------------------------------------------------------------

/**
 * Convert an NNO grid coordinate to UTM Minna zone 31N.
 * @param {{northing: number, easting: number}} nno
 * @returns {{northing: number, easting: number}}
 */
export function nnoToUtmMinna({ northing, easting }) {
  const { a, b, tx, ty } = NNO_TO_UTM_MINNA_HELMERT;
  return {
    easting: a * easting - b * northing + tx,
    northing: b * easting + a * northing + ty,
  };
}

/**
 * Convert a UTM Minna zone 31N coordinate back to NNO grid.
 * Inverse of the Helmert similarity transform above.
 * @param {{northing: number, easting: number}} utm
 * @returns {{northing: number, easting: number}}
 */
export function utmMinnaToNno({ northing, easting }) {
  const { a, b, tx, ty } = NNO_TO_UTM_MINNA_HELMERT;
  const denom = a * a + b * b;
  const x = easting - tx;
  const y = northing - ty;
  return {
    easting: (x * a + y * b) / denom,
    northing: (y * a - x * b) / denom,
  };
}

// ---------------------------------------------------------------------------
// AT6 local origin <-> UTM Minna zone 31N
// ---------------------------------------------------------------------------

/**
 * Convert a coordinate given as a LOCAL northing/easting offset from the
 * AT6 (Obantoko) station into UTM Minna zone 31N.
 *
 * Uses a local Helmert fit (nearest control points to AT6) rather than the
 * state-wide fit, for the best achievable accuracy in the Obantoko area.
 *
 * @param {{northing: number, easting: number}} local - offset from AT6, in metres
 * @param {number} [k=6] - number of nearest control points to use in the local fit
 * @returns {{northing: number, easting: number, rmse: number, pointsUsed: Array}}
 */
export function at6LocalToUtmMinna({ northing, easting }, k = 6) {
  const fullNno = {
    northing: AT6_ORIGIN.nno.northing + northing,
    easting: AT6_ORIGIN.nno.easting + easting,
  };
  return nnoToUtmMinnaLocal(fullNno, k);
}

/**
 * Convert a UTM Minna zone 31N coordinate into a LOCAL northing/easting
 * offset from the AT6 (Obantoko) station.
 *
 * @param {{northing: number, easting: number}} utm
 * @param {number} [k=6]
 * @returns {{northing: number, easting: number, rmse: number, pointsUsed: Array}}
 */
export function utmMinnaToAt6Local({ northing, easting }, k = 6) {
  const result = utmMinnaToNnoLocal({ northing, easting }, k);
  return {
    northing: result.northing - AT6_ORIGIN.nno.northing,
    easting: result.easting - AT6_ORIGIN.nno.easting,
    rmse: result.rmse,
    pointsUsed: result.pointsUsed,
  };
}

// ---------------------------------------------------------------------------
// UTM Minna zone 31N <-> WGS84 lat/lon
// ---------------------------------------------------------------------------

/**
 * Convert a UTM Minna zone 31N coordinate to WGS84 latitude/longitude.
 * @param {{northing: number, easting: number}} utm
 * @returns {{latDeg: number, lonDeg: number}}
 */
export function utmMinnaToWgs84LatLon({ northing, easting }) {
  const minnaLatLon = inverseTM(northing, easting, {
    ...UTM_ZONE_31N,
    a: MINNA_ELLIPSOID.a,
    invF: MINNA_ELLIPSOID.invF,
  });
  const { latDeg, lonDeg } = minnaToWgs84(minnaLatLon.latDeg, minnaLatLon.lonDeg);
  return { latDeg, lonDeg };
}

/**
 * Convert a WGS84 latitude/longitude to UTM Minna zone 31N.
 * @param {{latDeg: number, lonDeg: number}} latLon
 * @returns {{northing: number, easting: number}}
 */
export function wgs84LatLonToUtmMinna({ latDeg, lonDeg }) {
  const minnaLatLon = wgs84ToMinna(latDeg, lonDeg);
  return forwardTM(minnaLatLon.latDeg, minnaLatLon.lonDeg, {
    ...UTM_ZONE_31N,
    a: MINNA_ELLIPSOID.a,
    invF: MINNA_ELLIPSOID.invF,
  });
}

// ---------------------------------------------------------------------------
// UTM Minna zone 31N <-> WGS84 UTM zone 31N
// (what you type directly into Google Earth / Google Maps / GPS units)
// ---------------------------------------------------------------------------

/**
 * Convert a UTM Minna zone 31N coordinate to WGS84 UTM zone 31N.
 * This is the coordinate you should type into Google Earth (with
 * Show Lat/Long set to "Universal Transverse Mercator").
 *
 * @param {{northing: number, easting: number}} utmMinna
 * @returns {{northing: number, easting: number}}
 */
export function utmMinnaToWgs84Utm({ northing, easting }) {
  const { latDeg, lonDeg } = utmMinnaToWgs84LatLon({ northing, easting });
  return forwardTM(latDeg, lonDeg, {
    ...UTM_ZONE_31N,
    a: WGS84_ELLIPSOID.a,
    invF: WGS84_ELLIPSOID.invF,
  });
}

/**
 * Convert a WGS84 UTM zone 31N coordinate to UTM Minna zone 31N.
 *
 * @param {{northing: number, easting: number}} wgs84Utm
 * @returns {{northing: number, easting: number}}
 */
export function wgs84UtmToUtmMinna({ northing, easting }) {
  const wgs84LatLon = inverseTM(northing, easting, {
    ...UTM_ZONE_31N,
    a: WGS84_ELLIPSOID.a,
    invF: WGS84_ELLIPSOID.invF,
  });
  const minnaLatLon = wgs84ToMinna(wgs84LatLon.latDeg, wgs84LatLon.lonDeg);
  return forwardTM(minnaLatLon.latDeg, minnaLatLon.lonDeg, {
    ...UTM_ZONE_31N,
    a: MINNA_ELLIPSOID.a,
    invF: MINNA_ELLIPSOID.invF,
  });
}

// ---------------------------------------------------------------------------
// Convenience combined shortcuts
// ---------------------------------------------------------------------------

/** NNO grid -> WGS84 lat/lon (e.g. for a "search on Google Maps" link) */
export function nnoToWgs84LatLon(nno) {
  return utmMinnaToWgs84LatLon(nnoToUtmMinna(nno));
}

/** AT6 local offset -> WGS84 lat/lon */
export function at6LocalToWgs84LatLon(local, k = 6) {
  return utmMinnaToWgs84LatLon(at6LocalToUtmMinna(local, k));
}
