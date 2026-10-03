/**
 * ellipsoid.js
 *
 * Generic geodetic (lat/lon/height) <-> geocentric (X/Y/Z) conversions.
 * Not specific to any datum - takes ellipsoid parameters as arguments,
 * so the same functions serve both Minna (Clarke 1880) and WGS84.
 */

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * Convert geodetic coordinates (lat, lon, height) to geocentric (X, Y, Z).
 *
 * @param {number} latDeg - latitude in decimal degrees
 * @param {number} lonDeg - longitude in decimal degrees
 * @param {number} height - ellipsoidal height in metres (default 0)
 * @param {{a: number, invF: number}} ellipsoid
 * @returns {{X: number, Y: number, Z: number}}
 */
export function geodeticToGeocentric(latDeg, lonDeg, height, ellipsoid) {
  const { a, invF } = ellipsoid;
  const f = 1 / invF;
  const e2 = 2 * f - f * f;

  const lat = latDeg * DEG2RAD;
  const lon = lonDeg * DEG2RAD;
  const h = height || 0;

  const sinLat = Math.sin(lat);
  const cosLat = Math.cos(lat);
  const nu = a / Math.sqrt(1 - e2 * sinLat * sinLat);

  const X = (nu + h) * cosLat * Math.cos(lon);
  const Y = (nu + h) * cosLat * Math.sin(lon);
  const Z = (nu * (1 - e2) + h) * sinLat;

  return { X, Y, Z };
}

/**
 * Convert geocentric coordinates (X, Y, Z) to geodetic (lat, lon, height).
 * Uses Bowring's closed-form approximation, refined with one Newton iteration
 * on latitude for accuracy well beyond survey-grade needs.
 *
 * @param {number} X
 * @param {number} Y
 * @param {number} Z
 * @param {{a: number, invF: number}} ellipsoid
 * @returns {{latDeg: number, lonDeg: number, height: number}}
 */
export function geocentricToGeodetic(X, Y, Z, ellipsoid) {
  const { a, invF } = ellipsoid;
  const f = 1 / invF;
  const e2 = 2 * f - f * f;
  const b = a * (1 - f);
  const ep2 = (a * a - b * b) / (b * b);

  const p = Math.sqrt(X * X + Y * Y);
  const theta = Math.atan2(Z * a, p * b);

  let lat = Math.atan2(
    Z + ep2 * b * Math.pow(Math.sin(theta), 3),
    p - e2 * a * Math.pow(Math.cos(theta), 3)
  );
  const lon = Math.atan2(Y, X);

  // Refine latitude and height iteratively (converges in a couple of steps)
  let height = 0;
  for (let i = 0; i < 5; i++) {
    const sinLat = Math.sin(lat);
    const nu = a / Math.sqrt(1 - e2 * sinLat * sinLat);
    height = p / Math.cos(lat) - nu;
    lat = Math.atan2(Z, p * (1 - e2 * (nu / (nu + height))));
  }

  return {
    latDeg: lat * RAD2DEG,
    lonDeg: lon * RAD2DEG,
    height,
  };
}
