// Bentuk bersama semua sumber sensor:
//   connect(), disconnect(), calibrate(), onSample(fn), onStatus(fn), getStatus(), setTarget?(t)
// Sample: { t, lutut, paha?, betis?, rep?, ev? }   (lutut dalam derajat)
// Status: { connected, calibrated, battery, message }

export function createEmitter() {
  const sampleFns = new Set();
  const statusFns = new Set();
  let status = { connected: false, calibrated: false, battery: null, message: 'Belum tersambung' };
  return {
    onSample(fn) { sampleFns.add(fn); return () => sampleFns.delete(fn); },
    /** fn langsung dipanggil sekali dengan status sekarang. */
    onStatus(fn) { statusFns.add(fn); fn(status); return () => statusFns.delete(fn); },
    emitSample(s) { sampleFns.forEach((fn) => fn(s)); },
    setStatus(patch) { status = { ...status, ...patch }; statusFns.forEach((fn) => fn(status)); },
    getStatus() { return status; },
  };
}
