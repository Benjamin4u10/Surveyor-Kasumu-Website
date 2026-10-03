/**
 * localFit.js
 *
 * Fits a 2D conformal (Helmert) transform using only the nearest control
 * points to a given query location, instead of all points state-wide.
 *
 * Why: Transverse Mercator distortion (scale, convergence) genuinely varies
 * with position. A single state-wide fit averages that variation away,
 * which is fine for rough work but produces several metres of misclosure.
 * Restricting the fit to a local neighbourhood tracks that variation much
 * more closely - typically 0.1-1m instead of ~3m.
 *
 * SUPERSEDED: NNO <-> UTM Minna is now done as an exact reprojection in
 * ogunConverter.js (agrees with the control table to ~3mm). This fit is
 * kept only as an independent comparison and is not used by the site.
 */

import { CONTROL_POINTS } from './controlPoints.js';

/**
 * Solve a 4-parameter (scale+rotation+translation) least-squares fit:
 *   Eu = a*En - b*Nn + tx
 *   Nu = b*En + a*Nn + ty
 * from an array of {nnoN, nnoE, utmN, utmE} points, using plain Gaussian
 * elimination on the 4x4 normal-equations matrix (no external dependency).
 *
 * @private
 */
function solveHelmert(points) {
  // Build normal equations A^T A x = A^T L directly (4x4 system) instead of
  // forming the full design matrix, since we only ever need 4 unknowns.
  // Unknowns: [a, b, tx, ty]
  const ATA = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  const ATL = [0, 0, 0, 0];

  for (const p of points) {
    // Easting equation row: [En, -Nn, 1, 0], rhs = Eu
    const rowE = [p.nnoE, -p.nnoN, 1, 0];
    // Northing equation row: [Nn, En, 0, 1], rhs = Nu
    const rowN = [p.nnoN, p.nnoE, 0, 1];

    for (let i = 0; i < 4; i++) {
      ATL[i] += rowE[i] * p.utmE + rowN[i] * p.utmN;
      for (let j = 0; j < 4; j++) {
        ATA[i][j] += rowE[i] * rowE[j] + rowN[i] * rowN[j];
      }
    }
  }

  const [a, b, tx, ty] = solveLinearSystem4(ATA, ATL);
  return { a, b, tx, ty };
}

/**
 * Solve a 4x4 linear system via Gaussian elimination with partial pivoting.
 * @private
 */
function solveLinearSystem4(A, L) {
  const n = 4;
  const M = A.map((row, i) => [...row, L[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[pivotRow][col])) pivotRow = row;
    }
    [M[col], M[pivotRow]] = [M[pivotRow], M[col]];

    const pivot = M[col][col];
    for (let j = col; j <= n; j++) M[col][j] /= pivot;

    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = M[row][col];
      for (let j = col; j <= n; j++) M[row][j] -= factor * M[col][j];
    }
  }

  return M.map((row) => row[n]);
}

/**
 * Find the k nearest control points to a query coordinate.
 * @private
 */
function nearestPoints(queryN, queryE, k, space) {
  const withDist = CONTROL_POINTS.map((p) => {
    const dN = space === 'utm' ? p.utmN - queryN : p.nnoN - queryN;
    const dE = space === 'utm' ? p.utmE - queryE : p.nnoE - queryE;
    return { point: p, dist: Math.sqrt(dN * dN + dE * dE) };
  });
  withDist.sort((x, y) => x.dist - y.dist);
  return withDist.slice(0, k);
}

/**
 * Fit a local Helmert transform (NNO -> UTM Minna) using only the nearest
 * `k` control points to the given NNO query coordinate, and apply it.
 *
 * @param {{northing: number, easting: number}} nno
 * @param {number} [k=6] - number of nearest control points to use (minimum 3)
 * @returns {{
 *   northing: number, easting: number,
 *   rmse: number,
 *   pointsUsed: {name: string, distance: number}[]
 * }}
 */
export function nnoToUtmMinnaLocal({ northing, easting }, k = 6) {
  if (k < 3) throw new Error('k must be at least 3 to constrain the fit with any redundancy');

  const nearest = nearestPoints(northing, easting, k, 'nno');
  const points = nearest.map((n) => n.point);
  const { a, b, tx, ty } = solveHelmert(points);

  let sumSq = 0;
  for (const p of points) {
    const Ep = a * p.nnoE - b * p.nnoN + tx;
    const Np = b * p.nnoE + a * p.nnoN + ty;
    sumSq += (Ep - p.utmE) ** 2 + (Np - p.utmN) ** 2;
  }
  const rmse = Math.sqrt(sumSq / points.length);

  return {
    easting: a * easting - b * northing + tx,
    northing: b * easting + a * northing + ty,
    rmse,
    pointsUsed: nearest.map((n) => ({ name: n.point.name, distance: n.dist })),
  };
}

/**
 * Fit a local Helmert transform (UTM Minna -> NNO) using only the nearest
 * `k` control points to the given UTM Minna query coordinate, and apply
 * the inverse transform.
 *
 * @param {{northing: number, easting: number}} utm
 * @param {number} [k=6]
 * @returns {{
 *   northing: number, easting: number,
 *   rmse: number,
 *   pointsUsed: {name: string, distance: number}[]
 * }}
 */
export function utmMinnaToNnoLocal({ northing, easting }, k = 6) {
  if (k < 3) throw new Error('k must be at least 3 to constrain the fit with any redundancy');

  const nearest = nearestPoints(northing, easting, k, 'utm');
  const points = nearest.map((n) => n.point);
  const { a, b, tx, ty } = solveHelmert(points);

  let sumSq = 0;
  for (const p of points) {
    const Ep = a * p.nnoE - b * p.nnoN + tx;
    const Np = b * p.nnoE + a * p.nnoN + ty;
    sumSq += (Ep - p.utmE) ** 2 + (Np - p.utmN) ** 2;
  }
  const rmse = Math.sqrt(sumSq / points.length);

  const denom = a * a + b * b;
  const x = easting - tx;
  const y = northing - ty;

  return {
    easting: (x * a + y * b) / denom,
    northing: (y * a - x * b) / denom,
    rmse,
    pointsUsed: nearest.map((n) => ({ name: n.point.name, distance: n.dist })),
  };
}
