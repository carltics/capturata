'use strict';
/*
 * Santoral API (cliente). Sustituye a api/santoral.php.
 * Consulta LiturCal y Santopedia RSS desde el navegador y fusiona ambas respuestas.
 * Si el navegador bloquea la llamada directa (CORS) y hay un proxy configurado en
 * js/config.js, reintenta a través de ese proxy.
 */
(function (global) {
  const TIMEOUT_MS = 12000;
  const TZ = 'Europe/Madrid';
  const LITURCAL = d => `https://liturcal.org/api/v1/es/days/${d}.json`;
  const RSS_URL = 'https://www.santopedia.com/widget.rss';
  const MESES = /https?:|leer más|santopedia|noviembre|diciembre|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre/i;

  const cfg = () => global.SANTORAL_CONFIG || {};

  // Fecha YYYY-MM-DD en la zona horaria de Madrid
  function isoMadrid(d) {
    return new Intl.DateTimeFormat('sv-SE', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  }

  function validDate(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const [y, m, d] = s.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }

  async function timedFetch(url) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    try {
      const r = await fetch(url, { signal: ctl.signal, cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.text();
    } finally {
      clearTimeout(t);
    }
  }

  // Intenta directo; si falla y hay proxy configurado, reintenta por el proxy.
  async function getText(url) {
    try {
      return await timedFetch(url);
    } catch (direct) {
      const proxy = cfg().proxyUrl;
      if (!proxy) throw direct;
      return await timedFetch(`${proxy}${proxy.includes('?') ? '&' : '?'}url=${encodeURIComponent(url)}`);
    }
  }

  const decode = html => {
    const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
    return (doc.body.textContent || '').trim();
  };

  async function fetchLiturgy(date, out) {
    try {
      const j = JSON.parse(await getText(LITURCAL(date)));
      if (j && typeof j === 'object' && j.name) {
        out.liturgy = {
          name: j.name,
          rankLabel: j.rankLabel ?? j.rank ?? '',
          seasonLabel: j.seasonLabel ?? '',
          summary: j.summary ?? '',
          remembered: j.remembered ?? [],
          optional: j.optional ?? []
        };
        out.sources.push('LiturCal');
      } else out.errors.push('LiturCal: respuesta no reconocida');
    } catch (e) {
      out.errors.push('LiturCal no disponible');
    }
  }

  function parseRss(xmlText) {
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (doc.querySelector('parsererror')) return null;
    return [...doc.querySelectorAll('channel > item')].map(it => {
      const get = tag => (it.querySelector(tag)?.textContent || '').trim();
      const pub = get('pubDate');
      const stamp = pub ? Date.parse(pub) : NaN;
      return {
        title: get('title'),
        desc: get('description'),
        stamp: Number.isNaN(stamp) ? null : stamp,
        date: Number.isNaN(stamp) ? null : isoMadrid(new Date(stamp))
      };
    });
  }

  function extractNames(chosen) {
    let text = (decode(chosen.title) + ' ' + decode(chosen.desc)).trim();
    text = text.replace(/Santoral (?:del día|de hoy|de la fecha)?[:\-]*/giu, '').replace(/\s+/gu, ' ');
    const names = [];
    for (let p of text.split(/[,;•|]+/u)) {
      p = p.trim().replace(/^(?:hoy celebramos|santos? del día|santoral)[:\-]*/iu, '');
      if (p.length > 1 && p.length < 300 && !MESES.test(p)) names.push(p);
    }
    return [...new Set(names)];
  }

  async function fetchSaints(date, out) {
    let xml;
    try { xml = await getText(RSS_URL); } catch (e) { out.errors.push('Santopedia RSS no disponible'); return; }
    const items = parseRss(xml);
    if (!items) { out.errors.push('Santopedia RSS: XML no válido'); return; }

    // Fecha exacta primero; el RSS es un feed del día, así que solo para hoy se acepta la entrada más reciente.
    let chosen = items.find(it => it.date === date) || null;
    if (!chosen && date === isoMadrid(new Date()) && items.length) {
      chosen = [...items].sort((a, b) => (b.stamp ?? 0) - (a.stamp ?? 0))[0];
    }
    if (!chosen) { out.errors.push('Santopedia RSS no contiene una entrada para esta fecha'); return; }

    const names = extractNames(chosen);
    if (names.length) { out.saints = names; out.sources.push('Santopedia RSS'); }
    else out.errors.push('Santopedia: no se pudieron extraer nombres del artículo');
  }

  async function get(date) {
    date = date || isoMadrid(new Date());
    if (!validDate(date)) throw new Error('Fecha inválida');
    const out = { date, liturgy: null, saints: [], sources: [], errors: [] };

    // Ambas fuentes en paralelo e independientes: que una falle no anula la otra.
    await Promise.all([fetchLiturgy(date, out), fetchSaints(date, out)]);

    // Añade santos recordados/opcionales de LiturCal sin reemplazar los del RSS
    for (const k of ['remembered', 'optional']) {
      for (const v of (out.liturgy?.[k] || [])) {
        const n = typeof v === 'string' ? v : (v?.name || v?.title || '');
        if (n) out.saints.push(decode(n));
      }
    }
    out.saints = [...new Set(out.saints.map(s => s.trim()).filter(Boolean))];
    return out;
  }

  global.SantoralAPI = { get };
})(window);
