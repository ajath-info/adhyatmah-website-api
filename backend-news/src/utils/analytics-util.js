"use strict";
const Settings = require("../models/Settings");

// -----------------------------------------------------------------------------
// Simple bounded TTL in-memory cache (avoids adding Redis for single-node prod)
// -----------------------------------------------------------------------------
const CACHE_MAX = 200;
const CACHE_TTL_MS = 30 * 1000;
const cache = new Map();

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.exp) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function setCached(key, value, ttlMs = CACHE_TTL_MS) {
  if (cache.size >= CACHE_MAX) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) cache.delete(oldestKey);
  }
  cache.set(key, { value, exp: Date.now() + ttlMs });
}

function buildCacheKey(prefix, query = {}) {
  const sorted = Object.keys(query)
    .filter((k) => k !== "refresh" && query[k] !== undefined && query[k] !== "")
    .sort()
    .map((k) => `${k}=${String(query[k])}`)
    .join("&");
  return `${prefix}?${sorted}`;
}

// -----------------------------------------------------------------------------
// Indian State & City Normalizers (cleans messy free-text entries in MongoDB)
// -----------------------------------------------------------------------------
const STATE_ALIASES = new Map([
  ["delhi", "Delhi"],
  ["delhii", "Delhi"],
  ["new delhi", "Delhi"],
  ["new delh", "Delhi"],
  ["ncr", "Delhi"],
  ["nct of delhi", "Delhi"],
  ["delhi ncr", "Delhi"],
  ["up", "Uttar Pradesh"],
  ["u.p.", "Uttar Pradesh"],
  ["uttar pradesh", "Uttar Pradesh"],
  ["uttarpradesh", "Uttar Pradesh"],
  ["uttar pradesh , delhi", "Uttar Pradesh"],
  ["noida", "Uttar Pradesh"],
  ["greater noida", "Uttar Pradesh"],
  ["ghaziabad", "Uttar Pradesh"],
  ["varanasi", "Uttar Pradesh"],
  ["lucknow", "Uttar Pradesh"],
  ["kanpur", "Uttar Pradesh"],
  ["ghazipur", "Uttar Pradesh"],
  ["prayagraj", "Uttar Pradesh"],
  ["mathura", "Uttar Pradesh"],
  ["agra", "Uttar Pradesh"],
  ["bhadohi", "Uttar Pradesh"],
  ["mh", "Maharashtra"],
  ["maharashtra", "Maharashtra"],
  ["maharshtra", "Maharashtra"],
  ["mumbai", "Maharashtra"],
  ["pune", "Maharashtra"],
  ["hr", "Haryana"],
  ["haryana", "Haryana"],
  ["gurgaon", "Haryana"],
  ["gurugram", "Haryana"],
  ["faridabad", "Haryana"],
  ["ka", "Karnataka"],
  ["karnataka", "Karnataka"],
  ["bangalore", "Karnataka"],
  ["bengaluru", "Karnataka"],
  ["ap", "Andhra Pradesh"],
  ["andhra pradesh", "Andhra Pradesh"],
  ["telangana", "Telangana"],
  ["hyderabad", "Telangana"],
  ["tn", "Tamil Nadu"],
  ["tamil nadu", "Tamil Nadu"],
  ["tamilnadu", "Tamil Nadu"],
  ["chennai", "Tamil Nadu"],
  ["kl", "Kerala"],
  ["kerala", "Kerala"],
  ["gj", "Gujarat"],
  ["gujarat", "Gujarat"],
  ["ahmedabad", "Gujarat"],
  ["surat", "Gujarat"],
  ["rj", "Rajasthan"],
  ["rajasthan", "Rajasthan"],
  ["jaipur", "Rajasthan"],
  ["mp", "Madhya Pradesh"],
  ["madhya pradesh", "Madhya Pradesh"],
  ["indore", "Madhya Pradesh"],
  ["bhopal", "Madhya Pradesh"],
  ["cg", "Chhattisgarh"],
  ["chhattisgarh", "Chhattisgarh"],
  ["chattisgarh", "Chhattisgarh"],
  ["br", "Bihar"],
  ["bihar", "Bihar"],
  ["patna", "Bihar"],
  ["jh", "Jharkhand"],
  ["jharkhand", "Jharkhand"],
  ["wb", "West Bengal"],
  ["west bengal", "West Bengal"],
  ["kolkata", "West Bengal"],
  ["od", "Odisha"],
  ["odisha", "Odisha"],
  ["orissa", "Odisha"],
  ["pb", "Punjab"],
  ["punjab", "Punjab"],
  ["uk", "Uttarakhand"],
  ["uttarakhand", "Uttarakhand"],
  ["dehradun", "Uttarakhand"],
  ["haridwar", "Uttarakhand"],
  ["hp", "Himachal Pradesh"],
  ["himachal pradesh", "Himachal Pradesh"],
  ["as", "Assam"],
  ["assam", "Assam"],
  ["guwahati", "Assam"],
  ["jk", "Jammu and Kashmir"],
  ["jammu and kashmir", "Jammu and Kashmir"],
  ["jammu & kashmir", "Jammu and Kashmir"],
  ["ga", "Goa"],
  ["goa", "Goa"],
  ["chandigarh", "Chandigarh"],
  ["puducherry", "Puducherry"],
  ["pondicherry", "Puducherry"],
  ["tripura", "Tripura"],
  ["manipur", "Manipur"],
  ["meghalaya", "Meghalaya"],
  ["nagaland", "Nagaland"],
  ["mizoram", "Mizoram"],
  ["arunachal pradesh", "Arunachal Pradesh"],
  ["sikkim", "Sikkim"],
  ["ladakh", "Ladakh"],
]);

function normalizeState(rawState, rawCity = "") {
  const clean = (s) =>
    String(s || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
  const st = clean(rawState);
  if (st && STATE_ALIASES.has(st)) return STATE_ALIASES.get(st);
  if (st.includes("noida") || st.includes("ghaziabad") || st.includes("ghazipur") || st.includes("20130")) {
    return "Uttar Pradesh";
  }
  if (st.includes("delhi")) return "Delhi";
  if (st.includes("mahar")) return "Maharashtra";
  if (st.includes("uttar pradesh")) return "Uttar Pradesh";

  const ct = clean(rawCity);
  if (ct && STATE_ALIASES.has(ct)) return STATE_ALIASES.get(ct);
  if (ct.includes("noida") || ct.includes("ghaziabad") || ct.includes("ghazipur") || ct.includes("shatabdi") || ct.includes("puraini") || ct.includes("varanasi")) {
    return "Uttar Pradesh";
  }
  if (ct.includes("delhi") || ct.includes("delh")) return "Delhi";
  if (ct.includes("guwahati")) return "Assam";

  // Ignore obvious junk values (street numbers, pincodes, "Unknown")
  if (!st || st === "unknown" || /^[\d\s\-/,]+$/.test(st) || st.startsWith("block ")) {
    return "Unknown";
  }
  return String(rawState).trim().replace(/\b\w/g, (c) => c.toUpperCase());
}

function normalizeCity(rawCity) {
  const trimmed = String(rawCity || "").trim().replace(/\s+/g, " ");
  if (!trimmed) return "Unknown";
  const lower = trimmed.toLowerCase();
  if (lower === "unknown" || /^[\d\s\-/]+$/.test(lower) || lower.startsWith("block ") || lower.includes("stockton st")) {
    return "Unknown";
  }
  if (lower.includes("new delh") || lower === "delhi" || lower === "south delhi" || lower === "east delhi" || lower === "west delhi" || lower === "north delhi" || lower === "delhii") {
    return "Delhi";
  }
  if (lower.includes("greater noida")) return "Greater Noida";
  if (lower.includes("noida") || lower.includes("shatabdi enclave")) return "Noida";
  if (lower.includes("ghazipur")) return "Ghazipur";
  if (lower.includes("ghaziabad")) return "Ghaziabad";
  if (lower.includes("guwahati")) return "Guwahati";
  if (lower === "भदोही") return "Bhadohi";
  return trimmed.replace(/\b\w/g, (c) => c.toUpperCase());
}

function normalizeCountry(rawCountry) {
  const trimmed = String(rawCountry || "").trim();
  if (!trimmed) return "India";
  const lower = trimmed.toLowerCase();
  if (lower === "in" || lower === "ind" || lower === "india") return "India";
  if (lower === "us" || lower === "usa" || lower === "united states") return "United States";
  return trimmed.replace(/\b\w/g, (c) => c.toUpperCase());
}

// -----------------------------------------------------------------------------
// Date Range Parser (always returns UTC bounds + equal previous period)
// -----------------------------------------------------------------------------
const startOfDay = (d) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0));
const endOfDay = (d) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999));

// Shift to IST (UTC+5:30) for day/week/month boundaries so business days match India
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
function getIstNow() {
  return new Date(Date.now() + IST_OFFSET_MS);
}
function istDayBoundsUtc(istDate) {
  const y = istDate.getUTCFullYear();
  const m = istDate.getUTCMonth();
  const d = istDate.getUTCDate();
  const start = new Date(Date.UTC(y, m, d, 0, 0, 0, 0) - IST_OFFSET_MS);
  const end = new Date(Date.UTC(y, m, d, 23, 59, 59, 999) - IST_OFFSET_MS);
  return { start, end };
}

function parseDateRange(query = {}) {
  const preset = String(query.preset || "this_year").toLowerCase();
  const istNow = getIstNow();
  const y = istNow.getUTCFullYear();
  const m = istNow.getUTCMonth();
  const d = istNow.getUTCDate();
  const todayBounds = istDayBoundsUtc(istNow);

  let start;
  let end = todayBounds.end;
  let label = "This Year";

  switch (preset) {
    case "today": {
      start = todayBounds.start;
      label = "Today";
      break;
    }
    case "yesterday": {
      const yest = new Date(Date.UTC(y, m, d - 1));
      const yb = istDayBoundsUtc(yest);
      start = yb.start;
      end = yb.end;
      label = "Yesterday";
      break;
    }
    case "last_7_days":
    case "7d": {
      start = istDayBoundsUtc(new Date(Date.UTC(y, m, d - 6))).start;
      label = "Last 7 Days";
      break;
    }
    case "last_30_days":
    case "30d": {
      start = istDayBoundsUtc(new Date(Date.UTC(y, m, d - 29))).start;
      label = "Last 30 Days";
      break;
    }
    case "this_month": {
      start = istDayBoundsUtc(new Date(Date.UTC(y, m, 1))).start;
      label = "This Month";
      break;
    }
    case "last_month": {
      start = istDayBoundsUtc(new Date(Date.UTC(y, m - 1, 1))).start;
      end = istDayBoundsUtc(new Date(Date.UTC(y, m, 0))).end;
      label = "Last Month";
      break;
    }
    case "this_quarter": {
      const qStartMonth = Math.floor(m / 3) * 3;
      start = istDayBoundsUtc(new Date(Date.UTC(y, qStartMonth, 1))).start;
      label = "This Quarter";
      break;
    }
    case "all_time": {
      start = new Date("2020-01-01T00:00:00.000Z");
      label = "All Time";
      break;
    }
    case "custom": {
      const s = query.startDate ? new Date(query.startDate) : null;
      const e = query.endDate ? new Date(query.endDate) : null;
      if (s && !isNaN(s.getTime()) && e && !isNaN(e.getTime())) {
        start = startOfDay(s);
        end = endOfDay(e);
        label = `${query.startDate} to ${query.endDate}`;
        break;
      }
      start = istDayBoundsUtc(new Date(Date.UTC(y, 0, 1))).start;
      label = "This Year";
      break;
    }
    case "this_year":
    default: {
      start = istDayBoundsUtc(new Date(Date.UTC(y, 0, 1))).start;
      label = "This Year";
      break;
    }
  }

  const durationMs = Math.max(end.getTime() - start.getTime() + 1, 86400000);
  const prevEnd = new Date(start.getTime() - 1);
  const prevStart = new Date(prevEnd.getTime() - durationMs + 1);

  return { preset, label, start, end, prevStart, prevEnd, durationMs };
}

function growthPct(current, previous) {
  const c = Number(current) || 0;
  const p = Number(previous) || 0;
  if (p === 0) return c === 0 ? 0 : 100;
  return Number((((c - p) / p) * 100).toFixed(1));
}

function safeRegex(str) {
  return new RegExp(String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

function csvEscape(val) {
  const s = String(val ?? "");
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function toCsv(rows, columns) {
  const header = columns.map((c) => csvEscape(c.label)).join(",");
  const body = rows.map((r) => columns.map((c) => csvEscape(r[c.key])).join(",")).join("\n");
  return `${header}\n${body}`;
}

// Fetch live commission rate & shipping fee from DB Settings
async function getCommissionConfig() {
  const cached = getCached("__commission_cfg__");
  if (cached) return cached;
  const s = await Settings.findOne({}, { "main.commission": 1, "main.shippingFee": 1 }).lean();
  const cfg = {
    commissionRatePct: Number(s?.main?.commission ?? 0) || 0,
    shippingFee: Number(s?.main?.shippingFee ?? 0) || 0,
  };
  setCached("__commission_cfg__", cfg, 60 * 1000);
  return cfg;
}

// Match helper for JS-side filtering after state/city normalization
function matchesGeoFilters(docState, docCity, docCountry, query = {}) {
  if (query.country && query.country !== "all") {
    if (normalizeCountry(docCountry).toLowerCase() !== String(query.country).toLowerCase()) return false;
  }
  if (query.state && query.state !== "all") {
    if (normalizeState(docState, docCity).toLowerCase() !== String(query.state).toLowerCase()) return false;
  }
  if (query.city && query.city !== "all") {
    if (normalizeCity(docCity).toLowerCase() !== String(query.city).toLowerCase()) return false;
  }
  return true;
}

function inRange(dateVal, start, end) {
  if (!dateVal) return false;
  const t = new Date(dateVal).getTime();
  return t >= start.getTime() && t <= end.getTime();
}

function toDateBucketKey(dateVal, granularity = "day") {
  const d = new Date(new Date(dateVal).getTime() + IST_OFFSET_MS);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  if (granularity === "year") return `${y}`;
  if (granularity === "quarter") return `${y}-Q${Math.floor(d.getUTCMonth() / 3) + 1}`;
  if (granularity === "month") return `${y}-${m}`;
  if (granularity === "week") {
    const tmp = new Date(Date.UTC(y, d.getUTCMonth(), d.getUTCDate()));
    const dayNum = tmp.getUTCDay() || 7;
    tmp.setUTCDate(tmp.getUTCDate() - dayNum + 1);
    return `${tmp.getUTCFullYear()}-${String(tmp.getUTCMonth() + 1).padStart(2, "0")}-${String(tmp.getUTCDate()).padStart(2, "0")}`;
  }
  return `${y}-${m}-${day}`;
}

function formatBucketLabel(key, granularity = "day") {
  if (granularity === "year" || granularity === "quarter") return key;
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const parts = key.split("-");
  if (granularity === "month" && parts.length === 2) {
    return `${MONTHS[Number(parts[1]) - 1]} ${parts[0].slice(2)}`;
  }
  if (parts.length === 3) {
    return `${Number(parts[2])} ${MONTHS[Number(parts[1]) - 1]}`;
  }
  return key;
}

module.exports = {
  getCached,
  setCached,
  buildCacheKey,
  normalizeState,
  normalizeCity,
  normalizeCountry,
  parseDateRange,
  getIstNow,
  istDayBoundsUtc,
  IST_OFFSET_MS,
  growthPct,
  safeRegex,
  toCsv,
  getCommissionConfig,
  matchesGeoFilters,
  inRange,
  toDateBucketKey,
  formatBucketLabel,
};
