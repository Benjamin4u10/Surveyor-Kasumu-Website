import React, { useState } from 'react';
import { ArrowRight, Check, ArrowDownUp, ArrowLeftRight, AlertTriangle, MapPin } from 'lucide-react';
import {
  convertCoordinates,
  computeForwardTraverse,
  computeInverseTraverse,
  computePolygonArea,
  formatLatLonDms,
  COORDINATE_SYSTEMS,
  EXAMPLE_INPUTS,
} from '../utils/surveyMath';

const labelCls = 'block text-[10px] font-sans font-bold uppercase tracking-widest text-nis-dark/60 mb-3';
const subLabelCls = 'block text-[10px] font-sans font-bold uppercase tracking-widest text-nis-dark/40 mb-2';
const selectCls = 'w-full bg-transparent border-b border-nis-dark/20 py-3 text-sm font-sans focus:outline-none focus:border-nis-dark transition-colors rounded-none';
const inputCls = 'w-full bg-transparent border-b border-nis-dark/20 py-3 font-mono text-sm focus:outline-none focus:border-nis-dark transition-colors rounded-none placeholder:text-nis-dark/25';
const boxInputCls = 'w-full bg-transparent border-b border-nis-dark/20 py-2 font-mono text-sm focus:outline-none focus:border-nis-dark placeholder:text-nis-dark/25';
const textBtnCls = 'text-nis-dark/60 hover:text-nis-dark text-[10px] font-bold uppercase tracking-widest underline decoration-nis-dark/20 underline-offset-4 flex items-center gap-2';

const systemById = (id) => COORDINATE_SYSTEMS.find((s) => s.id === id);
const isWgs84 = (id) => id === 'WGS84_LATLON' || id === 'WGS84_UTM';
const fmtMetres = (v) => v.toFixed(3);
const fmtDegrees = (v) => v.toFixed(8);

export default function FreeToolsSuite() {
  const [activeTab, setActiveTab] = useState('converter');

  // State
  const [conv, setConv] = useState({ systemFrom: 'AT6', systemTo: 'UTM31N', easting: '', northing: '', lat: '', lon: '' });
  const [convResult, setConvResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const [travMode, setTravMode] = useState('forward');
  const [trav, setTrav] = useState({ e1: '', n1: '', deg: '', min: '', sec: '', dist: '', e2: '', n2: '' });
  const [travResult, setTravResult] = useState(null);

  const [areaPoints, setAreaPoints] = useState([{ e: '', n: '' }, { e: '', n: '' }, { e: '', n: '' }, { e: '', n: '' }]);
  const [areaResult, setAreaResult] = useState(null);

  const tabs = [
    { id: 'converter', label: 'Coordinate Transformation', short: 'Converter' },
    { id: 'traverse', label: 'Traverse Engine', short: 'Traverse' },
    { id: 'area', label: 'Polygon Area Compute', short: 'Area' },
  ];

  // Any edit invalidates the displayed result, so a result never sits beside inputs it wasn't computed from
  const updateConv = (patch) => {
    setConv((c) => ({ ...c, ...patch }));
    setConvResult(null);
    setCopied(false);
  };

  const changeSystem = (field, value) => {
    const other = field === 'systemFrom' ? 'systemTo' : 'systemFrom';
    // Picking the system already selected on the other side swaps the two
    updateConv(conv[other] === value ? { [field]: value, [other]: conv[field] } : { [field]: value });
  };

  const swapSystems = () => {
    const patch = { systemFrom: conv.systemTo, systemTo: conv.systemFrom };
    if (convResult && !convResult.error) {
      // Carry the computed point across so the reverse conversion can be run straight away
      if (convResult.systemTo === 'WGS84_LATLON') {
        patch.lat = fmtDegrees(convResult.lat);
        patch.lon = fmtDegrees(convResult.lon);
      } else {
        patch.easting = fmtMetres(convResult.easting);
        patch.northing = fmtMetres(convResult.northing);
      }
    }
    updateConv(patch);
  };

  const example = EXAMPLE_INPUTS[conv.systemFrom];
  const fromLatLon = conv.systemFrom === 'WGS84_LATLON';
  const crossesDatum = isWgs84(conv.systemFrom) !== isWgs84(conv.systemTo);

  const copyResult = async () => {
    const text = convResult.systemTo === 'WGS84_LATLON'
      ? `${fmtDegrees(convResult.lat)}, ${fmtDegrees(convResult.lon)}`
      : `${fmtMetres(convResult.easting)} E, ${fmtMetres(convResult.northing)} N`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const updateAreaPoint = (index, field, value) => {
    setAreaPoints((pts) => pts.map((pt, i) => (i === index ? { ...pt, [field]: value } : pt)));
    setAreaResult(null);
  };

  return (
    <section id="tools" className="py-16 sm:py-32 relative bg-white text-nis-dark border-t border-nis-dark/5">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-24">

          {/* Left: Navigation & Intro */}
          <div className="lg:w-1/3 shrink-0">
            <h2 className="fade-up font-display text-4xl mb-4 lg:mb-6 tracking-tight">Geospatial<br/>Utility Suite.</h2>
            <p className="fade-up text-sm font-sans text-nis-slate font-light leading-relaxed mb-6 lg:mb-12 max-w-sm">
              Professional-grade coordinate transformation and cadastral geometry engines. Provided pro-bono for Nigerian land professionals.
            </p>

            {/* One slim row of tabs on phones, the stacked list on desktop */}
            <div className="fade-up flex flex-row lg:flex-col gap-0 border-t border-nis-dark/10" role="tablist" aria-label="Survey tools">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={activeTab === t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex-1 lg:w-full text-center lg:text-left py-4 lg:py-5 px-1 lg:px-4 font-sans text-[11px] lg:text-xs uppercase tracking-widest font-bold border-b-2 lg:border-b transition-colors duration-300 ${
                    activeTab === t.id
                      ? 'border-nis-dark text-nis-dark bg-nis-dark/5'
                      : 'border-nis-dark/10 text-nis-dark/40 hover:text-nis-dark hover:bg-nis-dark/[0.02]'
                  }`}
                >
                  <span className="lg:hidden">{t.short}</span>
                  <span className="hidden lg:flex items-center justify-between">
                    {t.label}
                    {activeTab === t.id && <ArrowRight className="w-4 h-4" />}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Active Tool */}
          <div className="lg:w-2/3 fade-up">
            {activeTab === 'converter' && (
              <div className="bg-nis-light p-6 sm:p-12 border border-nis-dark/10">
                <div className="mb-10 pb-6 border-b border-nis-dark/10">
                  <h3 className="font-display text-2xl tracking-tight mb-2">{systemById(conv.systemFrom).short} → {systemById(conv.systemTo).short}</h3>
                  <p className="font-sans text-xs text-nis-slate font-light uppercase tracking-widest">
                    {crossesDatum ? 'Minna ⇄ WGS84 datum shift · ±1–3 m' : isWgs84(conv.systemFrom) ? 'WGS84 · exact reprojection' : 'Minna datum · exact reprojection'}
                  </p>
                </div>

                <form onSubmit={(e) => { e.preventDefault(); setCopied(false); setConvResult(convertCoordinates(conv)); }} className="space-y-8">
                  <div className="grid sm:grid-cols-2 gap-8">
                    <div>
                      <label htmlFor="conv-from" className={labelCls}>Origin System</label>
                      <select id="conv-from" value={conv.systemFrom} onChange={(e) => changeSystem('systemFrom', e.target.value)} className={selectCls}>
                        {COORDINATE_SYSTEMS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="conv-to" className={labelCls}>Target System</label>
                      <select id="conv-to" value={conv.systemTo} onChange={(e) => changeSystem('systemTo', e.target.value)} className={selectCls}>
                        {COORDINATE_SYSTEMS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                      </select>
                    </div>
                  </div>

                  {fromLatLon ? (
                    <div className="grid sm:grid-cols-2 gap-8">
                      <div>
                        <label htmlFor="conv-lat" className={labelCls}>Latitude (Decimal Deg)</label>
                        <input id="conv-lat" type="number" inputMode="decimal" step="any" min="-90" max="90" placeholder={example.lat} value={conv.lat} onChange={(e) => updateConv({ lat: e.target.value })} className={inputCls} required />
                      </div>
                      <div>
                        <label htmlFor="conv-lon" className={labelCls}>Longitude (Decimal Deg)</label>
                        <input id="conv-lon" type="number" inputMode="decimal" step="any" min="-180" max="180" placeholder={example.lon} value={conv.lon} onChange={(e) => updateConv({ lon: e.target.value })} className={inputCls} required />
                      </div>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-8">
                      <div>
                        <label htmlFor="conv-easting" className={labelCls}>Easting (mE)</label>
                        <input id="conv-easting" type="number" inputMode="decimal" step="any" placeholder={example.easting} value={conv.easting} onChange={(e) => updateConv({ easting: e.target.value })} className={inputCls} required />
                      </div>
                      <div>
                        <label htmlFor="conv-northing" className={labelCls}>Northing (mN)</label>
                        <input id="conv-northing" type="number" inputMode="decimal" step="any" placeholder={example.northing} value={conv.northing} onChange={(e) => updateConv({ northing: e.target.value })} className={inputCls} required />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs font-sans text-nis-slate font-light">
                      {conv.systemFrom === 'AT6'
                        ? 'Enter the offsets from the AT6 station, in metres.'
                        : fromLatLon
                          ? 'Enter decimal degrees, north and east positive.'
                          : 'Enter full grid coordinates, in metres.'}
                    </p>
                    <div className="flex items-center gap-6">
                      <button type="button" onClick={() => updateConv(example)} className={textBtnCls}>
                        Load Example
                      </button>
                      <button type="button" onClick={swapSystems} className={textBtnCls}>
                        <ArrowLeftRight className="w-3 h-3" /> Swap
                      </button>
                    </div>
                  </div>

                  <button type="submit" className="btn-premium w-full py-5 bg-nis-dark text-nis-light text-xs uppercase tracking-widest mt-4">
                    Execute Transformation
                  </button>
                </form>

                {convResult && convResult.error && (
                  <div role="alert" className="mt-8 p-4 bg-orange-500/10 border border-orange-500/30 text-xs font-sans text-orange-700 flex items-start gap-3 animate-fade-in">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    {convResult.error}
                  </div>
                )}

                {convResult && !convResult.error && (
                  <div className="mt-12 pt-8 border-t border-nis-dark/10 animate-fade-in" aria-live="polite">
                    <div className="flex items-center justify-between gap-4 mb-6">
                      <p className="text-[10px] font-sans font-bold uppercase tracking-widest text-nis-green flex items-center gap-2">
                        <Check className="w-3 h-3" /> Output: {systemById(convResult.systemTo).label}
                      </p>
                      <button type="button" onClick={copyResult} className={textBtnCls}>
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>

                    {convResult.systemTo === 'WGS84_LATLON' ? (
                      <div className="grid sm:grid-cols-2 gap-8">
                        <div>
                          <p className={subLabelCls}>Latitude (Deg)</p>
                          <p className="font-mono text-2xl sm:text-3xl text-nis-dark tracking-tight">{fmtDegrees(convResult.lat)}</p>
                          <p className="font-mono text-xs text-nis-slate mt-2">{formatLatLonDms(convResult.lat, 'lat')}</p>
                        </div>
                        <div>
                          <p className={subLabelCls}>Longitude (Deg)</p>
                          <p className="font-mono text-2xl sm:text-3xl text-nis-dark tracking-tight">{fmtDegrees(convResult.lon)}</p>
                          <p className="font-mono text-xs text-nis-slate mt-2">{formatLatLonDms(convResult.lon, 'lon')}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-8">
                        <div>
                          <p className={subLabelCls}>Easting (mE)</p>
                          <p className="font-mono text-2xl sm:text-3xl text-nis-dark tracking-tight">{fmtMetres(convResult.easting)}</p>
                        </div>
                        <div>
                          <p className={subLabelCls}>Northing (mN)</p>
                          <p className="font-mono text-2xl sm:text-3xl text-nis-dark tracking-tight">{fmtMetres(convResult.northing)}</p>
                        </div>
                      </div>
                    )}

                    {convResult.warnings.map((w, i) => (
                      <div key={i} role="alert" className="mt-8 p-4 bg-orange-500/10 border border-orange-500/30 text-xs font-sans text-orange-700 flex items-start gap-3">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        {w}
                      </div>
                    ))}

                    <div className="mt-8 p-6 bg-nis-dark/5 border border-nis-dark/10">
                      <p className="text-[10px] font-sans font-bold uppercase tracking-widest text-nis-dark/60 mb-4">Same Point, Every System</p>
                      <dl className="divide-y divide-nis-dark/10">
                        {COORDINATE_SYSTEMS.map((s) => {
                          const pt = convResult.systems[s.id];
                          return (
                            <div key={s.id} className="py-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                              <dt className={`text-xs font-sans ${s.id === convResult.systemTo ? 'text-nis-green font-semibold' : 'text-nis-slate'}`}>{s.short}</dt>
                              <dd className="font-mono text-xs text-nis-dark">
                                {s.id === 'WGS84_LATLON'
                                  ? `${fmtDegrees(pt.lat)}°, ${fmtDegrees(pt.lon)}°`
                                  : `${fmtMetres(pt.easting)} E · ${fmtMetres(pt.northing)} N`}
                              </dd>
                            </div>
                          );
                        })}
                      </dl>

                      <div className="mt-4 pt-4 border-t border-nis-dark/10 flex flex-wrap items-center justify-between gap-4">
                        <p className="text-xs font-sans text-nis-slate font-light">
                          Nearest published control: <span className="text-nis-dark font-normal">{convResult.check.name}</span>{' '}
                          ({(convResult.check.distance / 1000).toFixed(1)} km), NNO ⇄ UTM reproduced to{' '}
                          <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest ${convResult.check.residual < 0.02 ? 'bg-nis-green/20 text-nis-green' : 'bg-orange-500/20 text-orange-600'}`}>
                            {Math.max(1, Math.round(convResult.check.residual * 1000))} mm
                          </span>
                        </p>
                        <a
                          href={`https://www.google.com/maps?q=${convResult.systems.WGS84_LATLON.lat.toFixed(7)},${convResult.systems.WGS84_LATLON.lon.toFixed(7)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={textBtnCls}
                        >
                          <MapPin className="w-3 h-3" /> View on Google Maps
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'traverse' && (
              <div className="bg-nis-light p-6 sm:p-12 border border-nis-dark/10">
                <div className="mb-10 pb-6 border-b border-nis-dark/10 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-2xl tracking-tight mb-2">Cadastral Traverse Engine</h3>
                    <p className="font-sans text-xs text-nis-slate font-light uppercase tracking-widest">Forward & Inverse Computation</p>
                  </div>
                  <div className="flex bg-nis-dark/5 p-1 rounded-sm">
                    <button type="button" aria-pressed={travMode === 'forward'} onClick={() => { setTravMode('forward'); setTravResult(null); }} className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${travMode === 'forward' ? 'bg-nis-dark text-nis-light' : 'text-nis-dark/60 hover:text-nis-dark'}`}>Forward</button>
                    <button type="button" aria-pressed={travMode === 'inverse'} onClick={() => { setTravMode('inverse'); setTravResult(null); }} className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${travMode === 'inverse' ? 'bg-nis-dark text-nis-light' : 'text-nis-dark/60 hover:text-nis-dark'}`}>Inverse</button>
                  </div>
                </div>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (travMode === 'forward') {
                    setTravResult(computeForwardTraverse(trav.e1, trav.n1, trav.deg, trav.min, trav.sec, trav.dist));
                  } else {
                    setTravResult(computeInverseTraverse(trav.e1, trav.n1, trav.e2, trav.n2));
                  }
                }} className="space-y-8">

                  {/* Point A */}
                  <div>
                    <p className={labelCls}>Origin Station (Point A)</p>
                    <div className="grid sm:grid-cols-2 gap-8 bg-white p-4 border border-nis-dark/10">
                      <div>
                        <label htmlFor="trav-e1" className={subLabelCls}>Easting (mE)</label>
                        <input id="trav-e1" type="number" inputMode="decimal" step="any" value={trav.e1} onChange={(e) => { setTrav({ ...trav, e1: e.target.value }); setTravResult(null); }} className={boxInputCls} required />
                      </div>
                      <div>
                        <label htmlFor="trav-n1" className={subLabelCls}>Northing (mN)</label>
                        <input id="trav-n1" type="number" inputMode="decimal" step="any" value={trav.n1} onChange={(e) => { setTrav({ ...trav, n1: e.target.value }); setTravResult(null); }} className={boxInputCls} required />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center -my-4 relative z-10">
                    <button
                      type="button"
                      onClick={() => {
                        if (travMode === 'forward' && travResult) {
                          setTrav({ ...trav, e1: travResult.e2.toFixed(3), n1: travResult.n2.toFixed(3), deg: '', min: '', sec: '', dist: '' });
                          setTravResult(null);
                        } else if (travMode === 'inverse') {
                          setTrav({ ...trav, e1: trav.e2, n1: trav.n2, e2: '', n2: '' });
                          setTravResult(null);
                        }
                      }}
                      className="bg-nis-dark text-nis-light p-2 rounded-full shadow-lg hover:bg-nis-dark/80 transition-transform hover:scale-110 disabled:opacity-50 disabled:hover:scale-100"
                      disabled={travMode === 'forward' ? !travResult : trav.e2 === '' || trav.n2 === ''}
                      title="Continue traverse: make Point B the new Point A"
                      aria-label="Continue traverse: make Point B the new Point A"
                    >
                      <ArrowDownUp className="w-4 h-4" />
                    </button>
                  </div>

                  {travMode === 'forward' ? (
                    <>
                      <div>
                        <p className={labelCls}>Vector</p>
                        <div className="grid sm:grid-cols-2 gap-8 bg-white p-4 border border-nis-dark/10">
                          <div>
                            <p className={subLabelCls}>Bearing (Deg, Min, Sec)</p>
                            <div className="flex gap-2">
                              <input type="number" inputMode="numeric" aria-label="Bearing degrees" placeholder="DDD" min="0" max="359" step="1" value={trav.deg} onChange={(e) => { setTrav({ ...trav, deg: e.target.value }); setTravResult(null); }} className={`${boxInputCls} !w-1/3 text-center`} required />
                              <input type="number" inputMode="numeric" aria-label="Bearing minutes" placeholder="MM" min="0" max="59" step="1" value={trav.min} onChange={(e) => { setTrav({ ...trav, min: e.target.value }); setTravResult(null); }} className={`${boxInputCls} !w-1/3 text-center`} required />
                              <input type="number" inputMode="decimal" aria-label="Bearing seconds" placeholder="SS" min="0" max="59.999999" step="any" value={trav.sec} onChange={(e) => { setTrav({ ...trav, sec: e.target.value }); setTravResult(null); }} className={`${boxInputCls} !w-1/3 text-center`} required />
                            </div>
                          </div>
                          <div>
                            <label htmlFor="trav-dist" className={subLabelCls}>Distance (m)</label>
                            <input id="trav-dist" type="number" inputMode="decimal" step="any" min="0" value={trav.dist} onChange={(e) => { setTrav({ ...trav, dist: e.target.value }); setTravResult(null); }} className={boxInputCls} required />
                          </div>
                        </div>
                      </div>

                      <button type="submit" className="btn-premium w-full py-5 bg-nis-dark text-nis-light text-xs uppercase tracking-widest mt-4">
                        Compute Target Station
                      </button>

                      <div className="pt-4" aria-live="polite">
                        <p className={`text-[10px] font-sans font-bold uppercase tracking-widest mb-3 flex items-center gap-2 ${travResult ? 'text-nis-green' : 'text-nis-dark/40'}`}>
                          {travResult && <Check className="w-3 h-3" />} Target Station (Point B)
                        </p>
                        <div className={`grid sm:grid-cols-2 gap-8 p-4 border transition-colors ${travResult ? 'bg-nis-green/5 border-nis-green/20' : 'bg-nis-dark/5 border-nis-dark/10'}`}>
                          <div>
                            <p className={subLabelCls}>Easting (mE)</p>
                            <p className={`border-b border-nis-dark/20 py-2 font-mono text-sm ${travResult ? 'text-nis-dark' : 'text-nis-dark/60'}`}>{travResult ? travResult.e2.toFixed(3) : '---'}</p>
                          </div>
                          <div>
                            <p className={subLabelCls}>Northing (mN)</p>
                            <p className={`border-b border-nis-dark/20 py-2 font-mono text-sm ${travResult ? 'text-nis-dark' : 'text-nis-dark/60'}`}>{travResult ? travResult.n2.toFixed(3) : '---'}</p>
                          </div>
                        </div>
                        {travResult && (
                          <p className="font-mono text-xs text-nis-slate mt-3">ΔE {travResult.deltaE.toFixed(3)} m · ΔN {travResult.deltaN.toFixed(3)} m</p>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <p className={labelCls}>Target Station (Point B)</p>
                        <div className="grid sm:grid-cols-2 gap-8 bg-white p-4 border border-nis-dark/10">
                          <div>
                            <label htmlFor="trav-e2" className={subLabelCls}>Easting (mE)</label>
                            <input id="trav-e2" type="number" inputMode="decimal" step="any" value={trav.e2} onChange={(e) => { setTrav({ ...trav, e2: e.target.value }); setTravResult(null); }} className={boxInputCls} required />
                          </div>
                          <div>
                            <label htmlFor="trav-n2" className={subLabelCls}>Northing (mN)</label>
                            <input id="trav-n2" type="number" inputMode="decimal" step="any" value={trav.n2} onChange={(e) => { setTrav({ ...trav, n2: e.target.value }); setTravResult(null); }} className={boxInputCls} required />
                          </div>
                        </div>
                      </div>

                      <button type="submit" className="btn-premium w-full py-5 bg-nis-dark text-nis-light text-xs uppercase tracking-widest mt-4">
                        Compute Vector
                      </button>

                      <div className="pt-4" aria-live="polite">
                        <p className={`text-[10px] font-sans font-bold uppercase tracking-widest mb-3 flex items-center gap-2 ${travResult ? 'text-nis-green' : 'text-nis-dark/40'}`}>
                          {travResult && <Check className="w-3 h-3" />} Vector Result
                        </p>
                        <div className={`grid sm:grid-cols-2 gap-8 p-4 border transition-colors ${travResult ? 'bg-nis-green/5 border-nis-green/20' : 'bg-nis-dark/5 border-nis-dark/10'}`}>
                          <div>
                            <p className={subLabelCls}>Bearing</p>
                            <p className={`border-b border-nis-dark/20 py-2 font-mono text-sm ${travResult ? 'text-nis-dark' : 'text-nis-dark/60'}`}>{travResult ? travResult.bearingStr : '---'}</p>
                          </div>
                          <div>
                            <p className={subLabelCls}>Distance (m)</p>
                            <p className={`border-b border-nis-dark/20 py-2 font-mono text-sm ${travResult ? 'text-nis-dark' : 'text-nis-dark/60'}`}>{travResult ? travResult.distance.toFixed(3) : '---'}</p>
                          </div>
                        </div>
                        {travResult && (
                          <p className="font-mono text-xs text-nis-slate mt-3">ΔE {travResult.deltaE.toFixed(3)} m · ΔN {travResult.deltaN.toFixed(3)} m</p>
                        )}
                      </div>
                    </>
                  )}
                </form>
              </div>
            )}

            {activeTab === 'area' && (
              <div className="bg-nis-light p-6 sm:p-12 border border-nis-dark/10">
                <div className="mb-10 pb-6 border-b border-nis-dark/10">
                  <h3 className="font-display text-2xl tracking-tight mb-2">Polygon Area Compute</h3>
                  <p className="font-sans text-xs text-nis-slate font-light uppercase tracking-widest">Shoelace Algorithm · Enter Beacons In Order</p>
                </div>

                <form onSubmit={(e) => { e.preventDefault(); setAreaResult(computePolygonArea(areaPoints)); }}>
                  <div className="space-y-4 mb-8">
                    {areaPoints.map((pt, i) => (
                      <div key={i} className="flex gap-4 items-center bg-white p-3 border border-nis-dark/10">
                        <div className="w-8 h-8 flex items-center justify-center bg-nis-dark/5 text-xs font-bold text-nis-dark/40 font-mono shrink-0">
                          {i + 1}
                        </div>
                        <div className="flex-1 flex gap-4 min-w-0">
                          <input type="number" inputMode="decimal" step="any" aria-label={`Point ${i + 1} easting`} placeholder="Easting" value={pt.e} onChange={(e) => updateAreaPoint(i, 'e', e.target.value)} className={`${boxInputCls} !w-1/2`} required />
                          <input type="number" inputMode="decimal" step="any" aria-label={`Point ${i + 1} northing`} placeholder="Northing" value={pt.n} onChange={(e) => updateAreaPoint(i, 'n', e.target.value)} className={`${boxInputCls} !w-1/2`} required />
                        </div>
                        {areaPoints.length > 3 && (
                          <button type="button" onClick={() => {
                            setAreaPoints(areaPoints.filter((_, idx) => idx !== i));
                            setAreaResult(null);
                          }} className="text-nis-dark/40 hover:text-orange-500 font-bold uppercase text-[10px] tracking-widest shrink-0 px-2">
                            Remove
                          </button>
                        )}
                      </div>
                    ))}
                    <button type="button" onClick={() => { setAreaPoints([...areaPoints, { e: '', n: '' }]); setAreaResult(null); }} className={`${textBtnCls} mt-4`}>
                      + Add Point
                    </button>
                  </div>

                  <button type="submit" className="btn-premium w-full py-5 bg-nis-dark text-nis-light text-xs uppercase tracking-widest">
                    Compute Area
                  </button>
                </form>

                {areaResult && (
                  <div className="mt-12 pt-8 border-t border-nis-dark/10 animate-fade-in" aria-live="polite">
                    <p className="text-[10px] font-sans font-bold uppercase tracking-widest text-nis-green mb-6 flex items-center gap-2">
                      <Check className="w-3 h-3" /> Computation Result
                    </p>
                    <div className="bg-nis-dark/5 p-6 sm:p-8 border border-nis-dark/10 text-center">
                      <p className={subLabelCls}>Total Area (Square Metres)</p>
                      <p className="font-mono text-4xl sm:text-5xl text-nis-dark tracking-tight mb-6 break-all">{areaResult.areaSqMeters.toFixed(2)}</p>
                      <div className="grid grid-cols-3 gap-4 pt-6 border-t border-nis-dark/10">
                        <div>
                          <p className={subLabelCls}>Hectares</p>
                          <p className="font-mono text-sm sm:text-base text-nis-dark">{areaResult.hectares.toFixed(4)}</p>
                        </div>
                        <div>
                          <p className={subLabelCls}>Acres</p>
                          <p className="font-mono text-sm sm:text-base text-nis-dark">{areaResult.acres.toFixed(3)}</p>
                        </div>
                        <div>
                          <p className={subLabelCls}>Plots (60 × 120 ft)</p>
                          <p className="font-mono text-sm sm:text-base text-nis-dark">{areaResult.plots60x120.toFixed(2)}</p>
                        </div>
                      </div>
                      <p className="text-[10px] font-sans font-bold uppercase tracking-widest text-nis-dark/60 mt-6 pt-4 border-t border-nis-dark/10">Perimeter: <span className="font-mono text-nis-dark">{areaResult.perimeter.toFixed(2)} m</span></p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>

      </div>
    </section>
  );
}
