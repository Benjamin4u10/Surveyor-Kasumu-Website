/**
 * transverseMercator.js
 *
 * Generic Transverse Mercator forward (lat/lon -> N/E) and inverse
 * (N/E -> lat/lon) projection, following Snyder's standard formulas
 * (used by UTM and by most national grid systems, including Nigeria's).
 *
 * Not specific to any one zone or ellipsoid - all parameters are passed in,
 * so the same code serves UTM zone 31N on either Minna or WGS84.
 */

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * @typedef {Object} TMParams
 * @property {number} a - ellipsoid semi-major axis (m)
 * @property {number} invF - ellipsoid inverse flattening
 * @property {number} centralMeridian - degrees E
 * @property {number} falseEasting - m
 * @property {number} falseNorthing - m
 * @property {number} scaleFactor - central meridian scale factor (k0)
 * @property {number} [latOrigin] - degrees, defaults to 0 (UTM convention)
 */

/**
 * Forward projection: geodetic (lat, lon) -> Transverse Mercator (N, E).
 *
 * @param {number} latDeg
 * @param {number} lonDeg
 * @param {TMParams} params
 * @returns {{northing: number, easting: number}}
 */
export function forwardTM(latDeg, lonDeg, params) {
  const { a, invF, centralMeridian, falseEasting, falseNorthing, scaleFactor } = params;
  const latOrigin = params.latOrigin || 0;

  const f = 1 / invF;
  const e2 = 2 * f - f * f;
  const ePrime2 = e2 / (1 - e2);

  const lat = latDeg * DEG2RAD;
  const lon = lonDeg * DEG2RAD;
  const lon0 = centralMeridian * DEG2RAD;
  const lat0 = latOrigin * DEG2RAD;

  const sinLat = Math.sin(lat);
  const cosLat = Math.cos(lat);
  const tanLat = Math.tan(lat);

  const N = a / Math.sqrt(1 - e2 * sinLat * sinLat);
  const T = tanLat * tanLat;
  const C = ePrime2 * cosLat * cosLat;
  const A = cosLat * (lon - lon0);

  const M = meridianArc(lat, a, e2);
  const M0 = meridianArc(lat0, a, e2);

  const easting =
    falseEasting +
    scaleFactor *
      N *
      (A +
        ((1 - T + C) * Math.pow(A, 3)) / 6 +
        ((5 - 18 * T + T * T + 72 * C - 58 * ePrime2) * Math.pow(A, 5)) / 120);

  const northing =
    falseNorthing +
    scaleFactor *
      (M -
        M0 +
        N * tanLat *
          (Math.pow(A, 2) / 2 +
            ((5 - T + 9 * C + 4 * C * C) * Math.pow(A, 4)) / 24 +
            ((61 - 58 * T + T * T + 600 * C - 330 * ePrime2) * Math.pow(A, 6)) / 720));

  return { northing, easting };
}

/**
 * Inverse projection: Transverse Mercator (N, E) -> geodetic (lat, lon).
 *
 * @param {number} northing
 * @param {number} easting
 * @param {TMParams} params
 * @returns {{latDeg: number, lonDeg: number}}
 */
export function inverseTM(northing, easting, params) {
  const { a, invF, centralMeridian, falseEasting, falseNorthing, scaleFactor } = params;
  const latOrigin = params.latOrigin || 0;

  const f = 1 / invF;
  const e2 = 2 * f - f * f;
  const ePrime2 = e2 / (1 - e2);
  const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));

  const lon0 = centralMeridian * DEG2RAD;
  const lat0 = latOrigin * DEG2RAD;

  const M0 = meridianArc(lat0, a, e2);
  const M = M0 + (northing - falseNorthing) / scaleFactor;
  const mu = M / (a * (1 - e2 / 4 - (3 * e2 * e2) / 64 - (5 * Math.pow(e2, 3)) / 256));

  const lat1 =
    mu +
    ((3 * e1) / 2 - (27 * Math.pow(e1, 3)) / 32) * Math.sin(2 * mu) +
    ((21 * e1 * e1) / 16 - (55 * Math.pow(e1, 4)) / 32) * Math.sin(4 * mu) +
    ((151 * Math.pow(e1, 3)) / 96) * Math.sin(6 * mu) +
    ((1097 * Math.pow(e1, 4)) / 512) * Math.sin(8 * mu);

  const sinLat1 = Math.sin(lat1);
  const cosLat1 = Math.cos(lat1);
  const tanLat1 = Math.tan(lat1);

  const N1 = a / Math.sqrt(1 - e2 * sinLat1 * sinLat1);
  const T1 = tanLat1 * tanLat1;
  const C1 = ePrime2 * cosLat1 * cosLat1;
  const R1 = (a * (1 - e2)) / Math.pow(1 - e2 * sinLat1 * sinLat1, 1.5);
  const D = (easting - falseEasting) / (N1 * scaleFactor);

  const lat =
    lat1 -
    (N1 * tanLat1 / R1) *
      (Math.pow(D, 2) / 2 -
        ((5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * ePrime2) * Math.pow(D, 4)) / 24 +
        ((61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * ePrime2 - 3 * C1 * C1) *
          Math.pow(D, 6)) /
          720);

  const lon =
    lon0 +
    (D -
      ((1 + 2 * T1 + C1) * Math.pow(D, 3)) / 6 +
      ((5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * ePrime2 + 24 * T1 * T1) * Math.pow(D, 5)) /
        120) /
      cosLat1;

  return { latDeg: lat * RAD2DEG, lonDeg: lon * RAD2DEG };
}

/**
 * Meridian arc length from the equator to a given latitude.
 * @private
 */
function meridianArc(lat, a, e2) {
  const e4 = e2 * e2;
  const e6 = e4 * e2;
  return a * (
    (1 - e2 / 4 - (3 * e4) / 64 - (5 * e6) / 256) * lat -
    ((3 * e2) / 8 + (3 * e4) / 32 + (45 * e6) / 1024) * Math.sin(2 * lat) +
    ((15 * e4) / 256 + (45 * e6) / 1024) * Math.sin(4 * lat) -
    ((35 * e6) / 3072) * Math.sin(6 * lat)
  );
}
