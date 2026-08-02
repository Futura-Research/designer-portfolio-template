/**
 * Scroll reveals, as a single inline script rather than a client component.
 *
 * A `"use client"` wrapper would pull the React client runtime onto every page
 * just to call IntersectionObserver. This runs before hydration, costs well
 * under a kilobyte, and the MutationObserver picks up elements added by
 * client-side route changes — which a one-shot effect in the root layout
 * would miss.
 *
 * `no-js` is removed here, so if scripting is unavailable the CSS keeps every
 * revealed element visible instead of leaving a blank page.
 */
const SCRIPT = `
(function () {
  var d = document;
  d.documentElement.classList.remove('no-js');
  var show = function (el) { el.setAttribute('data-shown', ''); };
  if (!('IntersectionObserver' in window)) {
    d.addEventListener('DOMContentLoaded', function () {
      d.querySelectorAll('[data-reveal]').forEach(show);
    });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].isIntersecting) { show(entries[i].target); io.unobserve(entries[i].target); }
    }
  }, { rootMargin: '0px 0px 12% 0px', threshold: 0.01 });
  var scan = function (root) {
    (root.querySelectorAll ? root.querySelectorAll('[data-reveal]:not([data-shown])') : []).forEach(function (el) {
      io.observe(el);
    });
  };
  var start = function () {
    scan(d);
    new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        records[i].addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          if (node.hasAttribute('data-reveal')) io.observe(node);
          scan(node);
        });
      }
    }).observe(d.body, { childList: true, subtree: true });
  };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start);
  else start();
})();
`;

export default function RevealScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
