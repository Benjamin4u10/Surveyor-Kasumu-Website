/**
 * controlPoints.js
 *
 * The 32 clean town-origin control points from the Ogun State conversion
 * table (5 rows excluded - see README "Excluded rows" for the OCR errors
 * found in the original photographed table).
 *
 * The exact NNO -> UTM Minna reprojection reproduces every row below to
 * a few millimetres, except four rows that look like single-digit slips in
 * the transcription: OKUN-OWA (94mm), ODOGBOLU/O.C.S.2T (27mm), IJU/W.R.1_a
 * (13mm) and OMU (9mm). Used by nearestControlCheck() and the tests.
 */

export const CONTROL_POINTS = [
  { name: 'ABEOKUTA/A.T.6', nnoN: 347127.762, nnoE: 103542.667, utmN: 789018.064, utmE: 538462.289 },
  { name: 'ALAMALA/K.C.S.1T', nnoN: 352332.544, nnoE: 93309.431, utmN: 794187.588, utmE: 528215.735 },
  { name: 'ELEWERAN/CFA393', nnoN: 351545.869, nnoE: 109244.637, utmN: 793453.331, utmE: 544147.992 },
  { name: 'ODEDA/C.F.A.436', nnoN: 356799.202, nnoE: 120865.246, utmN: 798743.276, utmE: 555747.989 },
  { name: 'OWODE/CCS2.ZT1205', nnoN: 326156.848, nnoE: 121068.217, utmN: 768109.719, utmE: 556049.875 },
  { name: 'SAGAMU/C.F.C374', nnoN: 314848.302, nnoE: 136917.352, utmN: 756853.629, utmE: 571930.879 },
  { name: 'IJEBU-IGBO/C.F.C218', nnoN: 325866.294, nnoE: 169495.416, utmN: 767972.572, utmE: 604469.969 },
  { name: 'ILARO/C.F.B228', nnoN: 317808.521, nnoE: 66078.236, utmN: 759591.361, utmE: 501106.955 },
  { name: 'ILARO/C.F.B193', nnoN: 330008.038, nnoE: 69729.967, utmN: 771796.514, utmE: 504718.410 },
  { name: 'SANGO-OTA/C.F.A.103', nnoN: 299407.812, nnoE: 91846.837, utmN: 741278.435, utmE: 526921.222 },
  { name: 'SANGO-OTA/C.F.A.84', nnoN: 298078.162, nnoE: 93546.877, utmN: 739954.486, utmE: 528624.675 },
  { name: 'IFO/C.F.A.165', nnoN: 311640.841, nnoE: 86653.119, utmN: 753490.623, utmE: 521691.857 },
  { name: 'IPERU/C.F.C.339', nnoN: 322515.026, nnoE: 138461.162, utmN: 764523.688, utmE: 573450.338 },
  { name: 'ILISHAN/C.F.C.325', nnoN: 319365.782, nnoE: 143810.351, utmN: 761391.847, utmE: 578808.458 },
  { name: 'OKUN-OWA/C.F.C.295', nnoN: 316192.790, nnoE: 154943.040, utmN: 758254.297, utmE: 589949.432 },
  { name: 'ODOGBOLU/O.C.S.2T', nnoN: 314633.761, nnoE: 149979.448, utmN: 756679.886, utmE: 584991.358 },
  { name: 'ODOGBOLU/S.C.S.200P', nnoN: 315120.072, nnoE: 149699.455, utmN: 757165.252, utmE: 584709.915 },
  { name: 'IKENNE/I.C.S.3T', nnoN: 317062.017, nnoE: 144004.793, utmN: 759089.086, utmE: 579010.088 },
  { name: 'IJU/W.R.1_a', nnoN: 295972.695, nnoE: 101611.782, utmN: 737874.361, utmE: 536693.086 },
  { name: 'IJU/W.R.1_b', nnoN: 296327.376, nnoE: 101417.497, utmN: 738228.318, utmE: 536497.788 },
  { name: 'IJAGUN/I.C.S1T', nnoN: 309406.556, nnoE: 166819.103, utmN: 751505.630, utmE: 601845.414 },
  { name: 'IJAGUN/I.C.S2T', nnoN: 309227.298, nnoE: 166821.371, utmN: 751326.393, utmE: 601848.237 },
  { name: 'ITANRIN/I.C.S1T', nnoN: 310752.421, nnoE: 162757.042, utmN: 752838.781, utmE: 597779.525 },
  { name: 'AIYEPE/A.C.S.2T', nnoN: 310048.318, nnoE: 146557.129, utmN: 752084.500, utmE: 581583.854 },
  { name: 'IBEFUN/Z.T.1358', nnoN: 300317.661, nnoE: 153169.465, utmN: 742375.645, utmE: 588225.206 },
  { name: 'AGBADO/Z.T.869', nnoN: 297159.411, nnoE: 98435.191, utmN: 739050.977, utmE: 533513.995 },
  { name: 'AIYEDE/Z.A.147', nnoN: 308543.331, nnoE: 87137.405, utmN: 750395.870, utmE: 522185.550 },
  { name: 'OMU/Z.T.1383', nnoN: 297506.514, nnoE: 160418.153, utmN: 739586.980, utmE: 595481.621 },
  { name: 'TIROSOGUN/T.C.S.1T', nnoN: 308879.466, nnoE: 179561.986, utmN: 751018.046, utmE: 614589.280 },
  { name: 'ODO-LERU/Z.M.7361', nnoN: 304031.336, nnoE: 175474.022, utmN: 746157.457, utmE: 610516.419 },
  { name: 'ISEWO MUSHIN/F.B.S.188', nnoN: 309559.148, nnoE: 175479.617, utmN: 751685.056, utmE: 610504.941 },
  { name: 'KOTOPO/K.C.S.1T', nnoN: 352127.762, nnoE: 112092.667, utmN: 794044.364, utmE: 546993.241 },
];

/**
 * Rows excluded from CONTROL_POINTS as transcription errors from the source
 * photo. The exact reprojection confirms it: each is out by a digit slip
 * (30m, 700m, ~2.9km, ~10km, ~29.8km) in one column. Kept here for
 * reference so they can be corrected against the original document.
 */
export const EXCLUDED_ROWS = [
  { name: 'IJEBU-ODE/C.F.C261', nnoN: 312434.529, nnoE: 165635.136, utmN: 754499.688, utmE: 600652.232 },
  { name: 'ILARO/C.F.B225', nnoN: 318789.636, nnoE: 69806.906, utmN: 760574.602, utmE: 501935.044 },
  { name: 'ADO-ODO/C.F.B.298', nnoN: 287157.702, nnoE: 68061.026, utmN: 728931.464, utmE: 493187.869 },
  { name: 'ITANRIN/I.C.S2T', nnoN: 310002.102, nnoE: 162556.440, utmN: 752787.844, utmE: 597579.099 },
  { name: 'IPARA/Z.T1604,1851', nnoN: 331989.945, nnoE: 168462.542, utmN: 773997.347, utmE: 573601.441 },
];
