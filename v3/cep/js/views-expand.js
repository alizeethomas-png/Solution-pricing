/* ══════════════════════════════════════════════════════════════════
   views-expand.js — Entry B: existing customer "Expand my Salesforce" (v3).
   One order page: add seats, top up Flex Credits, or both at once.
     Sign-in is a Trailblazer modal (same as the prospect gate), not a step.
     #/account          order builder (after simulated sign-in)
     #/account/seats    same page, scrolled to "Add seats"
     #/account/credits  same page, scrolled to "Top up Flex Credits"
     #/account/review   combined review
     #/account/done     confirmation (cart resets when you leave)
   All account data is SYNTHETIC (fixtures.account).
   ══════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  var CEP = window.CEP, FX = CEP.FX, E = CEP.E, esc = CEP.esc, S = function () { return CEP.S; };
  var R = CEP.routes, A = CEP.act, I = CEP.inp, AC = FX.account, CR = AC.credits;
  CEP.stepHandlers = CEP.stepHandlers || {};
  var ACCT_STEPS = [["Build order", "#/account"], ["Review", null], ["Confirmation", null]];

  function cart() {
    var a = S().acct;
    if (!a.cart) a.cart = newCart();
    return a.cart;
  }
  function newCart() { return { seats: {}, effective: FX.meta.today, packs: 0, packsTouched: false, model: "prepurchase", estimate: "", horizon: "term", calcOpened: false, calcDown: false, step: "edit", order: null, submitting: false, error: false, requestSent: false, ackRate: null, started: {} }; }
  function quote() {
    var s = S(), c = cart();
    return E.cartQuote({ role: s.acct.role, seats: c.seats, effective: c.effective, packs: c.packs, model: c.model,
      estimateAnnual: +String(c.estimate).replace(/[^0-9]/g, "") || null, horizon: c.horizon, failures: s.rs.failures,
      rateOverride: c.ackRate ? { sales_adv: c.ackRate } : null });
  }
  function who() { var a = S().acct; return a.role && AC.users[a.role] ? AC.users[a.role] : null; }
  function needSignin() { var a = S().acct; return !a.signedIn || !who(); }
  function contractLink() {
    return '<button type="button" class="cep-contract" data-act="openContract">' + esc(AC.contract) + "</button>";
  }
  function acctBar() {
    var u = who() || AC.users.buyer;
    var role = '<span class="cep-acctbar__role">' + (u.role === "buyer" ? CEP.ic.check : "") + "<span>" + esc(u.roleLabel) + "</span></span>";
    return '<div class="cep-acctbar"><strong>Hi ' + esc(u.name) + ",</strong><strong>" + esc(AC.name) + '</strong><span class="sx-mod__d">' + role + " · Contract " + contractLink() + "</span></div>";
  }
  function recentOrder() {
    var c = cart(), o = (c.order && c.order.adds && c.order.adds.length) ? c.order : (S().acct.lastOrder || null);
    if (!o || !o.adds || !o.adds.length) return null;
    return o;
  }
  function orderAdds(q) {
    var adds = [];
    q.seatLines.forEach(function (l) {
      adds.push("+" + l.qty + " " + l.lic.name + " " + (l.qty === 1 ? "seat" : "seats"));
    });
    if (q.packs) adds.push("+" + E.credits(q.plan.buyCredits) + " Flex Credits");
    return adds;
  }
  A.openContract = function () {
    var pos = E.creditPosition(S().rs.failures);
    var recent = recentOrder();
    var h = '<ul class="cep-kv">' +
      trItem("Contract", esc(AC.contract)) +
      trItem("Status", "Active") +
      trItem("Term start", E.fmtDate(AC.termStart)) +
      trItem("Expires", E.fmtDate(AC.termEnd)) +
      "</ul>";
    h += '<div class="sx-tblw cep-contract-tbl"><table class="sx-tbl"><caption class="sx-vh">Products on this contract</caption><thead><tr><th scope="col">Product</th><th scope="col">Quantity</th></tr></thead><tbody>';
    AC.licenses.forEach(function (l) {
      h += "<tr><th scope=\"row\">" + esc(l.name) + "</th><td>" + l.qty + " seats</td></tr>";
    });
    h += "<tr><th scope=\"row\">Flex Credits</th><td>" + (pos.known ? E.credits(pos.available) + " available" : "Balance unavailable") + "</td></tr>";
    h += "</tbody></table></div>";
    if (recent) {
      h += '<div class="cep-added"><h3 class="sx-h4">Added in your recent order</h3><ul>' +
        recent.adds.map(function (line) {
          return "<li><strong>" + esc(line) + "</strong><span>Effective " + E.fmtDate(recent.effective || FX.meta.today) + "</span></li>";
        }).join("") + "</ul></div>";
    }
    h += '<div class="sx-btnrow"><button type="button" class="sf-cta sf-cta--primary sf-cta--medium" data-act="closeModal">Close</button></div>';
    CEP.modal("Contract summary", h);
  };
  function trItem(k, v) { return "<li><span>" + k + "</span>" + v + "</li>"; }
  /* "List $395/user/mo · Your rate $375/user/mo" — the negotiated discount is visible (Leah, Nov 16) */
  function rateLine(l, rate) { var r = rate || l.rate; return (l.listRate ? '<span class="cep-list">List ' + CEP.pu(l.listRate, "user/mo") + "</span> · " : "") + '<strong class="cep-yours">Your rate ' + CEP.pu(r, "user/mo") + "</strong>"; }
  function periodWords() { return CEP.isMo() ? "month" : "year"; }
  function perUserRate(rate) {
    if (rate == null) return "";
    return E.money(CEP.uv(rate, false)) + " per user per " + periodWords();
  }
  function yoursLine(l) {
    if (l.included) return "";
    var val = l.rate != null ? perUserRate(l.rate) : "";
    if (!val) return "";
    return '<p class="cep-rate">Your rate <span>' + esc(val) + "</span></p>";
  }
  function licensePrice(l, qty) {
    if (l.included) return '<div class="cep-addon-p"><strong>Included</strong></div>';
    if (l.rate == null) return "";
    var n = qty || 0;
    var unit = CEP.uv(l.rate, false);
    var fig = E.money(n > 0 ? unit * n : unit);
    var lab = n > 0 ? ("per " + periodWords()) : ("per user per " + periodWords());
    return '<div class="cep-addon-p"><strong>' + fig + "</strong><span>" + lab + "</span></div>";
  }
  function specialistBtn() {
    return '<div class="sx-mod__a"><button type="button" class="sf-cta sf-cta--primary sf-cta--small" data-act="acctTeam" data-k="seats" data-code="contract">Contact specialist</button></div>';
  }
  function creditPrice(packs) {
    if (!packs) return '<div class="cep-addon-p cep-addon-p--empty"><strong>—</strong><span>per ' + periodWords() + "</span></div>";
    return '<div class="cep-addon-p"><strong>' + E.money(CEP.uv(packs * CR.packPrice, false)) + "</strong><span>per " + periodWords() + "</span></div>";
  }
  /* Proration made visible: the amount due now covers only the days left in the term, not a month. */
  function monthsLeft(l) { return (Math.round(l.remDays / l.termDays * 12 * 10) / 10).toFixed(1); }
  function prorateWhy(l) { return "for the " + l.remDays + " days (about " + monthsLeft(l) + " months) left, at " + E.money(l.rate) + "/user/mo"; }
  function seatWord(n) { return n + (n === 1 ? " seat" : " seats"); }
  function tr(a, b) { return '<tr><th scope="row">' + a + "</th><td>" + b + "</td></tr>"; }
  function orderTable(q, opts) {
    opts = opts || {};
    var totalLabel = opts.totalLabel || "Due on your next invoice";
    var h = '<div class="sx-tblw cep-rev-tbl"><table class="sx-tbl sx-tbl--est"><caption class="sx-vh">Order lines</caption><thead><tr><th scope="col">Items</th><th scope="col">Details</th><th scope="col">Due now</th></tr></thead><tbody>';
    q.seatLines.forEach(function (l) {
      var seatTip = "From " + l.lic.qty + " to " + l.newTotal + " seats";
      var list = l.lic.listRate ? '<p class="cep-rev-list">List ' + CEP.pu(l.lic.listRate, "user/mo") + "</p>" : "";
      var rest = "from " + E.fmtDate(l.effective) + ". " + l.qty + " × " + E.money(l.rate) + "/mo × 12 × " + l.remDays + "/" + l.termDays + " days. Ongoing at today’s rate: " + CEP.pt(l.annualRun) + ". Renewal pricing is set when you renew.";
      h += '<tr><th scope="row"><span class="cep-rev-name">' + esc(l.lic.name) + '</span><span class="cep-rev-qty">+' + seatWord(l.qty) + CEP.infoTip("seat change", seatTip) + "</span></th>" +
        '<td class="cep-rev-det"><p class="cep-rev-rate">Your rate ' + CEP.pu(l.rate, "user/mo") + "</p>" + list + CEP.infoTip("line details", rest) + "</td>" +
        "<td>" + E.money(l.prorated) + "</td></tr>";
    });
    if (q.packs) {
      var credRest = "Balance after top-up: " + E.credits(q.plan.newAvailable) + ".";
      h += '<tr><th scope="row"><span class="cep-rev-name">Flex Credits</span><span class="cep-rev-qty">' + E.credits(q.plan.buyCredits) + " (" + q.packs + " × 100K)</span></th>" +
        '<td class="cep-rev-det"><p class="cep-rev-rate">Pre-purchase, valid to ' + E.fmtDate(CR.expiry) + "</p>" + CEP.infoTip("credit details", credRest) + "</td>" +
        "<td>" + E.money(q.creditsDue) + "</td></tr>";
    }
    h += '<tr class="is-total"><th scope="row">' + esc(totalLabel) + '</th><td>One-time · excludes taxes</td><td><span class="cep-rev-total">' + E.money(q.dueNow) + "</span></td></tr></tbody></table></div>";
    return h;
  }

  /* ═════════ SIGN-IN (modal, not a page) ═════════ */
  I.lgU = function (el) { S().acct.email = el.value; CEP.save(); };
  A.signIn = function () {
    var s = S(), v = CEP.tbidEmailValue();
    s.acct.email = v;
    if (!v) { s.acct.signinErr = "Enter a business email."; CEP.save(); CEP.drawCustomerGate("Enter a business email."); return; }
    if (s.rs.failures.signinFail) { s.rs.failures.signinFail = false; s.acct.signinErr = "We couldn’t sign you in. Check your details and try again."; CEP.track("login_state_selected", { role: "failed" }); CEP.save(); CEP.drawCustomerGate(s.acct.signinErr); return; }
    s.acct.signinErr = null; s.acct.role = s.rs.signinRole || "buyer"; s.acct.signedIn = true;
    CEP.track("login_state_selected", { role: s.acct.role }); CEP.save(); CEP.closeModal(); CEP.go("#/account");
  };

  A.signOut = function () { var s = S(); s.acct.signedIn = false; s.acct.role = null; CEP.save(); CEP.go("#/audience"); };
  A.refreshAcct = function () { S().rs.failures.stale = false; CEP.save(); CEP.toast("Account data refreshed"); CEP.render(); };

  /* ═════════ ORDER BUILDER ═════════ */
  function builder(focus) {
    if (needSignin()) {
      CEP.afterRender = function () { CEP.drawCustomerGate(); };
      return (CEP.routes["/audience"] || function () { return ""; })();
    }
    var s = S(), a = s.acct, c = cart(), f = s.rs.failures;
    if (c.step === "done") { // leaving the confirmation starts a fresh order
      a.lastOrder = c.order ? { id: c.order.id, at: c.order.at, adds: c.order.adds || [], effective: c.order.effective } : a.lastOrder;
      a.cart = newCart(); c = a.cart; CEP.save();
    }
    if (c.step === "review") c.step = "edit";
    if (!c.effective || c.effective < FX.meta.today) c.effective = FX.meta.today; // a start date never sits in the past
    var q = quote(), pos = E.creditPosition(f), days = E.daysInclusive(FX.meta.today, AC.termEnd);
    CEP.track("footprint_viewed", { role: a.role });
    var h = acctBar() + CEP.crumbs(ACCT_STEPS, 0);
    if (a.lastOrder && q.empty) h += CEP.note("ok", "Your order " + esc(a.lastOrder.id) + " was placed. You can start another one below.");
    if (f.stale) h += CEP.note("w", "<strong>Your account data may be out of date</strong> (last synced 3 days ago). Ordering is paused until you refresh. <button class=\"sx-link\" data-act=\"refreshAcct\">Refresh account data</button>");
    if (a.role === "admin") h += CEP.note("", "<strong>You can prepare this order but not place it.</strong> " + esc(AC.users.buyer.name) + " is the authorized buyer. When you’re ready, send it to them for approval.");
    h += '<h1 class="sx-h2">Expand your Salesforce</h1>';
    h += '<p class="sx-sub">Add seats, top up Flex Credits, or both in one order. Contract ' + contractLink() + " runs to " + E.fmtDate(AC.termEnd) + " (" + days + " days left).</p>";
    var startTip = "Prorated from this date, to " + E.fmtDate(AC.termEnd) + ". Renewal pricing is set when you renew.";
    h += '<div class="cep-startdate">' +
      '<div class="cep-startdate__row"><div class="cep-inline"><label class="sx-lbl" for="seff">Seats start on</label>' + CEP.infoTip("Seats start on", startTip) + "</div>" +
      '<input id="seff" type="date" min="' + FX.meta.today + '" max="' + AC.termEnd + '" value="' + c.effective + '" data-in="seff" /></div>' +
      '<p class="cep-startdate__prorate">Prorated to ' + E.fmtDate(AC.termEnd) + "</p></div>";

    var main = seatsSection(q) + creditsSection(q, pos) + newProductBlock();
    var summary = summaryCard(q);
    h += '<div class="sx-grid cep-xgrid"><div class="cep-xmain">' + main + '<div class="cep-mob-only" id="mob-order">' + summary.replace(/id="pt-[^"]*"/g, "") + "</div></div><div class=\"sx-side\">" + summary + "</div></div>";
    var bar = q.empty ? "" : '<div class="sx-bar"><a class="sx-bar__btn" href="#/account" data-act="toMobOrder"><span class="sx-bar__l"><strong>Your order</strong><small>' + (q.seatLines.length ? q.seatLines.reduce(function (t, l) { return t + l.qty; }, 0) + " seats" : "") + (q.seatLines.length && q.packs ? " + " : "") + (q.packs ? E.credits(q.plan.buyCredits) + " credits" : "") + '</small></span><span class="sx-bar__r"><strong>' + E.money(q.dueNow) + "</strong><small>due on next invoice</small></span></a></div>";
    h += '<div class="sx-foot"><a class="sf-cta-back" href="#/audience">Back</a><span class="sx-foot__n"></span></div>';
    if (focus) CEP.afterRender = function () { var el = document.getElementById(focus); if (el) { if (el.scrollIntoView) el.scrollIntoView({ block: "start" }); var hh = el.querySelector("h2"); if (hh) { hh.setAttribute("tabindex", "-1"); hh.focus({ preventScroll: true }); } } };
    return CEP.page(h, {}) + bar;
  }
  A.toMobOrder = function () { var el = document.getElementById("mob-order"); if (el && el.scrollIntoView) el.scrollIntoView({ block: "start" }); };
  R["/account"] = function () { return builder(null); };
  R["/account/seats"] = function () { return builder("seats"); };
  R["/account/credits"] = function () { return builder("credits"); };

  function seatsSection(q) {
    var c = cart();
    var h = '<section class="cep-xsec cep-xsec--flush" id="seats" aria-labelledby="seats-h"><div class="cep-xsec-head"><h2 class="sx-h3" id="seats-h" style="margin:0">Add seats to your products</h2>' +
      '<div class="cep-est-period">' + CEP.segPeriodToggle("pt-acct") + "</div></div>" +
      '<div class="cep-addons sx-mods">';
    AC.licenses.forEach(function (l) {
      var qty = c.seats[l.id] || 0;
      var extra = [];
      if (l.listRate) extra.push("List " + perUserRate(l.listRate));
      if (!l.eligible && l.reason) extra.push(esc(l.reason));
      var act;
      if (l.eligible) {
        act = '<div class="sx-mod__a">' + CEP.stepper("sq_" + l.id, qty, "seats to add", { hideUnit: true, min: 0, aria: "seats to add to " + l.name }) + "</div>";
      } else {
        act = specialistBtn();
      }
      h += '<div class="sx-mod' + (qty > 0 ? " is-on" : "") + '"><div class="sx-mod__t"><div class="cep-addon-h"><strong>' + esc(l.name) + "</strong></div>" +
        yoursLine(l) + '<p class="cep-inuse">' + l.used + " of " + l.qty + " seats in use</p>" +
        (extra.length ? '<span class="sx-mod__d">' + extra.join(". ") + "</span>" : "") + act + "</div>" + licensePrice(l, qty) + "</div>";
    });
    h += "</div>";
    h += blockNotes(q.blocks.filter(function (b) { return b.kind === "seats"; }));
    return h + "</section>";
  }
  AC.licenses.forEach(function (l) {
    if (!l.eligible) return;
    CEP.stepHandlers["sq_" + l.id] = function (d) { setSeats(l.id, (cart().seats[l.id] || 0) + d); };
    I["sq_" + l.id] = function (el) { setSeats(l.id, Math.floor(+el.value || 0)); CEP.save(); CEP.render(); };
  });
  function setSeats(lid, v) {
    var c = cart(); v = Math.max(0, v);
    if (v > 0 && !c.started.seats) { c.started.seats = true; CEP.track("expansion_action_selected", { type: "seat" }); }
    if (v) c.seats[lid] = v; else delete c.seats[lid];
    c.requestSent = false; CEP.track("seat_quantity_changed", { lic: lid, qty: v });
  }
  I.seff = function (el) { if (el.value) cart().effective = el.value; CEP.save(); CEP.render(); };

  function creditsSection(q, pos) {
    var c = cart(), p = q.plan;
    CEP.track("credit_balance_viewed", { known: pos.known });
    var h = '<section class="cep-xsec cep-xsec--flush cep-xsec--credits" id="credits" aria-labelledby="credits-h"><div class="cep-row-between"><h2 class="sx-h3" id="credits-h" style="margin:0">Top up Flex Credits</h2><span class="sx-tagline">One-time · valid to ' + E.fmtDate(CR.expiry) + "</span></div>";
    if (!pos.known) {
      h += CEP.note("w", "<strong>We can’t load your Digital Wallet balance right now.</strong> Without it we can’t check what you already have, so credit top-ups are paused. You can still add seats. <button class=\"sx-link\" data-act=\"acctTeam\" data-k=\"credits\" data-code=\"nowallet\">Ask your account team</button>");
    } else {
      h += '<div class="cep-meter" role="img" aria-label="' + E.credits(pos.used) + " of " + E.credits(pos.total) + ' credits used this term"><i style="width:' + Math.round(pos.usedPct * 100) + '%"></i></div>';
      h += '<div class="cep-kpis">' + kpi(E.credits(pos.available), "available now") + kpi(E.credits(pos.avgBurn) + "/mo", "average use, last 3 months") + kpi(E.fmtDate(pos.runout), "estimated run-out") + "</div>";
      h += '<p class="cep-shortfall" role="status">' + CEP.ic.warn + "<span><strong>" + E.credits(pos.shortfall) + "</strong> short before " + E.fmtDate(AC.termEnd) + "</span></p>";
      h += '<details class="sx-det cep-count-det"><summary>How we counted your credits</summary><ul><li>This term: ' + E.credits(pos.included) + " included + " + E.credits(pos.purchased) + " pre-purchased = " + E.credits(pos.total) + ".</li><li>" + esc(CR.includedNote) + "</li><li>Used " + E.credits(pos.used) + " through " + E.fmtDate(CR.usedThrough) + ". Monthly: " + CR.burn.map(function (b) { return b.m + " " + E.credits(b.v); }).join(", ") + ".</li></ul></details>";
    }
    // how many
    var sugg = p.suggestedPacks;
    var amounts = [1, 3, 5, 10];
    if (pos.known && sugg > 0 && amounts.indexOf(sugg) < 0) amounts.push(sugg);
    amounts.sort(function (a, b) { return a - b; });
    var packTip = "List " + E.money(CR.listPackPrice) + " · Your rate " + E.money(CR.packPrice) + " per 100K pack ($0.005 per credit). Unused credits expire on " + E.fmtDate(CR.expiry) + ".";
    h += '<div class="cep-need"><div class="cep-need__main"><h3 class="sx-h4">How many credits do you need?</h3>';
    h += '<div class="cep-tiles cep-picks" role="group" aria-label="Choose an amount">';
    amounts.forEach(function (n) { h += pick(n, !!(pos.known && sugg > 0 && n === sugg)); });
    h += "</div>";
    h += '<div class="sx-row cep-packrow"><div class="cep-inline"><label class="sx-lbl" for="packs">Or set packs of 100K</label>' + CEP.infoTip("packs of 100K", packTip) + CEP.stepper("packs", c.packs, "packs of 100K", { hideUnit: true, min: 0 }) + "</div></div></div>";
    h += '<div class="cep-need__price">' + creditPrice(c.packs) + "</div></div>";
    // optional calculator
    h += '<details class="sx-det cep-calc-det"' + (c.calcOpened ? " open" : "") + '><summary>Not sure how many credits you need?</summary><div class="cep-calc-cta"><p>Estimate with <a href="' + FX.links.flexCalculator + '" target="_blank" rel="noopener noreferrer" data-act="openCalc" data-allow-disabled>Flex Credit Pricing Calculator ' + CEP.ic.ext + '</a></p><p class="sx-fine">Opens salesforce.com in a new tab. It’s a public planning tool: it can’t see your balance or contract, and nothing comes back automatically. This page keeps your order.</p></div>';
    if (c.calcOpened) {
      h += '<div class="cep-return"><label class="sx-lbl" for="crest">Calculator’s annual estimate (credits per year)</label><div class="sx-row"><input id="crest" type="text" inputmode="numeric" value="' + esc(c.estimate) + '" data-in="crest" placeholder="e.g. 2,000,000" /><button class="sf-cta sf-cta--secondary sf-cta--medium" data-act="applyEst">Use this estimate</button></div>' +
        '<p class="sx-fine"><button class="sx-link" data-act="skipEst">I didn’t get an estimate</button> · <button class="sx-link" data-act="calcDown">The calculator didn’t load</button></p>' + (c.calcDown ? '<p class="sx-fine">No problem. We’ll use your recent usage instead.</p>' : "") + "</div>";
      if (pos.known && p.est) h += '<table class="sx-tbl cep-recon"><caption class="sx-vh">How the estimate compares with your balance</caption><tbody>' + tr("Calculator estimate", E.credits(p.est) + "/yr") + tr("Scaled to the " + pos.remMonths.toFixed(1) + " months left", E.credits(p.need)) + tr("Already available", "− " + E.credits(pos.available)) + '<tr class="is-total"><th scope="row">Still needed</th><td>' + E.credits(p.unmet) + (p.unmet > 0 ? " → " + p.suggestedPacks + " packs" : "") + "</td></tr></tbody></table>";
    }
    h += "</details>";
    h += '<details class="sx-det"><summary>Buying model: ' + esc(byId(FX.buyingModels, c.model).name) + '</summary><div class="sx-bill">' + FX.buyingModels.map(function (b) {
      var ok = CR.models[b.id] === true;
      return '<button class="sx-bm' + (c.model === b.id ? " is-on" : "") + (ok ? "" : " is-off") + '" data-act="crModel" data-id="' + b.id + '" aria-pressed="' + (c.model === b.id) + '"' + (ok ? "" : ' aria-disabled="true" data-allow-disabled') + "><strong>" + esc(b.name) + "</strong>" + esc(b.desc) + (ok ? "" : "<em>" + esc(CR.models[b.id]) + "</em>") + "</button>";
    }).join("") + "</div></details>";
    if (c.packs > 0) q.warns.forEach(function (w) { h += CEP.note("w", esc(w)); });
    h += blockNotes(q.blocks.filter(function (b) { return b.kind === "credits"; }));
    return h + "</section>";
  }
  function byId(l, id) { return l.filter(function (x) { return x.id === id; })[0] || l[0]; }
  function kpi(v, l) { return '<div class="cep-kpi"><strong>' + esc(v) + "</strong><span>" + esc(l) + "</span></div>"; }
  function pick(n, rec) {
    var on = cart().packs === n;
    var amt = E.credits(n * CR.packCredits);
    return '<button type="button" class="sx-opt' + (on ? " is-on" : "") + '" data-act="crPacks" data-n="' + n + '" aria-pressed="' + on + '" aria-label="' + esc(amt + " credits") + '">' +
      (rec ? '<span class="cep-badge">★ Recommended</span>' : "") +
      '<span class="sx-opt__n">' + amt + '</span><span class="sx-opt__s">credits</span></button>';
  }
  function newProductBlock() {
    return '<section class="sx-cb cep-xsec cep-newprod" aria-labelledby="newprod-h"><h2 class="sx-h3" id="newprod-h">Need a new product?</h2>' +
      '<p class="cep-newprod__lead">Looking for a new product? <a href="#/explore">Explore pricing</a></p>' +
      "<p class=\"cep-newprod__keep\">We’ll keep your order here while you explore new products.</p></section>";
  }
  function setPacks(n, how) {
    var c = cart(); n = Math.max(0, n);
    if (n > 0 && !c.started.credits) { c.started.credits = true; CEP.track("expansion_action_selected", { type: "credit" }); }
    c.packs = n; c.packsTouched = true; c.requestSent = false; CEP.track("topup_pack_selected", { packs: n, how: how });
  }
  CEP.stepHandlers.packs = function (d) { setPacks((cart().packs || 0) + d, "stepper"); };
  I.packs = function (el) { setPacks(Math.floor(+el.value || 0), "typed"); CEP.save(); CEP.render(); };
  A.crPacks = function (el) {
    var n = +el.getAttribute("data-n");
    if (cart().packs === n) n = 0;
    setPacks(n, "pick"); CEP.save(); CEP.render();
  };
  A.openCalc = function (el) {
    cart().calcOpened = true; CEP.track("flex_credit_calculator_clicked", {}); CEP.save();
    try { window.open(el.getAttribute("href"), "_blank", "noopener,noreferrer"); } catch (e) { /* */ }
    CEP.render();
  };
  I.crest = function (el) { cart().estimate = el.value; CEP.save(); };
  A.applyEst = function () { var el = document.getElementById("crest"); if (el) cart().estimate = el.value; var n = +String(cart().estimate).replace(/[^0-9]/g, ""); if (!n) { CEP.toast("Enter a number of credits, or skip"); return; } CEP.track("credit_estimate_entered", { value: n }); CEP.save(); CEP.render(); };
  A.skipEst = function () { cart().estimate = ""; CEP.track("credit_estimate_entered", { skipped: true }); CEP.save(); CEP.render(); };
  A.calcDown = function () { cart().calcDown = true; CEP.track("credit_estimate_entered", { calculator: "unavailable" }); CEP.save(); CEP.render(); };
  A.crModel = function (el) {
    var id = el.getAttribute("data-id"), r = CR.models[id];
    if (r !== true) { CEP.modal("Not available on your contract", "<p>" + esc(r) + "</p><p class=\"sx-sub\">Pre-purchase is available for self-service. No discount is implied by any model.</p><button class=\"sf-cta sf-cta--primary sf-cta--medium\" data-act=\"closeModal\">OK</button>"); return; }
    cart().model = id; CEP.save(); CEP.render();
  };

  /* ── blocks ─────────────────────────────────────────────────── */
  var TITLES = { unauthorized: "You can’t place this order.", contract: "This product can’t be changed here.", cap: "Over the self-service limit.", date: "Check the start date.", stale: "Account data out of date.", nowallet: "Balance unavailable.", type: "Incompatible credit type.", commit: "Commit drawdown rules unknown.", currency: "Currency mismatch.", horizon: "Beyond your current term.", model: "Buying model not available." };
  function blockNotes(blocks) {
    return blocks.map(function (b) {
      var route = b.code === "stale" ? '<button class="sx-link" data-act="refreshAcct">Refresh account data</button>' :
        (["date", "model"].indexOf(b.code) < 0 ? '<button class="sx-link" data-act="acctTeam" data-k="' + b.kind + '" data-code="' + b.code + '">Contact your account team</button>' : "");
      return CEP.note("e", "<strong>" + (TITLES[b.code] || "Blocked.") + "</strong> " + (b.item && b.kind === "seats" ? esc(b.item) + ": " : "") + esc(b.msg) + (b.alt ? " Alternative: " + esc(b.alt) + "." : "") + (route ? "<div>" + route + "</div>" : ""));
    }).join("");
  }
  A.acctTeam = function (el) {
    var k = el.getAttribute("data-k"), code = el.getAttribute("data-code");
    CEP.track("order_blocked_mock", { kind: k, reason: code, routed: "account_team" });
    CEP.modal("Contact your account team", "<p>We’d send your account team this request with your order attached:</p><ul class=\"cep-kv\"><li><span>Account</span>" + esc(AC.name) + "</li><li><span>Request</span>" + (k === "seats" ? "Add seats" : k === "credits" ? "Flex Credit top-up" : "Seats and credits") + "</li><li><span>Reason</span>" + esc(TITLES[code] || "Help with an order") + "</li></ul><p class=\"sx-sub\">Your order stays on this page.</p><button class=\"sf-cta sf-cta--primary sf-cta--medium\" data-act=\"closeModal\">Done</button>");
  };

  /* ── summary ─────────────────────────────────────────────────── */
  function summaryCard(q) {
    var s = S(), c = cart();
    var h = '<aside class="sx-cv cep-order" aria-label="Your order"><div class="sx-cv__head"><h2 class="sx-cv__title">Your order</h2>' + (!q.empty && !q.ok ? '<span class="sx-chip is-sub">Needs attention</span>' : "") + "</div>";
    if (q.empty) h += '<p class="sx-cv__empty">Nothing added yet. Add seats, Flex Credits, or both.</p><div class="sx-btnrow"><a class="sx-link" href="#/account/seats">Add seats</a><a class="sx-link" href="#/account/credits">Add credits</a></div>';
    else {
      h += '<ul class="sx-lines">';
      q.seatLines.forEach(function (l) { h += '<li class="sx-ln"><span class="sx-ln__t"><span class="sx-ln__n">' + esc(l.lic.name) + '</span><span class="sx-ln__s">+' + seatWord(l.qty) + " from " + E.fmtDate(l.effective) + " · " + prorateWhy(l) + '</span></span><span class="sx-amt">' + E.money(l.prorated) + "</span></li>"; });
      if (q.packs) h += '<li class="sx-ln"><span class="sx-ln__t"><span class="sx-ln__n">Flex Credits</span><span class="sx-ln__s">' + E.credits(q.plan.buyCredits) + " (" + q.packs + " × 100K)</span></span><span class=\"sx-amt\">" + E.money(q.creditsDue) + "</span></li>";
      h += "</ul>";
      h += '<div class="sx-cost"><div class="sx-cost__r"><span>Due on your next invoice</span><strong>' + E.money(q.dueNow) + '</strong></div><div class="sx-cost__n">One-time charges' + (q.seatLines.length ? ": seats prorated for the " + q.seatLines[0].remDays + " days (about " + monthsLeft(q.seatLines[0]) + " months) left in your term" : "") + (q.packs ? (q.seatLines.length ? ", plus credit packs" : ": credit packs") : "") + '. Excludes taxes.</div>' +
        (q.ongoingAnnual ? '<div class="sx-cost__r sx-cost__r--s" style="margin-top:8px"><span>Added ongoing cost at today’s rate</span><strong>' + CEP.p(q.ongoingAnnual) + "</strong></div>" : "") + "</div>";
      var n = q.blocks.length;
      if (n) h += '<p class="sx-gl__w" role="status">' + (q.blocks[0].code === "unauthorized" ? "Needs approval from " + esc(AC.users.buyer.name) + "." : "Fix " + n + " issue" + (n > 1 ? "s" : "") + " in your order to continue.") + "</p>";
      if (s.acct.role === "admin") {
        h += c.requestSent ? '<p class="cep-ok-inline">Sent to ' + esc(AC.users.buyer.name) + " for approval. Your order stays here.</p>" : "";
      }
    }
    if (s.acct.role === "admin") {
      if (!(c.requestSent || q.empty)) h += '<div class="sx-cv__act"><button type="button" class="sf-cta sf-cta--primary sf-cta--medium" data-act="requestApproval">Send to ' + esc(AC.users.buyer.name) + " for approval</button></div>";
    } else {
      h += '<div class="sx-cv__act"><button type="button" class="sf-cta sf-cta--primary sf-cta--medium" data-act="review"' + (q.ok ? "" : ' aria-disabled="true"') + ">Review order</button></div>";
    }
    CEP.track("topup_eligibility_checked", { ok: q.ok, blocks: q.blocks.map(function (b) { return b.code; }) });
    return h + "</aside>";
  }
  A.requestApproval = function () { cart().requestSent = true; CEP.track("order_blocked_mock", { kind: "combined", reason: "unauthorized", routed: "approval" }); CEP.save(); CEP.render(); };
  A.review = function () { cart().step = "review"; cart().error = false; CEP.track("order_reviewed_mock", { seats: Object.keys(cart().seats).length, packs: cart().packs }); CEP.save(); CEP.go("#/account/review"); };

  /* ═════════ REVIEW ═════════ */
  R["/account/review"] = function () {
    if (needSignin()) {
      CEP.afterRender = function () { CEP.drawCustomerGate(); };
      return (CEP.routes["/audience"] || function () { return ""; })();
    }
    var s = S(), c = cart(), f = s.rs.failures, q = quote();
    if (c.step === "done" && c.order) return R["/account/done"]();
    if (!q.ok) { c.step = "edit"; CEP.afterRender = function () { location.hash = "#/account"; }; return builder(null); }
    var changed = f.priceChanged && !c.ackRate && q.seatLines.some(function (l) { return l.lic.id === "sales_adv"; });
    var h = acctBar() + CEP.crumbs(ACCT_STEPS, 1) + '<h1 class="sx-h2 cep-rev-h">Review your order</h1>';
    if (changed) { var base = AC.licenses[0].rate; h += CEP.note("w", "<strong>A price changed since you started.</strong> Sales Cloud Advanced is now " + CEP.pu(base + 10, "user/mo") + " (was " + CEP.pu(base, "user/mo") + "). Check the new total before you place the order. <div><button class=\"sf-cta sf-cta--secondary sf-cta--medium\" data-act=\"ackRate\">Use the new price</button></div>"); }
    h += orderTable(q, { totalLabel: "Due on your next invoice" });
    if (q.ongoingAnnual) h += '<p class="sx-fine">Added ongoing cost at today’s rate: ' + CEP.pt(q.ongoingAnnual) + (CEP.isMo() ? " (" + E.money(q.ongoingAnnual) + "/yr)" : "") + ".</p>";
    q.warns.forEach(function (w) { h += CEP.note("w", esc(w)); });
    h += '<p class="sx-fine">Added to your existing invoice. No card details are collected. Your calculator estimate is not an order; only the amounts above would be bought.</p>';
    if (c.error) h += CEP.note("e", "<strong>The order didn’t go through.</strong> Nothing was placed and you weren’t charged. Your order is kept. <button class=\"sx-link\" data-act=\"place\">Try again</button> · <button class=\"sx-link\" data-act=\"acctTeam\" data-k=\"all\" data-code=\"fail\">Get help</button>");
    h += '<div class="sx-foot"><a class="sf-cta-back" href="#/account">Back</a><span class="sx-foot__n"></span><button class="sf-cta sf-cta--primary sf-cta--medium" data-act="place"' + (changed || c.submitting ? ' aria-disabled="true"' : "") + ">" + (c.submitting ? "Placing order…" : "Place order") + "</button></div>";
    return CEP.page(h, {});
  };
  A.ackRate = function () { cart().ackRate = AC.licenses[0].rate + 10; CEP.track("price_assumptions_changed", { kind: "seats", rateChanged: true }); CEP.save(); CEP.render(); };
  A.place = function () {
    var s = S(), c = cart(), f = s.rs.failures;
    if (c.submitting || c.order) { CEP.track("order_blocked_mock", { kind: "combined", reason: "duplicate_submit" }); CEP.toast("Already submitted — no duplicate order created"); return; }
    c.submitting = true; c.error = false; CEP.save();
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce && typeof playConfetti === "function") playConfetti();
    CEP.render();
    setTimeout(function () {
      c.submitting = false;
      if (f.orderFail) { f.orderFail = false; c.error = true; CEP.track("order_blocked_mock", { kind: "combined", reason: "order_failed" }); CEP.save(); CEP.render(); return; }
      var q = quote(), lines = [];
      q.seatLines.forEach(function (l) { lines.push([l.lic.name, "+" + seatWord(l.qty) + " from " + E.fmtDate(l.effective) + " · " + prorateWhy(l), E.money(l.prorated)]); });
      if (q.packs) lines.push(["Flex Credits", E.credits(q.plan.buyCredits) + ", valid to " + E.fmtDate(CR.expiry), E.money(q.creditsDue)]);
      c.order = { id: "ORD-" + Math.floor(100000 + Math.random() * 899999), at: new Date().toISOString(), lines: lines, due: q.dueNow, ongoing: q.ongoingAnnual, prov: "pending", newBalance: q.packs ? q.plan.newAvailable : null, effective: c.effective, adds: orderAdds(q) };
      c.step = "done"; s.acct.orders.push({ id: c.order.id });
      s.acct.lastOrder = { id: c.order.id, at: c.order.at, adds: c.order.adds, effective: c.order.effective };
      CEP.track("order_confirmed_mock", { kind: "combined", id: c.order.id, seats: q.seatLines.length, packs: q.packs });
      CEP.save(); CEP.go("#/account/done");
    }, reduce ? 0 : 800);
  };

  /* ═════════ CONFIRMATION ═════════ */
  R["/account/done"] = function () {
    if (needSignin()) {
      CEP.afterRender = function () { CEP.drawCustomerGate(); };
      return (CEP.routes["/audience"] || function () { return ""; })();
    }
    var c = cart(), o = c.order;
    if (!o) return builder(null);
    var q = quote();
    var startOn = E.fmtDate(o.effective || c.effective || FX.meta.today);
    var h = acctBar() + CEP.crumbs(ACCT_STEPS, 2) + '<div class="cep-confirm"><div class="cep-placed"><span class="cep-placed__ok" aria-hidden="true">' + CEP.ic.check + '</span><div><h1 class="sx-h2">Order placed</h1><p class="sx-sub">Your order has been successfully placed. You will be able to see it reflected in your contract starting ' + startOn + ".</p><p class=\"sx-fine\">Order " + esc(o.id) + " · " + new Date(o.at).toLocaleString() + "</p></div></div>";
    h += orderTable(q, { totalLabel: "Will be charged on your next invoice" });
    if (o.ongoing) h += '<p class="sx-fine">Added ongoing cost at today’s rate: ' + CEP.pt(o.ongoing) + ".</p>";
    h += '<div class="cep-prov"><span class="sx-tagline">Activation status</span>' + (o.prov === "pending" ? '<p><span class="sx-chip is-sub">Pending</span> New seats usually appear in Setup and credits in Digital Wallet within a few minutes. <button class="sx-link" data-act="provRefresh">Refresh status</button></p>' : '<p><span class="sx-chip is-est">Active</span> Seats are ready to assign' + (o.newBalance !== null ? " and your balance is now " + E.credits(o.newBalance) : "") + ".</p>") + "</div>";
    h += '<div class="sx-foot"><a class="sf-cta-back" href="#/">Back to pricing</a><span class="sx-foot__n"></span><a class="sf-cta sf-cta--primary sf-cta--medium" href="#/account">Start a new order</a></div></div>';
    return CEP.page(h, {});
  };
  A.provRefresh = function () { var o = cart().order; if (o) o.prov = "active"; CEP.save(); CEP.render(); };
})();
