/* ══════════════════════════════════════════════════════════════════
   suite-features.js — v3-only aligned feature matrix for Options.
   Derives one row per BOM family across Core / Advanced / Max, with
   status included | partial | none. Partial = present, but a lower
   edition or capacity than the highest value in this industry+cloud.
   Loaded after industry-suites.js.
   ══════════════════════════════════════════════════════════════════ */
(function (root) {
  "use strict";
  var SU = root.CEP_SUITES || (typeof require !== "undefined" ? require("./industry-suites.js") : null);
  if (!SU) return;

  var TIERS = ["core", "advanced", "max"];
  var SKIP = /^Slack\b/i;
  var FEATURE_PREVIEW = 6;
  /* Lower number = shown first. Industry CRM, then Tableau Next, Foundations,
     Data Cloud, Premier Success, Sales Emails; everything else follows BOM order. */
  var PRIORITY_RULES = [
    { re: / Cloud$|^Public Sector$|^Sales & Service$/, n: 10 },
    { re: /^Tableau Next Consumer/, n: 20 },
    { re: /^Tableau Next Creator/, n: 21 },
    { re: /^Salesforce Foundations/, n: 30 },
    { re: /^Data Cloud Provisioning/, n: 31 },
    { re: /^Premier Success/, n: 40 },
    { re: /^Sales Emails/, n: 41 },
    { re: /^Enablement/, n: 50 },
    { re: /^Sales Insights/, n: 51 },
    { re: /^Account Research/, n: 52 },
    { re: /^Help Agent Access/, n: 53 },
    { re: /^Customer Signals/, n: 54 },
    { re: /^Security Center/, n: 60 },
    { re: /^Data Detect/, n: 61 },
    { re: /^Salesforce Back Up/, n: 70 },
    { re: /^Salesforce Archive/, n: 71 },
    { re: /^Agentforce/, n: 80 },
    { re: /^Salesforce Maps/, n: 81 },
    { re: /^Salesforce Contracts/, n: 82 },
    { re: /^Advanced Momentum/, n: 83 }
  ];

  /* Edit this map to change which feature families count as “relevant”
     to a goal. Earlier regexes in a goal’s list score higher. Used only
     to pick the 6-row Options preview among features the highest suite
     includes; the full matrix order is unchanged. */
  var GOAL_FEATURE_TAGS = {
    g_sales: [/ Cloud$/, /^Enablement/, /^Sales Insights/, /^Account Research/, /^Salesforce Maps/, /^Salesforce Contracts/, /^Advanced Momentum/, /^Sales Emails/, /^Agentforce/],
    g_service: [/ Cloud$/, /^Help Agent Access/, /^Customer Signals/, /^Agentforce/, /^Quality Management/],
    g_ai: [/^Agentforce/, /^Help Agent Access/, /^Industries Seed Credit/],
    g_data: [/^Data Cloud/, /^Tableau Next/, /^Data Detect/, /^Salesforce Back Up/, /^Salesforce Archive/, /^Security Center/],
    g_market: [/^Sales Emails/, /^Tableau Next/, /^Account Research/, /^Customer Signals/],
    g_integrate: [/^Salesforce Foundations/, /^Data Cloud/, / Cloud$/],
    g_commerce: [/ Cloud$/, /^Salesforce Maps/, /^Salesforce Contracts/, /^Digital Origination/, /^Digital Insurance/]
  };

  function priorityOf(name, orderIndex) {
    var i;
    for (i = 0; i < PRIORITY_RULES.length; i++) {
      if (PRIORITY_RULES[i].re.test(name)) return PRIORITY_RULES[i].n;
    }
    return 200 + orderIndex;
  }

  /**
   * @typedef {"included"|"partial"|"none"} FeatureStatus
   * @typedef {Object} FeatureCell
   * @property {FeatureStatus} status
   * @property {string} name
   * @property {string} variant
   * @property {number} rank
   * @typedef {Object} FeatureRow
   * @property {string} id
   * @property {string} name
   * @property {Object.<string, FeatureCell|null>} cells  core|advanced|max
   */

  function familyKey(raw) {
    var s = String(raw || "").replace(/\s+/g, " ").trim();
    s = s.replace(/Provsioning/gi, "Provisioning");
    s = s.replace(/\bFinancial Service Cloud\b/gi, "Financial Services Cloud");
    s = s.replace(/\s*Foundation - Advanced\s*/i, " ");
    s = s.replace(/\s*-\s*(Agentforce 1 Edition|Unlimited Edition(?:\s*-\s*MP)?|Enterprise Edition(?:\s*-\s*MP)?)\s*$/i, "");
    s = s.replace(/\s*-\s*(Sales & Service|Sales|Service)\s*$/i, "");
    s = s.replace(/\s+Cloud Growth\b/gi, " Cloud");
    s = s.replace(/\s+-\s+MP\s*$/i, "");
    s = s.replace(/\s*\(\s*(one per org|\d+\s*(?:K|GB|MB|M))\s*\)\s*$/i, "");
    return s.replace(/\s+/g, " ").trim();
  }

  function rankOf(raw) {
    var s = String(raw || "");
    var cap = 0;
    var m = s.match(/\((\d+)\s*(K|GB|MB|M)\)/i);
    if (m) {
      cap = parseInt(m[1], 10);
      var u = m[2].toUpperCase();
      if (u === "M") cap *= 1000000;
      else if (u === "K") cap *= 1000;
      else if (u === "GB") cap *= 1000000000;
      else if (u === "MB") cap *= 1000000;
    }
    var ed = 1;
    if (/Enterprise\+/i.test(s)) ed = 4;
    else if (/Agentforce 1/i.test(s)) ed = 3;
    else if (/Unlimited/i.test(s)) ed = 2;
    else if (/Business\+/i.test(s)) ed = 2;
    else if (/Enterprise/i.test(s)) ed = 1;
    if (/Foundation - Advanced/i.test(s)) ed = Math.max(ed, 2);
    return cap * 10 + ed;
  }

  function variantOf(raw) {
    var s = String(raw || "");
    var parts = [];
    var ed = s.match(/(Agentforce 1 Edition|Unlimited Edition(?:\s*-\s*MP)?|Enterprise Edition(?:\s*-\s*MP)?|Business\+|Enterprise\+|Foundation - Advanced)/i);
    if (ed) parts.push(ed[1].replace(/\s*Edition/i, "").replace(/\s+/g, " ").trim());
    var cap = s.match(/\((\d+\s*(?:K|GB|MB|M)|one per org)\)/i);
    if (cap) parts.push(cap[1]);
    return parts.join(" · ");
  }

  /**
   * Aligned feature rows for one industry + cloud. Missing tiers get null cells
   * (the column is absent in the explorer, not “not included”).
   * @param {string} industry
   * @param {string} cloud
   * @returns {FeatureRow[]}
   */
  function featureMatrix(industry, cloud) {
    var eid = SU.explorerId ? SU.explorerId(industry) : industry;
    var pack = eid && SU.suites[eid] && SU.suites[eid][cloud || "crm"];
    if (!pack) pack = (SU.suites.core && SU.suites.core[cloud || "crm"]) || {};
    var byFam = {};
    var order = [];

    function add(fam, tier, raw, rank, variant) {
      if (!fam) return;
      if (!byFam[fam]) {
        byFam[fam] = { id: fam, name: fam, priority: 200, cells: { core: null, advanced: null, max: null } };
        order.push(fam);
      }
      var prev = byFam[fam].cells[tier];
      if (!prev || rank > prev.rank) {
        byFam[fam].cells[tier] = { status: "included", name: raw, variant: variant || "", rank: rank };
      }
    }

    TIERS.forEach(function (tier) {
      var ed = pack[tier];
      if (!ed) return;
      (ed.includes || []).forEach(function (item) {
        if (SKIP.test(item)) return;
        add(familyKey(item), tier, item, rankOf(item), variantOf(item));
      });
    });

    order.forEach(function (fam) {
      var row = byFam[fam];
      var maxRank = 0;
      TIERS.forEach(function (tier) {
        if (pack[tier] && row.cells[tier] && row.cells[tier].rank > maxRank) maxRank = row.cells[tier].rank;
      });
      TIERS.forEach(function (tier) {
        if (!pack[tier]) {
          row.cells[tier] = null;
          return;
        }
        if (!row.cells[tier]) {
          row.cells[tier] = { status: "none", name: "", variant: "", rank: 0 };
          return;
        }
        row.cells[tier].status = (row.cells[tier].rank < maxRank) ? "partial" : "included";
      });
    });

    return order.map(function (fam, i) {
      var row = byFam[fam];
      row.priority = priorityOf(row.name, i);
      return row;
    }).sort(function (a, b) {
      if (a.priority !== b.priority) return a.priority - b.priority;
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
    });
  }

  function rowDiffers(row) {
    var seen = [];
    TIERS.forEach(function (t) {
      var c = row.cells[t];
      if (!c) return;
      if (seen.indexOf(c.status) < 0) seen.push(c.status);
    });
    return seen.length > 1;
  }

  function hasCheck(row, tier) {
    var c = row.cells[tier];
    return !!(c && c.status === "included");
  }

  function highestTier(rows) {
    var i, t;
    for (i = TIERS.length - 1; i >= 0; i--) {
      t = TIERS[i];
      if (rows.some(function (r) { return r.cells[t]; })) return t;
    }
    return "max";
  }

  function stairBucket(row, high) {
    var n = 0;
    TIERS.forEach(function (t) {
      if (t !== high && hasCheck(row, t)) n += 1;
    });
    return n > 2 ? 2 : n;
  }

  function goalScore(row, goalIds) {
    var score = 0;
    (goalIds || []).forEach(function (gid) {
      var tags = GOAL_FEATURE_TAGS[gid] || [];
      tags.forEach(function (re, i) {
        if (re.test(row.name)) score += Math.max(10, 80 - i * 8);
      });
    });
    return score;
  }

  /**
   * Six preview rows for the Options table.
   * Only features the highest suite includes (that column is all checks).
   * Mix Max-only, Advanced+Max, and Core+ rows so checkmarks stair-step:
   * fewest on the first suite, more on the second, all six on the highest.
   * GOAL_FEATURE_TAGS still prefer goal-relevant families within that mix.
   */
  function pickPreviewFeatures(rows, goalIds) {
    var n = FEATURE_PREVIEW;
    if (!rows || !rows.length) return [];
    var high = highestTier(rows);
    var pool = [];
    var used = {};
    function addPool(row) {
      if (!row || used[row.id] || pool.length >= rows.length) return;
      used[row.id] = 1;
      pool.push(row);
    }
    rows.forEach(function (row) { if (hasCheck(row, high)) addPool(row); });
    if (pool.length < n) {
      rows.forEach(function (row) {
        var c = row.cells[high];
        if (c && c.status !== "none") addPool(row);
      });
    }
    var scored = pool.map(function (row, i) {
      return { row: row, i: i, goal: goalScore(row, goalIds), bucket: stairBucket(row, high), pri: row.priority || 200 };
    });
    scored.sort(function (a, b) {
      if (b.goal !== a.goal) return b.goal - a.goal;
      if (a.pri !== b.pri) return a.pri - b.pri;
      return a.i - b.i;
    });
    var buckets = { 0: [], 1: [], 2: [] };
    scored.forEach(function (s) { buckets[s.bucket].push(s); });
    var pick = [];
    var taken = {};
    function takeFrom(b) {
      var list = buckets[b];
      while (list.length) {
        var s = list.shift();
        if (taken[s.row.id]) continue;
        pick.push(s.row);
        taken[s.row.id] = 1;
        return true;
      }
      return false;
    }
    while (pick.length < n) {
      var progressed = false;
      [0, 1, 2].forEach(function (b) {
        if (pick.length < n && takeFrom(b)) progressed = true;
      });
      if (!progressed) break;
    }
    return pick.slice(0, n);
  }

  SU.FEATURE_PREVIEW = FEATURE_PREVIEW;
  SU.GOAL_FEATURE_TAGS = GOAL_FEATURE_TAGS;
  SU.featureMatrix = featureMatrix;
  SU.pickPreviewFeatures = pickPreviewFeatures;
  SU.featureDiffers = rowDiffers;
  SU.featureFamily = familyKey;
  SU.featureRank = rankOf;
  SU.featurePriority = priorityOf;

  if (typeof module !== "undefined" && module.exports) module.exports = SU;
})(typeof window !== "undefined" ? window : globalThis);
