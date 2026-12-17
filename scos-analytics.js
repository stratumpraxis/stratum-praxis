(function () {
  'use strict';

  const TOKEN = 'phc_oTYapRSNXDtn8aY7wMNHfCDexRTkfb2H44MDVXwoUMSN';
  const HOST = 'https://us.i.posthog.com';
  const SESSION_ATTRIBUTION_KEY = 'sp_funnel_attribution_v2';
  const FIRST_TOUCH_KEY = 'sp_first_touch_v1';
  const LAST_TOUCH_KEY = 'sp_last_touch_v1';
  const ANON_KEY = 'sp_anonymous_id_v2';
  const CHECKOUT_HOSTS = new Set(['buy.stripe.com', 'payhip.com', 'gumroad.com', 'stratumpraxis.gumroad.com']);
  const SOCIAL_HOSTS = ['x.com','twitter.com','instagram.com','tiktok.com','linkedin.com','facebook.com','threads.net','bsky.app'];
  const AGENT_LAB_ENTRY = '/agent-lab/?utm_source=stratumpraxis&utm_medium=owned_network&utm_campaign=agent_lab_entry';
  const FREE_TOOL_PATHS = new Set([
    '/ai-saas-waste-calculator.html','/ai-saas-spend-audit-checklist.html','/b2b/','/ai-agent-economics-calculator.html','/ai-agent-cost-roi-calculator.html','/agent-control-auditor.html',
    '/ai-monetization-reality-check.html','/ai-income-claim-checklist.html','/money-resilience/','/72-hour-household-readiness/','/ai-hensachi.html',
    '/agent-operation-type-diagnosis.html'
  ]);
  const PAID_PRODUCT_PATHS = new Set([
    '/ai-saas-spend-decision-kit.html','/ai-value-realization-kit.html','/ai-saas-spend-waste-audit.html','/ai-saas-spend-monitoring.html','/workflow-audit.html','/cross-agent-operating-kit.html'
  ]);
  const PAID_PRODUCT_IDS = {
    '/ai-saas-spend-decision-kit.html': 'ai_saas_spend_decision_kit',
    '/ai-value-realization-kit.html': 'ai_value_realization_kit',
    '/ai-saas-spend-waste-audit.html': 'ai_saas_spend_waste_audit',
    '/ai-saas-spend-monitoring.html': 'ai_saas_spend_monitoring',
    '/workflow-audit.html': 'workflow_audit',
    '/cross-agent-operating-kit.html': 'cross_agent_operating_kit',
    '/ai-agent-vendor-due-diligence-pack.html': 'ai_agent_vendor_due_diligence_pack',
    '/agentic-ai-governance-permission-kit.html': 'agentic_ai_governance_permission_kit',
    '/eu-ai-act-article-50-transparency-readiness-pack.html': 'eu_ai_act_article_50_transparency_readiness_pack'
  };
  const CHECKOUT_MARKER_KEY = 'sp_checkout_clicked_v1';
  const VERIFIED_MARKER_KEY = 'sp_verified_access_v1';
  const FIRST_PARTY_REVENUE_ENDPOINT = 'https://fzqgpaxqolrjjhmxdcrf.supabase.co/functions/v1/stratum-b2b-funnel-sensor';
  const FIRST_PARTY_REVENUE_SESSION_KEY = 'sp_revenue_firstparty_session_v1';

  function clean(value, limit) {
    return String(value || '').replace(/[\r\n\t]/g, ' ').trim().slice(0, limit || 160);
  }

  function safeReferrer(value) {
    if (!value) return '';
    try {
      const url = new URL(value);
      return url.origin + url.pathname;
    } catch (_) {
      return '';
    }
  }

  function referrerHost(value) {
    if (!value) return '';
    try { return new URL(value).hostname.replace(/^www\./,''); } catch (_) { return ''; }
  }

  function storageGet(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) { return null; }
  }

  function storageSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
  }

  function currentTouch() {
    const params = new URLSearchParams(location.search);
    const ref = safeReferrer(document.referrer);
    const sourceFromRef = referrerHost(document.referrer);
    return {
      utm_source: clean(params.get('utm_source') || sourceFromRef || 'direct', 100),
      utm_medium: clean(params.get('utm_medium') || (sourceFromRef ? 'referral' : 'direct'), 100),
      utm_campaign: clean(params.get('utm_campaign'), 160),
      utm_content: clean(params.get('utm_content'), 160),
      utm_term: clean(params.get('utm_term'), 160),
      asset_id: clean(params.get('asset_id'), 100),
      route_id: clean(params.get('route_id'), 100),
      referrer: ref,
      landing_path: location.pathname,
      touched_at: new Date().toISOString()
    };
  }

  function readAttribution() {
    const current = currentTouch();
    const query = new URLSearchParams(location.search);
    const hasExplicitSignal = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','asset_id','route_id']
      .some(function (key) { return Boolean(query.get(key)); });
    let session;
    try {
      session = JSON.parse(sessionStorage.getItem(SESSION_ATTRIBUTION_KEY) || 'null');
      if (!session || typeof session !== 'object' || hasExplicitSignal) {
        session = current;
        sessionStorage.setItem(SESSION_ATTRIBUTION_KEY, JSON.stringify(session));
      }
    } catch (_) { session = current; }

    const first = storageGet(FIRST_TOUCH_KEY);
    if (!first) storageSet(FIRST_TOUCH_KEY, current);
    const hasFreshSignal = hasExplicitSignal || current.utm_source !== 'direct' || current.utm_campaign || current.referrer;
    if (hasFreshSignal || !storageGet(LAST_TOUCH_KEY)) storageSet(LAST_TOUCH_KEY, current);

    const firstTouch = storageGet(FIRST_TOUCH_KEY) || current;
    const lastTouch = storageGet(LAST_TOUCH_KEY) || current;
    return Object.assign({}, session, {
      first_utm_source: clean(firstTouch.utm_source, 100),
      first_utm_medium: clean(firstTouch.utm_medium, 100),
      first_landing_path: clean(firstTouch.landing_path, 160),
      first_touched_at: clean(firstTouch.touched_at, 40),
      last_utm_source: clean(lastTouch.utm_source, 100),
      last_utm_medium: clean(lastTouch.utm_medium, 100),
      last_landing_path: clean(lastTouch.landing_path, 160),
      last_touched_at: clean(lastTouch.touched_at, 40)
    });
  }

  function normalizedPath() {
    return location.pathname.replace(/\/index\.html$/, '/');
  }

  function funnelId() {
    return clean(document.body && document.body.dataset.funnel, 100) ||
      location.pathname.replace(/^\/+/, '').replace(/(?:index)?\.html$/, '') || 'homepage';
  }

  function canonicalProductId() {
    return PAID_PRODUCT_IDS[normalizedPath()] || '';
  }

  function productForLink(link) {
    const canonical = canonicalProductId();
    const explicit = clean(link && link.dataset && link.dataset.product, 100);
    return clean(explicit || canonical || (document.body && document.body.dataset.product) || funnelId(), 100);
  }

  function newAnonymousId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  const anonymousId = (function () {
    try {
      const saved = localStorage.getItem(ANON_KEY);
      if (saved) return saved;
      const created = newAnonymousId();
      localStorage.setItem(ANON_KEY, created);
      return created;
    } catch (_) { return newAnonymousId(); }
  })();

  function firstPartyRevenueSessionKey() {
    try {
      let value = sessionStorage.getItem(FIRST_PARTY_REVENUE_SESSION_KEY);
      if (!value) {
        value = newAnonymousId();
        sessionStorage.setItem(FIRST_PARTY_REVENUE_SESSION_KEY, value);
      }
      return value;
    } catch (_) { return newAnonymousId(); }
  }

  function sendFirstPartyCheckoutEvent(product, trusted) {
    const safeProduct = clean(product || 'unknown', 60).toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '') || 'unknown';
    const payload = {
      event_id: newAnonymousId(),
      route_id: ('checkout_' + safeProduct).slice(0, 80),
      event_type: 'CHECKOUT_CLICK',
      path: location.pathname,
      utm_source: clean(attribution.utm_source, 100),
      utm_medium: clean(attribution.utm_medium, 100),
      utm_campaign: clean(attribution.utm_campaign, 160),
      utm_content: clean(attribution.utm_content, 160),
      referrer_host: referrerHost(document.referrer),
      session_key: firstPartyRevenueSessionKey(),
      input_trusted: Boolean(trusted),
      webdriver: Boolean(navigator.webdriver),
      qa: new URLSearchParams(location.search).get('qa') === '1'
    };
    const body = JSON.stringify(payload);
    let queued = false;
    const beacon = function () {
      if (queued) return;
      queued = true;
      try { navigator.sendBeacon(FIRST_PARTY_REVENUE_ENDPOINT, new Blob([body], { type: 'text/plain;charset=UTF-8' })); } catch (_) {}
    };
    try {
      fetch(FIRST_PARTY_REVENUE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: body,
        keepalive: true,
        mode: 'cors',
        credentials: 'omit'
      }).then(function (response) {
        if (!response.ok) beacon();
      }).catch(beacon);
    } catch (_) { beacon(); }
  }

  const attribution = readAttribution();

  function checkoutReference(link) {
    // Preserve acquisition attribution and append the explicit offer identity.
    // Shared fixed-scope Stripe links must never collapse different audits into one anonymous route.
    const offer = productForLink(link);
    const raw = [
      offer,
      attribution.route_id || funnelId(),
      attribution.utm_source,
      attribution.utm_campaign,
      attribution.utm_content
    ].filter(Boolean).join('_');
    return clean(raw, 200).replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').replace(/^_+|_+$/g, '');
  }

  function decorateCheckoutLink(link) {
    let url;
    try { url = new URL(link.href, location.href); } catch (_) { return; }
    if (!CHECKOUT_HOSTS.has(url.hostname) || url.hostname !== 'buy.stripe.com') return;
    const reference = checkoutReference(link);
    if (reference) url.searchParams.set('client_reference_id', reference);
    ['utm_source','utm_medium','utm_campaign','utm_content'].forEach(function (key) {
      if (attribution[key]) url.searchParams.set(key, attribution[key]);
    });
    link.href = url.toString();
  }

  function decorateCheckoutLinks() {
    document.querySelectorAll('a[href]').forEach(decorateCheckoutLink);
  }

  if (!(window.posthog && window.posthog.__SV)) {
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split('.');2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement('script')).type='text/javascript',p.crossOrigin='anonymous',p.async=!0,p.src=s.api_host.replace('.i.posthog.com','-assets.i.posthog.com')+'/static/array.js';(r=t.getElementsByTagName('script')[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a='posthog',u.people=u.people||[],u.toString=function(t){var e='posthog';return'posthog'!==a&&(e+='.'+a),t||(e+=' (stub)'),e},u.people.toString=function(){return u.toString(1)+'.people (stub)'},o='init capture register register_once unregister set_config reset opt_out_capturing has_opted_out_capturing opt_in_capturing'.split(' '),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
  }
  window.posthog.init(TOKEN, {
    api_host: HOST,
    ui_host: 'https://us.posthog.com',
    person_profiles: 'identified_only',
    capture_pageview: false,
    capture_pageleave: false,
    autocapture: false,
    disable_session_recording: true
  });

  const GA4_FUNNEL_EVENTS = new Set([
    'funnel_view','route_select','internal_route_click','free_tool_start','free_tool_complete',
    'paid_product_view','primary_cta_click','checkout_click','lab_tool_open','router_route_selected','spend_calculator_result'
  ]);

  function mirrorGa4(name, props) {
    if (!GA4_FUNNEL_EVENTS.has(name) || typeof window.gtag !== 'function') return;
    const allowed = new Set([
      'path','funnel','product','cta_id','destination_path','selection','route','intent','tool','source',
      'paid_depth','match_count','search_active','recommended_route','audit_eligible','annual_spend','review_exposure',
      'illustrative_reducible','utm_source','utm_medium','utm_campaign','first_utm_source','last_utm_source','offer_path'
    ]);
    const out = {};
    Object.keys(props || {}).forEach(function (key) {
      if (!allowed.has(key)) return;
      const value = props[key];
      if (typeof value === 'string') out[key] = clean(value, 100);
      else if (typeof value === 'number' && Number.isFinite(value)) out[key] = value;
      else if (typeof value === 'boolean') out[key] = value;
    });
    try { window.gtag('event', name, out); } catch (_) {}
  }

  function sendEvent(name, props) {
    const properties = Object.assign({}, attribution, {
      path: location.pathname,
      funnel: funnelId(),
      '$process_person_profile': false
    }, props || {});
    delete properties.email;
    delete properties.purchaser_email;
    delete properties.session_id;
    mirrorGa4(name, properties);
    const payload = JSON.stringify({ api_key: TOKEN, distinct_id: anonymousId, event: name, properties });
    try {
      if (navigator.sendBeacon(HOST + '/i/v0/e/', new Blob([payload], { type: 'application/json' }))) return true;
    } catch (_) {}
    try {
      fetch(HOST + '/i/v0/e/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
        mode: 'cors'
      });
      return true;
    } catch (_) { return false; }
  }

  window.scosCapture = function (name, props) {
    sendEvent(name, props);
  };
  window.scosAttribution = attribution;
  window.scosMarkPurchase = function (props) {
    storageSet(VERIFIED_MARKER_KEY, { type: 'purchase', at: new Date().toISOString(), product: clean(props && props.product, 100) });
    sendEvent('purchase', Object.assign({ evidence_source: 'explicit_site_hook' }, props || {}));
  };
  window.scosMarkVerifiedAccess = function (props) {
    storageSet(VERIFIED_MARKER_KEY, { type: 'verified_access', at: new Date().toISOString(), product: clean(props && props.product, 100) });
    sendEvent('verified_access', Object.assign({ evidence_source: 'explicit_site_hook' }, props || {}));
  };

  function captureBeforeNavigation(name, props) {
    sendEvent(name, props);
  }

  function isEnglishPage() {
    const lang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    return lang.startsWith('en') || location.pathname.startsWith('/guides/') || location.pathname.startsWith('/return-gate/en/');
  }

  function normalizeLanguageRoutes() {
    if (!isEnglishPage()) return;
    document.querySelectorAll('a[href="/return-gate/"]').forEach(function (link) {
      link.setAttribute('href', '/return-gate/en/');
    });
  }

  function externalCategory(host) {
    host = host.replace(/^www\./,'');
    if (CHECKOUT_HOSTS.has(host)) return 'checkout';
    if (host === 'youtube.com' || host === 'youtu.be') return 'youtube';
    if (host === 'note.com') return 'note';
    if (host.indexOf('amazon.') >= 0 || host === 'amzn.to') return 'amazon';
    if (SOCIAL_HOSTS.some(function (item) { return host === item || host.endsWith('.' + item); })) return 'social';
    return 'external';
  }

  function agentLabEligiblePath() {
    if (!isEnglishPage()) return false;
    const path = location.pathname;
    return path === '/' || path === '/index.html' || path === '/agent-control-auditor.html' ||
      path === '/cross-agent-operating-kit.html' || path === '/ai-council-builder.html' ||
      path === '/workflow-operator.html' ||
      path.startsWith('/systems/') || path.startsWith('/guides/');
  }

  function injectNetworkEntry() {
    if (document.getElementById('return-gate-entry')) return;
    if (location.pathname === '/workflow-audit.html') return;
    const english = isEnglishPage();
    const onReturnGate = location.pathname.startsWith('/return-gate');
    const onCrossAgent = location.pathname === '/cross-agent-operating-kit.html';
    const returnPath = english ? '/return-gate/en/' : '/return-gate/';
    const contentPath = english ? '/guides/' : '/folio-junction/';
    const contentLabel = english ? 'Field Guides' : 'Folio Junction';

    const wrap = document.createElement('div');
    wrap.id = 'return-gate-entry';
    wrap.setAttribute('aria-label', english ? 'Stratum Praxis network' : 'Stratum Praxis交通網');
    wrap.style.cssText = "max-width:1180px;margin:28px auto 18px;padding:0 16px;display:flex;gap:8px;flex-wrap:wrap;font:13px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif";

    function addLink(href, text, analyticsId, primary) {
      if (location.pathname === href || (href.endsWith('/') && location.pathname === href + 'index.html')) return;
      const link = document.createElement('a');
      link.href = href;
      link.textContent = text;
      link.dataset.analyticsId = analyticsId;
      if (analyticsId.indexOf('agent_lab') >= 0) link.dataset.product = 'agent_lab_membership';
      if (primary) link.setAttribute('data-primary-cta', 'true');
      link.style.cssText = primary
        ? 'display:inline-block;border:1px solid rgba(190,205,225,.65);border-radius:999px;padding:9px 13px;color:#080b10;text-decoration:none;background:#f5f7fb;font-weight:850'
        : 'display:inline-block;border:1px solid rgba(127,150,180,.4);border-radius:999px;padding:9px 13px;color:inherit;text-decoration:none;background:rgba(10,16,27,.5)';
      link.addEventListener('pointerdown', function () {
        captureBeforeNavigation('network_route_click', { source_funnel: funnelId(), destination_path: href, route_id: analyticsId });
        if (analyticsId.indexOf('return_gate') >= 0) captureBeforeNavigation('return_gate_entry_click', { source_funnel: funnelId(), destination_path: href });
        if (analyticsId.indexOf('agent_lab') >= 0) captureBeforeNavigation('agent_lab_entry_click', { source_funnel: funnelId(), destination_path: href, entry_type: 'field_lab' });
      });
      wrap.appendChild(link);
    }

    if (agentLabEligiblePath()) addLink(AGENT_LAB_ENTRY + '&utm_content=' + encodeURIComponent(funnelId()), 'Agent Lab · Field Notes', 'agent_lab_founding_network', false);
    if (!onCrossAgent) addLink('/cross-agent-operating-kit.html?utm_source=stratumpraxis&utm_medium=network&utm_campaign=cross_agent_personal&utm_content=network_primary', english ? 'Cross-Agent Operating Kit · Personal $69' : 'Cross-Agent Operating Kit · Personal $69', 'cross_agent_personal_network', true);
    if (!onReturnGate) addLink(returnPath, english ? '↩ Return Gate' : '↩ Return Gate｜再訪ハブ', 'return_gate_entry', false);
    if (onReturnGate) addLink('/return-gate-growth-os.html', english ? 'Build your own Return Gate · $24' : '再訪導線を作る · Growth OS $24', 'return_gate_growth_os', false);
    addLink('/passage-hub/', english ? 'Route map' : '路線図', 'passage_map_entry', false);
    addLink(contentPath, contentLabel, 'content_hub_entry', false);
    addLink('https://www.youtube.com/watch?v=rPYeG1LYgRg', "Why AI Isn't Making You Money ↗", 'forwelle_entry', false);

    if (wrap.children.length) document.body.appendChild(wrap);
  }

  function captureView() {
    window.scosCapture('funnel_view');
    let sessionMarked = false;
    try {
      sessionMarked = sessionStorage.getItem('sp_traffic_session_marked_v1') === '1';
      if (!sessionMarked) sessionStorage.setItem('sp_traffic_session_marked_v1', '1');
    } catch (_) {}
    if (!sessionMarked) window.scosCapture('traffic_session_start', { anonymous_returning_device: !!storageGet(FIRST_TOUCH_KEY) });
    if (location.pathname.startsWith('/return-gate')) window.scosCapture('return_gate_arrival', {
      first_source: attribution.first_utm_source,
      last_source: attribution.last_utm_source,
      language: isEnglishPage() ? 'en' : 'ja'
    });
  }

  function installMarketValidationEvents() {
    const path = normalizedPath();
    if (PAID_PRODUCT_PATHS.has(path)) {
      sendEvent('paid_product_view', { product: canonicalProductId() || funnelId(), validation_contract: '2026-09-11-v2' });
    }

    if (path === '/buyer-workspace.html') {
      const checkout = storageGet(CHECKOUT_MARKER_KEY);
      const verified = storageGet(VERIFIED_MARKER_KEY);
      if (verified) {
        sendEvent('buyer_return', {
          return_basis: clean(verified.type, 40),
          product: clean(verified.product || '', 100),
          evidence_source: 'verified_marker'
        });
      } else if (checkout) {
        sendEvent('checkout_return', {
          product: clean(checkout.product || '', 100),
          evidence_source: 'checkout_click_only'
        });
      }
    }

    if (FREE_TOOL_PATHS.has(path)) {
      let started = false;
      let completed = false;
      const startSelector = 'input,select,textarea,button:not([data-lang]),[role="radio"],[role="checkbox"],[data-answer],[data-choice],[data-option],[data-action]';
      const start = function (event) {
        if (started || !event || !event.target || !event.target.closest) return;
        if (event.target.closest('header,nav,footer,a[href]')) return;
        const control = event.target.closest(startSelector);
        if (!control) return;
        started = true;
        sendEvent('free_tool_start', { tool: funnelId(), start_control: clean(control.id || control.name || control.className || control.tagName, 100) });
      };
      ['input','change','click','pointerdown'].forEach(function (name) {
        document.addEventListener(name, start, { capture: true, passive: name === 'pointerdown' });
      });

      const resultSelectors = '#resultPanel,#results,#result-stage,.result-panel,.diag-result,[data-result],[data-result-panel],[aria-live="polite"],[aria-live="assertive"]';
      const maybeComplete = function () {
        if (!started || completed) return;
        const candidates = Array.from(document.querySelectorAll(resultSelectors));
        const visible = candidates.find(function (node) {
          const text = clean(node.textContent, 240);
          if (text.length < 8) return false;
          const style = getComputedStyle(node);
          if (style.display === 'none' || style.visibility === 'hidden' || node.getAttribute('aria-hidden') === 'true') return false;
          const rect = node.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        });
        if (!visible) return;
        completed = true;
        sendEvent('free_tool_complete', { tool: funnelId(), result_surface: clean(visible.id || visible.className || visible.getAttribute('aria-live'), 100) });
      };
      const observer = new MutationObserver(maybeComplete);
      observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class','hidden','aria-hidden'] });
      document.addEventListener('input', maybeComplete, { capture: true });
      document.addEventListener('change', maybeComplete, { capture: true });
      document.addEventListener('click', function () { setTimeout(maybeComplete, 0); }, { capture: true });
    }

    document.addEventListener('pointerdown', function (event) {
      const route = event.target.closest('[data-route],[data-intent],.route-tab');
      if (!route) return;
      const selection = clean(route.dataset.route || route.dataset.intent || route.textContent, 100);
      if (!selection) return;
      sendEvent('route_select', { selection: selection, control: clean(route.className, 100) });
    }, { capture: true });
  }

  function loadRevenueRouter() {
    if (document.querySelector('script[data-sp-revenue-router]')) return;
    const script = document.createElement('script');
    script.src = '/revenue-route.js';
    script.defer = true;
    script.dataset.spRevenueRouter = 'true';
    document.head.appendChild(script);
  }

  function loadAgentLabPortal() {
    if (document.querySelector('script[data-sp-agent-lab-portal]')) return;
    const script = document.createElement('script');
    script.src = '/agent-lab-portal.js';
    script.defer = true;
    script.dataset.spAgentLabPortal = 'true';
    document.head.appendChild(script);
  }

  function ready() { normalizeLanguageRoutes(); decorateCheckoutLinks(); captureView(); installMarketValidationEvents(); injectNetworkEntry(); loadRevenueRouter(); loadAgentLabPortal(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, { once: true });
  else ready();

  document.addEventListener('pointerdown', function (event) {
    const link = event.target.closest('a[href]');
    if (!link) return;
    decorateCheckoutLink(link);
    let destination;
    try { destination = new URL(link.href, location.href); } catch (_) { return; }
    const properties = {
      cta_id: clean(link.dataset.analyticsId || link.dataset.funnel || link.textContent, 100),
      destination_host: destination.hostname,
      destination_path: destination.pathname,
      product: productForLink(link),
      offer_path: normalizedPath()
    };
    if (link.matches('[data-primary-cta], .button-primary, .cta:not(.secondary)')) captureBeforeNavigation('primary_cta_click', properties);
    if (destination.origin === location.origin && link.dataset.analyticsId) captureBeforeNavigation('internal_route_click', properties);
    if (CHECKOUT_HOSTS.has(destination.hostname)) {
      storageSet(CHECKOUT_MARKER_KEY, { at: new Date().toISOString(), product: properties.product, destination_host: destination.hostname });
      captureBeforeNavigation('checkout_click', properties);
      if (destination.hostname === 'buy.stripe.com') sendFirstPartyCheckoutEvent(properties.product, event.isTrusted);
    }
    if (destination.origin !== location.origin && !CHECKOUT_HOSTS.has(destination.hostname)) {
      captureBeforeNavigation('external_route_click', Object.assign({}, properties, { external_category: externalCategory(destination.hostname) }));
    }
  });
})();
