// Kurvenfreund – Store-Version: verbindet die Web-App mit nativen Funktionen.
// GPS laeuft ueber BackgroundGeolocation weiter, auch bei ausgeschaltetem Display.
// Die App selbst bleibt unveraendert: navigator.geolocation.watchPosition wird hier umgeleitet.
(function () {
  const Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return;
  const BG = Cap.Plugins.BackgroundGeolocation, LN = Cap.Plugins.LocalNotifications;
  if (!BG || !navigator.geolocation) return;
  window.KF_NATIVE = true;

  // Android 13+: Erlaubnis fuer die Daueranzeige "Fahrt wird aufgezeichnet"
  let askedNotif = false;
  async function askNotif() {
    if (askedNotif || !LN) return; askedNotif = true;
    try { const p = await LN.checkPermissions(); if (p.display !== 'granted') await LN.requestPermissions(); } catch (e) {}
  }

  const ids = new Map(); let next = 1;
  const toPos = l => ({
    coords: { latitude: l.latitude, longitude: l.longitude, accuracy: l.accuracy, altitude: l.altitude, altitudeAccuracy: l.altitudeAccuracy,
      heading: l.bearing, speed: l.speed },
    timestamp: l.time || Date.now()
  });
  navigator.geolocation.watchPosition = function (ok, err, opts) {
    const id = next++;
    askNotif();
    BG.addWatcher({
      backgroundTitle: 'Kurvenfreund',
      backgroundMessage: 'Deine Fahrt wird aufgezeichnet. Tippen zum Öffnen.',
      requestPermissions: true, stale: false, distanceFilter: 0
    }, (loc, e) => {
      if (e) {
        if (e.code === 'NOT_AUTHORIZED' && confirm('Kurvenfreund braucht deinen Standort, um Fahrten aufzuzeichnen. Einstellungen öffnen?')) BG.openSettings();
        if (err) err({ code: e.code === 'NOT_AUTHORIZED' ? 1 : 2, message: e.message || String(e) });
        return;
      }
      if (loc) ok(toPos(loc));
    }).then(w => { if (ids.has(id)) ids.set(id, w); else BG.removeWatcher({ id: w }); });
    ids.set(id, null);
    return id;
  };
  navigator.geolocation.clearWatch = function (id) {
    const w = ids.get(id); ids.delete(id);
    if (w) BG.removeWatcher({ id: w });
  };
})();
