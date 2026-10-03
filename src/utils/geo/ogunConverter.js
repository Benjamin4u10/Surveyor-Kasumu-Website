/**
 * ogunConverter.js
 *
 * High-level conversion functions for Ogun State surveying coordinates.
 * This is the file you'll actually import and call from the UI.
 *
 * Covers:
 *   - NNO grid          <-> UTM Minna zone 31N   (exact reprojection, same datum)
 *   - AT6 local origin  <-> NNO / UTM Minna      (offset from the AT6 station)
 *   - UTM Minna zone 31N <-> WGS84 lat/lon        (geocentric datum shift)
 *   - UTM Minna zone 31N <-> WGS84 UTM zone 31N   (datum shift + reprojection)
 *
 * All functions take/return plain {northing, easting} or {latDeg, lonDeg}
 * objects - no framework dependency, safe to use in browser or Node.
 */

import { NIGERIA_WEST_BELT, AT6_ORIGIN, MINNA_ELLIPSOID, WGS84_ELLIPSOID, UTM_ZONE_31N } from './constants.js';
import { forwardTM, inverseTM } from './transverseMercator.js';
import { minnaToWgs84, wgs84ToMinna } from './datumShift.js';
import { nnoToUtmMinnaLocal, utmMinnaToNnoLocal } from './localFit.js';
import { CONTROL_POINTS } from './controlPoints.js';

// Legacy fitted transforms, kept only for comparison - see localFit.js.
export { nnoToUtmMinnaLocal, utmMinnaToNnoLocal };

const NNO_PROJECTION = { ...NIGERIA_WEST_BELT, ...MINNA_ELLIPSOID };
const UTM_MINNA_PROJECTION = { ...UTM_ZONE_31N, ...MINNA_ELLIPSOID };
const UTM_WGS84_PROJECTION = { ...UTM_ZONE_31N, ...WGS84_ELLIPSOID };

// ---------------------------------------------------------------------------
// NNO <-> UTM Minna zone 31N  (exact reprojection on the Minna datum)
// ---------------------------------------------------------------------------

/**
 * Convert an NNO grid coordinate to latitude/longitude on the Minna datum.
 * @param {{northing: number, easting: number}} nno
 * @returns {{latDeg: number, lonDeg: number}}
 */
export function nnoToMinnaLatLon({ northing, easting }) {
  return inverseTM(northing, easting, NNO_PROJECTION);
}

/**
 * Convert an NNO grid coordinate to UTM Minna zone 31N.
 * @param {{northing: number, easting: number}} nno
 * @returns {{northing: number, easting: number}}
 */
export function nnoToUtmMinna(nno) {
  const { latDeg, lonDeg } = nnoToMinnaLatLon(nno);
  return forwardTM(latDeg, lonDeg, UTM_MINNA_PROJECTION);
}

/**
 * Convert a UTM Minna zone 31N coordinate back to NNO grid.
 * @param {{northing: number, easting: number}} utm
 * @returns {{northing: number, easting: number}}
 */
export function utmMinnaToNno({ northing, easting }) {
  const { latDeg, lonDeg } = inverseTM(northing, easting, UTM_MINNA_PROJECTION);
  return forwardTM(latDeg, lonDeg, NNO_PROJECTION);
}

// ---------------------------------------------------------------------------
// AT6 local origin <-> NNO / UTM Minna zone 31N
//
// AT6 local coordinates are treated as northing/easting offsets from the
// AT6 station measured on the NNO grid (i.e. parallel to NNO grid north).
// ---------------------------------------------------------------------------

/**
 * Convert a LOCAL northing/easting offset from the AT6 (Abeokuta) station
 * into a full NNO grid coordinate.
 * @param {{northing: number, easting: number}} local - offset from AT6, in metres
 * @returns {{northing: number, easting: number}}
 */
export function at6LocalToNno({ northing, easting }) {
  return {
    northing: AT6_ORIGIN.nno.northing + northing,
    easting: AT6_ORIGIN.nno.easting + easting,
  };
}

/**
 * Convert a full NNO grid coordinate into a LOCAL offset from the AT6 station.
 * @param {{northing: number, easting: number}} nno
 * @returns {{northing: number, easting: number}}
 */
export function nnoToAt6Local({ northing, easting }) {
  return {
    northing: northing - AT6_ORIGIN.nno.northing,
    easting: easting - AT6_ORIGIN.nno.easting,
  };
}

/**
 * Convert a LOCAL offset from the AT6 station into UTM Minna zone 31N.
 * @param {{northing: number, easting: number}} local - offset from AT6, in metres
 * @returns {{northing: number, easting: number}}
 */
export function at6LocalToUtmMinna(local) {
  return nnoToUtmMinna(at6LocalToNno(local));
}

/**
 * Convert a UTM Minna zone 31N coordinate into a LOCAL offset from the
 * AT6 station.
 * @param {{northing: number, easting: number}} utm
 * @returns {{northing: number, easting: number}}
 */
export function utmMinnaToAt6Local(utm) {
  return nnoToAt6Local(utmMinnaToNno(utm));
}

// ---------------------------------------------------------------------------
// Check against the published control table
// ---------------------------------------------------------------------------

/**
 * Find the control point of the Ogun State conversion table nearest to an
 * NNO coordinate, and report how closely the reprojection reproduces that
 * point's published UTM Minna value. Useful as an on-screen sanity check.
 *
 * @param {{northing: number, easting: number}} nno
 * @returns {{name: string, distance: number, residual: number}} distance and
 *   residual in metres
 */
export function nearestControlCheck({ northing, easting }) {
  let best = null;
  let bestDist = Infinity;
  for (const p of CONTROL_POINTS) {
    const dist = Math.hypot(p.nnoN - northing, p.nnoE - easting);
    if (dist < bestDist) {
      bestDist = dist;
      best = p;
    }
  }
  const computed = nnoToUtmMinna({ northing: best.nnoN, easting: best.nnoE });
  return {
    name: best.name,
    distance: bestDist,
    residual: Math.hypot(computed.northing - best.utmN, computed.easting - best.utmE),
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
  const minnaLatLon = inverseTM(northing, easting, UTM_MINNA_PROJECTION);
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
  return forwardTM(minnaLatLon.latDeg, minnaLatLon.lonDeg, UTM_MINNA_PROJECTION);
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
  return forwardTM(latDeg, lonDeg, UTM_WGS84_PROJECTION);
}

/**
 * Convert a WGS84 UTM zone 31N coordinate to UTM Minna zone 31N.
 *
 * @param {{northing: number, easting: number}} wgs84Utm
 * @returns {{northing: number, easting: number}}
 */
export function wgs84UtmToUtmMinna({ northing, easting }) {
  const wgs84LatLon = inverseTM(northing, easting, UTM_WGS84_PROJECTION);
  const minnaLatLon = wgs84ToMinna(wgs84LatLon.latDeg, wgs84LatLon.lonDeg);
  return forwardTM(minnaLatLon.latDeg, minnaLatLon.lonDeg, UTM_MINNA_PROJECTION);
}

// ---------------------------------------------------------------------------
// Convenience combined shortcuts
// ---------------------------------------------------------------------------

/** NNO grid -> WGS84 lat/lon (e.g. for a "search on Google Maps" link) */
export function nnoToWgs84LatLon(nno) {
  return utmMinnaToWgs84LatLon(nnoToUtmMinna(nno));
}

/** AT6 local offset -> WGS84 lat/lon */
export function at6LocalToWgs84LatLon(local) {
  return utmMinnaToWgs84LatLon(at6LocalToUtmMinna(local));
}
