/* ══════════════════════════════════════════════════════════════════
   views-public.js — Entry A: public pricing hub and flows F1–F4, F8.
   ══════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  var CEP = window.CEP, FX = CEP.FX, E = CEP.E, esc = CEP.esc, S = function () { return CEP.S; };
  var R = CEP.routes, A = CEP.act, I = CEP.inp;
  var STEPS = [["About you", "#/explore"], ["Options", "#/recommend"], ["Customize", "#/estimate"], ["Next steps", "#/next"]];

  var ROW_TIPS = {
    Price: "List price per user per month. The total below is for the number of users you entered, before taxes and add-ons.",
    Billing: "Whether you can pay month to month, or only on an annual contract.",
    "Flex Credits included": "Credits that come with the edition each year for AI and Data 360 usage. Changing edition does not stack unused credits.",
    "Not included": "Limits of this edition, and things you would add separately or get by choosing a higher edition.",
    Try: "A free trial for this edition, if one is offered.",
    "Try first": "A free trial for this edition, if one is offered.",
    Slack: "The Slack plan that comes with this edition.",
    Limitations: "Limits of this edition, and things you would add separately or get by choosing a higher edition.",
    "Goals covered": "How many of your selected goals this edition covers on its own, before any add-ons.",
    Included: "Products and capabilities on this industry edition’s Portfolio 2.0 BOM. They are not charged again as add-ons.",
    "Data storage": "Data storage included per user on this edition, from the Portfolio 2.0 Product Explorer."
  };
  var FEATURE_TIPS = {
    "Lead, account and opportunity management": "Track people, companies and deals in one CRM.",
    "Basic case management": "Log and close simple customer support cases.",
    "Email marketing": "Send email campaigns from the same CRM.",
    "Slack Free": "Team chat with Slack’s free plan.",
    "Everything in Starter": "Includes the Starter Suite capabilities, then adds more.",
    "Forecasting and quoting": "See expected revenue and send quotes from the CRM.",
    "Workflow automation": "Set rules so routine steps run without extra clicks.",
    "Service with knowledge base": "Support cases plus a library of answers for your team.",
    "Full Sales Cloud CRM": "Complete sales tools: pipeline, forecasting, quoting and more.",
    "500K Flex Credits per org/year": "500,000 Flex Credits per org each year for agent actions and Data 360. Same Core allowance on Sales, Service and Sales & Service.",
    "Slack Business+": "Paid Slack with more security and admin controls than Slack Free. Included in Core and Advanced.",
    "Tableau Next (Consumer + one Creator per org)": "Tableau Next is in every Core and Advanced edition: Consumer for the org, plus one Creator.",
    "Tableau Next (in Agentforce 1 Edition)": "Tableau Next ships inside Agentforce 1 Edition on Max.",
    "Data Cloud provisioning": "Turns Data Cloud / Data 360 on for the org. Extra profiles are a separate add-on.",
    "Premier Success": "A higher support tier. On the Core BOM only.",
    "Sales Cloud Unlimited CRM": "The Unlimited-tier Sales Cloud SKU that Advanced is built on.",
    "Service Cloud Unlimited CRM": "The Unlimited-tier Service Cloud SKU that Advanced is built on.",
    "1M Flex Credits per org/year": "One million Flex Credits per org each year for AI and Data 360 usage.",
    "Security suite": "Security Center, Data Detect, and backup/archive capacity on the Advanced and Max BOMs.",
    "Enablement, Sales Insights and Account Research": "Sales Advanced BOM items on top of Core.",
    "Customer Signals Intelligence and Help Agent Access": "Service Advanced BOM items on top of Core.",
    "Agentforce 1 Sales Edition": "The Max base SKU for Sales. Includes Slack Enterprise+ and Agentforce.",
    "Agentforce 1 Service Edition": "The Max base SKU for Service. Includes Slack Enterprise+ and Agentforce.",
    "Agentforce 1 Sales and Service": "Max combined BOM: Agentforce 1 Sales plus Agentforce 1 Service.",
    "Agentforce for employees included": "Unmetered AI agents for your own employees, at no extra per-user add-on price. Included in every Max edition.",
    "2.75M Flex Credits per org/year": "2.75 million Flex Credits per org each year for AI and Data 360 usage.",
    "Slack Enterprise+": "Slack’s highest plan. Comes with Agentforce 1 Edition on Max.",
    "Agentforce Contact Center Digital": "Digital contact-center agents on the Max BOM.",
    "Agentforce Contact Center": "Workforce Management and Digital contact-center items on the Service Max BOM.",
    "Full Service Cloud CRM": "Complete service tools: cases, routing, knowledge and more.",
    "Sales and Service Cloud CRM": "Both Sales and Service on one combined Core SKU.",
    "Sales and Service Unlimited CRM": "Both Sales and Service on one combined Advanced SKU.",
    "Sales enablement plus Help Agent Access": "Enablement, insights and Help Agent Access from the combined Advanced BOM.",
    "No forecasting or quoting": "You cannot build a sales forecast or send quotes on this edition.",
    "No built-in AI agents": "This edition does not include Agentforce. Choose a higher edition or an add-on.",
    "No Data 360": "Unified customer profiles are not available on this edition.",
    "Annual contract required": "You cannot pay month to month on this edition.",
    "Covers one function (sales)": "This edition is for sales teams. Service, marketing and other clouds are add-ons.",
    "Covers one function (service)": "This edition is for service teams. Sales and other clouds are add-ons.",
    "Unmetered employee Agentforce is an add-on": "Built-in AI and included credits are here. Unlimited employee agents cost extra except on Max.",
    "Pay as you go and Pre-commit buying models aren’t available": "Usage on this edition is bought up front, not billed monthly in arrears.",
    "Priced for teams that want the full platform": "Max is the all-in edition. Most teams start on Core or Advanced.",
    "Viewers and Explorers sold separately": "People who only view or explore dashboards need a different Tableau license.",
    "Not a CRM edition": "Tableau does not include sales or service CRM. Pair it with a CRM edition if you need both.",
    "No included Flex Credits": "This edition does not come with Flex Credits for Agentforce or Data 360."
  };
  function featLine(t) {
    var tip = FEATURE_TIPS[t] || "Listed on this edition’s Portfolio 2.0 BOM. Included with the edition, not charged again as an add-on.";
    return '<span class="cep-feat">' + esc(t) + CEP.infoTip(t, tip) + "</span>";
  }

  function prodIcon(n) { return '<img class="sx-gico" src="assets/product-icons/' + n + '.svg" alt="" width="28" height="28" />'; }
  /* Neutral outcome glyphs — deliberately NOT Salesforce product icons, so
     the goal step describes outcomes without steering to products. */
  function gsv(d) { return '<svg class="cep-gglyph" width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>"; }
  var GOAL_GLYPH = {
    g_sales: gsv('<path d="M3 17l5-5 4 4 8-8"/><path d="M15 8h5v5"/>'),
    g_service: gsv('<path d="M4 5h16v10H9l-4 4v-4H4z"/><path d="M8.5 10.5l2 2 4-4"/>'),
    g_ai: gsv('<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>'),
    g_data: gsv('<circle cx="12" cy="9" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
    g_market: gsv('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.8"/>'),
    g_integrate: gsv('<path d="M10 14a4 4 0 0 1 0-5.6l2.4-2.4a4 4 0 0 1 5.6 5.6L16.5 13"/><path d="M14 10a4 4 0 0 1 0 5.6l-2.4 2.4a4 4 0 0 1-5.6-5.6L7.5 11"/>'),
    g_commerce: gsv('<path d="M5 8h14l-1.2 11H6.2z"/><path d="M9 8a3 3 0 0 1 6 0"/>')
  };

  /* ═════════ GATEWAY · CUSTOMER OR PROSPECT (not a flow step) ═════════
     Shown every time the prototype is entered from the homepage, and
     whenever the user navigates back to it. “I’m new to Salesforce” is
     selected by default. Prospect continues at #/explore; Customer
     opens the Trailblazer sign-in modal, then #/account. */
  var AUDIENCE = [
    { id: "new", n: "I’m new to Salesforce", icon: "target" },
    { id: "existing", n: "I’m already a customer", icon: "user" }
  ];
  var HOW = {
    new: [
      ["Tell us about your business", "Region, company size, industry and goals"],
      ["Compare your options", "See what each one covers and costs per month"],
      ["Try it free or talk to us", "Start a 30-day trial or get help from a specialist"]
    ],
    existing: [
      ["Sign in", "Use your Salesforce login. No questionnaire."],
      ["See what you have", "Your seats, contract dates and Flex Credit balance"],
      ["Add seats or top up credits", "See the exact cost before you order"]
    ]
  };
  function audienceHow(id) {
    var steps = HOW[id] || HOW.new;
    return '<ol class="cep-how" role="list" aria-label="How it works">' + steps.map(function (st, i) {
      return '<li><span class="cep-how__n" aria-hidden="true">' + (i + 1) + "</span>" +
        '<strong class="cep-how__t">' + esc(st[0]) + "</strong>" +
        '<span class="cep-how__d">' + esc(st[1]) + "</span></li>";
    }).join("") + "</ol>";
  }
  function audiencePage() {
    S().view = S().view || {};
    var cur = S().view.audience;
    if (cur !== "new" && cur !== "existing") {
      cur = "new";
      S().view.audience = "new";
      CEP.save();
    }
    var h = '<h1 class="sx-vh">Customer or Prospect</h1>';
    h += '<p class="cep-gateway__lead">' + esc(FX.copy.hubLead) + "</p>";
    h += '<div class="cep-tiles cep-tiles--audience" role="radiogroup" aria-label="Customer or Prospect">';
    h += AUDIENCE.map(function (o) {
      var on = cur === o.id;
      return '<button type="button" class="sx-opt cep-aud-card' + (on ? " is-on" : "") + '" role="radio" id="aud-' + o.id + '" aria-checked="' + on + '" data-act="audience" data-v="' + o.id + '">' +
        '<i class="icon icon--' + o.icon + '" aria-hidden="true"></i>' +
        '<span class="sx-opt__n">' + esc(o.n) + "</span></button>";
    }).join("");
    h += "</div>";
    h += audienceHow(cur);
    h += stepNav("../index.html", "Back", "#/explore", "Continue", { act: "toAudience" });
    return CEP.page('<div class="cep-explore cep-gateway">' + h + "</div>");
  }
  R["/audience"] = audiencePage;
  R["/"] = audiencePage;
  A.audience = function (el) {
    var v = el.getAttribute("data-v");
    if (v !== "new" && v !== "existing") return;
    S().view = S().view || {};
    if (S().view.audience === v) return;
    S().view.audience = v;
    CEP.track("context_changed", { audience: v }); CEP.save(); CEP.render();
    var t = document.getElementById("aud-" + v); if (t) t.focus();
  };
  document.addEventListener("keydown", function (e) {
    var t = e.target.closest && e.target.closest(".cep-aud-card"); if (!t) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      A.audience({ getAttribute: function () { return t.getAttribute("data-v") === "new" ? "existing" : "new"; } });
    }
  });
  A.toAudience = function () {
    S().view = S().view || {};
    var v = S().view.audience;
    if (v !== "new" && v !== "existing") v = "new";
    S().view.audience = v;
    S().view.audienceDone = true;
    CEP.track("pricing_entry", { entry: v === "existing" ? "B" : "guided", audience: v });
    CEP.save();
    if (v === "existing") { CEP.drawCustomerGate(); return; }
    CEP.go("#/explore");
  };
  A.entry = function (el) { CEP.track("pricing_entry", { entry: el.getAttribute("data-entry") }); location.hash = el.getAttribute("href"); };

  /* ═════════ FIND MY PLAN entry: resume screen when there is progress ═════════ */
  function hasProgress() { var s = S(); return s.ctx.goals.length > 0 || !!s.pub.ed; }
  R["/start"] = function () {
    var s = S();
    if (!hasProgress()) {
      CEP.afterRender = function () { location.replace(location.href.split("#")[0] + "#/audience"); };
      return R["/audience"]();
    }
    var est = CEP.est(), ed = s.pub.ed ? CEP.viewEd(s.pub.ed) : null;
    var h = '<div class="cep-resume"><h1 class="sx-h2">Pick up where you left off</h1><p class="sx-sub">We saved your answers on this device.</p><ul class="cep-kv">' +
      '<li><span>Goals</span>' + (s.ctx.goals.map(function (g) { return esc(E.goal(g).name); }).join(", ") || "None yet") + "</li>" +
      (ed ? "<li><span>Option</span>" + esc(ed.name) + " · " + E.num(CEP.sel().seats) + " users seats</li>" : "") +
      (est ? "<li><span>Estimate</span>" + (CEP.isEnt() ? "Tailored pricing with Sales" : est.priceable ? CEP.pt(est.knownAnnual) + (est.partial ? " (partial)" : "") : "Not priced for your region") + "</li>" : "") + "</ul>" +
      '<div class="sx-btnrow sx-mt"><a class="sf-cta sf-cta--primary sf-cta--medium" href="' + esc(s.pub.lastRoute || "#/explore") + '" data-act="resumeGo" data-allow-disabled>Continue where I left off</a><button class="sf-cta sf-cta--secondary sf-cta--medium" data-act="resumeNew">Start a new plan</button></div></div>';
    CEP.track("pricing_entry", { entry: "resume_offered" });
    return CEP.page(h, { narrow: true });
  };
  A.resumeGo = function (el) { CEP.track("pricing_entry", { entry: "resumed" }); location.hash = el.getAttribute("href"); };
  A.resumeNew = function () {
    var s = S(), saved = s.pub.saved, ctx0 = JSON.parse(JSON.stringify(s.ctx));
    s.ctx = { industry: null, size: null, region: "na", cloud: "crm", goals: [], freeText: "", suggested: [], skipped: false };
    var p = s.pub; p.ed = null; p.edPicked = false; p.seats = null; p.accepted = {}; p.declined = {}; p.actions = 0; p.lastRoute = "#/explore"; p.origin = null; p.saved = saved;
    s.trial = { state: null, tasks: [], kind: null };
    CEP.track("context_changed", { reset: true, from: ctx0.goals }); CEP.save(); CEP.go("#/explore");
  };

  /* ═════════ STEP 1 · ABOUT YOU ═════════ */
  function stepNav(back, backLbl, next, nextLbl, opts) {
    opts = opts || {};
    return '<div class="cep-stepnav"><a class="sf-cta-back" href="' + back + '">' + esc(backLbl || "Back") + "</a>" +
      (opts.hint ? '<span class="cep-stepnav__hint" role="status">' + opts.hint + "</span>" : '<span class="cep-stepnav__hint"></span>') +
      (next ? (opts.act ? '<button class="sf-cta sf-cta--primary sf-cta--medium" data-act="' + opts.act + '"' + (opts.disabled ? ' aria-disabled="true"' : "") + ">" + esc(nextLbl) + "</button>" : '<a class="sf-cta sf-cta--primary sf-cta--medium" href="' + next + '">' + esc(nextLbl) + "</a>") : "") + "</div>";
  }
  CEP.stepNav = stepNav;
  R["/explore"] = function () {
    var s = S(), c = s.ctx;
    s.pub.lastRoute = "#/explore";
    var ind = c.industry && FX.industries.filter(function (i) { return i.id === c.industry; })[0];
    var h = '<h1 class="sx-h2">Tell us about your business</h1><p class="sx-sub">A few quick questions on one page. We use your answers to suggest options, and you can change them any time.</p>';
    h += q("Region", "region", FX.regions.map(function (r) { return { id: r.id, n: r.name }; }), c.region, "cep-tiles cep-tiles--region");
    h += q("Company size", "size", FX.sizes.map(function (z) { return { id: z.id, n: z.range, s: z.who }; }), c.size, "cep-tiles");
    h += industryFieldset(c.industry);
    var common = ind && ind.common && ind.common.length ? ind.common : [];
    var gcard = function (g) {
      var on = c.goals.indexOf(g.id) >= 0;
      return '<button type="button" class="sx-opt cep-goal' + (on ? " is-on" : "") + '" aria-pressed="' + on + '" data-act="goal" data-id="' + g.id + '">' + GOAL_GLYPH[g.id] + '<span class="sx-opt__n">' + esc(g.name) + '</span><span class="sx-opt__s">' + esc(g.desc) + "</span></button>";
    };
    h += '<fieldset class="sx-q"><legend class="sx-q__l">What do you want to achieve?</legend>';
    if (common.length) {
      h += '<h3 class="cep-gh">Suggested for ' + esc(ind.name) + '</h3><div class="cep-tiles">' + FX.goals.filter(function (g) { return common.indexOf(g.id) >= 0; }).map(gcard).join("") + "</div>";
      h += '<h3 class="cep-gh">Other goals</h3><div class="cep-tiles">' + FX.goals.filter(function (g) { return common.indexOf(g.id) < 0; }).map(gcard).join("") + "</div>";
    } else h += '<div class="cep-tiles">' + FX.goals.map(gcard).join("") + "</div>";
    h += "</fieldset>";
    var n = c.goals.length;
    h += stepNav("#/audience", "Back", "#/recommend", "See options", { act: "toOptions", disabled: !n });
    return CEP.page('<div class="cep-explore">' + h + "</div>", { crumbs: CEP.crumbs(STEPS, 0) });
  };
  function q(label, key, opts, cur, cls) {
    return '<fieldset class="sx-q"><legend class="sx-q__l">' + esc(label) + ' <span class="cep-opt">(optional)</span></legend><div class="' + cls + '">' + opts.map(function (o) {
      var on = cur === o.id;
      var ico = o.icon ? '<img class="sx-ind ind-ico" src="' + o.icon + '" alt="" />' : "";
      return '<button type="button" class="sx-opt' + (on ? " is-on" : "") + '" aria-pressed="' + on + '" data-act="ctx" data-k="' + key + '" data-id="' + o.id + '">' + ico + '<span class="sx-opt__n">' + esc(o.n) + "</span>" + (o.s ? '<span class="sx-opt__s">' + esc(o.s) + "</span>" : "") + "</button>";
    }).join("") + "</div></fieldset>";
  }
  var IND_PREVIEW = 8;
  function industryFieldset(cur) {
    var open = !!(S().view && S().view.indAll);
    var inds = FX.industries;
    function card(i) {
      var on = cur === i.id;
      return '<button type="button" class="sx-opt' + (on ? " is-on" : "") + '" aria-pressed="' + on + '" data-act="ctx" data-k="industry" data-id="' + i.id + '">' +
        '<img class="sx-ind ind-ico" src="assets/industry-icons/' + i.icon + '.svg" alt="" />' +
        '<span class="sx-opt__n">' + esc(i.name) + "</span></button>";
    }
    return '<fieldset class="sx-q"><legend class="sx-q__l">Industry <span class="cep-opt">(optional)</span></legend>' +
      '<div class="cep-tiles cep-tiles--industry' + (open ? " is-open" : "") + '">' +
      inds.slice(0, IND_PREVIEW).map(card).join("") +
      '<div id="cep-ind-extra" class="cep-ind-extra"' + (open ? "" : " hidden") + ">" + inds.slice(IND_PREVIEW).map(card).join("") + "</div>" +
      "</div>" +
      '<button type="button" class="sf-cta-link cep-ind-more" data-act="toggleInds" aria-expanded="' + open + '" aria-controls="cep-ind-extra">' +
      '<span class="sf-cta-link__label cep-ind-more__label">' + (open ? "Show less" : "Show more") + "</span>" +
      '<i class="icon icon--chevrondown sf-cta-link__chevron cep-ind-more__chevron" aria-hidden="true"></i></button></fieldset>';
  }
  A.toggleInds = function () {
    S().view = S().view || {};
    S().view.indAll = !S().view.indAll;
    CEP.save(); CEP.render();
  };
  A.ctx = function (el) {
    var k = el.getAttribute("data-k"), id = el.getAttribute("data-id"), c = S().ctx;
    c[k] = c[k] === id && k !== "region" ? null : id;
    if (k === "size") S().pub.seats = null;
    if (k === "region") { var rg = E.region(id); if (rg && rg.ineligible && rg.ineligible.indexOf(S().pub.ed) >= 0) S().pub.ed = null; }
    if (k === "industry") {
      syncSuiteEdition();
      if (c.industry) {
        var iIdx = -1;
        FX.industries.forEach(function (i, n) { if (i.id === c.industry) iIdx = n; });
        if (iIdx >= IND_PREVIEW) { S().view = S().view || {}; S().view.indAll = true; }
      }
    }
    S().pub.edPicked = false; // answers changed: follow the new recommendation
    CEP.track("context_changed", { field: k, value: c[k] }); CEP.save(); CEP.render();
  };
  A.goal = function (el) {
    var id = el.getAttribute("data-id"), g = S().ctx.goals, i = g.indexOf(id);
    if (i >= 0) g.splice(i, 1); else if (g.length < 4) g.push(id); else { CEP.toast("Up to 4 goals"); return; }
    if (E.goal(id).needsUsage && i < 0 && !S().pub.actions) S().pub.actions = FX.usage.defaultActions;
    S().pub.edPicked = false;
    CEP.track("context_changed", { field: "goals", value: g.slice() }); CEP.save(); CEP.render();
  };
  I.free = function (el) { S().ctx.freeText = el.value; CEP.save(); };
  A.suggest = function () {
    var inp = document.getElementById("free"); if (inp) S().ctx.freeText = inp.value;
    var r = E.suggestGoals(S().ctx.freeText);
    S().ctx.suggested = r.ids; S().ctx.suggestRan = true;
    CEP.track("goal_suggested", { understood: r.understood, ids: r.ids }); CEP.save(); CEP.render();
  };
  A.toOptions = function () { if (!S().ctx.goals.length) { CEP.toast("Pick at least one goal first"); return; } CEP.go("#/recommend"); };

  function syncSuiteEdition() {
    var s = S(), cloud = s.ctx.cloud || "crm";
    if (!s.pub.ed) return;
    var next = E.remapEd(s.pub.ed, cloud);
    if (s.ctx.industry && !E.suiteHas(s.ctx.industry, cloud, next)) {
      s.pub.ed = null;
      s.pub.edPicked = false;
    } else {
      s.pub.ed = next;
    }
    CEP.pruneAccepted(s.pub.ed);
  }
  function cloudToggle() {
    var cur = S().ctx.cloud || "crm";
    var clouds = [
      { id: "sales", label: "Sales" },
      { id: "service", label: "Service" },
      { id: "crm", label: "Sales and Service" }
    ];
    var cloudIco = { sales: "assets/product-icons/sales.svg", service: "assets/product-icons/service.svg" };
    return '<div class="cep-cloud-toggle"><div class="sx-seg" role="group" aria-label="Sales, Service, or Sales and Service">' +
      clouds.map(function (c) {
        var ico = cloudIco[c.id] ? '<img class="cep-cloud-ico" src="' + cloudIco[c.id] + '" alt="" aria-hidden="true" />' : "";
        return '<button type="button" aria-pressed="' + (cur === c.id) + '" data-act="setCloud" data-id="' + c.id + '">' + ico + esc(c.label) + "</button>";
      }).join("") + "</div></div>";
  }
  A.setCloud = function (el) {
    var s = S(), id = el.getAttribute("data-id");
    s.ctx.cloud = id;
    s.pub.edPicked = false;
    syncSuiteEdition();
    CEP.track("context_changed", { field: "cloud", value: id });
    CEP.save(); CEP.render();
  };
  function missingWhy(industry, cloud, edId) {
    var hasCrm = industry && E.suiteHas(industry, "crm", edId);
    var tier = (window.CEP_SUITES && window.CEP_SUITES.tierKey(edId)) || "core";
    var lab = tier === "max" ? "Max" : (tier === "advanced" ? "Advanced" : "Core");
    if (cloud !== "crm" && hasCrm) return "<strong>No " + lab + " edition</strong><small>Sold as Sales &amp; Service for this industry.</small>";
    return "<strong>No " + lab + " edition</strong><small>Not offered for this selection.</small>";
  }

  /* ═════════ STEP 2 · OPTIONS: why-blade + one comparison table ═════════ */
  R["/recommend"] = function () {
    var s = S(), c = s.ctx, ent = CEP.isEnt();
    if (!c.goals.length) { CEP.afterRender = function () { location.replace(location.href.split("#")[0] + "#/explore"); }; return R["/explore"](); }
    s.pub.lastRoute = "#/recommend";
    if (!c.cloud) c.cloud = "crm";
    var o = E.options({ size: c.size, region: c.region, goals: c.goals, seats: s.pub.seats, industry: c.industry, cloud: c.cloud });
    var rg = E.region(c.region), priced = rg && rg.priced && !ent;
    var tierIds = E.suiteEds(c.cloud);
    var byId = {};
    o.options.forEach(function (x) { byId[x.id] = x; });
    var show = tierIds.map(function (id) {
      return byId[id] || { id: id, missing: true, edition: E.ed(id), rows: [], full: 0, reach: 0, unmet: [], suggested: [], seats: o.seats, perUser: null, baseAnnual: null };
    });
    var available = show.filter(function (x) { return !x.missing; });
    var rec = available.filter(function (x) { return x.id === o.recommended; })[0] || available[0] || null;
    if (rec && (!s.pub.edPicked || !s.pub.ed || !available.some(function (x) { return x.id === s.pub.ed; }))) {
      s.pub.edPicked = false; s.pub.ed = rec.id; if (!s.pub.seats) s.pub.seats = o.seats;
      if (E.ed(rec.id).billing.indexOf(s.pub.billing) < 0) s.pub.billing = "annual"; CEP.save();
    }
    if (!rec) { s.pub.ed = null; }
    var chosen = s.pub.ed;
    var ind = c.industry && FX.industries.filter(function (i) { return i.id === c.industry; })[0];
    var indName = (ind && ind.name) || "";
    var suiteTitle = (indName ? indName + " " : "") + CEP.cloudLabel(c.cloud) + " Suite";
    var sz = E.size(c.size);
    var h = '<div class="cep-top__intro"><p class="cep-eyebrow">Your recommended option</p><h1 class="sx-h2">' + esc(suiteTitle) + '</h1><p class="sx-sub">Based on your answers. ' + (ent ? "For companies your size, a Salesforce specialist prepares your pricing." : "Compare Core, Advanced and Max below. Prices are illustrative list prices.") + "</p></div>";
    var explorerInd = window.CEP_SUITES && window.CEP_SUITES.explorerId ? window.CEP_SUITES.explorerId(c.industry) : c.industry;
    if (explorerInd && window.CEP_SUITES && window.CEP_SUITES.meta.notes[explorerInd]) h += CEP.note("", esc(window.CEP_SUITES.meta.notes[explorerInd]));
    if (rg && !rg.priced) h += CEP.note("w", "<strong>Prices for " + esc(rg.name) + " aren’t available here.</strong> We show options and coverage, but not converted prices." + (rg.ineligible ? " Starter Suite isn’t offered in this region." : ""));
    if (!available.length) {
      h += CEP.note("w", "<strong>This suite isn’t offered for " + esc(CEP.cloudLabel(c.cloud)) + ".</strong> " + (ind && ind.id === "ps" ? "Public Sector is sold as Service. Switch to Service to see Core, Advanced and Max." : "Try another Sales / Service / Sales &amp; Service choice."));
    }
    if (available.length && available.every(function (x) { return x.reach === 0; })) h += CEP.note("w", "None of these options covers your goals on its own. <a href=\"#/explore\">Change your goals</a> or talk to Sales on the last step.");
    function specialistWarn() {
      if (!o.complex) return "";
      return '<div class="cep-why-warn" role="note"><p>' + CEP.ic.warn + "<span><strong>This may need specialist help.</strong> " + esc(o.complexWhy.join(" ")) + " We won’t add those products for you.</span></p><p class=\"cep-why-warn__cta\"><a href=\"#/handoff\">Contact Specialist</a></p></div>";
    }

    if (rec) {
      var e = rec.edition;
      var goalItems = [];
      (c.goals || []).forEach(function (gid) {
        var g = E.goal(gid); if (!g) return;
        var r = rec.rows.filter(function (rr) { return rr.goal && rr.goal.id === gid; })[0];
        var base = r ? r.base : "gap";
        var ic = base === "full" ? CEP.ic.check : base === "partial" ? CEP.ic.part : CEP.ic.cross;
        var lab = base === "full" ? "Covered" : base === "partial" ? "Partially covered" : "Not covered";
        goalItems.push("<li>" + ic + '<span class="sx-vh">' + lab + "</span><span>" + esc(g.name) + "</span></li>");
      });
      var addonItems = rec.suggested.map(function (mid) {
        var mm = E.mod(mid);
        if (!mm) return "";
        var up = E.modUnitPrice(mm, e, c.industry);
        var unit = mm.unit || "user/mo";
        var priceTxt;
        if (!priced || up === null) priceTxt = "Priced by Sales";
        else if (unit === "user/mo") priceTxt = E.money(up) + "/user/month";
        else if (unit === "org/mo") priceTxt = E.money(up) + "/org/month";
        else if (unit === "1K profiles/yr") priceTxt = E.money(up) + "/1K profiles/year";
        else priceTxt = E.money(up);
        return "<li>" + esc(mm.name) + ": " + priceTxt + "</li>";
      }).filter(Boolean);
      var whyBits = [];
      whyBits.push(indName || "your industry");
      whyBits.push((sz && sz.range) || "your business size");
      h += '<section class="cep-why-blade" aria-labelledby="why-h">';
      h += '<div class="cep-why-blade__top"><div class="cep-why-blade__main">';
      h += '<div class="cep-why-blade__head"><h2 class="sx-h3" id="why-h">Recommended: ' + esc(e.name) + '</h2><span class="cep-badge">★ Recommended for you</span></div>';
      h += '<p class="cep-why-blade__why">This recommendation is based on your answers about you: ' + esc(whyBits.join(", ")) + ", and the goals you’re trying to solve.</p>";
      if (goalItems.length) {
        h += '<p class="cep-why-blade__lab" id="why-goals">Goals covered in this solution:</p><ul class="cep-why-blade__g" aria-labelledby="why-goals">' + goalItems.join("") + "</ul>";
      }
      if (addonItems.length) {
        h += '<p class="cep-why-blade__lab" id="why-addons">Add-ons needed:</p><ul class="cep-why-blade__needlist" aria-labelledby="why-addons">' + addonItems.join("") + "</ul>";
      }
      h += specialistWarn();
      h += "</div>";
      if (priced) {
        h += '<div class="cep-why-blade__p"><strong>' + E.money(e.price) + "</strong><span>per user/month</span></div>";
      } else {
        h += '<div class="cep-why-blade__p"><span class="cep-tailored">' + (ent ? "Tailored pricing" : "Priced by Sales") + "</span></div>";
      }
      h += "</div></section>";
    } else {
      h += specialistWarn();
    }

    var top = '<div class="cep-top">' + h + "</div>"; h = "";
    var cmpTitle = "Compare " + (indName ? indName + " " : "") + CEP.cloudLabel(c.cloud) + " Suite Options";
    h += '<div class="cep-cmp-head"><h2 class="sx-h3" id="cmp">' + esc(cmpTitle) + "</h2>" + cloudToggle() +
      (priced ? '<div class="sx-row cep-cmp-ctl"><div class="cep-inline"><label class="sx-lbl" for="seats">Users seats</label>' + stepper("seats", o.seats, "users seats", { hideUnit: true }) + "</div>" + CEP.segPeriodToggle("pt-opt") + "</div>" : "") + "</div>";
    function colCls(x) {
      return (rec && x.id === rec.id ? " is-rec" : "") + (x.missing ? " is-miss" : "") + (!x.missing && x.id === chosen ? " is-sel" : "");
    }
    var feats = (window.CEP_SUITES && window.CEP_SUITES.featureMatrix) ? window.CEP_SUITES.featureMatrix(c.industry, c.cloud) : [];
    var featLimit = (window.CEP_SUITES && window.CEP_SUITES.FEATURE_PREVIEW) || 6;
    var previewFeats = (window.CEP_SUITES && window.CEP_SUITES.pickPreviewFeatures) ? window.CEP_SUITES.pickPreviewFeatures(feats, c.goals) : feats.slice(0, featLimit);
    var previewIds = {};
    previewFeats.forEach(function (f) { previewIds[f.id] = 1; });
    var moreFeats = feats.filter(function (f) { return !previewIds[f.id]; });
    var featAll = !!(s.view && s.view.featAll);
    function suiteColName(x) {
      if (!x.missing && x.edition && x.edition.name) return x.edition.name;
      var tk = (window.CEP_SUITES && window.CEP_SUITES.tierKey(x.id)) || "core";
      var tier = tk === "max" ? "Max" : tk === "advanced" ? "Advanced" : "Core";
      return indName ? (indName + " " + tier) : tier;
    }
    function headerPrice(x) {
      if (x.missing) return "";
      if (!priced) return '<span class="cep-tailored">' + (ent ? "Tailored" : "Priced by Sales") + "</span>";
      var tiers = x.edition && x.edition.priceTiers;
      var unit = CEP.isMo() ? "user/month" : "user/year";
      if (tiers && tiers.length > 1) {
        return tiers.map(function (p) {
          return '<strong class="cep-cmp-p">' + E.money(CEP.uv(p.price)) + "</strong><small>" + esc(p.label) + "</small>";
        }).join("") + '<small class="cep-cmp-unit">' + esc(unit) + "</small>";
      }
      return '<strong class="cep-cmp-p">' + E.money(CEP.uv(x.perUser)) + '</strong><small class="cep-cmp-unit">' + esc(unit) + "</small>";
    }
    var dash = '<span class="cep-dash" aria-hidden="true">—</span>';
    function markCheck(lab) { return CEP.ic.check + '<span class="sx-vh">' + esc(lab) + "</span>"; }
    function markDash(lab) { return dash + '<span class="sx-vh">' + esc(lab) + "</span>"; }
    function markInfo(txt) { return '<span class="cep-cmp-info">' + esc(txt) + "</span>"; }
    h += '<div class="sx-tblw cep-cmpw"><table class="sx-tbl cep-cmp' + (featAll ? " is-feat-all" : "") + '" id="cep-cmp-tbl"><caption class="sx-vh">' + esc(cmpTitle) + ". Feature status is included, not included, or a short limit when it differs.</caption><thead><tr><th scope=\"col\" aria-label=\"Suite\"></th>" + show.map(function (x) {
      var isRec = rec && x.id === rec.id;
      var name = suiteColName(x);
      var on = !x.missing && x.id === chosen;
      var selAttr = on ? ' aria-current="true"' : "";
      return '<th scope="col" class="' + colCls(x).trim() + '"' + selAttr + '>' +
        '<span class="cep-cmp-tagslot">' + (isRec ? '<span class="cep-badge">★ Recommended</span>' : "") + "</span>" +
        '<span class="cep-cmp-ed">' + esc(name) + "</span>" +
        headerPrice(x) +
        (!x.missing && x.edition && x.edition.suiteVariant ? "<small>" + esc(x.edition.suiteVariant) + "</small>" : "") +
        "</th>";
    }).join("") + "</tr></thead><tbody>";
    function trow(label, f, tip, cls) {
      var extra = cls ? ' class="' + cls + '"' : "";
      return "<tr" + extra + '><th scope="row"><span class="cep-th-lab">' + esc(label) + (tip ? CEP.infoTip(label, tip) : "") + "</span></th>" + show.map(function (x) { return '<td class="' + colCls(x).trim() + '">' + (x.missing ? missingWhy(c.industry, c.cloud, x.id) : f(x)) + "</td>"; }).join("") + "</tr>";
    }
    function featRow(feat, extraCls) {
      return '<tr class="cep-feat-row' + (extraCls ? " " + extraCls : "") + '"><th scope="row"><span class="cep-th-lab">' + esc(feat.name) + (FEATURE_TIPS[feat.name] ? CEP.infoTip(feat.name, FEATURE_TIPS[feat.name]) : "") + "</span></th>" + show.map(function (x) {
        var tk = (window.CEP_SUITES && window.CEP_SUITES.tierKey(x.id)) || "core";
        var cell = feat.cells[tk];
        if (x.missing) return '<td class="' + colCls(x).trim() + '">' + missingWhy(c.industry, c.cloud, x.id) + "</td>";
        if (!cell || cell.status === "none") return '<td class="' + colCls(x).trim() + '">' + markDash("Not included") + "</td>";
        if (cell.status === "included") return '<td class="' + colCls(x).trim() + '">' + markCheck("Included") + "</td>";
        return '<td class="' + colCls(x).trim() + '">' + markInfo(cell.variant || "Limited") + "</td>";
      }).join("") + "</tr>";
    }
    c.goals.forEach(function (gid) {
      var g = E.goal(gid);
      h += trow(g.name, function (x) {
        var r = x.rows.filter(function (rr) { return rr.goal.id === gid; })[0];
        if (!r || r.base === "gap") return markDash("Not covered");
        if (r.base === "full") return markCheck("Covered");
        var info = (r.fixes && r.fixes[0] && E.mod(r.fixes[0]) && E.mod(r.fixes[0]).name) || (r.needsUpgrade ? "Higher edition" : "Partial");
        return markInfo(info);
      }, g.desc);
    });
    previewFeats.forEach(function (feat, i) {
      h += featRow(feat, i === previewFeats.length - 1 && !moreFeats.length ? "cep-feat-block-end" : "");
    });
    moreFeats.forEach(function (feat, i) {
      h += featRow(feat, "cep-feat-row--more" + (i === moreFeats.length - 1 ? " cep-feat-block-end" : ""));
    });
    function techMark(vals) {
      var present = [];
      show.forEach(function (x, i) { if (!x.missing) present.push(vals[i]); });
      var allSame = present.length && present.every(function (v) { return v === present[0]; });
      return show.map(function (x, i) {
        if (x.missing) return '<td class="' + colCls(x).trim() + '">' + missingWhy(c.industry, c.cloud, x.id) + "</td>";
        var v = vals[i];
        if (!v) return '<td class="' + colCls(x).trim() + '">' + markDash("Not included") + "</td>";
        if (allSame) return '<td class="' + colCls(x).trim() + '">' + markCheck("Included") + "</td>";
        return '<td class="' + colCls(x).trim() + '">' + markInfo(v) + "</td>";
      }).join("");
    }
    function techRow(label, values, tip, shared) {
      var lab = label;
      if (shared) lab = label;
      return '<tr class="cep-feat-row cep-feat-row--more"><th scope="row"><span class="cep-th-lab">' + esc(lab) + (shared ? "<small>" + esc(shared) + "</small>" : "") + (tip ? CEP.infoTip(label, tip) : "") + "</span></th>" + values + "</tr>";
    }
    (function () {
      var creds = show.map(function (x) { return (!x.missing && x.edition && x.edition.credits) ? E.credits(x.edition.credits) : ""; });
      var same = creds.filter(Boolean);
      var shared = same.length && same.every(function (v) { return v === same[0]; }) ? same[0] : "";
      h += techRow("Flex Credits included", techMark(creds), ROW_TIPS["Flex Credits included"], shared);
    })();
    (function () {
      var vals = show.map(function (x) { return (!x.missing && x.edition && x.edition.storage) ? String(x.edition.storage) : ""; });
      var same = vals.filter(Boolean);
      var shared = same.length && same.every(function (v) { return v === same[0]; }) ? same[0] : "";
      h += techRow("Data storage", techMark(vals), ROW_TIPS["Data storage"], shared);
    })();
    (function () {
      var vals = show.map(function (x) { return (!x.missing && x.edition && x.edition.slack) ? String(x.edition.slack) : ""; });
      var same = vals.filter(Boolean);
      var shared = same.length && same.every(function (v) { return v === same[0]; }) ? same[0] : "";
      h += techRow("Slack", techMark(vals), ROW_TIPS.Slack, shared);
    })();
    (function () {
      var vals = show.map(function (x) { return x.missing ? "" : (x.edition.billing.indexOf("monthly") >= 0 ? "Monthly or annual" : "Annual contract"); });
      var same = vals.filter(function (v, i) { return !show[i].missing; });
      var shared = same.length && same.every(function (v) { return v === same[0]; }) ? same[0] : "";
      h += techRow("Billing", techMark(vals), ROW_TIPS.Billing, shared);
    })();
    (function () {
      var vals = show.map(function (x) { var t = !x.missing && FX.trials[x.id]; return t ? t.name : ""; });
      var same = vals.filter(Boolean);
      var shared = same.length && same.every(function (v) { return v === same[0]; }) ? same[0] : "";
      h += techRow("Try first", techMark(vals), ROW_TIPS["Try first"], shared);
    })();
    (function () {
      var vals = show.map(function (x) { return (!x.missing && x.edition && x.edition.limits && x.edition.limits.length) ? x.edition.limits.join(" · ") : ""; });
      var same = vals.filter(Boolean);
      var shared = same.length && same.every(function (v) { return v === same[0]; }) ? same[0] : "";
      h += techRow("Limitations", techMark(vals), ROW_TIPS.Limitations, shared);
    })();
    var togLab = featAll ? "Show fewer features" : "Show more features";
    var togBtn = '<button type="button" class="cep-feat-toggle" id="cep-feat-toggle" data-act="toggleFeats" aria-expanded="' + featAll + '" aria-controls="cep-cmp-tbl"><span class="cep-feat-toggle__label">' + togLab + '</span> <i class="icon icon--chevrondown" aria-hidden="true"></i></button>';
    h += '<tr class="cep-feat-more cep-feat-block-end"><th scope="row">' + togBtn + "</th>" +
      show.map(function (x) { return '<td class="' + colCls(x).trim() + '"></td>'; }).join("") + "</tr>";
    h += '<tr class="cep-cmp-act"><th scope="row"></th>' + show.map(function (x) {
      if (x.missing) return '<td class="is-miss"></td>';
      var on = x.id === chosen;
      var nm = x.edition && x.edition.name ? x.edition.name : "This suite";
      if (on) {
        return '<td class="' + colCls(x).trim() + '"><span class="cep-cmp-sel" role="status" aria-current="true" aria-label="' + esc(nm) + ' selected">' + CEP.ic.check + " Selected</span></td>";
      }
      return '<td class="' + colCls(x).trim() + '"><button type="button" class="sf-cta sf-cta--secondary sf-cta--medium" data-act="pickEd" data-id="' + x.id + '">Select</button></td>';
    }).join("") + "</tr>";
    h += "</tbody></table></div>";
    h += '<p class="cep-feat-legend">' +
      "<span>" + CEP.ic.check + "<span>Included</span></span>" +
      "<span><span class=\"cep-dash\" aria-hidden=\"true\">—</span><span>Not included</span></span>" +
      "<span><span class=\"cep-cmp-info\">Limit or plan</span><span>when it differs</span></span>" +
      "</p>";
    h += '<p class="sx-fine">' + (ent ? "Enterprise pricing is tailored by Sales. Public list prices are on the packaged editions page." : "Source: Portfolio 2.0 Product Explorer industry BOMs. Illustrative list prices; not a quote. Excludes taxes.") + "</p>";
    h += stepNav("#/explore", "Back", null, null);
    CEP.track("recommendation_viewed", { rec: rec ? rec.id : null, cloud: c.cloud, industry: c.industry });
    return CEP.page(h, { rail: true, top: top, crumbs: CEP.crumbs(STEPS, 1) });
  };
  function short(e) {
    if (e && e.name) return e.name.replace(/ Cloud/g, "");
    var map = {
      st: "Starter", pro: "Pro Suite", core: "Sales Core", adv: "Sales Advanced", max: "Sales Max",
      svc_core: "Service Core", svc_adv: "Service Advanced", svc_max: "Service Max",
      crm_core: "Sales & Service Core", crm_adv: "Sales & Service Advanced", crm_max: "Sales & Service Max"
    };
    return map[e && e.id] || (e && e.name) || "";
  }
  function row(label, cells, tip) {
    return '<tr><th scope="row">' + (label ? '<span class="cep-th-lab">' + esc(label) + (tip ? CEP.infoTip(label, tip) : "") + "</span>" : "") + "</th>" + cells.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>";
  }
  A.toggleFeats = function (el) {
    CEP.S.view = CEP.S.view || {};
    CEP.S.view.featAll = !CEP.S.view.featAll;
    CEP.save();
    var on = !!CEP.S.view.featAll;
    var tbl = document.getElementById("cep-cmp-tbl");
    if (tbl) tbl.classList.toggle("is-feat-all", on);
    if (el) {
      el.setAttribute("aria-expanded", on ? "true" : "false");
      el.innerHTML = '<span class="cep-feat-toggle__label">' + (on ? "Show fewer features" : "Show more features") + '</span> <i class="icon icon--chevrondown" aria-hidden="true"></i>';
    }
  };
  A.toggleSpFeats = function (el) {
    CEP.S.view = CEP.S.view || {};
    CEP.S.view.spFeatAll = !CEP.S.view.spFeatAll;
    CEP.save();
    var on = !!CEP.S.view.spFeatAll;
    var tbl = document.getElementById("cep-sp-tbl");
    if (tbl) tbl.classList.toggle("is-feat-all", on);
    if (el) {
      el.setAttribute("aria-expanded", on ? "true" : "false");
      el.innerHTML = '<span class="cep-feat-toggle__label">' + (on ? "Show fewer features" : "See all features") + '</span> <i class="icon icon--chevrondown" aria-hidden="true"></i>';
    }
  };
  A.pickEd = function (el) {
    var id = el.getAttribute("data-id"), s = S(), prev = s.pub.ed;
    s.pub.ed = id; s.pub.edPicked = true; if (!s.pub.seats) { var sz = E.size(s.ctx.size); s.pub.seats = sz ? sz.seats : 10; }
    if (E.ed(id).billing.indexOf(s.pub.billing) < 0) s.pub.billing = "annual";
    CEP.pruneAccepted(id);
    CEP.track("sku_selected", { edition: id, from: prev }); CEP.track("option_compared", { chosen: id });
    CEP.save(); CEP.render();
  };
  A.pickSuccess = function (el) {
    var id = el.getAttribute("data-id"), s = S();
    if (!id) return;
    s.pub.successPlan = id;
    CEP.save(); CEP.render();
  };
  A.toCustomize = function () {
    var s = S();
    if (!s.pub.ed) { CEP.toast("Choose an option first"); return; }
    s.pub.origin = "guided"; CEP.track("next_step_selected", { next: "customize", edition: s.pub.ed }); CEP.save(); CEP.go("#/estimate");
  };
  A.toNextSteps = function () { CEP.go("#/next"); };
  A.chooseEd = function (el) { // used by the editions page and the Customize edition switcher
    var id = el.getAttribute("data-id"), s = S(), prev = s.pub.ed;
    s.pub.ed = id; s.pub.edPicked = true; if (!s.pub.seats) { var sz = E.size(s.ctx.size); s.pub.seats = sz ? sz.seats : 10; }
    if (E.ed(id).billing.indexOf(s.pub.billing) < 0) s.pub.billing = "annual";
    if (el.getAttribute("data-origin")) s.pub.origin = el.getAttribute("data-origin");
    CEP.pruneAccepted(id);
    CEP.track("sku_selected", { edition: id, from: prev });
    CEP.save(); if (CEP.route() === "/estimate") CEP.render(); else CEP.go("#/estimate");
  };
  function stepper(id, val, unit, opts) {
    opts = opts || {};
    var lab = opts.aria || unit;
    var min = opts.min != null ? opts.min : 1;
    return '<div class="sx-stepper' + (opts.hideUnit ? " cep-stepper" : "") + '"><button type="button" aria-label="Decrease ' + esc(lab) + '" data-act="step" data-k="' + id + '" data-d="-1"' + (val <= min ? ' aria-disabled="true"' : "") + '">−</button><input id="' + id + '" type="number" min="' + min + '" inputmode="numeric" value="' + val + '" data-in="' + id + '" aria-label="Number of ' + esc(lab) + '" /><button type="button" aria-label="Increase ' + esc(lab) + '" data-act="step" data-k="' + id + '" data-d="1">+</button>' + (opts.hideUnit ? "" : '<span class="cep-unit">' + esc(unit) + "</span>") + "</div>";
  }
  CEP.stepper = stepper;
  A.step = function (el) {
    if (el.getAttribute("aria-disabled") === "true") return;
    var k = el.getAttribute("data-k"), d = +el.getAttribute("data-d");
    if (k === "seats") { var v = Math.max(1, (CEP.sel().seats || 1) + d * (CEP.sel().seats >= 50 ? 5 : 1)); S().pub.seats = v; CEP.track("price_assumptions_changed", { seats: v }); }
    else if (k === "actions") { S().pub.actions = Math.max(0, (S().pub.actions || 0) + d * 1000); CEP.track("price_assumptions_changed", { actions: S().pub.actions }); }
    else if (CEP.stepHandlers && CEP.stepHandlers[k]) CEP.stepHandlers[k](d);
    CEP.save(); CEP.render();
  };
  I.seats = function (el) { var v = Math.max(1, Math.floor(+el.value || 1)); S().pub.seats = v; CEP.track("price_assumptions_changed", { seats: v }); CEP.save(); CEP.render(); };

  /* ═════════ COMPARE PACKAGED EDITIONS (product-led entry) ═════════ */
  var CATALOG = ["st", "pro", "core", "adv", "max", "svc_core", "svc_adv", "svc_max", "crm_core", "crm_adv", "crm_max"];
  var FAMILIES = [
    { id: "suites", name: "Starter and Pro Suite", eds: ["st", "pro"], d: "Starter Suite and Pro Suite." },
    { id: "sales", name: "Sales Cloud", eds: ["core", "adv", "max"], d: "Portfolio 2.0 Sales editions. List prices from the Product Explorer BOM: $195 / $395 / $550." },
    { id: "service", name: "Service Cloud", eds: ["svc_core", "svc_adv", "svc_max"], d: "Portfolio 2.0 Service editions. Same list prices as Sales: $195 / $395 / $550." },
    { id: "crm", name: "Sales & Service", eds: ["crm_core", "crm_adv", "crm_max"], d: "Combined CRM editions. Cheaper than buying Sales and Service separately ($250 / $475 / $675)." }
  ];
  function edCard(id) {
    var e = E.ed(id), rg = E.region(S().ctx.region);
    return '<article class="cep-edc"><h3 class="sx-h4">' + esc(e.name) + '</h3><p class="cep-edc__p">' + (rg.priced ? "<strong>" + CEP.pu(e.price, "user/mo") + "</strong><small>" + (e.billing.indexOf("monthly") >= 0 ? "Billed monthly or annually" : "Annual contract") + "</small>" : "<strong>Priced by Sales</strong><small>Not available for your region</small>") + '</p><p class="sx-mod__d">' + esc(e.blurb) + '</p><ul class="cep-edc__l">' + e.includes.slice(0, 3).map(function (t) { return "<li>" + CEP.ic.check + "<span>" + esc(t) + "</span></li>"; }).join("") + "</ul>" +
      '<button class="sf-cta sf-cta--primary sf-cta--medium" data-act="chooseEd" data-id="' + id + '" data-origin="editions">Estimate this edition</button></article>';
  }
  R["/editions"] = function () {
    var s = S(); s.pub.lastRoute = "#/editions";
    var h = '<h1 class="sx-h2">Compare packaged editions</h1><p class="sx-sub">Ready-made editions that fit common business goals. This isn’t our full product catalog. Prices are illustrative list prices.</p>';
    h += '<div class="cep-notsure"><span>' + CEP.ic.info + " <strong>Not sure which one?</strong> Answer a few questions and we’ll recommend one.</span><a class=\"sf-cta sf-cta--secondary sf-cta--medium\" href=\"#/start\">Find my plan</a></div>";
    h += '<div class="cep-row-between cep-edhead"><h2 class="sx-h3" id="ed-all">Packaged editions</h2>' + CEP.periodToggle("pt-ed") + "</div>";
    h += '<p class="sx-mod__d">Starter, Pro, Sales, Service, and combined Sales &amp; Service editions. Compare any of them side by side.</p>';
    h += '<p><a class="sx-link" href="#/product">Compare side by side →</a></p>';
    h += '<div class="cep-edgrid">' + CATALOG.map(edCard).join("") + "</div>";
    h += '<section class="cep-edsec" aria-labelledby="ed-ai"><h2 class="sx-h3" id="ed-ai">AI agents (Agentforce)</h2><p class="sx-mod__d">If you want AI agents, this is how: pay per user, or by usage with Flex Credits.</p><div class="cep-edgrid cep-edgrid--2">' +
      '<article class="cep-edc"><h3 class="sx-h4">Agentforce add-on</h3><p class="cep-edc__p"><strong>' + CEP.pu(125, "user/mo") + '</strong><small>Included in every Max edition</small></p><p class="sx-mod__d">Unmetered AI agents for your own employees, added to a Core or Advanced edition. Already in Sales Max, Service Max and Sales & Service Max.</p><button class="sf-cta sf-cta--primary sf-cta--medium" data-act="aiPlan">Find a plan with AI agents</button></article>' +
      '<article class="cep-edc"><h3 class="sx-h4">Flex Credits</h3><p class="cep-edc__p"><strong>$500 per 100K credits</strong><small>$0.005 per credit · 20 credits (about $0.10) per agent action</small></p><p class="sx-mod__d">Pay for agent actions and Data 360 usage. Every Core includes 500K, Advanced 1M, Max 2.75M — the same on Sales, Service and Sales & Service.</p><a class="sf-cta sf-cta--secondary sf-cta--medium" href="' + FX.links.flexCalculator + '" target="_blank" rel="noopener noreferrer">Estimate credits in the calculator</a></article></div></section>';
    h += '<p class="sx-fine">Tableau Next (Consumer + one Creator per org) is included in Portfolio 2.0 editions, not sold here as a standalone edition. Extra Viewers or Creators are outside this estimate.</p>';
    h += stepNav("#/", "Back", null, null);
    return CEP.page(h, {});
  };
  R["/browse"] = R["/editions"];
  A.aiPlan = function () { var c = S().ctx; if (c.goals.indexOf("g_ai") < 0 && c.goals.length < 4) c.goals.push("g_ai"); if (!S().pub.actions) S().pub.actions = FX.usage.defaultActions; CEP.track("context_changed", { field: "goals", via: "editions_ai" }); CEP.save(); CEP.go("#/explore"); };
  R["/product"] = function () {
    var s = S(), fid = (location.hash.split("f=")[1] || s.pub.browseProduct || "sales").split("&")[0];
    if (fid === "smb") fid = "suites";
    if (fid === "all" || fid === "tab") fid = "sales";
    s.pub.browseProduct = fid; s.pub.lastRoute = "#/product?f=" + fid;
    var f = FAMILIES.filter(function (x) { return x.id === fid; })[0] || FAMILIES[1];
    var h = '<p class="sx-eyebrow"><a href="#/editions">Packaged editions</a></p><h1 class="sx-h2">Edition comparison</h1>';
    h += '<div class="sx-seg" role="group" aria-label="Edition family">' + FAMILIES.map(function (fam) {
      return '<a class="sx-link" href="#/product?f=' + fam.id + '" aria-current="' + (fam.id === f.id ? "page" : "false") + '"' + (fam.id === f.id ? ' style="font-weight:700"' : "") + ">" + esc(fam.name) + "</a>";
    }).join(" · ") + "</div>";
    h += '<p class="sx-sub">' + esc(f.d) + "</p>";
    var seats = CEP.sel().seats, cur = s.pub.currency, rg = E.region(s.ctx.region);
    var monthlyOk = f.eds.some(function (id) { return E.ed(id).billing.indexOf("monthly") >= 0; });
    h += '<div class="sx-row cep-ctl"><div><label class="sx-lbl" for="seats">Users seats</label>' + stepper("seats", seats, "users seats") + "</div>" +
      '<div><span class="sx-lbl" id="bill-l">How you’re billed</span><div class="sx-seg" role="group" aria-labelledby="bill-l"><button aria-pressed="' + (s.pub.billing === "annual") + '" data-act="billing" data-v="annual">Annual</button><button aria-pressed="' + (s.pub.billing === "monthly") + '" data-act="billing" data-v="monthly"' + (monthlyOk ? "" : ' aria-disabled="true"') + ">Monthly</button></div></div>" +
      '<div><label class="sx-lbl" for="cur">Currency</label><select id="cur" data-in="cur">' + FX.currencies.map(function (c) { return "<option" + (c === cur ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select></div>" + (cur === "USD" && rg.priced ? "<div>" + CEP.periodToggle("pt-prod") + "</div>" : "") + "</div>";
    if (cur !== "USD") h += CEP.note("w", "<strong>" + esc(cur) + " prices aren’t available here.</strong> We don’t convert USD list prices, because local prices differ. Switch back to USD or <a href=\"#/handoff\">ask Sales for a local quote</a>.");
    if (!rg.priced) h += CEP.note("w", "Your region is set to " + esc(rg.name) + ". Prices shown are not available for that region. <a href=\"#/explore\">Change region</a>.");
    if (s.pub.billing === "monthly") h += CEP.note("", "Monthly billing is only offered on Starter Suite. Other editions show annual pricing.");
    if (CEP.isEnt()) h += CEP.note("", "<strong>These are public list prices.</strong> For 1,000+ employees, pricing is tailored and may differ. <a href=\"#/handoff\">Talk to Sales</a> for your pricing.");
    h += '<div class="sx-tblw sx-mt"><table class="sx-tbl"><caption class="sx-vh">Edition comparison</caption><thead><tr><th scope="col">Edition</th>' + f.eds.map(function (id) { return '<th scope="col">' + esc(E.ed(id).name) + "</th>"; }).join("") + "</tr></thead><tbody>";
    h += row("Price", f.eds.map(function (id) {
      var e = E.ed(id), est = E.estimate({ ed: id, seats: seats, billing: s.pub.billing, accepted: {}, actions: 0, region: s.ctx.region, currency: cur });
      var el = rg.ineligible && rg.ineligible.indexOf(id) >= 0;
      if (el) return '<span class="sx-na">Not offered in ' + esc(rg.name) + "</span>";
      return est.priceable ? "<strong>" + CEP.pu(e.price, "user/mo") + "</strong><small>" + CEP.pt(est.knownAnnual) + " for " + seats + " users seats · " + CEP.billNote(e.billing.indexOf("monthly") >= 0 && s.pub.billing === "monthly") + "</small>" : "Not priced";
    }), ROW_TIPS.Price);
    h += row("Billing", f.eds.map(function (id) { return E.ed(id).billing.indexOf("monthly") >= 0 ? "Monthly or annual" : "Annual contract"; }), ROW_TIPS.Billing);
    h += row("Flex Credits included", f.eds.map(function (id) { var e = E.ed(id); return e.credits ? E.credits(e.credits) + "/org/yr" : '<span class="sx-na">None</span>'; }), ROW_TIPS["Flex Credits included"]);
    h += row("Included", f.eds.map(function (id) { return "<small>" + E.ed(id).includes.map(featLine).join("<br>") + "</small>"; }), ROW_TIPS.Included);
    h += row("Not included", f.eds.map(function (id) { return "<small>" + E.ed(id).limits.map(featLine).join("<br>") + "</small>"; }), ROW_TIPS["Not included"]);
    h += row("Try", f.eds.map(function (id) { var t = FX.trials[id]; return t ? esc(t.name) : "—"; }), ROW_TIPS.Try);
    h += row("", f.eds.map(function (id) { var el = rg.ineligible && rg.ineligible.indexOf(id) >= 0; return '<button class="sf-cta sf-cta--primary sf-cta--medium" data-act="chooseEd" data-id="' + id + '" data-origin="editions"' + (el ? ' aria-disabled="true"' : "") + ">Estimate this edition</button>"; }));
    h += "</tbody></table></div>";
    var seatOver = f.eds.indexOf("st") >= 0 && seats > 10;
    if (seatOver) h += CEP.note("w", "Starter Suite is for teams of up to 10 users. For " + seats + " users, compare Pro Suite or Sales Cloud.");
    h += '<p class="sx-fine">Totals exclude taxes, usage and implementation. Source: ' + esc(FX.meta.priceSource) + ". Illustrative list prices.</p>";
    h += stepNav("#/editions", "Back to editions", null, null);
    return CEP.page(h, {});
  };
  A.billing = function (el) { S().pub.billing = el.getAttribute("data-v"); CEP.track("price_assumptions_changed", { billing: S().pub.billing }); CEP.save(); CEP.render(); };
  I.cur = function (el) { S().pub.currency = el.value; CEP.track("price_assumptions_changed", { currency: el.value }); CEP.save(); CEP.render(); };

  /* ═════════ STEP 3 · CUSTOMIZE ═════════ */
  function backFromCustomize() { return S().pub.origin === "editions" ? ["#/editions", "Back to editions"] : ["#/recommend", "Back"]; }
  R["/estimate"] = function () {
    var s = S(), bk = backFromCustomize();
    if (CEP.isEnt()) {
      s.pub.lastRoute = "#/estimate";
      var ed = s.pub.ed ? CEP.viewEd(s.pub.ed) : null;
      var hh = '<h1 class="sx-h2">Let’s build your pricing together</h1><p class="sx-sub">For companies with 1,000+ employees we don’t show a generic estimate. Pricing depends on volume, term, commitment options and your product mix, so a specialist prepares it with you.</p>';
      hh += '<div class="cep-ent"><h2 class="sx-h4" style="margin-top:0">What we’ll share with your specialist</h2><ul class="cep-kv"><li><span>Goals</span>' + (s.ctx.goals.map(function (g) { return esc(E.goal(g).name); }).join(", ") || "None yet") + "</li><li><span>Option</span>" + (ed ? esc(ed.name) : "Not chosen yet") + "</li><li><span>Company</span>" + [labelOf("industry"), labelOf("cloud"), labelOf("size"), labelOf("region")].filter(Boolean).map(esc).join(" · ") + "</li></ul>" +
        '<h2 class="sx-h4">What happens next</h2><ol><li>You share your goals and contact details. You choose exactly what’s shared.</li><li>A specialist reviews your goals and current systems with you.</li><li>You get tailored pricing, including volume and commitment options, plus a trial or proof of concept if you want one.</li></ol>' +
        '<div class="sx-btnrow sx-mt"><a class="sf-cta sf-cta--primary sf-cta--hero" href="#/handoff" data-act="next" data-v="sales" data-allow-disabled>Talk to Sales</a></div></div>';
      hh += '<p class="sx-fine">Not 1,000+ employees? <a href="#/explore">Change company size</a> to see an estimate.</p>';
      hh += stepNav(bk[0], bk[1], null, null);
      CEP.track("estimate_rendered", { enterprise: true, tailored: true });
      return CEP.page(hh, { rail: true, crumbs: CEP.crumbs(STEPS, 2) });
    }
    if (!s.pub.ed) return CEP.page('<h1 class="sx-h2">Choose an option first</h1><p class="sx-sub">Your answers are saved.</p>' + stepNav("#/recommend", "Back to options", null, null), { rail: true, crumbs: CEP.crumbs(STEPS, 2) });
    s.pub.lastRoute = "#/estimate";
    var est = CEP.est(), e = est.edition, sel = CEP.sel();
    var h = '<h1 class="sx-h2">Customize your estimate</h1><p class="sx-sub">Your main number comes first. Adjust the edition and users seats, then include add-ons if you need them.</p>';
    // 1 configuration
    var sz = E.size(s.ctx.size), eds;
    if (s.pub.origin === "editions") {
      eds = sz ? sz.eds : ["st", "pro", "core", "adv", "max"];
    } else {
      eds = E.suiteEds(s.ctx.cloud).filter(function (id) { return !s.ctx.industry || E.suiteHas(s.ctx.industry, s.ctx.cloud, id); });
    }
    if (eds.indexOf(e.id) < 0) eds = eds.concat([e.id]);
    h += '<div class="cep-cmp-head"><h2 class="sx-h3">Edition and users seats</h2><div class="sx-seg" role="group" aria-label="Edition">' + eds.map(function (id) { return '<button aria-pressed="' + (id === e.id) + '" data-act="chooseEd" data-id="' + id + '">' + esc(short(CEP.viewEd(id))) + "</button>"; }).join("") + "</div>";
    h += '<div class="sx-row cep-cmp-ctl"><div class="cep-inline"><label class="sx-lbl" for="seats">Users seats</label>' + stepper("seats", sel.seats, "users seats", { hideUnit: true }) + "</div></div></div>";
    var showUsage = s.ctx.goals.indexOf("g_ai") >= 0 || s.pub.actions > 0 || s.pub.accepted.afaddon !== undefined;
    if (showUsage) {
      var usageTip = "";
      if (est.credits) {
        var cc = est.credits;
        usageTip = "Annual need: " + E.credits(cc.annual) + " Flex Credits (" + E.num(s.pub.actions) + " × 20 × 12). Covered by credits included with " + e.name + ": " + E.credits(cc.covered) + " of " + E.credits(cc.included) + ". Incremental: " + E.credits(cc.incremental) + " → " + cc.packs + " × 100K packs at $500 each = " + (est.priceable ? CEP.pt(cc.cost) : "not priced") + (CEP.isMo() && est.priceable ? " (monthly equivalent of " + E.money(cc.cost) + "/yr)" : "") + ". Your input, not a forecast. Size usage in detail with the public Flex Credit Pricing Calculator (opens in a new tab).";
      }
      h += '<div class="cep-usage"><h2 class="sx-h4">AI agent usage</h2>';
      if (E.isSmb(e.id)) h += CEP.note("w", "AI agents aren’t available on " + esc(e.name) + ". Choose a Core or higher CRM edition to include agent usage, or set usage to 0.");
      h += '<div class="cep-inline"><label class="sx-lbl" for="actions">Agent Actions per Month</label>' + (usageTip ? CEP.infoTip("Agent Actions per Month", usageTip) : "") + stepper("actions", s.pub.actions || 0, "agent actions per month", { hideUnit: true }) + "</div></div>";
    }
    est.lines.forEach(function (l) { if (l.warn) h += CEP.note("w", esc(l.warn)); });
    est.notes.forEach(function (n) { h += CEP.note("", esc(n)); });
    h += '<div class="cep-total">';
    if (est.priceable) h += '<div class="cep-est-period">' + CEP.segPeriodToggle("pt-est") + "</div>";
    if (est.partial && est.hasFrom && !est.unknown.length) h += CEP.note("w", "<strong>Includes a starting price.</strong> MuleSoft is published as “from” a price, so your final cost may be higher.");
    if (est.partial && est.unknown.length) h += CEP.note("w", "<strong>Not included in the total:</strong> " + est.unknown.map(esc).join(", ") + ". These aren’t $0. They need a price from Sales or a compatible edition.");
    h += '<div class="sx-tblw' + (est.priceable ? "" : " sx-mt") + '"><table class="sx-tbl sx-tbl--est"><caption class="sx-vh">Estimate line items</caption><thead><tr><th scope="col">Items</th><th scope="col">Quantity</th><th scope="col">Price</th></tr></thead><tbody>';
    h += sect("Software (recurring)");
    est.lines.filter(function (l) { return l.cat === "software"; }).forEach(function (l) { h += lineRow(l); });
    if (est.lines.some(function (l) { return l.cat === "consumption"; })) { h += sect("Usage (variable)"); est.lines.filter(function (l) { return l.cat === "consumption"; }).forEach(function (l) { h += lineRow(l); }); }
    h += sect("Included for free");
    h += '<tr><th scope="row">With ' + esc(e.name) + "<small>Counted once, not charged again</small></th><td><span class=\"cep-est-qty\">" + est.included.map(esc).join(" · ") + "</span></td><td>" + estZeroPrice() + "</td></tr>";
    h += sect("Implementation services (one-time, not in total)");
    var sv = est.services;
    h += '<tr><th scope="row">' + esc(sv.band.label) + "<small>" + esc(sv.band.when) + '</small></th><td colspan="2">' + (sv.show ? E.money(sv.band.low) + " – " + E.money(sv.band.high) + " " + CEP.status("synthetic") + "<small>Indicative range, not a price. Depends on scope and partner.</small>" : "Range pending Services approval <small>Not $0. Unknown until scoped.</small>") + "</td></tr>";
    h += '<tr class="is-total"><th scope="row">' + (est.partial ? "Known subtotal" : "Total") + "</th><td></td><td>" + (est.priceable ? estPriceStack(est.knownAnnual) : "—") + "</td></tr>";
    h += sect("Not included");
    h += '<tr><th scope="row">Excluded costs</th><td colspan="2"><small>' + sv.excluded.map(esc).join(" · ") + "</small></td></tr>";
    h += "</tbody></table></div></div>";
    CEP.track("estimate_rendered", { known: est.knownAnnual, partial: est.partial });
    if (est.partial) CEP.track("estimate_partial", { unknown: est.unknown });
    var rel = relevantModules(e.id);
    var ADDON_ICO = { sales: "sales", svc: "service", afaddon: "agentforce", d360: "data-cloud", mcn: "marketing", mule: "mulesoft", b2b: "commerce" };
    if (rel.length) {
      h += '<h2 class="sx-h4">Suggested add-ons</h2><div class="sx-mods cep-addons">' + rel.map(function (m) {
        var inc = m.includedIn && m.includedIn.indexOf(e.id) >= 0, ok = CEP.modOk(m, e.id);
        var on = ok && s.pub.accepted[m.id] !== undefined;
        var dispName = String(m.name || "").replace(/\s*\(matching edition\)\s*/i, "").trim();
        var icoName = ADDON_ICO[m.id];
        var ico = icoName ? prodIcon(icoName) : "";
        var up = E.modUnitPrice(m, e);
        var priceInner;
        if (up === null) {
          priceInner = "<strong>Priced by Sales</strong>";
        } else {
          var annualUnit = /\/yr$/.test(m.unit || "");
          var fig = (m.status === "from" ? "From " : "") + E.money(CEP.uv(up, annualUnit));
          var unitLab = m.unit === "user/mo" ? "per user/month" : m.unit === "org/mo" ? "per org/month" : m.unit === "1K profiles/yr" ? "per 1K profiles/year" : "";
          if (!CEP.isMo()) {
            if (m.unit === "user/mo") unitLab = "per user/year";
            else if (m.unit === "org/mo") unitLab = "per org/year";
          }
          priceInner = "<strong>" + fig + "</strong>" + (unitLab ? "<span>" + unitLab + "</span>" : "");
        }
        if (m.status !== "illustrative") priceInner += CEP.status(m.status);
        var why = m.goalName ? "For “" + esc(m.goalName) + "”: " : "";
        var act = inc ? "" : (!ok ? '<span class="sx-chip is-pre">Not available on this edition</span>' :
          '<button class="sf-cta sf-cta--' + (on ? "secondary" : "primary") + ' sf-cta--medium" data-act="toggleMod" data-id="' + m.id + '" aria-pressed="' + on + '">' + (on ? "Remove" : "Include") + "</button>");
        var qty = on && ok && !inc && m.qtyFrom !== "org" ? '<div class="sx-mod__c"><label class="sx-lbl" for="q-' + m.id + '">' + (m.qtyFrom === "profiles" ? "Thousands of profiles" : "Users seats") + '</label><input id="q-' + m.id + '" type="number" min="1" value="' + s.pub.accepted[m.id] + '" data-in="modQty" data-id="' + m.id + '" /></div>' : "";
        var declined = s.pub.declined[m.id] && !on && ok && m.goalName ? '<p class="sx-gl__w">Not included, so “' + esc(m.goalName) + "” stays not fully covered.</p>" : "";
        var unavailable = !ok && !inc ? '<p class="sx-gl__w">Not available with ' + esc(e.name) + ". It is not selected and is excluded from the total.</p>" : "";
        var includedLine = inc ? '<p class="cep-addon-inc">' + CEP.ic.check + "<span>Included in " + esc(short(e)) + "</span></p>" : "";
        return '<div class="sx-mod' + (inc ? " cep-addon--inc" : "") + (on ? " is-on" : "") + (ok ? "" : " is-off") + '"' + (ok ? "" : ' aria-disabled="true"') + '><div class="sx-mod__t"><div class="cep-addon-h">' + ico + "<strong>" + esc(dispName) + "</strong></div><span class=\"sx-mod__d\">" + why + esc(m.why) + "</span>" + includedLine + qty + declined + unavailable + (act ? '<div class="sx-mod__a">' + act + "</div>" : "") + '</div><div class="cep-addon-p">' + priceInner + "</div></div>";
      }).join("") + "</div>";
    }
    if (est.credits && est.credits.incremental > 0) {
      var BM_ICON = { payg: "payg.png", prepurchase: "pre-purchase.png", precommit: "pre-commit.png" };
      h += '<fieldset class="sx-q cep-payq"><legend class="sx-q__l">How do you pay for usage?</legend><div class="cep-tiles">' + FX.buyingModels.map(function (b) {
        var chk = E.buyingModelCheck(b.id, e.id, s.pub.accepted, true);
        var ico = BM_ICON[b.id] ? '<img class="cep-pay-ico" src="../assets/buying-model-icons/' + BM_ICON[b.id] + '" alt="" />' : "";
        return '<button type="button" class="sx-opt' + (s.pub.model === b.id ? " is-on" : "") + (chk.ok ? "" : " is-off") + '" data-act="model" data-id="' + b.id + '" aria-pressed="' + (s.pub.model === b.id) + '"' + (chk.ok ? "" : ' aria-disabled="true" data-allow-disabled') + ">" + ico + '<span class="sx-opt__n">' + esc(b.name) + '</span><span class="sx-opt__s">' + esc(b.desc) + "</span>" + (chk.ok ? "" : "<em>" + esc(chk.reasons.join(" ")) + " Try " + chk.alternative + ".</em>") + "</button>";
      }).join("") + "</div></fieldset>";
    }
    (function () {
      var plans = FX.successPlans || [];
      if (!plans.length) return;
      if (!s.pub.successPlan) s.pub.successPlan = "standard";
      var chosenSp = s.pub.successPlan;
      var feats = [];
      plans.forEach(function (p) {
        (p.features || []).forEach(function (f) { if (feats.indexOf(f) < 0) feats.push(f); });
      });
      var spLimit = 6;
      var previewFeats = feats.slice(0, spLimit);
      var moreFeats = feats.slice(spLimit);
      var spFeatAll = !!(s.view && s.view.spFeatAll);
      function spHas(pi, feat) {
        var i;
        for (i = 0; i <= pi; i++) {
          if ((plans[i].features || []).indexOf(feat) >= 0) return true;
        }
        return false;
      }
      function spCls(p) { return p.id === chosenSp ? " is-sel" : ""; }
      var dash = '<span class="cep-dash" aria-hidden="true">—</span>';
      function spFeatRow(feat, extraCls) {
        return '<tr class="cep-feat-row' + (extraCls ? " " + extraCls : "") + '"><th scope="row"><span class="cep-th-lab">' + esc(feat) + "</span></th>" + plans.map(function (p, pi) {
          var on = spHas(pi, feat);
          return '<td class="' + spCls(p).trim() + '">' + (on ? CEP.ic.check + '<span class="sx-vh">Included</span>' : dash + '<span class="sx-vh">Not included</span>') + "</td>";
        }).join("") + "</tr>";
      }
      h += '<div class="cep-sp"><h2 class="sx-h4">Success Plans</h2>';
      h += '<div class="sx-tblw cep-cmpw"><table class="sx-tbl cep-cmp' + (spFeatAll ? " is-feat-all" : "") + '" id="cep-sp-tbl"><caption class="sx-vh">Compare Success Plans. Feature status is included or not included.</caption><thead><tr><th scope="col" aria-label="Feature"></th>' + plans.map(function (p) {
        var priceHtml = (p.pricePerUserMo > 0) ? "<small>" + CEP.pu(p.pricePerUserMo, "user/mo") + "</small>" : "";
        return '<th scope="col" class="' + spCls(p).trim() + '"' + (p.id === chosenSp ? ' aria-current="true"' : "") + ">" +
          '<span class="cep-cmp-tagslot"></span>' +
          '<span class="cep-cmp-ed">' + esc(p.name) + "</span>" +
          priceHtml +
          (p.includedNote ? '<span class="cep-sp-note">' + esc(p.includedNote) + "</span>" : "") +
          "</th>";
      }).join("") + "</tr></thead><tbody>";
      previewFeats.forEach(function (feat, fi) {
        h += spFeatRow(feat, fi === previewFeats.length - 1 && !moreFeats.length ? "cep-feat-block-end" : "");
      });
      moreFeats.forEach(function (feat, fi) {
        h += spFeatRow(feat, "cep-feat-row--more" + (fi === moreFeats.length - 1 ? " cep-feat-block-end" : ""));
      });
      if (moreFeats.length) {
        var togLab = spFeatAll ? "Show fewer features" : "See all features";
        var togBtn = '<button type="button" class="cep-feat-toggle" id="cep-sp-feat-toggle" data-act="toggleSpFeats" aria-expanded="' + spFeatAll + '" aria-controls="cep-sp-tbl"><span class="cep-feat-toggle__label">' + togLab + '</span> <i class="icon icon--chevrondown" aria-hidden="true"></i></button>';
        h += '<tr class="cep-feat-more cep-feat-block-end"><th scope="row">' + togBtn + "</th>" +
          plans.map(function (p) { return '<td class="' + spCls(p).trim() + '"></td>'; }).join("") + "</tr>";
      }
      h += '<tr class="cep-cmp-act"><th scope="row"></th>' + plans.map(function (p) {
        if (p.id === chosenSp) {
          return '<td class="' + spCls(p).trim() + '"><span class="cep-cmp-sel" role="status" aria-current="true" aria-label="' + esc(p.name) + ' included">' + CEP.ic.check + " Included</span></td>";
        }
        return '<td class="' + spCls(p).trim() + '"><button type="button" class="sf-cta sf-cta--secondary sf-cta--medium" data-act="pickSuccess" data-id="' + p.id + '">Upgrade</button></td>';
      }).join("") + "</tr></tbody></table></div></div>";
    })();
    h += '<details class="sx-det sx-det--box"><summary>Assumptions and price details</summary><ul>' + est.assumptions.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "<li>Price source: " + esc(FX.meta.priceSource) + ". Status: illustrative list price, not approved for customer use.</li></ul></details>";
    h += stepNav(bk[0], bk[1], null, null);
    return CEP.page(h, { rail: true, crumbs: CEP.crumbs(STEPS, 2) });
  };

  /* ═════════ STEP 4 · NEXT STEPS (final page) ═════════ */
  function saveMenuHtml() {
    return '<div class="cep-share-wrap">' +
      '<button type="button" class="sf-cta sf-cta--primary sf-cta--medium cep-share-cta" id="cep-save-cta" data-act="toggleSaveMenu" aria-haspopup="menu" aria-expanded="false" aria-controls="cep-save-menu">Save this estimate <i class="icon icon--chevrondown" aria-hidden="true"></i></button>' +
      '<ul id="cep-save-menu" class="cep-share-menu" role="menu" hidden>' +
      '<li role="none"><button type="button" class="cep-share-menu__item" role="menuitem" data-act="gate" data-g="compare">Compare saved</button></li>' +
      '<li role="none"><button type="button" class="cep-share-menu__item" role="menuitem" data-act="gate" data-g="download">Download summary</button></li>' +
      '<li role="none"><button type="button" class="cep-share-menu__item" role="menuitem" data-act="gate" data-g="save">Save</button></li>' +
      "</ul></div>";
  }
  R["/next"] = function () {
    var s = S(), ent = CEP.isEnt();
    if (!s.pub.ed && !ent) return R["/estimate"]();
    s.pub.lastRoute = "#/next";
    var est = CEP.est(), e = s.pub.ed ? CEP.viewEd(s.pub.ed) : null, tr = e ? FX.trials[e.id] : null;
    var h = '<h1 class="sx-h2">Choose your next step</h1>';
    if (e) h += '<div class="cep-sumstrip"><span><strong>' + esc(e.name) + "</strong> · " + E.num(CEP.sel().seats) + " users seats</span><span>" + (ent ? "Tailored pricing with Sales" : est && est.priceable ? "<strong>" + CEP.pt(est.knownAnnual) + "</strong> " + (est.partial ? "known subtotal" : "estimated") + " · illustrative list price" : "Not priced for your region") + "</span></div>";
    if (s.me.signedIn) h += '<p class="sx-fine">Signed in as ' + esc(s.me.email) + ' · <button class="sx-link" data-act="meOut">Sign out</button></p>';
    var trialCard = '<article class="cep-nextc"><h2 class="sx-h4">Start a free trial</h2><p class="sx-mod__d">' + (tr ? esc(tr.name) + ": " + esc(tr.duration) + ", " + esc(tr.card.toLowerCase()) + ". Pick a use case for your industry and we’ll guide your first steps." : "30-day trial on salesforce.com.") + '</p><p class="sx-fine">Sign in or create an account to start.</p><button class="sf-cta sf-cta--primary sf-cta--medium" data-act="gate" data-g="trial">Start free trial</button></article>';
    var salesCard = '<article class="cep-nextc"><h2 class="sx-h4">Talk to Sales</h2><p class="sx-mod__d">' + (ent ? "A specialist prepares tailored pricing, including volume and commitment options." : "Get help from a specialist. You see exactly what’s shared first.") + '</p><a class="sf-cta sf-cta--primary sf-cta--medium" href="#/handoff" data-act="next" data-v="sales" data-allow-disabled>Talk to sales</a></article>';
    var saveCard = ent ? "" : '<article class="cep-nextc"><h2 class="sx-h4">Save and compare</h2><p class="sx-mod__d">Keep this estimate, compare versions side by side, or download a summary.</p><p class="sx-fine">Sign in or create an account first.</p>' + saveMenuHtml() + "</article>";
    h += '<div class="cep-next">' + (ent ? salesCard + trialCard : trialCard + salesCard + saveCard) + "</div>";
    if (e && E.isSmb(e.id) && !ent) h += '<p class="sx-fine">Ready to buy ' + esc(e.name) + '? <button class="sx-link" data-act="buyOnline">Buy online</button></p>';
    else if (e && !ent) h += '<p class="sx-fine">' + esc(e.name) + " is bought with a Salesforce account team, so there’s no online checkout.</p>";
    h += stepNav("#/estimate", "Back", null, null);
    return CEP.page(h, { rail: true, crumbs: CEP.crumbs(STEPS, 3) });
  };

  /* ── account gate: Save, Compare, Download and Start free trial ── */
  var GATES = {
    save: function () { if (A.saveScenario({ silent: true })) A.showShareConfirm("save"); },
    compare: function () { A.showShareConfirm("compare"); },
    download: function () { A.downloadSummary(); A.showShareConfirm("download"); },
    trial: function () { CEP.track("next_step_selected", { next: "try" }); CEP.go("#/try"); },
    saveMenu: function () { CEP.render(); setTimeout(function () { A.openSaveMenu(); }, 0); }
  };
  var GATE_WHY = { save: "save this estimate", compare: "compare your saved estimates", download: "download your summary", trial: "start your free trial", saveMenu: "save this estimate" };
  A.gate = function (el) {
    var g = el.getAttribute("data-g"), s = S();
    if (s.me.signedIn) { GATES[g](); return; }
    s.pendingGate = g; s.gateMode = s.gateMode || "signin"; CEP.save(); drawGate();
  };
  CEP.requireAccount = function (g) { A.gate({ getAttribute: function () { return g; } }); };
  function drawGate(err) {
    var s = S();
    CEP.drawTbidModal({
      ctx: "prospect",
      mode: s.gateMode === "create" ? "create" : "signin",
      email: s.me.email,
      err: err,
      purpose: "To " + (GATE_WHY[s.pendingGate] || "continue") + ", log in or sign up for free. Your estimate stays as it is."
    });
  }
  A.tbMode = function (el) { if (el.getAttribute("data-ctx") === "prospect") { S().gateMode = el.getAttribute("data-v"); CEP.save(); drawGate(); } };
  A.gateMode = function (el) { S().gateMode = el.getAttribute("data-v"); CEP.save(); drawGate(); };
  A.gateSubmit = function () {
    var s = S(), em = (document.getElementById("tb-e") || {}).value || "", nm = (document.getElementById("tb-n") || {}).value || "";
    if (!em.trim()) { drawGate("Enter a business email."); return; }
    s.me = { signedIn: true, email: em.trim(), name: nm }; var g = s.pendingGate; s.pendingGate = null;
    s.pub.saved = CEP.loadAccountSaves(s.me.email); // only this account's saved estimates
    CEP.track("login_state_selected", { role: "prospect", mode: s.gateMode, for: g }); CEP.save(); CEP.closeModal();
    if (g && GATES[g]) GATES[g](); else CEP.render();
  };

  A.meOut = function () { CEP.save(); S().me = { signedIn: false, email: "", name: "" }; S().pub.saved = []; CEP.save(); CEP.render(); };
  function sect(t) { return '<tr class="is-strong"><th scope="rowgroup" colspan="3">' + esc(t) + "</th></tr>"; }
  function estPriceStack(annual, from) {
    var fig = (from ? "from " : "") + E.money(CEP.pv(annual));
    return '<span class="cep-est-p"><strong>' + fig + "</strong><span>" + (CEP.isMo() ? "Monthly" : "Annually") + "</span></span>";
  }
  function estZeroPrice() {
    return '<span class="cep-est-p"><strong>' + E.money(0) + "</strong><span>" + (CEP.isMo() ? "per month" : "per year") + "</span></span>";
  }
  function lineRow(l) {
    var flex = l.id === "flex";
    var tip = flex && l.note ? CEP.infoTip(l.label, l.note) : "";
    var det = (!flex && l.note) ? "<small>" + esc(l.note) + "</small>" : "";
    var qFirst = l.qty ? E.num(l.qty) + " " + esc(l.unitLabel || "") : "—";
    var qSecond = l.unitPrice ? "<small>" + (l.cat === "consumption" ? E.money(l.unitPrice) + " per " + esc(l.unit) : CEP.pu(l.unitPrice, l.unit)) + "</small>" : "";
    var price;
    if (l.included) price = estZeroPrice();
    else if (l.incompatible) price = CEP.amt(l);
    else if (l.amount === null) price = CEP.amt(l);
    else price = estPriceStack(l.amount, l.status === "from");
    return '<tr><th scope="row"><span class="cep-est-name">' + esc(l.label) + tip + "</span> " + (l.status !== "illustrative" && !l.included ? CEP.status(l.status) : "") + det + "</th><td><span class=\"cep-est-qty\">" + qFirst + "</span>" + qSecond + "</td><td>" + price + "</td></tr>";
  }
  function relevantModules(edId) {
    var s = S(), out = [], seen = {};
    s.ctx.goals.forEach(function (gid) { var g = E.goal(gid); g.fix.forEach(function (mid) { if (!seen[mid]) { seen[mid] = 1; var m = E.mod(mid); out.push(Object.assign({}, m, { goalName: g.name })); } }); });
    Object.keys(s.pub.accepted).forEach(function (mid) { if (!seen[mid]) { seen[mid] = 1; out.push(E.mod(mid)); } });
    if (E.edRank(edId) >= 2 && !seen.afaddon && s.ctx.goals.indexOf("g_ai") < 0 && !s.ctx.goals.length) { out.push(E.mod("afaddon")); }
    return out;
  }
  A.chooseEdHere = function (el) { A.chooseEd(el); };
  A.toggleMod = function (el) {
    var id = el.getAttribute("data-id"), s = S(), m = E.mod(id);
    if (!CEP.modOk(m, s.pub.ed)) return;
    if (s.pub.accepted[id] !== undefined) { delete s.pub.accepted[id]; s.pub.declined[id] = true; CEP.track("sku_selected", { module: id, included: false }); }
    else { s.pub.accepted[id] = E.defaultQty(id, CEP.sel().seats); delete s.pub.declined[id]; CEP.track("sku_selected", { module: id, included: true }); }
    CEP.save(); CEP.render();
  };
  I.modQty = function (el) { S().pub.accepted[el.getAttribute("data-id")] = Math.max(1, Math.floor(+el.value || 1)); CEP.track("price_assumptions_changed", { module: el.getAttribute("data-id") }); CEP.save(); CEP.render(); };
  I.actions = function (el) { S().pub.actions = Math.max(0, Math.floor(+el.value || 0)); CEP.track("price_assumptions_changed", { actions: S().pub.actions }); CEP.save(); CEP.render(); };
  A.model = function (el) {
    var id = el.getAttribute("data-id"), chk = E.buyingModelCheck(id, S().pub.ed, S().pub.accepted, true);
    if (!chk.ok) { CEP.modal("Not available with this plan", "<p>" + esc(chk.reasons.join(" ")) + "</p><p class=\"sx-sub\">Alternative: <strong>" + esc(chk.alternative) + "</strong>. No discount is applied by switching models.</p><button class=\"sf-cta sf-cta--primary sf-cta--medium\" data-act=\"closeModal\">OK</button>"); return; }
    S().pub.model = id; CEP.track("price_assumptions_changed", { model: id }); CEP.save(); CEP.render();
  };
  A.next = function (el) { S().pub.next = el.getAttribute("data-v"); CEP.track("next_step_selected", { next: S().pub.next }); CEP.save(); location.hash = el.getAttribute("href"); };
  A.buyOnline = function () {
    CEP.track("next_step_selected", { next: "buy" });
    CEP.modal("Online checkout isn’t available here", "<p>" + esc(CEP.viewEd(S().pub.ed).name) + " can be bought with a Salesforce account team. This page doesn’t collect payment or create orders.</p><p class=\"sx-sub\">Your estimate is saved. You can start a trial or talk to Sales instead.</p><div class=\"sx-btnrow\"><a class=\"sf-cta sf-cta--primary sf-cta--medium\" href=\"#/try\" data-act=\"closeGo\">Start a trial</a><button class=\"sf-cta sf-cta--secondary sf-cta--medium\" data-act=\"closeModal\">Back to estimate</button></div>");
  };
  A.closeGo = function (el) { CEP.closeModal(); location.hash = el.getAttribute("href"); };

  /* ═════════ SAVE / COMPARE SCENARIOS (R15) ═════════ */
  A.saveScenario = function (opts) {
    opts = opts || {};
    var s = S(); if (s.pub.saved.length >= 3) { CEP.toast("You can keep 3 versions. Delete one on the compare page."); return false; }
    var name = "Version " + String.fromCharCode(65 + s.pub.saved.length);
    s.pub.saved.push({ name: name, at: new Date().toISOString(), sel: JSON.parse(JSON.stringify(CEP.sel())) });
    CEP.track("saved_mock", { name: name }); CEP.save();
    if (!opts.silent) CEP.toast(name + " saved to your account");
    CEP.render();
    return true;
  };
  R["/compare"] = function () {
    var s = S();
    if (!s.me.signedIn) return CEP.page('<h1 class="sx-h2">Compare saved versions</h1><p class="sx-sub">Sign in or create an account to see and compare your saved estimates.</p><div class="sx-btnrow"><button class="sf-cta sf-cta--primary sf-cta--medium" data-act="gate" data-g="compare">Sign in or create account</button></div>' + stepNav("#/next", "Back", null, null), { rail: true });
    if (CEP.isEnt()) return CEP.page('<h1 class="sx-h2">Compare saved versions</h1>' + CEP.note("", "Saved estimates aren’t used for 1,000+ employees, because a specialist prepares your pricing. <a href=\"#/recommend\">Compare options side by side</a> or <a href=\"#/handoff\">talk to Sales</a>."), { rail: true });
    var h = '<h1 class="sx-h2">Compare saved versions</h1><p class="sx-sub">The same details as the side-by-side option comparison, for each version you saved. Restoring one doesn’t change the others.</p>';
    if (!s.pub.saved.length) return CEP.page(h + CEP.note("", "No saved versions yet. Save one from the <a href=\"#/next\">Next steps</a> page.") + stepNav("#/next", "Back", null, null), { rail: true });
    var vs = s.pub.saved, ests = vs.map(function (v) { return E.estimate(v.sel); });
    var goals = []; vs.forEach(function (v) { (v.sel.goals || []).forEach(function (g) { if (goals.indexOf(g) < 0) goals.push(g); }); });
    var rows = [];
    function add(label, cells, opts) { rows.push({ label: label, cells: cells, opts: opts || {} }); }
    add("Edition", ests.map(function (e) { return "<strong>" + esc(e.edition.name) + "</strong>"; }));
    add("Price", ests.map(function (e, i) { return e.priceable ? "<strong>" + CEP.pu(e.edition.price, "user/mo") + "</strong><small>" + CEP.pt(e.lines[0].amount) + " for " + vs[i].sel.seats + " users</small>" : "Priced by Sales"; }));
    add("Users", vs.map(function (v) { return String(v.sel.seats); }));
    goals.forEach(function (gid) {
      add(E.goal(gid).name, vs.map(function (v) {
        if ((v.sel.goals || []).indexOf(gid) < 0) return '<span class="sx-na">Not a goal in this version</span>';
        var r = E.coverGoal(gid, v.sel.ed, v.sel.accepted);
        var by = r.closedBy ? "<small>With " + esc(E.mod(r.closedBy).name) + "</small>" : (r.fixes.length ? "<small>Needs " + r.fixes.map(function (f) { return esc(E.mod(f).name); }).join(", ") + " (not included)</small>" : (r.needsUpgrade ? "<small>Needs a higher edition</small>" : ""));
        return '<span class="sx-lv">' + (r.status === "full" ? CEP.ic.check + " Covered" : r.status === "partial" ? CEP.ic.part + " Partly" : CEP.ic.gap + " Not covered") + "</span>" + by;
      }), { goal: true });
    });
    add("Add-ons", ests.map(function (e) { var l = e.lines.filter(function (x) { return x.id !== "ed" && x.cat === "software"; }); return l.length ? l.map(function (x) { return esc(x.label) + (x.included ? " <small>Included</small>" : x.incompatible ? " <small>Not compatible</small>" : x.amount === null ? " <small>Not priced</small>" : ""); }).join("<br>") : '<span class="sx-na">None</span>'; }));
    add("Flex Credits included", ests.map(function (e) { return e.edition.credits ? E.credits(e.edition.credits) + "/org/yr" : '<span class="sx-na">None</span>'; }));
    add("AI usage", ests.map(function (e, i) { var a = vs[i].sel.actions || 0; if (!a) return '<span class="sx-na">None entered</span>'; if (!e.credits) return E.num(a) + " actions/mo <small>Not available on this edition</small>"; return E.num(a) + " actions/mo<small>" + (e.credits.packs ? E.credits(e.credits.incremental) + " beyond included credits" : "Covered by included credits") + "</small>"; }));
    add("Slack", ests.map(function (e) { return esc(e.edition.slack); }));
    add("Billing", vs.map(function (v, i) { var e = ests[i].edition; return e.billing.indexOf("monthly") >= 0 && v.sel.billing === "monthly" ? "Monthly" : "Annual contract"; }));
    add("Try first", ests.map(function (e) { return esc(trialFor(e.edition.id).name); }));
    add("Limitations", ests.map(function (e) { return "<small>" + e.edition.limits.map(esc).join("<br>") + "</small>"; }));
    add("Software " + CEP.sfx(), ests.map(function (e) { return e.priceable ? CEP.pt(e.softwareAnnual) : "—"; }), { money: true });
    add("Usage " + CEP.sfx(), ests.map(function (e) { return !e.credits ? "—" : (e.priceable ? (e.credits.packs ? CEP.pt(e.consumptionAnnual) : "Covered by included credits") : "—"); }), { money: true });
    add("Known total " + CEP.sfx(), ests.map(function (e) { return (e.priceable ? "<strong>" + CEP.pt(e.knownAnnual) + "</strong>" : "—") + (e.partial ? " <small>" + esc(CEP.partialWhy(e)) + "</small>" : ""); }), { total: true });
    add("Services (one-time, not in total)", ests.map(function (e) { return e.services.show ? E.money(e.services.band.low) + "–" + E.money(e.services.band.high) + " <small>" + esc(e.services.band.label) + "</small>" : "Pending approval"; }));
    add("Not priced", ests.map(function (e) { return e.unknown.length ? e.unknown.map(esc).join(", ") : "—"; }));

    var diffOnly = !!s.pub.diffOnly;
    h += '<div class="cep-row-between">' + CEP.periodToggle("pt-cmp") + '<label class="sx-chk"><input type="checkbox" data-in="diffOnly"' + (diffOnly ? " checked" : "") + " /> Show only rows that differ</label></div>";
    h += '<div class="sx-tblw sx-mt" style="margin-top:12px"><table class="sx-tbl"><caption class="sx-vh">Saved version comparison</caption><thead><tr><th scope="col">Compare</th>' + vs.map(function (v) { return '<th scope="col">' + esc(v.name) + "<small>Saved " + new Date(v.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + "</small></th>"; }).join("") + "</tr></thead><tbody>";
    rows.forEach(function (r) {
      var same = r.cells.every(function (c) { return c === r.cells[0]; });
      if (diffOnly && same && r.label !== "Edition") return;
      h += "<tr" + (r.opts.total ? ' class="is-total"' : (!same && vs.length > 1 ? ' class="is-strong"' : "")) + '><th scope="row">' + esc(r.label) + "</th>" + r.cells.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>";
    });
    h += '<tr><th scope="row"></th>' + vs.map(function (v, i) { return '<td><div class="sx-btnrow"><button class="sf-cta sf-cta--secondary sf-cta--medium" data-act="restore" data-i="' + i + '">Restore</button><button class="sx-link" data-act="delSaved" data-i="' + i + '">Delete</button></div></td>'; }).join("") + "</tr>";
    h += "</tbody></table></div>";
    h += '<p class="sx-fine">Highlighted rows differ between versions. Source: ' + esc(FX.meta.priceSource) + ". Illustrative list prices; services ranges are never added to totals.</p>";
    CEP.track("option_compared", { saved: vs.length });
    return CEP.page(h + stepNav("#/next", "Back", null, null), { rail: true });
  };
  I.diffOnly = function (el) { S().pub.diffOnly = el.checked; CEP.save(); CEP.render(); };
  A.restore = function (el) {
    var v = S().pub.saved[+el.getAttribute("data-i")], p = S().pub, c = S().ctx;
    p.ed = v.sel.ed; p.seats = v.sel.seats; p.billing = v.sel.billing; p.accepted = JSON.parse(JSON.stringify(v.sel.accepted)); p.actions = v.sel.actions;
    if (v.sel.successPlan) p.successPlan = v.sel.successPlan;
    if (v.sel.industry !== undefined) c.industry = v.sel.industry;
    if (v.sel.cloud) c.cloud = v.sel.cloud;
    CEP.save(); CEP.toast(v.name + " restored"); CEP.go("#/estimate");
  };
  A.delSaved = function (el) { S().pub.saved.splice(+el.getAttribute("data-i"), 1); S().pub.saved.forEach(function (v, i) { v.name = "Version " + String.fromCharCode(65 + i); }); CEP.save(); CEP.render(); };

  CEP.summaryText = function () {
    var s = S(), est = CEP.est(), L = [];
    L.push("SALESFORCE PRICING ESTIMATE — ILLUSTRATIVE LIST PRICES. NOT A QUOTE.");
    L.push("Generated " + new Date().toISOString().slice(0, 10) + " · session " + s.session);
    L.push("");
    L.push("Industry: " + (labelOf("industry") || "not given") + " · Cloud: " + CEP.cloudLabel(s.ctx.cloud));
    L.push("Goals: " + (s.ctx.goals.map(function (g) { return E.goal(g).name; }).join("; ") || "none"));
    if (!est) { L.push("No option chosen."); return L.join("\n"); }
    if (CEP.isEnt()) { L.push("Option: " + est.edition.name); L.push("Pricing: tailored by Salesforce for 1,000+ employees. No estimate shown."); return L.join("\n"); }
    L.push("Edition: " + est.edition.name + " · " + CEP.sel().seats + " users");
    est.lines.forEach(function (l) { L.push(" - " + l.label + ": " + (l.included ? "Included" : l.incompatible ? "Excluded (not compatible)" : l.amount === null ? "Not priced" : (l.status === "from" ? "from " : "") + E.money(l.amount) + "/yr") + (l.note ? " (" + l.note + ")" : "")); });
    L.push((est.partial ? "Known subtotal (partial): " : "Estimated total: ") + (est.priceable ? E.money(est.monthly) + "/mo monthly equivalent · " + E.money(est.knownAnnual) + "/yr" : "not priced"));
    L.push("Included: " + est.included.join(", "));
    L.push("Services (one-time, not in total): " + (est.services.show ? E.money(est.services.band.low) + "–" + E.money(est.services.band.high) + " indicative range" : "pending approval"));
    L.push("Not included: " + est.services.excluded.join(", "));
    L.push(""); L.push("Assumptions:"); est.assumptions.forEach(function (a) { L.push(" - " + a); });
    return L.join("\n");
  };
  A.downloadSummary = function () {
    var ok = CEP.download("salesforce-estimate-ILLUSTRATIVE.txt", CEP.summaryText());
    CEP.toast(ok ? "Summary downloaded" : "Download failed — use Copy instead");
    if (!ok) { CEP.copy(CEP.summaryText()); }
  };

  /* ═════════ F4 TRY — real trials + industry use cases (no demos) ═════════ */
  function trialFor(edId) { return FX.trials[edId] || FX.trials.st; }
  var UC_ALIAS = { fsc: "fs", health: "hc", ls: "hc", auto: "mfg", mfg: "mfg", cg: "rcg" };
  function useCasesFor(indId) {
    var mapped = (window.CEP_SUITES && window.CEP_SUITES.explorerId) ? window.CEP_SUITES.explorerId(indId) : indId;
    var key = mapped || "other";
    return FX.useCases[key] || FX.useCases[UC_ALIAS[key]] || FX.useCases.other;
  }
  R["/try"] = function () {
    var s = S(), e = s.pub.ed ? CEP.viewEd(s.pub.ed) : null, f = s.rs.failures, t = s.trial;
    var h = '<h1 class="sx-h2">Try before you decide</h1>';
    if (!e) return CEP.page(h + '<p class="sx-sub">Choose an option first so we can show the right trial.</p><a class="sf-cta sf-cta--primary sf-cta--medium" href="#/recommend">See options</a>', { rail: true, crumbs: CEP.crumbs(STEPS, 3) });
    var tr = trialFor(e.id), ind = FX.industries.filter(function (i) { return i.id === s.ctx.industry; })[0] || null;
    var ucs = useCasesFor(ind ? ind.id : "other");
    var uc = t.useCase ? ucs.filter(function (u) { return u.id === t.useCase; })[0] : null;

    if (t.state && uc) { // active trial journey
      h += '<p class="sx-sub">' + esc(tr.name) + " · use case: " + esc(uc.name) + "</p>";
      if (t.state === "handoff") h += CEP.note("", "<strong>Your " + esc(tr.product) + " trial opened in a new tab on salesforce.com.</strong> That’s the real trial signup. When your trial org is ready, come back here for the first steps. Your estimate is saved. <div><button class=\"sf-cta sf-cta--secondary sf-cta--medium\" data-act=\"trialBack\">I’m in my trial — show first steps</button></div>");
      if (t.state === "ready" || t.state === "done") {
        h += '<div class="sx-cb"><div class="cep-row-between"><h2 class="sx-h4" style="margin:0">' + esc(uc.name) + "</h2>" + CEP.status("live") + '</div><p class="sx-mod__d">Goal: ' + esc(uc.outcome) + ". Do these in your trial org and tick them off here.</p><ol class=\"cep-tasks\">" + uc.steps.map(function (x, i) {
          var done = t.tasks.indexOf(i) >= 0;
          return '<li class="' + (done ? "is-done" : "") + '"><label class="sx-chk"><input type="checkbox" data-in="task" data-i="' + i + '"' + (done ? " checked" : "") + " /> " + esc(x) + "</label></li>";
        }).join("") + "</ol>";
        if (t.state === "done") h += '<div class="sx-ok"><strong>Nice work.</strong> You’ve seen the first result for “' + esc(uc.outcome.toLowerCase()) + "”. Your trial keeps running for the rest of its 30 days.</div>";
        h += '<p class="sx-fine">The trial is real; the guided steps run on this page.</p></div>';
      }
      h += '<p class="sx-fine"><button class="sx-link" data-act="trialEnd">Pick a different use case</button></p>' + stepNav("#/next", "Back to next steps", null, null);
      return CEP.page(h, { rail: true, crumbs: CEP.crumbs(STEPS, 3) });
    }

    h += '<p class="sx-sub">Start a real 30-day trial of ' + esc(tr.product) + " on salesforce.com. Pick a use case for your industry and we’ll guide your first steps.</p>";
    var blocked = null;
    if (f.trialUnavailable) blocked = "The " + esc(tr.product) + " trial isn’t available right now. A specialist can set up a guided trial for you. Your estimate is kept.";
    if (f.trialExpired) blocked = "You’ve already used a " + esc(tr.product) + " trial with this email. A specialist can extend it or set up a new one. Your estimate is kept.";
    if (blocked) h += CEP.note("w", "<strong>Trial unavailable.</strong> " + blocked + ' <div><a class="sf-cta sf-cta--primary sf-cta--medium" href="#/handoff" data-act="next" data-v="sales" data-allow-disabled>Talk to Sales</a></div>');

    // trial details (R13)
    h += '<div class="cep-trial"><div class="cep-row-between"><h2 class="sx-h3" style="margin:0">' + esc(tr.name) + "</h2>" + CEP.status("live") + "</div>" +
      (tr.pageName ? '<p class="sx-fine">Opens the salesforce.com page “' + esc(tr.pageName) + "”.</p>" : "") +
      '<ul class="cep-kv cep-kv--2"><li><span>Length</span>' + esc(tr.duration) + "</li><li><span>Users</span>" + esc(tr.users) + "</li><li><span>What’s included</span>" + esc(tr.includes) + "</li><li><span>Sign-up</span>" + esc(tr.card) + "</li><li><span>Your data</span>" + esc(tr.data) + "</li><li><span>When it ends</span>" + esc(tr.ends) + ". Nothing is charged.</li><li><span>Afterwards</span>" + esc(tr.after) + "</li><li><span>Help</span>" + esc(tr.support) + "</li></ul>" +
      (tr.maxNote ? CEP.note("w", "There’s no public trial for Max. This opens the Advanced trial; ask Sales to see Max-only features.") : "") + "</div>";
    var salesOnly = e.id === "core" || e.id === "adv" || e.id === "max";
    var wantsService = salesOnly && (s.pub.accepted.svc !== undefined || s.ctx.goals.indexOf("g_service") >= 0);
    if (wantsService) h += CEP.note("", "<strong>Also try Service Cloud.</strong> Your plan includes customer service, which is a separate 30-day trial. <a href=\"" + FX.links.serviceTrial + "\" target=\"_blank\" rel=\"noopener noreferrer\" data-act=\"svcTrial\" data-allow-disabled>Open Service Cloud trial " + CEP.ic.ext + "</a>");
    if (ind && ind.industryTrial) h += CEP.note("", "<strong>" + esc(ind.industryTrial) + " trial org.</strong> Salesforce also offers a 30-day " + esc(ind.industryTrial) + " trial on its free-trials page (Industry-Based Trials tab). <a href=\"" + FX.links.industryTrials + "\" target=\"_blank\" rel=\"noopener noreferrer\">See industry trials " + CEP.ic.ext + "</a>");

    // industry use cases
    h += '<h2 class="sx-h3 sx-mt">Start with a use case' + (ind && ind.id !== "other" ? " for " + esc(ind.name) : "") + "</h2>";
    if (!ind || ind.id === "other") h += '<p class="sx-sub">' + (ind ? "" : "Tell us your industry to see use cases for it. ") + '<label class="sx-vh" for="tryind">Industry</label><select id="tryind" data-in="tryInd" style="max-width:320px"><option value="">Choose industry…</option>' + FX.industries.map(function (i) { return '<option value="' + i.id + '"' + (s.ctx.industry === i.id ? " selected" : "") + ">" + esc(i.name) + "</option>"; }).join("") + "</select></p>";
    h += '<div class="cep-try">' + ucs.map(function (u) {
      var score = function (x) { return x.goals.filter(function (g) { return s.ctx.goals.indexOf(g) >= 0; }).length; };
      var match = score(u) > 0, best = match && ucs.filter(function (x) { return score(x) > score(u); }).length === 0 && ucs.filter(function (x) { return score(x) === score(u); })[0] === u;
      return '<article class="cep-tryc' + (best ? " is-primary" : "") + '">' + (best ? '<span class="cep-common">Best match for your goals</span>' : match ? '<span class="cep-common">Matches your goals</span>' : "") + '<h3 class="sx-h4">' + esc(u.name) + '</h3><p class="sx-mod__d">' + esc(u.outcome) + '</p><details class="sx-det"><summary>First steps</summary><ol class="cep-steps">' + u.steps.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol></details>" +
        '<button class="sf-cta sf-cta--' + (best ? "primary" : "secondary") + ' sf-cta--medium" data-act="startTrial" data-uc="' + u.id + '"' + (blocked ? ' aria-disabled="true"' : "") + ">Start this trial</button></article>";
    }).join("") + "</div>";
    h += '<div class="cep-custom"><div><h3 class="sx-h4" style="margin:0">Have your own use case?</h3><p class="sx-mod__d">A specialist can set up a trial around your process and data needs.</p></div><a class="sf-cta sf-cta--secondary sf-cta--medium" href="#/handoff" data-act="next" data-v="sales" data-allow-disabled>Talk to Sales</a></div>';
    h += '<p class="sx-fine">Trials are real salesforce.com trials. Use-case starters guide your first steps on this page.</p>';
    h += stepNav("#/next", "Back to next steps", null, null);
    return CEP.page(h, { rail: true, crumbs: CEP.crumbs(STEPS, 3) });
  };
  A.startTrial = function (el) {
    var s = S(), uc = el.getAttribute("data-uc"), tr = trialFor(s.pub.ed);
    if (!s.me.signedIn) { CEP.requireAccount("trial"); return; }
    s.trial.kind = "live"; s.trial.useCase = uc; s.trial.tasks = []; s.trial.state = "handoff";
    CEP.track("trial_started_mock", { edition: s.pub.ed, useCase: uc, industry: s.ctx.industry });
    try { window.open(FX.links[tr.link], "_blank", "noopener,noreferrer"); } catch (e) { /* */ }
    CEP.save(); CEP.render();
  };
  A.svcTrial = function (el) { CEP.track("trial_started_mock", { product: "service" }); try { window.open(el.getAttribute("href"), "_blank", "noopener,noreferrer"); } catch (e) { /* */ } };
  I.tryInd = function (el) { S().ctx.industry = el.value || null; CEP.track("context_changed", { field: "industry", value: el.value, via: "try" }); CEP.save(); CEP.render(); };
  A.trialBack = function () { S().trial.state = "ready"; CEP.save(); CEP.render(); };
  A.trialEnd = function () { var t = S().trial; t.state = null; t.kind = null; t.useCase = null; t.tasks = []; CEP.save(); CEP.render(); };
  I.task = function (el) {
    var t = S().trial, i = +el.getAttribute("data-i"), p = t.tasks.indexOf(i);
    if (el.checked && p < 0) t.tasks.push(i); if (!el.checked && p >= 0) t.tasks.splice(p, 1);
    if (t.tasks.length === 3) { t.state = "done"; CEP.track("trial_task_completed_mock", { useCase: t.useCase }); }
    else if (t.state === "done") t.state = "ready";
    CEP.save(); CEP.render();
  };

  /* ═════════ F8 SALES HANDOFF ═════════ */
  R["/handoff"] = function () {
    var s = S(), hd = s.hand, est = CEP.est();
    var back = s.pub.lastRoute || "#/estimate";
    var h = '<h1 class="sx-h2">Talk to Sales</h1><p class="sx-sub">Here is exactly what we would share with a Salesforce specialist. Untick anything you don’t want to share.</p>';
    if (hd.sent) {
      h += '<div class="sx-ok" role="status"><strong>Request ready.</strong> A specialist will contact ' + esc(hd.email) + ".</div>";
      h += '<div class="sx-btnrow sx-mt"><a class="sf-cta sf-cta--primary sf-cta--medium" href="' + back + '">Return to where I was</a><button class="sf-cta sf-cta--secondary sf-cta--medium" data-act="handReset">Edit request</button></div>';
      return CEP.page(h, { rail: true });
    }
    if (hd.declined) h += CEP.note("", "No problem — nothing will be shared. You can <button class=\"sx-link\" data-act=\"downloadSummary\">download</button> or <button class=\"sx-link\" data-act=\"copySummary\">copy</button> your summary instead, or <a href=\"" + back + "\">go back</a>.");
    var groups = [
      ["context", "Business context", [labelOf("industry"), labelOf("cloud"), labelOf("size"), labelOf("region")].filter(Boolean).join(" · ") || "None given"],
      ["goals", "Goals", s.ctx.goals.map(function (g) { return E.goal(g).name; }).join(", ") || "None selected"],
      ["products", "Selected products and quantities", est ? est.lines.map(function (l) { return l.label + (l.qty ? " × " + E.num(l.qty) + " " + (l.unitLabel || "").replace(/^× /, "") : ""); }).join(", ") : "None"],
      ["estimate", "Estimate and price status", CEP.isEnt() ? "No estimate shown. You’re asking for tailored pricing (1,000+ employees)." : est ? (est.priceable ? E.money(est.monthly) + "/mo (" + E.money(est.knownAnnual) + "/yr)" : "Not priced") + (est.partial ? " (partial)" : "") + " · illustrative list prices" : "No estimate"],
      ["assumptions", "Assumptions", est ? "Seats, usage input, billing, buying model" : "—"]
    ];
    h += '<div class="sx-share"><h2 class="sx-h4" style="margin-top:4px">What would be shared</h2><ul class="cep-sharelist">' + groups.map(function (g) {
      return '<li><label class="sx-chk"><input type="checkbox" data-in="handInc" data-k="' + g[0] + '"' + (hd.include[g[0]] ? " checked" : "") + " /> <strong>" + esc(g[1]) + '</strong></label><span class="sx-mod__d">' + esc(g[2]) + "</span></li>";
    }).join("") + '<li><span class="sx-mod__d">Also shared: the next step you chose (' + esc(s.pub.next || "talk to sales") + ") and your contact details below.</span></li></ul></div>";
    h += '<div class="sx-form"><div class="sx-grid2">' + field("hname", "Full name", hd.name, "text", hd.err && !hd.name, true) + field("hemail", "Work email", hd.email, "email", hd.err && !/.+@.+\..+/.test(hd.email), true) + "</div><div class=\"sx-grid2\">" + field("hcompany", "Company", hd.company, "text", false, false) + field("hphone", "Phone", hd.phone, "tel", hd.err && !(hd.phone && /\d/.test(hd.phone)), true) + "</div>" +
      '<label class="sx-chk"><input type="checkbox" id="hconsent" data-in="handConsent"' + (hd.consent ? " checked" : "") + " /> I agree to share the items above with Salesforce so a specialist can contact me.</label>" +       (hd.err && !hd.consent ? '<p class="sx-err">Tick the consent box to continue.</p>' : "") + "</div>";
    h += '<div class="sx-foot"><a class="sf-cta-back" href="' + back + '">Back</a><span class="sx-foot__n"></span><div class="sx-btnrow"><button class="sf-cta sf-cta--primary sf-cta--medium" data-act="handSend">Contact sales</button></div></div>';
    return CEP.page(h, { rail: true });
  };
  function labelOf(k) {
    var c = S().ctx;
    if (k === "industry" && c.industry) {
      var rec = FX.industries.filter(function (i) { return i.id === c.industry; })[0];
      return rec ? rec.name : null;
    }
    if (k === "cloud") return CEP.cloudLabel(c.cloud);
    if (k === "size" && c.size) return E.size(c.size).range;
    if (k === "region" && c.region) return E.region(c.region).name;
    return null;
  }
  function field(id, label, val, type, bad, req) {
    var err = id === "hemail" ? "Enter a valid work email." : (id === "hphone" ? "Enter a phone number." : "Enter your name.");
    var star = req ? ' <abbr class="cep-req" title="Required">*</abbr>' : "";
    return '<div><label class="sx-lbl" for="' + id + '">' + esc(label) + star + '</label><input id="' + id + '" type="' + type + '" value="' + esc(val) + '" data-in="hand" data-live="1" data-k="' + id.slice(1) + '"' + (req ? ' aria-required="true"' : "") + (bad ? ' aria-invalid="true" aria-describedby="' + id + '-e"' : "") + " />" + (bad ? '<p class="sx-err" id="' + id + '-e">' + err + "</p>" : "") + "</div>";
  }
  I.hand = function (el) { S().hand[el.getAttribute("data-k")] = el.value; CEP.save(); };
  I.handInc = function (el) { S().hand.include[el.getAttribute("data-k")] = el.checked; CEP.save(); };
  I.handConsent = function (el) { S().hand.consent = el.checked; CEP.save(); };
  A.handDecline = function () { S().hand.declined = true; S().hand.consent = false; CEP.track("sales_handoff_mock", { consent: false }); CEP.save(); CEP.render(); };
  A.handSend = function () {
    var hd = S().hand;
    ["name", "email", "company", "phone"].forEach(function (k) { var el = document.getElementById("h" + k); if (el) hd[k] = el.value; });
    var ok = hd.name && /.+@.+\..+/.test(hd.email) && hd.phone && /\d/.test(hd.phone) && hd.consent;
    if (!ok) { hd.err = true; CEP.save(); CEP.render(); var bad = document.querySelector('[aria-invalid="true"], #hconsent'); if (bad) bad.focus(); return; }
    hd.err = false; hd.sent = true; hd.declined = false;
    CEP.track("sales_handoff_mock", { consent: true, shared: Object.keys(hd.include).filter(function (k) { return hd.include[k]; }) });
    CEP.save(); CEP.render();
  };
  A.handReset = function () { S().hand.sent = false; CEP.save(); CEP.render(); };
  A.copySummary = function () { CEP.toast(CEP.copy(CEP.summaryText()) ? "Summary copied" : "Couldn’t copy — try Download"); };

  /* ── Save dropdown (v1/v2 share-menu pattern) + confirmation ── */
  var saveMenuOpen = false;
  function saveMenuEls() {
    return { btn: document.getElementById("cep-save-cta"), menu: document.getElementById("cep-save-menu") };
  }
  function closeSaveMenu() {
    var els = saveMenuEls();
    saveMenuOpen = false;
    if (els.btn) els.btn.setAttribute("aria-expanded", "false");
    if (els.menu) els.menu.hidden = true;
  }
  A.openSaveMenu = function () {
    var els = saveMenuEls();
    if (!els.btn || !els.menu) return;
    saveMenuOpen = true;
    els.btn.setAttribute("aria-expanded", "true");
    els.menu.hidden = false;
    var first = els.menu.querySelector("[role='menuitem']");
    if (first) first.focus();
  };
  A.toggleSaveMenu = function () {
    if (!S().me.signedIn) { CEP.requireAccount("saveMenu"); return; }
    var els = saveMenuEls();
    if (!els.menu || !els.menu.hidden) { closeSaveMenu(); if (els.btn) els.btn.focus(); }
    else A.openSaveMenu();
  };
  A.closeShareConfirm = function () {
    var el = document.getElementById("share-confirm");
    if (el) { el.hidden = true; el.innerHTML = ""; }
    document.body.classList.remove("share-confirm-open");
  };
  A.closeShareGo = function (el) {
    A.closeShareConfirm();
    location.hash = el.getAttribute("href");
  };
  A.showShareConfirm = function (kind) {
    closeSaveMenu();
    var el = document.getElementById("share-confirm");
    if (!el) {
      el = document.createElement("div");
      el.id = "share-confirm";
      el.className = "share-confirm";
      el.hidden = true;
      document.body.appendChild(el);
    }
    var title, body, lead;
    lead = '<div class="share-confirm__success" aria-hidden="true"><i class="icon icon--check"></i></div>';
    if (kind === "download") {
      title = "Summary downloaded";
      body = "<p class='share-confirm__msg'>Your estimate summary is ready.</p>";
    } else if (kind === "compare") {
      title = "Ready to compare";
      body = "<p class='share-confirm__msg'>Open your saved estimates side by side.</p>" +
        "<a class='sf-cta sf-cta--primary sf-cta--medium' href='#/compare' data-act='closeShareGo'>Compare saved</a>";
    } else {
      title = "Estimate saved";
      body = "<p class='share-confirm__msg'>Your estimate has been saved to your profile.</p>";
    }
    el.innerHTML = "<div class='share-confirm__scrim' data-act='closeShareConfirm'></div>" +
      "<div class='share-confirm__card' role='dialog' aria-modal='true' aria-labelledby='share-confirm-title'>" +
      "<button type='button' class='share-confirm__close' data-act='closeShareConfirm' aria-label='Close'><i class='icon icon--close' aria-hidden='true'></i></button>" +
      lead + "<h2 class='share-confirm__title' id='share-confirm-title'>" + title + "</h2>" + body + "</div>";
    el.hidden = false;
    document.body.classList.add("share-confirm-open");
    var focusEl = el.querySelector(".share-confirm__close");
    if (focusEl) focusEl.focus();
    if (typeof playConfetti === "function") playConfetti();
  };
  document.addEventListener("click", function (e) {
    if (!saveMenuOpen) return;
    if (e.target.closest && e.target.closest(".cep-share-wrap")) return;
    closeSaveMenu();
  });
  document.addEventListener("keydown", function (e) {
    var confirm = document.getElementById("share-confirm");
    if (e.key === "Escape" && confirm && !confirm.hidden) {
      e.preventDefault(); A.closeShareConfirm(); return;
    }
    var menu = document.getElementById("cep-save-menu");
    if (!menu || menu.hidden) {
      if (e.key === "Escape" && saveMenuOpen) {
        e.preventDefault(); closeSaveMenu();
        var b = document.getElementById("cep-save-cta"); if (b) b.focus();
      }
      return;
    }
    var items = [].slice.call(menu.querySelectorAll("[role='menuitem']"));
    if (!items.length) return;
    var i = items.indexOf(document.activeElement);
    if (e.key === "Escape") {
      e.preventDefault(); closeSaveMenu();
      var btn = document.getElementById("cep-save-cta"); if (btn) btn.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault(); items[(i < 0 ? 0 : (i + 1) % items.length)].focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault(); items[(i < 0 ? items.length - 1 : (i - 1 + items.length) % items.length)].focus();
    } else if (e.key === "Home") {
      e.preventDefault(); items[0].focus();
    } else if (e.key === "End") {
      e.preventDefault(); items[items.length - 1].focus();
    } else if (e.key === "Tab") {
      closeSaveMenu();
    }
  });
})();
