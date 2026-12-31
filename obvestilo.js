// Ob ogledu predstavitvene strani pošlje e-obvestilo prek web3forms.com. Prejemnika določa ključ, ki je lahko javen.
// Brez piškotkov; v sporočilu sta samo ime strani in čas.
// Svojo napravo izključiš z obiskom .../?jaz=1, znova vključiš z ?jaz=0.
(() => {
  const KAM = 'https://api.web3forms.com/submit';
  const KLJUC = '5852c85f-2d08-4cbf-ac0b-de8d46abab77';
  const ZAMIK = 3000; // vidna vsaj 3 s, da samodejni pregledovalniki povezav ne štejejo

  if (location.hostname !== 'osnovne.fotra.net' || navigator.webdriver) return;

  try {
    const jaz = new URLSearchParams(location.search).get('jaz');
    if (jaz === '1') localStorage.setItem('jaz', '1');
    if (jaz === '0') localStorage.removeItem('jaz');
    if (localStorage.getItem('jaz')) return;
  } catch { /* shramba ni na voljo: obisk se šteje */ }

  // Osvežitev in vrnitev z gumbom Nazaj nista nov obisk.
  const nav = performance.getEntriesByType('navigation')[0];
  if (nav && nav.type !== 'navigate') return;

  const poslji = () => {
    const cas = new Date().toLocaleString('sl-SI', { timeZone: 'Europe/Ljubljana', dateStyle: 'medium', timeStyle: 'short' });
    fetch(KAM, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: KLJUC,
        subject: 'Ogled strani: ' + document.title,
        from_name: 'Predstavitvene strani',
        Podjetje: document.title,
        Stran: location.origin + location.pathname,
        'Čas': cas,
      }),
    }).catch(() => {});
  };

  let ura;
  const preveri = () => {
    clearTimeout(ura);
    if (document.visibilityState !== 'visible') return;
    ura = setTimeout(() => {
      document.removeEventListener('visibilitychange', preveri);
      poslji();
    }, ZAMIK);
  };
  document.addEventListener('visibilitychange', preveri);
  preveri();
})();
