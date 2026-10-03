/**
 * constants.js
 *
 * All the fixed reference numbers the converter depends on.
 * If control points are ever re-surveyed or OSGOF supplies official
 * NNO projection parameters, this is the only file that should need editing.
 */

// ---------------------------------------------------------------------------
// Ellipsoids
// ---------------------------------------------------------------------------

// Clarke 1880 (RGS) - used by the Minna Datum (Nigeria), EPSG ellipsoid 7012
export const MINNA_ELLIPSOID = {
  a: 6378249.145,       // semi-major axis (m)
  invF: 293.465,        // inverse flattening
};

// WGS84 ellipsoid, EPSG ellipsoid 7030
export const WGS84_ELLIPSOID = {
  a: 6378137.0,
  invF: 298.257223563,
};

// ---------------------------------------------------------------------------
// Datum shift: Minna -> WGS84 (geocentric translation, 3-parameter model)
// Values are the commonly-published Nigeria Minna -> WGS84 shift.
// Applied as: WGS84_geocentric = Minna_geocentric + (dX, dY, dZ)
// Accuracy: approx +/-1-3m locally. For legal/cadastral work, verify against
// OSGOF's currently endorsed parameters.
// ---------------------------------------------------------------------------

export const MINNA_TO_WGS84_SHIFT = {
  dX: -92,
  dY: -93,
  dZ: 122,
};

// ---------------------------------------------------------------------------
// UTM Zone 31N projection parameters (used for both Minna-UTM and WGS84-UTM,
// only the underlying ellipsoid differs)
// ---------------------------------------------------------------------------

export const UTM_ZONE_31N = {
  zone: 31,
  centralMeridian: 3.0,   // degrees E
  falseEasting: 500000.0, // m
  falseNorthing: 0.0,     // m (northern hemisphere)
  scaleFactor: 0.9996,
};

// ---------------------------------------------------------------------------
// NNO (Nigeria National Origin) grid <-> UTM Minna zone 31N
//
// Fitted 2D conformal (Helmert: scale + rotation + translation) transform,
// derived by least-squares regression from 32 town-origin control points
// in the Ogun State conversion table (5 rows excluded as OCR/transcription
// outliers - see README for details).
//
// Fit quality: RMSE 2.96m across 32 control points.
//
// Forward (NNO -> UTM Minna):
//   E_utm = a*E_nno - b*N_nno + tx
//   N_utm = b*E_nno + a*N_nno + ty
// ---------------------------------------------------------------------------

export const NNO_TO_UTM_MINNA_HELMERT = {
  a: 0.9997508189923081,
  b: 0.003132954821921885,
  tx: 436035.44922520965,
  ty: 441654.47829335823,
};

// ---------------------------------------------------------------------------
// AT6 (Obantoko / Abeokuta) local origin
// Used for coordinates recorded as local N/E offsets *from* the AT6 station,
// rather than full state-grid NNO coordinates.
// ---------------------------------------------------------------------------

export const AT6_ORIGIN = {
  nno: { northing: 347127.762, easting: 103542.667 },
  utmMinna: { northing: 789018.064, easting: 538462.289 },
};
