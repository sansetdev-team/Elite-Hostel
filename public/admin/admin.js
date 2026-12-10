"use strict";
// Staff admin panel. All data comes from /api/admin/* which checks the session cookie.
// Every value is inserted with textContent — never innerHTML — so guest-typed text can't run as code.

const STATUS_RU = {
  pending: "ждёт оплаты картой", cash_pending: "наличные при заезде", paid: "оплачено", confirmed: "подтверждено", checked_in: "заселён",
  checked_out: "выехал", cancelled: "отменено", cancelled_fee: "отменено, штраф", refunded: "возврат", failed: "оплата не прошла",
  init_failed: "ошибка банка", demo: "демо"
};
const SOURCE_RU = { site: "сайт", phone: "телефон", walk_in: "с улицы", other: "другое" };
const ACTIVE = new Set(["cash_pending", "paid", "confirmed", "checked_in"]);
const WAITING = new Set(["cash_pending", "paid", "confirmed"]);
const fmtDT = (ms) => new Date(ms).toLocaleString("ru-RU", { timeZone: "Asia/Yerevan", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const PAY_RU = { card: "💳 карта", cash: "💵 наличные" };

let svcData = { requests: [], statuses: [] };
const SVC_STATUS_RU = { new: "новая", confirmed: "подтверждена", done: "выполнена", cancelled: "отменена" };
let data = { orders: [], rooms: [], occupancy: {}, statuses: [], sources: [] };

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") e.className = v;
    else if (k === "text") e.textContent = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  e.append(...kids.filter(Boolean));
  return e;
};
const money = (n) => new Intl.NumberFormat("ru-RU").format(n || 0) + " ֏";
const today = () => new Date().toISOString().slice(0, 10);
const fmtDate = (s) => { const [y, m, d] = s.split("-"); return `${d}.${m}`; };
const roomName = (id) => (data.rooms.find(r => r.id === id) || {}).name || id;

async function api(path, method = "GET", body) {
  const res = await fetch(path, {
    method,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", "X-Admin-Request": "1" },
    body: body ? JSON.stringify(body) : undefined
  });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "/api/admin/login" && path !== "/api/admin/setup") { showLogin(); throw new Error("Сессия истекла, войдите снова"); }
  if (!res.ok) throw new Error(json.error === "locked" ? "Слишком много попыток. Подождите 15 минут."
    : json.error === "invalid_credentials" ? "Неверный логин, пароль или код" : (json.error || "Ошибка " + res.status));
  return json;
}

// ---------- login ----------
function showLogin() { document.body.classList.remove("grid-mode"); $("appView").hidden = true; $("setupView").hidden = true; $("loginView").hidden = false; }
const ROLE_RU = { owner: "владелец", admin: "администратор" };
let me = null;

function showApp(u) {
  me = u;
  $("loginView").hidden = true; $("setupView").hidden = true; $("appView").hidden = false;
  $("who").textContent = `${u.name || u.user} · ${ROLE_RU[u.role] || u.role}`;
  // tabs allowed for this role
  document.querySelectorAll(".tabs button[data-roles]").forEach(b => {
    b.hidden = !b.dataset.roles.split(",").includes(u.role);
  });
}

async function showLoginOrSetup() {
  try {
    const st = await api("/api/admin/setup");
    if (st.needed) {
      document.body.classList.remove("grid-mode");
      $("appView").hidden = true; $("loginView").hidden = true; $("setupView").hidden = false;
      if (!st.enabled) $("setupError").textContent = "Сначала задайте SETUP_CODE в настройках Netlify и сделайте Trigger deploy.";
      return;
    }
  } catch (e) { /* fall back to login */ }
  showLogin();
}

function showTotp(title, otpauth, secret) {
  $("totpTitle").textContent = title;
  $("totpLink").href = otpauth;
  $("totpSecret").textContent = secret.replace(/(.{4})/g, "$1 ").trim();
  $("totpModal").hidden = false;
}

async function onSetup(e) {
  e.preventDefault();
  const f = e.target;
  $("setupError").textContent = "";
  try {
    const r = await api("/api/admin/setup", "POST", { code: f.code.value, name: f.name.value, login: f.login.value, password: f.password.value });
    f.code.value = ""; f.password.value = "";
    showTotp("Владелец создан! Подключите двухфакторный вход", r.otpauth, r.totp);
    $("setupView").hidden = true; showLogin();
    $("loginForm").login.value = r.login;
  } catch (ex) { $("setupError").textContent = ex.message; }
}

async function onLogin(e) {
  e.preventDefault();
  const f = e.target;
  $("loginError").textContent = "";
  try {
    const r = await api("/api/admin/login", "POST", { login: f.login.value, password: f.password.value, code: f.code.value });
    f.password.value = ""; f.code.value = "";
    showApp(r);
    await load();
  } catch (ex) { $("loginError").textContent = ex.message; }
}

async function onLogout() {
  try { await api("/api/admin/logout", "POST"); } catch (e) { /* ignore */ }
  data = { orders: [], rooms: [], occupancy: {} };
  showLogin();
}

// ---------- data ----------
async function load() {
  $("appError").textContent = "";
  closeModal();
  try {
    data = await api("/api/admin/orders");
    try { svcData = await api("/api/admin/services"); } catch (e) { svcData = { requests: [], statuses: [] }; }
    fillSelects();
    renderAll();
  } catch (ex) { $("appError").textContent = ex.message; }
}

function fillSelects() {
  const sf = $("statusFilter");
  if (sf.options.length <= 1) data.statuses.forEach(s => sf.append(el("option", { value: s, text: STATUS_RU[s] || s })));
  const src = $("sourceSelect");
  src.replaceChildren(...data.sources.filter(s => s !== "site").map(s => el("option", { value: s, text: SOURCE_RU[s] || s })));
  const nr = $("newRoom");
  nr.replaceChildren(...data.rooms.map(r => el("option", { value: r.id, text: r.name })));
}

function renderAll() { renderToday(); renderList(); renderGrid(); renderServicesTab(); }

// ---------- Услуги (трансферы и туры) ----------
function svcCard(r) {
  const dir = r.direction === "to_airport" ? " · хостел → аэропорт" : r.direction === "from_airport" ? " · аэропорт → хостел" : "";
  const c = el("div", { class: "card" },
    el("div", { class: "head" },
      el("strong", { text: (r.type === "transfer" ? "🚕 " : "⛰ ") + r.serviceName + dir }),
      el("span", { class: "badge svc-" + r.status, text: SVC_STATUS_RU[r.status] || r.status })),
    el("div", { class: "meta", text: `№${r.id} · ${fmtDate(r.date)}${r.time ? " " + r.time : ""}${r.flight ? " · рейс " + r.flight : ""} · человек: ${r.persons}${r.bookingId ? " · к брони №" + r.bookingId : ""}` }),
    el("div", { class: "meta", text: [r.name, r.phone, r.email].filter(Boolean).join(" · ") }),
    el("div", { class: "money", text: `≈ ${money(r.total)} · оплата на месте` }),
    r.comment ? el("div", { class: "meta", text: "💬 " + r.comment }) : null,
    r.note ? el("div", { class: "meta", text: "📝 " + r.note }) : null);
  const status = el("select", {}, ...Object.entries(SVC_STATUS_RU).map(([v, t]) => el("option", { value: v, text: t })));
  status.value = r.status;
  const note = el("textarea", { rows: "2", maxlength: "300" }); note.value = r.note || "";
  const msg = el("span", { class: "muted" });
  const save = el("button", { class: "btn small-btn", type: "button", text: "Сохранить", onclick: async () => {
    save.disabled = true;
    try { await api("/api/admin/services", "PATCH", { id: r.id, status: status.value, note: note.value }); await load(); }
    catch (ex) { msg.textContent = ex.message; save.disabled = false; }
  }});
  c.append(el("details", {}, el("summary", { text: "Изменить" }),
    el("div", { class: "edit" },
      el("label", {}, el("span", { text: "Статус" }), status),
      el("label", {}, el("span", { text: "Заметка (водитель, гид, время выезда…)" }), note),
      el("div", {}, save, document.createTextNode(" "), msg))));
  if (r.history && r.history.length) {
    c.append(el("details", {}, el("summary", { text: "История" }),
      ...r.history.map(h => el("div", { text: `${new Date(h.at).toLocaleString("ru-RU")} — ${h.by}: ${h.action}` }))));
  }
  return c;
}

function renderServicesTab() {
  const st = $("svcFilter").value, past = $("svcPast").checked, t = today();
  const items = (svcData.requests || []).filter(r =>
    (st ? r.status === st : r.status !== "cancelled" && r.status !== "done") && (past || r.date >= t));
  $("svcList").replaceChildren(...(items.length ? items.map(svcCard) : [el("p", { class: "empty", text: "Заявок нет" })]));
  const newCount = (svcData.requests || []).filter(r => r.status === "new").length;
  const tab = document.querySelector('.tabs button[data-tab="services"]');
  if (tab) tab.textContent = newCount ? `Услуги (${newCount})` : "Услуги";
}

// ---------- booking card ----------
function card(o, editable = true) {
  const owe = (o.total || 0) - (o.paidAmount || 0);
  const c = el("div", { class: "card" },
    el("div", { class: "head" },
      el("strong", { text: o.name }),
      el("span", { class: "badge " + o.status, text: STATUS_RU[o.status] || o.status })),
    el("div", { class: "meta", text:
      `№${o.orderId} · ${roomName(o.roomId)} · ${fmtDate(o.checkIn)}–${fmtDate(o.checkOut)} (${o.nights} н.) · гостей: ${o.guests} · ${SOURCE_RU[o.source] || "сайт"} · ${PAY_RU[o.paymentMethod] || "💳 карта"}` }),
    el("div", { class: "meta", text: [o.phone, o.email].filter(Boolean).join(" · ") }),
    el("div", { class: "money" },
      document.createTextNode(`Сумма ${money(o.total)} · оплачено ${money(o.paidAmount)} `),
      owe > 0 ? el("span", { class: "owe", text: `· долг ${money(owe)}` }) : null),
    o.transfer ? el("div", { class: "meta", text: "🚕 Нужен трансфер из аэропорта" + (o.flight ? " · рейс " + o.flight : "") }) : null,
    o.guests > 1 ? el("div", { class: "meta", text: "👥 " + Array.from({ length: o.guests }, (_, k) => guestName(o, k)).join(", ") }) : null,
    o.note ? el("div", { class: "meta", text: "📝 " + o.note }) : null,
    o.status === "cancelled_fee" ? el("div", { class: "owe", text: `Штраф ${money(o.penalty)} · вернуть гостю ${money(o.refundDue)}` }) : null
  );
  if (WAITING.has(o.status)) {
    if (o.guestConfirmed) {
      c.append(el("div", { class: "ok-line", text: "✓ Гость подтвердил бронь" }));
    } else {
      const btn = el("button", { class: "btn small-btn", type: "button", text: "✓ Гость подтвердил", onclick: async () => {
        btn.disabled = true;
        try { await api("/api/admin/orders", "PATCH", { orderId: o.orderId, guestConfirmed: true }); await load(); }
        catch (ex) { btn.disabled = false; $("appError").textContent = ex.message; }
      }});
      c.append(el("div", { class: "confirm-line" },
        el("span", { text: `⏳ Не подтверждена. Авто-отмена ${fmtDT(o.confirmDeadline)}` }), btn));
    }
  }
  if (!editable) return c;

  const status = el("select", {}, ...data.statuses.map(s => el("option", { value: s, text: STATUS_RU[s] || s })));
  status.value = o.status;
  const paid = el("input", { type: "number", min: "0", value: String(o.paidAmount || 0) });
  const method = el("select", {}, ...Object.entries(PAY_RU).map(([v, t]) => el("option", { value: v, text: t })));
  method.value = o.paymentMethod || "card";
  const note = el("textarea", { rows: "2", maxlength: "500" });
  note.value = o.note || "";
  const names = el("textarea", { rows: String(Math.min(o.guests, 6)), placeholder: "По одному имени в строке" });
  names.value = Array.from({ length: o.guests }, (_, k) => (o.guestNames || [])[k] || (k === 0 ? o.name : "")).join("\n");
  const msg = el("span", { class: "muted" });
  const save = el("button", { class: "btn small-btn", type: "button", text: "Сохранить", onclick: async () => {
    save.disabled = true; msg.textContent = "";
    try {
      await api("/api/admin/orders", "PATCH", { orderId: o.orderId, status: status.value, paymentMethod: method.value, paidAmount: Number(paid.value), note: note.value, guestNames: names.value.split("\n") });
      await load();
    } catch (ex) { msg.textContent = ex.message; save.disabled = false; }
  }});
  const edit = el("details", {},
    el("summary", { text: "Изменить" }),
    el("div", { class: "edit" },
      el("div", { class: "row" },
        el("label", {}, el("span", { text: "Статус" }), status),
        el("label", {}, el("span", { text: "Оплачено, ֏" }), paid)),
      el("label", {}, el("span", { text: "Способ оплаты" }), method),
      o.guests > 1 ? el("label", {}, el("span", { text: `Имена гостей (${o.guests})` }), names) : null,
      el("label", {}, el("span", { text: "Заметка" }), note),
      el("div", {}, save, document.createTextNode(" "), msg)));
  c.append(edit);

  if (o.history && o.history.length) {
    c.append(el("details", {}, el("summary", { text: "История" }),
      ...o.history.map(h => el("div", { text: `${new Date(h.at).toLocaleString("ru-RU")} — ${h.by}: ${h.action}` }))));
  }
  return c;
}

const listOrEmpty = (box, items, text) => box.replaceChildren(...(items.length ? items.map(o => card(o)) : [el("p", { class: "empty", text })]));

// ---------- Сегодня ----------
function renderToday() {
  const t = today();
  const live = data.orders.filter(o => ACTIVE.has(o.status));
  const arrivals = live.filter(o => o.checkIn === t);
  const departures = data.orders.filter(o => o.checkOut === t && (o.status === "checked_in" || ACTIVE.has(o.status)));
  const staying = live.filter(o => o.checkIn <= t && o.checkOut > t);
  const unpaid = live.filter(o => (o.total || 0) > (o.paidAmount || 0));
  const toConfirm = data.orders
    .filter(o => WAITING.has(o.status) && !o.guestConfirmed && o.confirmDeadline - Date.now() < 72 * 3600e3)
    .sort((a, b) => a.confirmDeadline - b.confirmDeadline);
  const beds = Object.values(data.occupancy).reduce((s, days) => s + (days[t] || 0), 0);
  const capacity = data.rooms.reduce((s, r) => s + r.capacity, 0);

  $("stats").replaceChildren(
    el("div", { class: "stat" }, el("b", { text: String(arrivals.length) }), document.createTextNode("заездов")),
    el("div", { class: "stat" }, el("b", { text: String(departures.length) }), document.createTextNode("выездов")),
    el("div", { class: "stat" }, el("b", { text: String(staying.length) }), document.createTextNode("броней проживает")),
    el("div", { class: "stat" }, el("b", { text: `${capacity - beds}` }), document.createTextNode(`свободно из ${capacity}`)));
  listOrEmpty($("toConfirm"), toConfirm, "Все ближайшие брони подтверждены");
  const svcT = (svcData.requests || []).filter(r => r.date === t && r.status !== "cancelled");
  $("svcToday").replaceChildren(...(svcT.length ? svcT.map(svcCard) : [el("p", { class: "empty", text: "Нет" })]));
  listOrEmpty($("arrivals"), arrivals, "Заездов нет");
  listOrEmpty($("departures"), departures, "Выездов нет");
  listOrEmpty($("unpaid"), unpaid, "Все оплатили");
}

// ---------- Брони ----------
function renderList() {
  const q = $("search").value.trim().toLowerCase();
  const st = $("statusFilter").value;
  const past = $("showPast").checked;
  const t = today();
  const items = data.orders.filter(o =>
    (!st || o.status === st) &&
    (past || o.checkOut >= t) &&
    (!q || [o.name, o.phone, o.email, String(o.orderId)].some(v => (v || "").toLowerCase().includes(q))));
  listOrEmpty($("orderList"), items, "Ничего не найдено");
}

// ---------- Шахматка (как в Exely) ----------
// Rows = individual beds / rooms, columns = nights, bookings = bars from check-in to check-out.
const CELL = 46;           // px per day
const HIDDEN = new Set(["cancelled", "cancelled_fee", "refunded", "failed", "init_failed", "demo"]);
const BAR_CLASS = { pending: "b-pending", cash_pending: "b-cash", paid: "b-paid", confirmed: "b-confirmed", checked_in: "b-in", checked_out: "b-out" };
const DOW = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
const MONTHS = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
const dayMs = 864e5;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const dms = (s) => Date.parse(s + "T00:00:00Z");

// Name of the k-th guest of a booking: own name if staff entered it, otherwise "Гость N".
function guestName(o, k) {
  const names = Array.isArray(o.guestNames) ? o.guestNames : [];
  if (names[k]) return names[k];
  return k === 0 ? o.name : `Гость ${k + 1}`;
}

// Put each booking on concrete beds (dorm: one bed per guest) without overlaps.
function assignUnits(room, orders) {
  const units = Array.from({ length: room.capacity }, () => []); // per unit: list of [in, out]
  const placed = [];
  const list = orders.filter(o => o.roomId === room.id && !HIDDEN.has(o.status))
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn) || b.nights - a.nights);
  for (const o of list) {
    const need = room.perRoom ? 1 : o.guests;
    const free = [];
    units.forEach((busy, i) => {
      if (busy.every(([a, b]) => o.checkOut <= a || o.checkIn >= b)) free.push(i);
    });
    // Prefer neighbouring beds so a group stays together.
    let chosen = null;
    for (let i = 0; i + need <= free.length && !chosen; i++) {
      const slice = free.slice(i, i + need);
      if (slice[need - 1] - slice[0] === need - 1) chosen = slice;
    }
    chosen = chosen || free.slice(0, need);
    chosen.forEach((u, k) => { units[u].push([o.checkIn, o.checkOut]); placed.push({ o, unit: u, k, first: k === 0, of: need }); });
    for (let k = chosen.length; k < need; k++) placed.push({ o, unit: -1, k, first: k === 0, of: need }); // overbooked
  }
  return placed;
}

function openModal(o) {
  $("modalBody").replaceChildren(card(o));
  $("modal").hidden = false;
}
function closeModal() { $("modal").hidden = true; }

function newAt(roomId, dayIso) {
  const f = $("newForm");
  switchTab("new");
  f.roomId.value = roomId;
  f.checkIn.value = dayIso;
  f.checkOut.value = iso(dms(dayIso) + dayMs);
  f.name.focus();
}

function renderGrid() {
  const start = dms($("gridStart").value || today());
  const n = Number($("gridDays").value) || 14;
  const days = Array.from({ length: n }, (_, i) => start + i * dayMs);
  const endIso = iso(start + n * dayMs), startIso = iso(start), t = today();
  const W = n * CELL;
  const chess = $("chess");
  chess.style.setProperty("--days", n);
  chess.style.setProperty("--cell", CELL + "px");

  const dayCls = (ms) => [
    [0, 6].includes(new Date(ms).getUTCDay()) ? "we" : "",
    iso(ms) === t ? "today" : ""
  ].join(" ");

  // header
  const head = el("div", { class: "ch-row ch-head" },
    el("div", { class: "ch-label" }, el("strong", { text: MONTHS[new Date(start).getUTCMonth()] + " " + new Date(start).getUTCFullYear() })),
    el("div", { class: "ch-days" }, ...days.map(ms => el("div", { class: "ch-day " + dayCls(ms) },
      el("span", { class: "dow", text: new Date(ms).getUTCDate() === 1 ? MONTHS[new Date(ms).getUTCMonth()] : DOW[new Date(ms).getUTCDay()] }),
      el("b", { text: String(new Date(ms).getUTCDate()) })))));

  const rows = [head];
  for (const room of data.rooms) {
    const occ = data.occupancy[room.id] || {};
    // group header with free places per day
    rows.push(el("div", { class: "ch-row ch-group" },
      el("div", { class: "ch-label", text: room.name, title: room.name }),
      el("div", { class: "ch-days" }, ...days.map(ms => {
        const free = room.capacity - (occ[iso(ms)] || 0);
        return el("div", { class: "ch-day ch-free " + (free <= 0 ? "none " : free < room.capacity ? "some " : "") + dayCls(ms), text: String(Math.max(free, 0)) });
      }))));

    const placed = assignUnits(room, data.orders);
    const unitCount = room.capacity + (placed.some(p => p.unit === -1) ? 1 : 0);
    for (let u = 0; u < unitCount; u++) {
      const over = u === room.capacity;
      const bpr = room.bedsPerRoom || room.capacity;
      const label = over ? "⚠ Овербукинг"
        : room.perRoom ? `Номер ${u + 1}`
        : (room.rooms || 1) > 1 ? `Комн.${Math.floor(u / bpr) + 1} · ${u % bpr + 1}`
        : `Койка ${u + 1}`;
      const cells = el("div", { class: "ch-days ch-cells" }, ...days.map(ms => {
        const c = el("div", { class: "ch-day ch-cell " + dayCls(ms) });
        if (!over) c.addEventListener("click", () => newAt(room.id, iso(ms)));
        return c;
      }));
      for (const p of placed.filter(p => p.unit === (over ? -1 : u))) {
        const o = p.o;
        if (o.checkOut <= startIso || o.checkIn >= endIso) continue;
        // Bar covers every booked night completely: from the check-in cell to the last night's cell.
        const from = (dms(o.checkIn) - start) / dayMs;
        const to = (dms(o.checkOut) - start) / dayMs;
        const left = Math.max(from, 0), right = Math.min(to, n);
        const owe = (o.total || 0) > (o.paidAmount || 0);
        const guest = guestName(o, p.k);
        const bar = el("button", {
          type: "button",
          class: ["bar", BAR_CLASS[o.status] || "", o.guestConfirmed ? "" : "unconf", from < 0 ? "cut-l" : "", to > n ? "cut-r" : "", p.of > 1 ? "grp" : ""].join(" "),
          style: `left:${left * CELL + 1}px;width:${Math.max((right - left) * CELL - 2, 18)}px`,
          title: `${guest} · ${fmtDate(o.checkIn)}–${fmtDate(o.checkOut)} · ${STATUS_RU[o.status] || o.status}` + (p.of > 1 ? ` · группа ${o.name}` : "")
        },
          el("span", { class: "bar-name", text: guest }),
          p.of > 1 ? el("span", { class: "bar-meta", text: ` ${p.k + 1}/${p.of}` }) : null,
          p.first && owe ? el("span", { class: "bar-meta", text: " ֏" }) : null);
        bar.addEventListener("click", (e) => { e.stopPropagation(); openModal(o); });
        cells.append(bar);
      }
      const roomStart = !over && u > 0 && u % bpr === 0;
      rows.push(el("div", { class: "ch-row" + (over ? " ch-over" : "") + (roomStart ? " room-start" : "") }, el("div", { class: "ch-label ch-unit", text: label }), cells));
    }
  }
  chess.replaceChildren(...rows);
  chess.style.minWidth = "100%";

  $("legend").replaceChildren(...[
    ["b-cash", "наличные при заезде"], ["b-paid", "оплачено"], ["b-confirmed", "подтверждено"],
    ["b-in", "заселён"], ["b-out", "выехал"], ["b-pending", "ждёт оплаты картой"]
  ].map(([c, t]) => el("span", { class: "lg" }, el("i", { class: "bar-dot " + c }), document.createTextNode(t))),
    el("span", { class: "lg" }, el("i", { class: "bar-dot unconf" }), document.createTextNode("не подтверждена")),
    el("span", { class: "lg" }, document.createTextNode("֏ — есть долг")));

  // scroll so that today is visible
  const wrap = $("chessWrap");
  const ti = (dms(t) - start) / dayMs;
  if (ti >= 0 && ti < n) wrap.scrollLeft = Math.max(0, ti * CELL - CELL);
}

function shiftGrid(daysDelta) {
  const cur = dms($("gridStart").value || today());
  $("gridStart").value = iso(cur + daysDelta * dayMs);
  renderGrid();
}

// ---------- Новая бронь ----------
async function onNew(e) {
  e.preventDefault();
  const f = e.target;
  $("newError").textContent = "";
  try {
    await api("/api/admin/orders", "POST", {
      source: f.source.value, paymentMethod: f.paymentMethod.value, guestConfirmed: f.guestConfirmed.checked, roomId: f.roomId.value, checkIn: f.checkIn.value, checkOut: f.checkOut.value,
      guests: Number(f.guests.value), name: f.name.value, phone: f.phone.value, email: f.email.value,
      total: Number(f.total.value), paidAmount: Number(f.paidAmount.value), note: f.note.value, force: f.force.checked,
      guestNames: [f.name.value, ...f.otherGuests.value.split("\n")]
    });
    f.reset();
    await load();
    switchTab("list");
  } catch (ex) { $("newError").textContent = ex.message; }
}

// ---------- tabs ----------
function switchTab(name) {
  document.body.classList.toggle("grid-mode", name === "grid");
  document.querySelectorAll(".tabs button").forEach(b => b.classList.toggle("active", b.dataset.tab === name));
  document.querySelectorAll("[data-view]").forEach(v => { v.hidden = v.dataset.view !== name; });
  if (name === "reports" && !$("repFrom").value) setPeriod("month");
  if (name === "staff") loadStaff();
}

// ---------- Сотрудники ----------
async function loadStaff() {
  try {
    const r = await api("/api/admin/staff");
    const group = (role, title) => {
      const list = r.staff.filter(u => u.role === role);
      return [el("h2", { text: `${title} (${list.length})` }), ...(list.length ? list.map(staffCard) : [el("p", { class: "empty", text: "Пока никого" })])];
    };
    $("staffList").replaceChildren(...group("owner", "Владельцы"), ...group("admin", "Администраторы"));
  } catch (ex) { $("staffList").replaceChildren(el("p", { class: "error", text: ex.message })); }
}

function staffCard(u) {
  const c = el("div", { class: "card" + (u.active === false ? " off" : "") },
    el("div", { class: "head" },
      el("strong", { text: u.name + " (" + u.login + ")" }),
      el("span", { class: "badge role-" + u.role, text: ROLE_RU[u.role] + (u.active === false ? " · отключён" : "") })),
    el("div", { class: "meta", text: u.source === "env" ? "Аварийный владелец из настроек Netlify — меняется только там"
      : `Добавлен ${u.createdAt ? new Date(u.createdAt).toLocaleDateString("ru-RU") : ""}${u.createdBy ? " · " + u.createdBy : ""}${u.has2fa ? " · 2FA ✓" : ""}` }));
  if (u.source === "env") return c;
  const msg = el("span", { class: "muted" });
  const act = async (body, okText) => {
    msg.textContent = "";
    try {
      const r = await api("/api/admin/staff", "PATCH", { login: u.login, ...body });
      if (r.totp) showTotp(`Новый ключ 2FA для ${u.name}`, r.otpauth, r.totp);
      msg.textContent = okText || "Сохранено ✓";
      await loadStaff();
    } catch (ex) { msg.textContent = ex.message; }
  };
  const role = el("select", {}, ...Object.entries(ROLE_RU).map(([v, t]) => el("option", { value: v, text: t })));
  role.value = u.role;
  const pw = el("input", { type: "text", placeholder: "Новый пароль", autocomplete: "new-password" });
  c.append(el("details", {}, el("summary", { text: "Управлять" }),
    el("div", { class: "edit" },
      el("label", {}, el("span", { text: "Роль" }), role),
      el("button", { class: "btn small-btn", type: "button", text: "Сохранить роль", onclick: () => act({ role: role.value }) }),
      el("label", {}, el("span", { text: "Сменить пароль" }), pw),
      el("button", { class: "nav-btn", type: "button", text: "Установить пароль", onclick: () => act({ password: pw.value }, "Пароль изменён, старые входы сброшены") }),
      el("button", { class: "nav-btn", type: "button", text: "Новый ключ 2FA (сменил телефон)", onclick: () => act({ reset2fa: true }) }),
      el("button", { class: "nav-btn danger", type: "button", text: u.active === false ? "Включить доступ" : "Отключить доступ",
        onclick: () => act({ active: u.active === false }) }),
      msg)));
  return c;
}

async function onStaffAdd(e) {
  e.preventDefault();
  const f = e.target;
  $("staffError").textContent = "";
  try {
    const r = await api("/api/admin/staff", "POST", { name: f.name.value, login: f.login.value.trim().toLowerCase(), role: f.role.value, password: f.password.value });
    showTotp(`Сотрудник ${r.staff.name} добавлен — подключите 2FA на его телефоне`, r.otpauth, r.totp);
    f.reset();
    await loadStaff();
  } catch (ex) { $("staffError").textContent = ex.message; }
}

// ---------- Отчёты ----------
let report = null;
const SRC_RU = { site: "сайт", phone: "телефон", walk_in: "с улицы", other: "другое" };

function setPeriod(p) {
  const now = new Date(today() + "T00:00:00Z");
  const y = now.getUTCFullYear(), m = now.getUTCMonth();
  let from, to;
  if (p === "month") { from = iso(Date.UTC(y, m, 1)); to = iso(Date.UTC(y, m + 1, 0)); }
  else if (p === "prev") { from = iso(Date.UTC(y, m - 1, 1)); to = iso(Date.UTC(y, m, 0)); }
  else { const n = Number(p); from = iso(+now - (n - 1) * dayMs); to = today(); }
  $("repFrom").value = from; $("repTo").value = to;
  document.querySelectorAll("[data-period]").forEach(b => b.classList.toggle("on", b.dataset.period === p));
  loadReports();
}

async function loadReports() {
  $("repNote").textContent = "Загружаю…";
  try {
    report = await api(`/api/admin/reports?from=${$("repFrom").value}&to=${$("repTo").value}`);
    renderReports();
  } catch (ex) { $("repNote").textContent = ex.message; }
}

function renderReports() {
  const r = report, m = r.money;
  $("repNote").textContent = `${fmtDate(r.from)}.${r.from.slice(0, 4)} – ${fmtDate(r.to)}.${r.to.slice(0, 4)} · ${r.days} дн. · брони учитываются по дате заезда`;
  const tile = (val, label, cls = "") => el("div", { class: "stat " + cls }, el("b", { text: val }), document.createTextNode(label));
  $("repStats").replaceChildren(
    tile(money(m.received), "получено"),
    tile(money(m.cash), "наличными"),
    tile(money(m.card), "картой"),
    tile(money(m.debts), "долги гостей", m.debts ? "warn" : ""),
    tile(r.occupancy + "%", "средняя загрузка"),
    tile(String(r.bedNights), "койко-ночей"),
    tile(money(r.avgPrice), "средняя цена за ночь"),
    tile(String(r.counts.bookings), `броней · гостей: ${r.counts.guests}`),
    tile(String(r.counts.cancelled), `отмен · авто: ${r.counts.autoCancelled}`),
    tile(money(m.penalties), `штрафы · вернуть: ${money(m.refundsDue)}`),
    tile(`${r.services.transfers} / ${r.services.tours}`, "трансферов / туров"),
    tile(money(r.services.doneSum), "услуги выполнены (≈)")
  );
  // daily occupancy bars
  $("repChart").replaceChildren(...r.daily.map(d => {
    const pct = r.capacity ? Math.round(d.beds / r.capacity * 100) : 0;
    const bar = el("div", { class: "occ-bar " + (pct >= 90 ? "hi" : pct >= 50 ? "mid" : ""), style: `height:${Math.max(pct, 2)}%`, title: `${fmtDate(d.date)}: ${d.beds} из ${r.capacity} мест (${pct}%) · заездов ${d.checkIns}, выездов ${d.checkOuts}` });
    return el("div", { class: "occ-col" }, el("span", { class: "occ-pct", text: pct ? pct + "%" : "" }), bar,
      el("span", { class: "occ-day", text: d.date.slice(8, 10) }));
  }));
  // per room
  $("repRooms").replaceChildren(
    el("thead", {}, el("tr", {}, ...["Номер", "Мест", "Броней", "Койко-ночей", "Загрузка", "Сумма броней"].map(h => el("th", { text: h })))),
    el("tbody", {}, ...r.byRoom.map(x => el("tr", {},
      el("td", { text: x.name }), el("td", { text: String(x.capacity) }), el("td", { text: String(x.bookings) }),
      el("td", { text: String(x.bedNights) }), el("td", { text: (x.capacity ? Math.round(x.bedNights / (x.capacity * r.days) * 100) : 0) + "%" }),
      el("td", { text: money(x.revenue) })))));
  $("repSources").replaceChildren(...(Object.entries(r.counts.bySource).length
    ? Object.entries(r.counts.bySource).map(([k, v]) => el("span", { class: "chip", text: `${SRC_RU[k] || k}: ${v}` }))
    : [el("span", { class: "muted", text: "нет броней" })]));
  $("repRows").replaceChildren(
    el("thead", {}, el("tr", {}, ...["№", "Заезд", "Выезд", "Номер", "Гость", "Оплата", "Статус", "Сумма", "Оплачено"].map(h => el("th", { text: h })))),
    el("tbody", {}, ...r.rows.map(x => el("tr", {},
      el("td", { text: String(x.id) }), el("td", { text: fmtDate(x.checkIn) }), el("td", { text: fmtDate(x.checkOut) }),
      el("td", { text: x.room }), el("td", { text: x.name }), el("td", { text: x.method === "cash" ? "нал" : "карта" }),
      el("td", { text: STATUS_RU[x.status] || x.status }), el("td", { text: money(x.total) }), el("td", { text: money(x.paid) })))));
}

function downloadCsv() {
  if (!report) return;
  const head = ["№", "Заезд", "Выезд", "Ночей", "Номер", "Гостей", "Имя", "Телефон", "Источник", "Оплата", "Статус", "Сумма", "Оплачено", "Штраф"];
  // CSV-injection safe: values starting with = + - @ get a leading apostrophe
  const cell = (v) => { let s = String(v ?? ""); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const lines = [head.map(cell).join(";"), ...report.rows.map(x => [x.id, x.checkIn, x.checkOut, x.nights, x.room, x.guests, x.name, x.phone,
    SRC_RU[x.source] || x.source, x.method === "cash" ? "наличные" : "карта", STATUS_RU[x.status] || x.status, x.total, x.paid, x.penalty].map(cell).join(";"))];
  const blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `elite-hostel-${report.from}_${report.to}.csv`;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

async function init() {
  $("loginForm").addEventListener("submit", onLogin);
  $("setupForm").addEventListener("submit", onSetup);
  $("totpDone").addEventListener("click", () => { $("totpModal").hidden = true; $("totpSecret").textContent = ""; });
  $("totpCopy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("totpSecret").textContent.replace(/\s/g, "")); $("totpCopy").textContent = "Скопировано ✓"; }
    catch (e) { $("totpCopy").textContent = "Выделите ключ и скопируйте вручную"; }
  });
  $("staffForm").addEventListener("submit", onStaffAdd);
  document.querySelectorAll("[data-period]").forEach(b => b.addEventListener("click", () => setPeriod(b.dataset.period)));
  $("repGo").addEventListener("click", loadReports);
  $("repCsv").addEventListener("click", downloadCsv);
  $("logoutBtn").addEventListener("click", onLogout);
  $("newForm").addEventListener("submit", onNew);
  document.querySelectorAll(".tabs button").forEach(b => b.addEventListener("click", () => switchTab(b.dataset.tab)));
  ["input", "change"].forEach(ev => {
    $("search").addEventListener(ev, renderList);
    $("statusFilter").addEventListener(ev, renderList);
    $("showPast").addEventListener(ev, renderList);
    $("gridStart").addEventListener(ev, renderGrid);
  });
  ["change", "input"].forEach(ev => { $("svcFilter").addEventListener(ev, renderServicesTab); $("svcPast").addEventListener(ev, renderServicesTab); });
  $("gridStart").value = iso(dms(today()) - 2 * dayMs);
  $("gridDays").addEventListener("change", renderGrid);
  $("gridPrev").addEventListener("click", () => shiftGrid(-7));
  $("gridNext").addEventListener("click", () => shiftGrid(7));
  $("gridToday").addEventListener("click", () => { $("gridStart").value = iso(dms(today()) - 2 * dayMs); renderGrid(); });
  $("modalClose").addEventListener("click", closeModal);
  $("modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  try {
    const u = await api("/api/admin/me");
    showApp(u);
    await load();
  } catch (e) { await showLoginOrSetup(); }
  setInterval(() => { if (!$("appView").hidden && $("modal").hidden && !document.querySelector("details[open]")) load(); }, 60000);
}

document.addEventListener("DOMContentLoaded", init);

// ---------- Chessboard: scroll sideways by dragging with the mouse (touch swipes work natively) ----------
(function initChessDrag() {
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", initChessDrag); return; }
  const w = document.getElementById("chessWrap");
  if (!w) return;
  let down = false, moved = false, suppress = false, sx = 0, sl = 0;
  w.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;  // fingers already swipe natively
    down = true; moved = false; sx = e.clientX; sl = w.scrollLeft;
  });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (!moved && Math.abs(dx) > 5) { moved = true; w.classList.add("dragging"); }
    if (moved) { w.scrollLeft = sl - dx; e.preventDefault(); }
  });
  addEventListener("pointerup", () => {
    if (!down) return;
    down = false;
    w.classList.remove("dragging");
    if (moved) { suppress = true; setTimeout(() => { suppress = false; }, 250); }
  });
  // a drag must not open a booking or create one on the cell where the mouse was released
  w.addEventListener("click", (e) => { if (suppress) { e.stopPropagation(); e.preventDefault(); suppress = false; } }, true);
})();
