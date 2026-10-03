/**
 * Surveyor Kasumu Technical Geospatial & Surveying Math Engine
 * Supports:
 * - AT6 local origin (Abeokuta) <-> NNO <-> UTM Zone 31N Minna Datum
 * - UTM Zone 31N Minna <-> WGS84 (Lat/Lon and UTM Zone 31N)
 * - Forward & Inverse Traverse Computation (Deg Min Sec)
 * - Polygon Shoelace Area Calculation
 */

import {
  nnoToUtmMinna,
  utmMinnaToNno,
  nnoToMinnaLatLon,
  at6LocalToNno,
  nnoToAt6Local,
  nearestControlCheck,
  wgs84LatLonToUtmMinna,
  wgs84UtmToUtmMinna,
  utmMinnaToWgs84LatLon,
  utmMinnaToWgs84Utm
} from './geo/index.js';

// Convert Degrees, Minutes, Seconds to Decimal Degrees
export function dmsToDecimal(deg, min, sec) {
  const d = parseFloat(deg) || 0;
  const m = parseFloat(min) || 0;
  const s = parseFloat(sec) || 0;
  const sign = d < 0 || Object.is(d, -0) ? -1 : 1;
  return sign * (Math.abs(d) + m / 60 + s / 3600);
}

// Convert Decimal Degrees to Deg, Min, Sec object (magnitude only, sign returned separately).
// Rounds in whole units of the last seconds decimal so 59.999" never shows as 60.00".
export function decimalToDms(decimalDeg, secDecimals = 2) {
  const factor = 10 ** secDecimals;
  const units = Math.round(Math.abs(decimalDeg) * 3600 * factor);
  const deg = Math.floor(units / (3600 * factor));
  const rem = units - deg * 3600 * factor;
  const min = Math.floor(rem / (60 * factor));
  const sec = (rem - min * 60 * factor) / factor;

  return { deg, min, sec, sign: decimalDeg < 0 ? -1 : 1 };
}

// Format Bearing as string (e.g. 142° 34' 12.50")
export function formatBearingStr(deg, min, sec) {
  const d = String(deg).padStart(3, '0');
  const m = String(min).padStart(2, '0');
  const s = Number(sec).toFixed(2).padStart(5, '0');
  return `${d}° ${m}' ${s}"`;
}

// Format a latitude or longitude as DMS with hemisphere (e.g. 7° 10' 46.8912" N)
export function formatLatLonDms(decimalDeg, axis) {
  const { deg, min, sec, sign } = decimalToDms(decimalDeg, 4);
  const hemisphere = axis === 'lat' ? (sign < 0 ? 'S' : 'N') : (sign < 0 ? 'W' : 'E');
  return `${deg}° ${String(min).padStart(2, '0')}' ${sec.toFixed(4).padStart(7, '0')}" ${hemisphere}`;
}

/**
 * FORWARD TRAVERSE COMPUTATION
 * Calculates E2, N2 given E1, N1, Bearing (DMS) & Distance (m)
 */
export function computeForwardTraverse(e1, n1, deg, min, sec, distance) {
  const decDeg = dmsToDecimal(deg, min, sec);
  const rad = (decDeg * Math.PI) / 180;

  const dist = parseFloat(distance) || 0;
  const deltaE = dist * Math.sin(rad);
  const deltaN = dist * Math.cos(rad);

  const e2 = (parseFloat(e1) || 0) + deltaE;
  const n2 = (parseFloat(n1) || 0) + deltaN;

  return {
    e2: Number(e2.toFixed(3)),
    n2: Number(n2.toFixed(3)),
    deltaE: Number(deltaE.toFixed(3)),
    deltaN: Number(deltaN.toFixed(3))
  };
}

/**
 * INVERSE TRAVERSE COMPUTATION
 * Calculates Bearing (DMS) & Distance given E1, N1 & E2, N2
 */
export function computeInverseTraverse(e1, n1, e2, n2) {
  const dE = (parseFloat(e2) || 0) - (parseFloat(e1) || 0);
  const dN = (parseFloat(n2) || 0) - (parseFloat(n1) || 0);

  const distance = Math.sqrt(dE * dE + dN * dN);

  let rad = Math.atan2(dE, dN); // angle from North clockwise
  let decDeg = (rad * 180) / Math.PI;
  if (decDeg < 0) {
    decDeg += 360;
  }

  const dms = decimalToDms(decDeg);
  dms.deg %= 360; // 359° 59' 59.999" rounds up to 000° 00' 00.00"

  return {
    distance: Number(distance.toFixed(3)),
    bearingDecimal: Number(decDeg.toFixed(4)),
    dms,
    bearingStr: formatBearingStr(dms.deg, dms.min, dms.sec),
    deltaE: Number(dE.toFixed(3)),
    deltaN: Number(dN.toFixed(3))
  };
}

/**
 * COORDINATE SYSTEMS
 * AT6          - northing/easting offsets from the AT6 station (Abeokuta), on the NNO grid
 * NNO          - Nigerian National Origin grid (Minna / Nigeria West Belt)
 * UTM31N       - UTM Zone 31N on the Minna Datum
 * WGS84_UTM    - UTM Zone 31N on WGS84 (Google Earth / GPS receivers)
 * WGS84_LATLON - WGS84 Latitude/Longitude (Google Maps / GPS)
 */
export const COORDINATE_SYSTEMS = [
  { id: 'AT6', label: 'AT6 Local Origin (Abeokuta)', short: 'AT6 Local' },
  { id: 'NNO', label: 'NNO (Nigerian National Origin)', short: 'NNO' },
  { id: 'UTM31N', label: 'UTM Zone 31N (Minna Datum)', short: 'UTM 31N Minna' },
  { id: 'WGS84_UTM', label: 'WGS84 UTM Zone 31N (Google Earth)', short: 'UTM 31N WGS84' },
  { id: 'WGS84_LATLON', label: 'WGS84 Latitude/Longitude', short: 'WGS84 Lat/Lon' },
];

// A worked example per system - the same point (Obantoko, Abeokuta) in each.
export const EXAMPLE_INPUTS = {
  AT6: { northing: '4494.821', easting: '5376.253' },
  NNO: { northing: '351622.583', easting: '108918.920' },
  UTM31N: { northing: '793528.952', easting: '543822.126' },
  WGS84_UTM: { northing: '793648.215', easting: '543733.926' },
  WGS84_LATLON: { lat: '7.17983719', lon: '3.39610813' },
};

function parseNumber(value) {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string' || value.trim() === '') return NaN;
  return Number(value);
}

/**
 * COORDINATE SYSTEM CONVERSION
 * Converts a point from any supported system to any other, and also returns
 * the same point in every system (`systems`) plus a check against the
 * nearest published control point (`check`).
 *
 * Returns { error } instead if the input cannot be converted.
 */
export function convertCoordinates({ systemFrom, systemTo, easting, northing, lat, lon }) {
  const warnings = [];
  let nno;
  let utmMinna;
  let wgs84Utm = null;
  let wgs84 = null;

  // Step 1: bring the input onto the Minna datum (NNO grid + UTM Minna)
  if (systemFrom === 'WGS84_LATLON') {
    const latDeg = parseNumber(lat);
    const lonDeg = parseNumber(lon);
    if (!Number.isFinite(latDeg) || !Number.isFinite(lonDeg)) {
      return { error: 'Enter both latitude and longitude as decimal degrees.' };
    }
    if (Math.abs(latDeg) > 90 || Math.abs(lonDeg) > 180) {
      return { error: 'Latitude must be within ±90° and longitude within ±180°.' };
    }
    wgs84 = { lat: latDeg, lon: lonDeg };
    utmMinna = wgs84LatLonToUtmMinna({ latDeg, lonDeg });
    nno = utmMinnaToNno(utmMinna);
  } else {
    const input = { northing: parseNumber(northing), easting: parseNumber(easting) };
    if (!Number.isFinite(input.northing) || !Number.isFinite(input.easting)) {
      return { error: 'Enter both easting and northing in metres.' };
    }

    if (systemFrom === 'AT6') {
      if (Math.abs(input.northing) > 100000 || Math.abs(input.easting) > 100000) {
        warnings.push('AT6 values are offsets from the AT6 station, normally a few kilometres at most. These look like full grid coordinates. Check the origin system.');
      }
      nno = at6LocalToNno(input);
      utmMinna = nnoToUtmMinna(nno);
    } else if (systemFrom === 'NNO') {
      nno = input;
      utmMinna = nnoToUtmMinna(nno);
    } else if (systemFrom === 'UTM31N') {
      utmMinna = input;
      nno = utmMinnaToNno(utmMinna);
    } else if (systemFrom === 'WGS84_UTM') {
      wgs84Utm = input;
      utmMinna = wgs84UtmToUtmMinna(input);
      nno = utmMinnaToNno(utmMinna);
    } else {
      return { error: 'Unknown origin system.' };
    }
  }

  // Step 2: express the point in every system
  const at6 = nnoToAt6Local(nno);
  if (!wgs84) {
    const res = utmMinnaToWgs84LatLon(utmMinna);
    wgs84 = { lat: res.latDeg, lon: res.lonDeg };
  }
  if (!wgs84Utm) wgs84Utm = utmMinnaToWgs84Utm(utmMinna);

  const systems = {
    AT6: at6,
    NNO: nno,
    UTM31N: utmMinna,
    WGS84_UTM: wgs84Utm,
    WGS84_LATLON: wgs84,
  };

  const allFinite = [at6, nno, utmMinna, wgs84Utm].every((p) => Number.isFinite(p.northing) && Number.isFinite(p.easting))
    && Number.isFinite(wgs84.lat) && Number.isFinite(wgs84.lon);
  if (!allFinite || !systems[systemTo]) {
    return { error: 'These values cannot be converted. Check the origin system and the figures entered.' };
  }

  // Step 3: sanity checks on where the point actually falls
  const minna = nnoToMinnaLatLon(nno);
  const check = nearestControlCheck(nno);
  if (warnings.length > 0) {
    // the origin system is already in doubt; one warning is enough
  } else if (minna.lonDeg < 0 || minna.lonDeg > 6) {
    warnings.push('This point falls outside UTM Zone 31N (0° to 6°E), so the UTM values are not valid for it.');
  } else if (check.distance > 100000) {
    warnings.push(`This point is ${Math.round(check.distance / 1000)} km from the nearest Ogun State control point. Check the origin system and the figures entered.`);
  }

  const target = systems[systemTo];
  return {
    systemFrom,
    systemTo,
    easting: target.easting ?? null,
    northing: target.northing ?? null,
    lat: target.lat ?? null,
    lon: target.lon ?? null,
    systems,
    check,
    warnings,
  };
}

/**
 * CADASTRAL POLYGON AREA COMPUTATION
 * Computes Area using Shoelace algorithm from a list of coordinate vertices [{e, n}]
 */
export function computePolygonArea(points) {
  const vertices = (points || []).map((p) => ({ e: parseNumber(p.e), n: parseNumber(p.n) }));

  if (vertices.length < 3 || vertices.some((p) => !Number.isFinite(p.e) || !Number.isFinite(p.n))) {
    return {
      areaSqMeters: 0,
      hectares: 0,
      acres: 0,
      plots600: 0,
      plots500: 0,
      plots60x120: 0,
      perimeter: 0,
      status: vertices.length < 3 ? 'Minimum 3 points required' : 'Enter easting and northing for every point'
    };
  }

  let areaSum = 0;
  let perimeter = 0;
  const count = vertices.length;
  const origin = vertices[0]; // work relative to the first vertex to keep full precision on large grid values

  for (let i = 0; i < count; i++) {
    const current = vertices[i];
    const next = vertices[(i + 1) % count];

    areaSum += ((current.e - origin.e) * (next.n - origin.n)) - ((next.e - origin.e) * (current.n - origin.n));
    perimeter += Math.hypot(next.e - current.e, next.n - current.n);
  }

  const areaSqMeters = Math.abs(areaSum) / 2;
  const hectares = areaSqMeters / 10000;
  const acres = areaSqMeters / 4046.85642;
  const plots600 = areaSqMeters / 600;
  const plots500 = areaSqMeters / 500;
  const plots60x120 = areaSqMeters / 668.9;

  return {
    areaSqMeters: Number(areaSqMeters.toFixed(2)),
    hectares: Number(hectares.toFixed(4)),
    acres: Number(acres.toFixed(3)),
    plots600: Number(plots600.toFixed(2)),
    plots500: Number(plots500.toFixed(2)),
    plots60x120: Number(plots60x120.toFixed(2)),
    perimeter: Number(perimeter.toFixed(2)),
    status: 'Valid Polygon'
  };
}
