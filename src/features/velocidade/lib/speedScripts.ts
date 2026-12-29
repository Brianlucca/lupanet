const wrap = (body: string) => `(function () {
  var result = {};
  try {
    ${body}
  } catch (error) {}
  try {
    result.texto = document.body.innerText.slice(0, 30000);
  } catch (error) {}
  window.ReactNativeWebView.postMessage(JSON.stringify(result));
})();
true;`;

const fast = `
    var done = function (id, unit) {
      var value = document.getElementById(id);
      var label = document.getElementById(unit);
      if (!value || !label) return undefined;
      var text = value.textContent.trim() + ' ' + label.textContent.trim();
      if (value.classList.contains('succeeded')) return text;
      if (value.offsetParent === null) return undefined;
      return parseFloat(value.textContent) > 0 ? text : '';
    };
    result.download = done('speed-value', 'speed-units');
    result.upload = done('upload-value', 'upload-units');
    result.ping = done('latency-value', 'latency-units');
    result.carregada = [done('bufferbloat-value', 'bufferbloat-units')];
    var progress = document.getElementById('speed-progress-indicator');
    result.andamento = !!progress && progress.classList.contains('in-progress');
    var more = document.getElementById('show-more-details-link');
    if (more && more.offsetParent !== null && !window.lupanetOpenedDetails) {
      window.lupanetOpenedDetails = true;
      result.andamento = true;
      setTimeout(function () { more.click(); }, 0);
    }`;

const cloudflare = `
    var root = document.querySelector('[data-testid="overview-metrics"]');
    var block = function (names) {
      var label = Array.prototype.filter.call(root ? root.querySelectorAll('div') : [], function (el) {
        return !el.children.length && names.indexOf(el.textContent.trim()) >= 0;
      })[0];
      return label && label.parentElement.parentElement;
    };
    var join = function (el) {
      return Array.prototype.map.call(el.querySelectorAll('span'), function (span) {
        return span.textContent.trim();
      }).join(' ');
    };
    var main = function (el) {
      var value = el && el.querySelector(':scope > div[translate="no"]');
      return value ? join(value) : undefined;
    };
    var latency = block(['Latency', 'Latência']);
    result.download = main(block(['Download']));
    result.upload = main(block(['Upload']));
    result.ping = main(latency);
    if (latency) result.carregada = Array.prototype.map.call(latency.querySelectorAll('div[title] div[translate="no"]'), join);
    result.andamento = !!document.querySelector('[data-test-state="running"]');`;

const waveform = `
    var read = function (id) {
      var el = document.querySelector('[data-testid="result-' + id + '"]');
      return el ? el.textContent.trim() : undefined;
    };
    result.download = read('speed-download');
    result.upload = read('speed-upload');
    result.ping = read('latency-idle');
    var loaded = [read('latency-download'), read('latency-upload')].filter(Boolean);
    loaded.sort(function (a, b) { return parseFloat(b) - parseFloat(a); });
    result.bufferbloat = loaded[0];
    result.andamento = /Measuring (Unloaded|Download|Upload) Latency/.test(document.body.innerText);`;

const minhaconexao = `
    if (location.pathname.indexOf('/result/') === 0) {
      var spans = Array.prototype.slice.call(document.querySelectorAll('span'));
      var read = function (label) {
        var found = spans.filter(function (el) { return el.textContent.trim() === label; })[0];
        return found ? found.parentElement.lastElementChild.textContent.trim() : undefined;
      };
      result.download = read('(Baixar dados)');
      result.upload = read('(Enviar dados)');
      result.ping = read('(Latência)');
    }`;

const bySite: Partial<Record<string, string>> = { fast, cloudflare, waveform, minhaconexao };

export const readScript = (siteId: string) => wrap(bySite[siteId] ?? '');

const showFastDetails = `(function () {
  var timer = setInterval(function () {
    var download = document.getElementById('speed-value');
    var more = document.getElementById('show-more-details-link');
    if (!download || !more || !download.classList.contains('succeeded')) return;
    clearInterval(timer);
    if (more.offsetParent !== null) more.click();
  }, 1000);
})();
true;`;

export const loadScripts: Partial<Record<string, string>> = { fast: showFastDetails };

const hostOf = (url: string) => /^https:\/\/([^/?#:]+)/.exec(url)?.[1].replace(/^www\./, '') ?? null;

export const sameSite = (pageUrl: string, siteUrl: string) => {
  const host = hostOf(pageUrl);
  return host !== null && host === hostOf(siteUrl);
};
