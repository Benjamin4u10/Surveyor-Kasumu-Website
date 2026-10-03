import {
  nnoToUtmMinna,
  utmMinnaToNno,
  nnoToUtmMinnaLocal,
  utmMinnaToNnoLocal,
  at6LocalToUtmMinna,
  utmMinnaToAt6Local,
  utmMinnaToWgs84LatLon,
  wgs84LatLonToUtmMinna,
  utmMinnaToWgs84Utm,
  wgs84UtmToUtmMinna,
} from '../src/ogunConverter.js';

let passed = 0;
let failed = 0;

function approxEqual(a, b, tol) {
  return Math.abs(a - b) <= tol;
}

function check(label, actual, expected, tol) {
  const ok = approxEqual(actual, expected, tol);
  if (ok) {
    passed++;
    console.log(`  PASS  ${label}: ${actual.toFixed(3)} (expected ~${expected}, tol ${tol})`);
  } else {
    failed++;
    console.log(`  FAIL  ${label}: got ${actual.toFixed(3)}, expected ~${expected} (tol ${tol})`);
  }
}

console.log('=== Test 1: NNO -> UTM Minna (query point from conversation) ===');
{
  const result = nnoToUtmMinna({ northing: 335647.724, easting: 114213.219 });
  // Expected from python fit: N=777576.390, E=549168.639
  check('northing', result.northing, 777576.390, 0.01);
  check('easting', result.easting, 549168.639, 0.01);
}

console.log('\n=== Test 2: UTM Minna -> NNO (round trip of test 1) ===');
{
  const forward = nnoToUtmMinna({ northing: 335647.724, easting: 114213.219 });
  const back = utmMinnaToNno(forward);
  check('northing round-trip', back.northing, 335647.724, 0.001);
  check('easting round-trip', back.easting, 114213.219, 0.001);
}

console.log('\n=== Test 3: All 32 clean control points, NNO -> UTM Minna (RMSE check) ===');
{
  const controlPoints = [
    [347127.762, 103542.667, 789018.064, 538462.289], // ABEOKUTA
    [352332.544, 93309.431, 794187.588, 528215.735],  // ALAMALA
    [351545.869, 109244.637, 793453.331, 544147.992], // ELEWERAN
    [356799.202, 120865.246, 798743.276, 555747.989], // ODEDA
    [326156.848, 121068.217, 768109.719, 556049.875], // OWODE
    [314848.302, 136917.352, 756853.629, 571930.879], // SAGAMU
    [325866.294, 169495.416, 767972.572, 604469.969], // IJEBU-IGBO
    [317808.521, 66078.236, 759591.361, 501106.955],  // ILARO 228
    [330008.038, 69729.967, 771796.514, 504718.410],  // ILARO 193
    [299407.812, 91846.837, 741278.435, 526921.222],  // SANGO-OTA 103
    [298078.162, 93546.877, 739954.486, 528624.675],  // SANGO-OTA 84
    [311640.841, 86653.119, 753490.623, 521691.857],  // IFO
    [322515.026, 138461.162, 764523.688, 573450.338], // IPERU
    [319365.782, 143810.351, 761391.847, 578808.458], // ILISHAN
    [316192.790, 154943.040, 758254.297, 589949.432], // OKUN-OWA
    [314633.761, 149979.448, 756679.886, 584991.358], // ODOGBOLU O
    [315120.072, 149699.455, 757165.252, 584709.915], // ODOGBOLU S
    [317062.017, 144004.793, 759089.086, 579010.088], // IKENNE
    [295972.695, 101611.782, 737874.361, 536693.086], // IJU a
    [296327.376, 101417.497, 738228.318, 536497.788], // IJU b
    [309406.556, 166819.103, 751505.630, 601845.414], // IJAGUN 1T
    [309227.298, 166821.371, 751326.393, 601848.237], // IJAGUN 2T
    [310752.421, 162757.042, 752838.781, 597779.525], // ITANRIN 1T
    [310048.318, 146557.129, 752084.500, 581583.854], // AIYEPE
    [300317.661, 153169.465, 742375.645, 588225.206], // IBEFUN
    [297159.411, 98435.191, 739050.977, 533513.995],  // AGBADO
    [308543.331, 87137.405, 750395.870, 522185.550],  // AIYEDE
    [297506.514, 160418.153, 739586.980, 595481.621], // OMU
    [308879.466, 179561.986, 751018.046, 614589.280], // TIROSOGUN
    [304031.336, 175474.022, 746157.457, 610516.419], // ODO-LERU
    [309559.148, 175479.617, 751685.056, 610504.941], // ISEWO MUSHIN
    [352127.762, 112092.667, 794044.364, 546993.241], // KOTOPO
  ];

  let sumSq = 0;
  for (const [n, e, expN, expE] of controlPoints) {
    const { northing, easting } = nnoToUtmMinna({ northing: n, easting: e });
    const dN = northing - expN;
    const dE = easting - expE;
    sumSq += dN * dN + dE * dE;
  }
  const rmse = Math.sqrt(sumSq / controlPoints.length);
  console.log(`  32-point RMSE: ${rmse.toFixed(3)} m`);
  check('RMSE within expected fit quality', rmse, 2.96, 0.1);
}

console.log('\n=== Test 4: AT6 local offset -> UTM Minna (Obantoko example) ===');
{
  const result = at6LocalToUtmMinna({ northing: 4494.821, easting: 5376.253 });
  // Now uses a LOCAL fit (nearest 6 control points to AT6), which is much
  // tighter than either the earlier manual AT6-only offset (793512.885,
  // 543838.542) or the state-wide fit (793530.682, 543825.611).
  check('northing', result.northing, 793528.874, 0.01);
  check('easting', result.easting, 543822.201, 0.01);
  check('local RMSE is well under 1m', result.rmse, 0.505, 0.01);
  console.log(`  local fit RMSE: ${result.rmse.toFixed(3)}m (vs 2.956m state-wide) - points used: ${result.pointsUsed.map(p => p.name).join(', ')}`);
}

console.log('\n=== Test 5: UTM Minna -> AT6 local (round trip of test 4) ===');
{
  const forward = at6LocalToUtmMinna({ northing: 4494.821, easting: 5376.253 });
  const back = utmMinnaToAt6Local(forward);
  check('northing round-trip', back.northing, 4494.821, 0.001);
  check('easting round-trip', back.easting, 5376.253, 0.001);
}

console.log('\n=== Test 6: UTM Minna -> WGS84 lat/lon (Google Earth point) ===');
{
  const result = utmMinnaToWgs84LatLon({ northing: 793512.885, easting: 543838.542 });
  // Expected from earlier pyproj cross-check: lat=7.179692, lon=3.396257
  check('latitude', result.latDeg, 7.179692, 0.0005);
  check('longitude', result.lonDeg, 3.396257, 0.0005);
}

console.log('\n=== Test 7: WGS84 lat/lon -> UTM Minna (round trip of test 6) ===');
{
  const forward = utmMinnaToWgs84LatLon({ northing: 793512.885, easting: 543838.542 });
  const back = wgs84LatLonToUtmMinna(forward);
  check('northing round-trip', back.northing, 793512.885, 0.01);
  check('easting round-trip', back.easting, 543838.542, 0.01);
}

console.log('\n=== Test 8: UTM Minna -> WGS84 UTM zone 31N (for Google Earth direct entry) ===');
{
  const result = utmMinnaToWgs84Utm({ northing: 793512.885, easting: 543838.542 });
  // Expected from earlier pyproj cross-check: E=543750.376, N=793632.178
  check('northing', result.northing, 793632.178, 1.0);
  check('easting', result.easting, 543750.376, 1.0);
}

console.log('\n=== Test 9: WGS84 UTM -> UTM Minna (round trip of test 8) ===');
{
  const forward = utmMinnaToWgs84Utm({ northing: 793512.885, easting: 543838.542 });
  const back = wgs84UtmToUtmMinna(forward);
  check('northing round-trip', back.northing, 793512.885, 0.01);
  check('easting round-trip', back.easting, 543838.542, 0.01);
}

console.log('\n=== Test 10: Local fit vs state-wide fit - misclosure comparison ===');
{
  const query = { northing: 335647.724, easting: 114213.219 };
  const stateWide = nnoToUtmMinna(query);
  const local4 = nnoToUtmMinnaLocal(query, 4);
  const local6 = nnoToUtmMinnaLocal(query, 6);

  console.log(`  state-wide (32 pts): N=${stateWide.northing.toFixed(3)} E=${stateWide.easting.toFixed(3)}`);
  console.log(`  local k=4:  N=${local4.northing.toFixed(3)} E=${local4.easting.toFixed(3)}  (local RMSE ${local4.rmse.toFixed(3)}m)`);
  console.log(`  local k=6:  N=${local6.northing.toFixed(3)} E=${local6.easting.toFixed(3)}  (local RMSE ${local6.rmse.toFixed(3)}m)`);

  check('local k=4 RMSE much tighter than state-wide', local4.rmse, 0.197, 0.01);
  check('local k=6 RMSE much tighter than state-wide', local6.rmse, 0.505, 0.01);
  if (local4.rmse < stateWide ? true : local4.rmse < 2.956) {
    passed++;
    console.log('  PASS  local fit RMSE is substantially better than state-wide RMSE (2.956m)');
  } else {
    failed++;
    console.log('  FAIL  local fit did not improve on state-wide RMSE');
  }
}

console.log('\n=== Test 11: Local fit round-trip (UTM Minna -> NNO local -> back) ===');
{
  const forward = nnoToUtmMinnaLocal({ northing: 335647.724, easting: 114213.219 }, 6);
  const back = utmMinnaToNnoLocal({ northing: forward.northing, easting: forward.easting }, 6);
  check('northing round-trip', back.northing, 335647.724, 0.01);
  check('easting round-trip', back.easting, 114213.219, 0.01);
}

console.log(`\n=== RESULTS: ${passed} passed, ${failed} failed ===`);
process.exit(failed > 0 ? 1 : 0);
