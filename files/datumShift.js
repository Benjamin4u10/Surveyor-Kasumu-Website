/**
 * datumShift.js
 *
 * Minna <-> WGS84 datum shift, via geocentric translation
 * (the same 3-parameter model used by PROJ's towgs84 mechanism).
 *
 * This is a genuinely different kind of transform from the NNO<->UTM
 * conversion in ogunConverter.js: NNO and UTM Minna share the same
 * ellipsoid (Clarke 1880) and are just two different map projections of it.
 * Minna and WGS84 are different ellipsoids entirely - shifting between them
 * requires a 3D geocentric translation, not a 2D grid fit.
 */

import { MINNA_ELLIPSOID, WGS84_ELLIPSOID, MINNA_TO_WGS84_SHIFT } from './constants.js';
import { geodeticToGeocentric, geocentricToGeodetic } from './ellipsoid.js';

/**
 * Convert a lat/lon on the Minna datum to a lat/lon on WGS84.
 *
 * @param {number} latDeg - latitude on Minna datum
 * @param {number} lonDeg - longitude on Minna datum
 * @param {number} [height=0] - ellipsoidal height (m)
 * @returns {{latDeg: number, lonDeg: number, height: number}} WGS84 lat/lon/height
 */
export function minnaToWgs84(latDeg, lonDeg, height = 0) {
  const { X, Y, Z } = geodeticToGeocentric(latDeg, lonDeg, height, MINNA_ELLIPSOID);

  const Xw = X + MINNA_TO_WGS84_SHIFT.dX;
  const Yw = Y + MINNA_TO_WGS84_SHIFT.dY;
  const Zw = Z + MINNA_TO_WGS84_SHIFT.dZ;

  return geocentricToGeodetic(Xw, Yw, Zw, WGS84_ELLIPSOID);
}

/**
 * Convert a lat/lon on WGS84 to a lat/lon on the Minna datum.
 *
 * @param {number} latDeg - latitude on WGS84
 * @param {number} lonDeg - longitude on WGS84
 * @param {number} [height=0] - ellipsoidal height (m)
 * @returns {{latDeg: number, lonDeg: number, height: number}} Minna lat/lon/height
 */
export function wgs84ToMinna(latDeg, lonDeg, height = 0) {
  const { X, Y, Z } = geodeticToGeocentric(latDeg, lonDeg, height, WGS84_ELLIPSOID);

  const Xm = X - MINNA_TO_WGS84_SHIFT.dX;
  const Ym = Y - MINNA_TO_WGS84_SHIFT.dY;
  const Zm = Z - MINNA_TO_WGS84_SHIFT.dZ;

  return geocentricToGeodetic(Xm, Ym, Zm, MINNA_ELLIPSOID);
}
