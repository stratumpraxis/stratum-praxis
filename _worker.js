const GA4_ID = 'G-QXTYRB4TWY';
const GA4_TAG = `<!-- Google tag (gtag.js) -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=${GA4_ID}"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag('js', new Date());\n  gtag('config', '${GA4_ID}');\n</script>`;


// --- Checkout hold, 2026-12-18 (Praxis decision) ---------------------------
// Delivery is not closed for these Stripe payment links: the purchase
// verification Worker's Stripe key is not working, email delivery was
// promised with no sender, or the unlock page cannot identify the product.
// The pages stay up and free tools keep working; only the checkout is held.
// To restore, delete HELD_CHECKOUTS entries (or this whole block) once
// delivery is verified end to end. Record: hq/checkout-hold-2026-12-18/
const HELD_CHECKOUTS = [
  "https://buy.stripe.com/eVq9AUgfqdHt3Sg9ZV6Zy0X",
  "https://buy.stripe.com/cNiaEY3sEgTF60o6NJ6Zy0W",
  "https://buy.stripe.com/dRmcN65AMcDp0G46NJ6Zy0V",
  "https://buy.stripe.com/28EeVe5AMcDp74sdc76Zy0U",
  "https://buy.stripe.com/4gM9AU3sE1YLcoM4FB6Zy0T",
  "https://buy.stripe.com/dRmaEY7IUgTFdsQ1tp6Zy0S",
  "https://buy.stripe.com/6oU14ofbmeLxdsQ2xt6Zy0Q",
  "https://buy.stripe.com/cNicN60gs9rd1K85JF6Zy0P",
  "https://buy.stripe.com/28E5kE3sE0UHgF2dc76Zy0O",
  "https://buy.stripe.com/3cI28s5AMeLxagE4FB6Zy0N",
  "https://buy.stripe.com/7sYdRad3e32P4Wk1tp6Zy0M",
  "https://buy.stripe.com/7sYfZi9R2gTFcoM3Bx6Zy0L",
  "https://buy.stripe.com/cNiaEY3sE5aX88wegb6Zy0F",
  "https://buy.stripe.com/dRm00k2oAdHt0G49ZV6Zy0E",
  "https://buy.stripe.com/3cI4gA9R27j52Ocegb6Zy0C",
  "https://buy.stripe.com/00w7sM9R29rd60ofkf6Zy0B",
  "https://buy.stripe.com/5kQ28s1kwgTF4Wk1tp6Zy0A",
  "https://buy.stripe.com/7sY4gAe7i6f12Oc3Bx6Zy0x",
  "https://buy.stripe.com/8x200kfbm1YLcoM2xt6Zy0w",
  "https://buy.stripe.com/7sY3cw7IU46T1K80pl6Zy0v",
  "https://buy.stripe.com/4gM6oI4wIcDp1K8c836Zy0u",
  "https://buy.stripe.com/3cI8wQgfq32PcoM8VR6Zy0t",
  "https://buy.stripe.com/5kQbJ2fbmfPBfAY9ZV6Zy0s",
  "https://buy.stripe.com/cNifZifbm7j574s1tp6Zy08",
  "https://buy.stripe.com/cNi00kgfq7j5ewUfkf6Zy06"
];
// Links already inactive in Stripe (retired audits and older products).
// Buttons pointing at them were dead ends, so they are held too.
const RETIRED_CHECKOUTS = [
  "https://buy.stripe.com/14A00kgfqavh4Wkgoj6Zy02",
  "https://buy.stripe.com/3cI3cwgfq1YLgF21tp6Zy0z",
  "https://buy.stripe.com/5kQeVe9R2bzl4Wk9ZV6Zy03",
  "https://buy.stripe.com/14A5kE9R29rd9cAegb6Zy01",
  "https://buy.stripe.com/9B6bJ22oA6f160oegb6Zy00",
  "https://buy.stripe.com/cNibJ26EQeLxdsQ3Bx6Zy0Z",
  "https://buy.stripe.com/aFaaEY9R25aXdsQb3Z6Zy04",
  "https://buy.stripe.com/cNi6oI7IU6f1gF2c836Zy05"
];
const HOLD_MARK = '#checkout-temporarily-unavailable';
const HOLD_SCRIPT = `<script>(function(){function hold(){var ja=(document.documentElement.lang||'').toLowerCase().indexOf('ja')===0;document.querySelectorAll('a[href$="#checkout-temporarily-unavailable"]').forEach(function(a){if(a.dataset.checkoutHeld)return;a.dataset.checkoutHeld='1';a.setAttribute('aria-disabled','true');a.removeAttribute('target');a.style.opacity='0.55';a.style.pointerEvents='none';a.textContent=(a.textContent||'').trim()+(ja?'\uFF08\u73FE\u5728\u3001\u8CA9\u58F2\u3092\u4E00\u6642\u505C\u6B62\u3057\u3066\u3044\u307E\u3059\uFF09':' (temporarily unavailable)');});}hold();new MutationObserver(hold).observe(document.documentElement,{childList:true,subtree:true});})();</` + `script>`;
function applyCheckoutHold(text) {
  for (const url of HELD_CHECKOUTS.concat(RETIRED_CHECKOUTS)) {
    text = text.split(url).join(HOLD_MARK);
  }
  return text;
}
// ---------------------------------------------------------------------------

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Canonicalize the homepage path without changing any product or revenue routes.
    if (url.pathname === '/index.html') {
      url.pathname = '/';
      return Response.redirect(url.toString(), 301);
    }

    // Preserve static directory routes such as /systems/, /b2b/ and /revenue-pump/.
    const assetUrl = new URL(request.url);
    if (assetUrl.pathname.endsWith('/')) assetUrl.pathname += 'index.html';
    const assetRequest = new Request(assetUrl.toString(), request);
    const response = await env.ASSETS.fetch(assetRequest);

    if (request.method !== 'GET') return response;

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('javascript')) {
      const js = await response.text();
      const held = applyCheckoutHold(js);
      if (held === js) return new Response(js, { status: response.status, statusText: response.statusText, headers: response.headers });
      const h = new Headers(response.headers); h.delete('content-length');
      return new Response(held, { status: response.status, statusText: response.statusText, headers: h });
    }
    if (!contentType.includes('text/html')) return response;

    let html = await response.text();
    html = applyCheckoutHold(html);
    if (html.includes(HOLD_MARK) && !html.includes('data-checkout-held')) {
      html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, HOLD_SCRIPT + '\n</body>') : html + HOLD_SCRIPT;
    }

    // Keep homepage references canonical even if a legacy /index.html link reappears.
    html = html
      .replaceAll('href="/index.html"', 'href="/"')
      .replaceAll("href='/index.html'", "href='/'")
      .replaceAll('https://stratumpraxis.com/index.html', 'https://stratumpraxis.com/');

    // Insert GA4 exactly once into the delivered <head>.
    if (!html.includes(GA4_ID)) {
      const headClose = /<\/head>/i;
      if (headClose.test(html)) {
        html = html.replace(headClose, `${GA4_TAG}\n</head>`);
      }
    }

    const headers = new Headers(response.headers);
    headers.delete('content-length');

    return new Response(html, {
      status: response.status,
      statusText: response.statusText,
      headers
    });
  }
};
