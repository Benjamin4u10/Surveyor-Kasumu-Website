import {
  nnoToUtmMinna,
  utmMinnaToNno,
  nnoToMinnaLatLon,
  nnoToUtmMinnaLocal,
  at6LocalToUtmMinna,
  utmMinnaToAt6Local,
  at6LocalToNno,
  nearestControlCheck,
  utmMinnaToWgs84LatLon,
  wgs84LatLonToUtmMinna,
  utmMinnaToWgs84Utm,
  wgs84UtmToUtmMinna,
} from './src/utils/geo/ogunConverter.js';
import { CONTROL_POINTS, EXCLUDED_ROWS } from './src/utils/geo/controlPoints.js';
import { forwardTM, inverseTM } from './src/utils/geo/transverseMercator.js';
import { minnaToWgs84 } from './src/utils/geo/datumShift.js';
import {
  MINNA_ELLIPSOID,
  WGS84_ELLIPSOID,
  MINNA_TO_WGS84_SHIFT,
  NIGERIA_WEST_BELT,
  UTM_ZONE_31N,
  AT6_ORIGIN,
} from './src/utils/geo/constants.js';
import {
  convertCoordinates,
  computeForwardTraverse,
  computeInverseTraverse,
  computePolygonArea,
  decimalToDms,
  formatLatLonDms,
  COORDINATE_SYSTEMS,
  EXAMPLE_INPUTS,
} from './src/utils/surveyMath.js';

let passed = 0;
let failed = 0;

function check(label, actual, expected, tol) {
  const ok = Math.abs(actual - expected) <= tol;
  if (ok) {
    passed++;
    console.log(`  PASS  ${label}: ${actual.toFixed(Math.abs(expected) < 1000 ? 8 : 3)} (expected ~${expected}, tol ${tol})`);
  } else {
    failed++;
    console.log(`  FAIL  ${label}: got ${actual}, expected ~${expected} (tol ${tol})`);
  }
}

function assert(label, condition, detail = '') {
  if (condition) {
    passed++;
    console.log(`  PASS  ${label}${detail ? ` (${detail})` : ''}`);
  } else {
    failed++;
    console.log(`  FAIL  ${label}${detail ? ` (${detail})` : ''}`);
  }
}

// ---------------------------------------------------------------------------
// Independent implementations, used only to cross-check the module.
// ---------------------------------------------------------------------------

const RAD = Math.PI / 180;

// Transverse Mercator by the Krueger n-series (Karney 2011), a different
// formulation from the Snyder series in transverseMercator.js.
function kruegerSetup({ a, invF }) {
  const f = 1 / invF;
  const n = f / (2 - f);
  const n2 = n * n, n3 = n2 * n, n4 = n3 * n;
  return {
    e: Math.sqrt(2 * f - f * f),
    A: (a / (1 + n)) * (1 + n2 / 4 + n4 / 64),
    alpha: [
      n / 2 - (2 * n2) / 3 + (5 * n3) / 16 + (41 * n4) / 180,
      (13 * n2) / 48 - (3 * n3) / 5 + (557 * n4) / 1440,
      (61 * n3) / 240 - (103 * n4) / 140,
      (49561 * n4) / 161280,
    ],
    beta: [
      n / 2 - (2 * n2) / 3 + (37 * n3) / 96 - n4 / 360,
      n2 / 48 + n3 / 15 - (437 * n4) / 1440,
      (17 * n3) / 480 - (37 * n4) / 840,
      (4397 * n4) / 161280,
    ],
  };
}

function kruegerXiEta(latDeg, dLonRad, k) {
  const sinLat = Math.sin(latDeg * RAD);
  const t = Math.sinh(Math.atanh(sinLat) - k.e * Math.atanh(k.e * sinLat));
  const xiP = Math.atan2(t, Math.cos(dLonRad));
  const etaP = Math.atanh(Math.sin(dLonRad) / Math.sqrt(1 + t * t));
  let xi = xiP, eta = etaP;
  k.alpha.forEach((al, i) => {
    const j = 2 * (i + 1);
    xi += al * Math.sin(j * xiP) * Math.cosh(j * etaP);
    eta += al * Math.cos(j * xiP) * Math.sinh(j * etaP);
  });
  return { xi, eta };
}

function kruegerForward(latDeg, lonDeg, proj, ellipsoid) {
  const k = kruegerSetup(ellipsoid);
  const { xi, eta } = kruegerXiEta(latDeg, (lonDeg - proj.centralMeridian) * RAD, k);
  const xi0 = kruegerXiEta(proj.latOrigin || 0, 0, k).xi;
  return {
    easting: proj.falseEasting + proj.scaleFactor * k.A * eta,
    northing: proj.falseNorthing + proj.scaleFactor * k.A * (xi - xi0),
  };
}

function kruegerInverse(northing, easting, proj, ellipsoid) {
  const k = kruegerSetup(ellipsoid);
  const xi0 = kruegerXiEta(proj.latOrigin || 0, 0, k).xi;
  const xi = (northing - proj.falseNorthing) / (proj.scaleFactor * k.A) + xi0;
  const eta = (easting - proj.falseEasting) / (proj.scaleFactor * k.A);
  let xiP = xi, etaP = eta;
  k.beta.forEach((be, i) => {
    const j = 2 * (i + 1);
    xiP -= be * Math.sin(j * xi) * Math.cosh(j * eta);
    etaP -= be * Math.cos(j * xi) * Math.sinh(j * eta);
  });
  // conformal -> geodetic latitude by fixed-point iteration
  const sinChi = Math.sin(xiP) / Math.cosh(etaP);
  const psi = Math.atanh(sinChi);
  let sinLat = sinChi;
  for (let i = 0; i < 12; i++) sinLat = Math.tanh(psi + k.e * Math.atanh(k.e * sinLat));
  return {
    latDeg: Math.asin(sinLat) / RAD,
    lonDeg: proj.centralMeridian + Math.atan2(Math.sinh(etaP), Math.cos(xiP)) / RAD,
  };
}

// Standard Molodensky datum shift, a different formulation from the
// geocentric translation in datumShift.js (agrees to a few millimetres).
function molodensky(latDeg, lonDeg, from, to, shift) {
  const lat = latDeg * RAD, lon = lonDeg * RAD;
  const fFrom = 1 / from.invF, fTo = 1 / to.invF;
  const a = from.a, b = a * (1 - fFrom);
  const e2 = 2 * fFrom - fFrom * fFrom;
  const da = to.a - a, df = fTo - fFrom;
  const sinLat = Math.sin(lat), cosLat = Math.cos(lat);
  const w = Math.sqrt(1 - e2 * sinLat * sinLat);
  const nu = a / w;
  const rho = (a * (1 - e2)) / (w * w * w);
  const dLat = (-shift.dX * sinLat * Math.cos(lon) - shift.dY * sinLat * Math.sin(lon) + shift.dZ * cosLat
    + (da * nu * e2 * sinLat * cosLat) / a
    + df * (rho * (a / b) + nu * (b / a)) * sinLat * cosLat) / rho;
  const dLon = (-shift.dX * Math.sin(lon) + shift.dY * Math.cos(lon)) / (nu * cosLat);
  return { latDeg: latDeg + dLat / RAD, lonDeg: lonDeg + dLon / RAD };
}

// ---------------------------------------------------------------------------

console.log('=== Test 1: NNO -> UTM Minna against all 32 published control points ===');
{
  let sumSq = 0, worst = 0, worstName = '', within1cm = 0;
  for (const p of CONTROL_POINTS) {
    const r = nnoToUtmMinna({ northing: p.nnoN, easting: p.nnoE });
    const d = Math.hypot(r.northing - p.utmN, r.easting - p.utmE);
    sumSq += d * d;
    if (d < 0.01) within1cm++;
    if (d > worst) { worst = d; worstName = p.name; }
  }
  const rmse = Math.sqrt(sumSq / CONTROL_POINTS.length);
  console.log(`  RMSE ${rmse.toFixed(4)} m, worst ${worst.toFixed(3)} m at ${worstName}, ${within1cm}/32 within 1 cm`);
  assert('RMSE under 2 cm', rmse < 0.02);
  assert('every control point within 10 cm', worst < 0.1);
  assert('at least 28 of 32 control points within 1 cm', within1cm >= 28);
}

console.log('\n=== Test 2: UTM Minna -> NNO against all 32 published control points ===');
{
  let worst = 0;
  for (const p of CONTROL_POINTS) {
    const r = utmMinnaToNno({ northing: p.utmN, easting: p.utmE });
    worst = Math.max(worst, Math.hypot(r.northing - p.nnoN, r.easting - p.nnoE));
  }
  assert('every control point within 10 cm', worst < 0.1, `worst ${worst.toFixed(3)} m`);
}

console.log('\n=== Test 3: Projection cross-check against independent Krueger-series implementation ===');
{
  let worstFwd = 0, worstInv = 0;
  const nnoProj = { ...NIGERIA_WEST_BELT, ...MINNA_ELLIPSOID };
  const utmProj = { ...UTM_ZONE_31N, ...MINNA_ELLIPSOID };
  for (const p of CONTROL_POINTS) {
    const module = nnoToMinnaLatLon({ northing: p.nnoN, easting: p.nnoE });
    const indep = kruegerInverse(p.nnoN, p.nnoE, NIGERIA_WEST_BELT, MINNA_ELLIPSOID);
    worstInv = Math.max(worstInv, Math.abs(module.latDeg - indep.latDeg), Math.abs(module.lonDeg - indep.lonDeg));

    for (const proj of [nnoProj, utmProj]) {
      const a = forwardTM(indep.latDeg, indep.lonDeg, proj);
      const b = kruegerForward(indep.latDeg, indep.lonDeg, proj, MINNA_ELLIPSOID);
      worstFwd = Math.max(worstFwd, Math.hypot(a.northing - b.northing, a.easting - b.easting));
    }
  }
  assert('inverse projection agrees to 1e-9 degrees (~0.1 mm)', worstInv < 1e-9, `worst ${worstInv.toExponential(2)} deg`);
  assert('forward projection agrees to 0.5 mm', worstFwd < 0.0005, `worst ${(worstFwd * 1000).toFixed(3)} mm`);
}

console.log('\n=== Test 4: NNO <-> UTM Minna round trip ===');
{
  const start = { northing: 335647.724, easting: 114213.219 };
  const back = utmMinnaToNno(nnoToUtmMinna(start));
  check('northing round-trip', back.northing, start.northing, 0.0005);
  check('easting round-trip', back.easting, start.easting, 0.0005);
}

console.log('\n=== Test 5: AT6 local offset -> UTM Minna (Obantoko example) ===');
{
  const atOrigin = at6LocalToUtmMinna({ northing: 0, easting: 0 });
  check('zero offset lands on published AT6 northing', atOrigin.northing, AT6_ORIGIN.utmMinna.northing, 0.005);
  check('zero offset lands on published AT6 easting', atOrigin.easting, AT6_ORIGIN.utmMinna.easting, 0.005);

  const result = at6LocalToUtmMinna({ northing: 4494.821, easting: 5376.253 });
  check('northing', result.northing, 793528.952, 0.001);
  check('easting', result.easting, 543822.126, 0.001);

  const back = utmMinnaToAt6Local(result);
  check('northing round-trip', back.northing, 4494.821, 0.0005);
  check('easting round-trip', back.easting, 5376.253, 0.0005);
}

console.log('\n=== Test 6: Exact reprojection vs the old fitted transform ===');
{
  const query = { northing: 335647.724, easting: 114213.219 };
  const exact = nnoToUtmMinna(query);
  const fitted = nnoToUtmMinnaLocal(query, 6);
  const gap = Math.hypot(exact.northing - fitted.northing, exact.easting - fitted.easting);
  console.log(`  exact:  N=${exact.northing.toFixed(3)} E=${exact.easting.toFixed(3)}`);
  console.log(`  fitted: N=${fitted.northing.toFixed(3)} E=${fitted.easting.toFixed(3)}  (differs by ${gap.toFixed(3)} m, fit RMSE ${fitted.rmse.toFixed(3)} m)`);
  assert('fitted transform stays within 1 m of the exact value', gap < 1);
}

console.log('\n=== Test 7: Nearest control check ===');
{
  const c = nearestControlCheck(at6LocalToNno({ northing: 10, easting: -10 }));
  assert('nearest control to the AT6 station is ABEOKUTA/A.T.6', c.name === 'ABEOKUTA/A.T.6', c.name);
  check('distance to it', c.distance, Math.hypot(10, 10), 0.001);
  assert('residual at that control under 1 cm', c.residual < 0.01, `${(c.residual * 1000).toFixed(1)} mm`);
}

console.log('\n=== Test 8: Excluded rows really are transcription errors ===');
{
  for (const p of EXCLUDED_ROWS) {
    const r = nnoToUtmMinna({ northing: p.nnoN, easting: p.nnoE });
    const d = Math.hypot(r.northing - p.utmN, r.easting - p.utmE);
    assert(`${p.name} disagrees with its own row`, d > 20, `${d.toFixed(1)} m`);
  }
}

console.log('\n=== Test 9: UTM Minna -> WGS84 lat/lon ===');
{
  const utm = { northing: 793512.885, easting: 543838.542 };
  const result = utmMinnaToWgs84LatLon(utm);
  // Reference from an earlier pyproj run (EPSG:26331 -> EPSG:4326)
  check('latitude vs pyproj', result.latDeg, 7.179692, 1e-6);
  check('longitude vs pyproj', result.lonDeg, 3.396257, 1e-6);

  // Independent path: Krueger inverse + Molodensky shift
  const minna = kruegerInverse(utm.northing, utm.easting, UTM_ZONE_31N, MINNA_ELLIPSOID);
  const indep = molodensky(minna.latDeg, minna.lonDeg, MINNA_ELLIPSOID, WGS84_ELLIPSOID, MINNA_TO_WGS84_SHIFT);
  check('latitude vs independent Molodensky', result.latDeg, indep.latDeg, 2e-7);
  check('longitude vs independent Molodensky', result.lonDeg, indep.lonDeg, 2e-7);

  const back = wgs84LatLonToUtmMinna(result);
  check('northing round-trip', back.northing, utm.northing, 0.001);
  check('easting round-trip', back.easting, utm.easting, 0.001);
}

console.log('\n=== Test 10: Datum shift is the published Minna -> WGS84 translation ===');
{
  // The same lat/lon on Minna and on WGS84 are roughly 100 m apart on the ground in south-west Nigeria
  const w = minnaToWgs84(7.1386, 3.3483);
  const metres = Math.hypot((w.latDeg - 7.1386) * 110574, (w.lonDeg - 3.3483) * 110480);
  assert('shift magnitude is plausible for Nigeria (50-200 m)', metres > 50 && metres < 200, `${metres.toFixed(1)} m`);
}

console.log('\n=== Test 11: UTM Minna <-> WGS84 UTM zone 31N ===');
{
  const utm = { northing: 793512.885, easting: 543838.542 };
  const result = utmMinnaToWgs84Utm(utm);
  // Reference from an earlier pyproj run: E=543750.376, N=793632.178
  check('northing vs pyproj', result.northing, 793632.178, 0.05);
  check('easting vs pyproj', result.easting, 543750.376, 0.05);

  const back = wgs84UtmToUtmMinna(result);
  check('northing round-trip', back.northing, utm.northing, 0.001);
  check('easting round-trip', back.easting, utm.easting, 0.001);
}

console.log('\n=== Test 12: Site converter - every system pair round-trips ===');
{
  const ids = COORDINATE_SYSTEMS.map((s) => s.id);
  const asInput = (id, r) => (id === 'WGS84_LATLON'
    ? { lat: r.systems[id].lat, lon: r.systems[id].lon }
    : { northing: r.systems[id].northing, easting: r.systems[id].easting });

  const reference = convertCoordinates({ systemFrom: 'AT6', systemTo: 'UTM31N', ...EXAMPLE_INPUTS.AT6 });
  let worst = 0;
  for (const from of ids) {
    for (const to of ids) {
      if (from === to) continue;
      const r = convertCoordinates({ systemFrom: from, systemTo: to, ...asInput(from, reference) });
      if (r.error) { worst = Infinity; continue; }
      for (const id of ids) {
        const got = r.systems[id], want = reference.systems[id];
        worst = Math.max(worst, id === 'WGS84_LATLON'
          ? Math.hypot(got.lat - want.lat, got.lon - want.lon) * 111000
          : Math.hypot(got.northing - want.northing, got.easting - want.easting));
      }
    }
  }
  assert('20 conversions agree on the same point to 1 mm', worst < 0.001, `worst ${(worst * 1000).toFixed(4)} mm`);

  for (const id of ids) {
    const r = convertCoordinates({ systemFrom: id, systemTo: id === 'UTM31N' ? 'NNO' : 'UTM31N', ...EXAMPLE_INPUTS[id] });
    const d = Math.hypot(r.systems.UTM31N.northing - reference.systems.UTM31N.northing, r.systems.UTM31N.easting - reference.systems.UTM31N.easting);
    assert(`"Load Example" for ${id} is the same point`, d < 0.002, `${(d * 1000).toFixed(2)} mm`);
  }
}

console.log('\n=== Test 13: Site converter - bad input is rejected or flagged ===');
{
  assert('blank easting is an error', !!convertCoordinates({ systemFrom: 'NNO', systemTo: 'UTM31N', northing: '351622.583', easting: '' }).error);
  assert('non-numeric northing is an error', !!convertCoordinates({ systemFrom: 'NNO', systemTo: 'UTM31N', northing: 'abc', easting: '1' }).error);
  assert('latitude over 90 is an error', !!convertCoordinates({ systemFrom: 'WGS84_LATLON', systemTo: 'UTM31N', lat: '95', lon: '3' }).error);
  const utmAsAt6 = convertCoordinates({ systemFrom: 'AT6', systemTo: 'UTM31N', northing: '793528.952', easting: '543822.126' });
  assert('full grid values entered as AT6 offsets are flagged', utmAsAt6.warnings.length > 0);
  const kano = convertCoordinates({ systemFrom: 'WGS84_LATLON', systemTo: 'UTM31N', lat: '12.0', lon: '8.5' });
  assert('a point outside zone 31N is flagged', kano.warnings.length > 0);
  const good = convertCoordinates({ systemFrom: 'AT6', systemTo: 'UTM31N', ...EXAMPLE_INPUTS.AT6 });
  assert('a normal Abeokuta point has no warnings', good.warnings.length === 0);
}

console.log('\n=== Test 14: Traverse ===');
{
  const f = computeForwardTraverse('1000', '2000', '90', '0', '0', '100');
  check('forward due east: easting', f.e2, 1100, 0.0005);
  check('forward due east: northing', f.n2, 2000, 0.0005);

  const f2 = computeForwardTraverse('543822.126', '793528.952', '142', '34', '12.5', '250.75');
  const i2 = computeInverseTraverse('543822.126', '793528.952', f2.e2, f2.n2);
  check('inverse recovers distance', i2.distance, 250.75, 0.001);
  // Point B is rounded to the millimetre, which is worth about 1" of bearing over 250 m
  check('inverse recovers bearing (decimal degrees)', i2.bearingDecimal, 142 + 34 / 60 + 12.5 / 3600, 0.0005);
  const exactInverse = computeInverseTraverse('1000', '2000', '1100', '2100');
  assert('inverse bearing string', exactInverse.bearingStr === `045° 00' 00.00"`, exactInverse.bearingStr);

  const wrap = computeInverseTraverse('0', '0', '-0.0000001', '100');
  assert('bearing just under 360 wraps to 000', wrap.bearingStr === `000° 00' 00.00"`, wrap.bearingStr);

  const dms = decimalToDms(7.999999999);
  assert('DMS never shows 60 seconds', dms.deg === 8 && dms.min === 0 && dms.sec === 0, `${dms.deg} ${dms.min} ${dms.sec}`);
  assert('lat/lon DMS formatting', formatLatLonDms(7.5, 'lat') === `7° 30' 00.0000" N`, formatLatLonDms(7.5, 'lat'));
}

console.log('\n=== Test 15: Polygon area ===');
{
  const square = [
    { e: '543800.000', n: '793500.000' },
    { e: '543830.000', n: '793500.000' },
    { e: '543830.000', n: '793520.000' },
    { e: '543800.000', n: '793520.000' },
  ];
  const a = computePolygonArea(square);
  check('30 x 20 m plot area', a.areaSqMeters, 600, 0.005);
  check('perimeter', a.perimeter, 100, 0.005);
  check('hectares', a.hectares, 0.06, 0.00005);
  check('area is the same entered clockwise', computePolygonArea([...square].reverse()).areaSqMeters, 600, 0.005);
  assert('blank vertex is rejected', computePolygonArea([...square, { e: '', n: '' }]).status !== 'Valid Polygon');
}

console.log(`\n=== RESULTS: ${passed} passed, ${failed} failed ===`);
process.exit(failed > 0 ? 1 : 0);
