/**
 * constants.js
 *
 * All the fixed reference numbers the converter depends on.
 * If OSGOF ever revises the datum shift or projection parameters, this is
 * the only file that should need editing.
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
// NNO (Nigeria National Origin) grid = Minna / Nigeria West Belt (EPSG:26391)
//
// The NNO grid used in Ogun State is the West Belt of the Nigerian Transverse
// Mercator, on the same Minna datum / Clarke 1880 ellipsoid as UTM Minna.
// NNO <-> UTM Minna is therefore an exact reprojection (NNO grid -> Minna
// lat/lon -> UTM zone 31N), not a fitted transform.
//
// Verified against the Ogun State conversion table: these parameters
// reproduce the published UTM value of all 32 control points to ~3mm
// (see test_converter.mjs). The Helmert fit used previously was only an
// approximation of this reprojection (0.2-3m misclosure).
// ---------------------------------------------------------------------------

export const NIGERIA_WEST_BELT = {
  centralMeridian: 4.5,     // degrees E (4 deg 30 min)
  latOrigin: 4.0,           // degrees N
  falseEasting: 230738.26,  // m
  falseNorthing: 0.0,       // m
  scaleFactor: 0.99975,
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
