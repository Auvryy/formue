/**
 * Zero-inline-script GitHub Pages -> Custom Domain redirect stub.
 * Preserves valid #/ routes and #t= taste payloads strictly inside the URL fragment,
 * rejecting protocol-relative URLs, javascript: schemes, and oversized payloads.
 */
(function () {
  var TARGET_ORIGIN = 'https://formue.dev';
  var STATIC_ROUTE_RE =
    /^#\/(?:|kits|kits\/[a-z0-9-]{2,48}|u\/[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}|submit|account|privacy)$/;
  var WORKBENCH_KIT_RE = /^#\/workbench\?kit=[a-z0-9-]{2,48}$/;
  var WORKBENCH_TOKEN_RE =
    /^#\/workbench\?(?:(?:kit=[a-z0-9-]{2,48}&)?t=[A-Za-z0-9_-]{1,2048}(?:&kit=[a-z0-9-]{2,48})?)?$/;

  function resolveSafeRedirectUrl(rawHash, targetOrigin) {
    var origin = (targetOrigin || TARGET_ORIGIN).replace(/\/+$/, '');
    if (typeof rawHash !== 'string' || rawHash.length === 0 || rawHash.length > 2200) {
      return origin + '/#/';
    }
    if (rawHash.indexOf('//') !== -1 || /[\r\n\t\x00-\x1F\x7F]/.test(rawHash)) {
      return origin + '/#/';
    }
    if (
      STATIC_ROUTE_RE.test(rawHash) ||
      WORKBENCH_KIT_RE.test(rawHash) ||
      WORKBENCH_TOKEN_RE.test(rawHash) ||
      rawHash === '#/workbench'
    ) {
      return origin + '/' + rawHash;
    }
    return origin + '/#/';
  }

  if (typeof globalThis !== 'undefined') {
    globalThis.__formueResolveRedirect = resolveSafeRedirectUrl;
  }

  if (typeof window !== 'undefined' && window.location && typeof window.location.replace === 'function') {
    var nextUrl = resolveSafeRedirectUrl(window.location.hash, TARGET_ORIGIN);
    window.location.replace(nextUrl);
  }
})();
