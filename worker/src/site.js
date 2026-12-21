// =============================================================================
// idk plus — storefront + hidden admin panel (single page, Dark Glass)
// -----------------------------------------------------------------------------
// Everything is inlined: no external CSS/JS, no build step. The only remote
// assets are the brand logo and the default banner supplied by the operator.
// =============================================================================

export const BRAND = {
  name: 'idk plus',
  logo: 'https://i.postimg.cc/ZK45qXtF/5EFE5939-F8E2-4690-9D55-42D56960DA8B.png',
  banner: 'https://i.postimg.cc/jqGkQrdD/C9C8D46A-3CDD-4E4D-8169-21A60D49875C.jpg',
  developer: 'dev idk (@x_arw)',
  channel: '@xar_ipa',
};

export function renderIndex() {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#07080c">
<meta name="robots" content="noindex, nofollow">
<title>idk plus — المتجر</title>
<link rel="icon" href="${BRAND.logo}">
<style>
:root{
  --bg:#07080c; --surface:rgba(255,255,255,.055); --surface-2:rgba(255,255,255,.09);
  --line:rgba(255,255,255,.10); --line-2:rgba(255,255,255,.16);
  --ink:#f4f6fb; --muted:#98a0b3; --faint:#6b7285;
  --accent:#4f8dfd; --accent-2:#7b5cff; --ok:#31c48d; --warn:#f5a524; --bad:#f05a6a;
  --radius:20px;
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html{scroll-behavior:smooth}
body{
  margin:0;min-height:100vh;color:var(--ink);
  font-family:-apple-system,BlinkMacSystemFont,"SF Arabic","Segoe UI",Tahoma,system-ui,sans-serif;
  background:
    radial-gradient(1100px 600px at 85% -10%, rgba(79,141,253,.20), transparent 60%),
    radial-gradient(900px 520px at -10% 20%, rgba(123,92,255,.16), transparent 60%),
    var(--bg);
  background-attachment:fixed;
  line-height:1.6;overflow-x:hidden;
}
a{color:var(--accent);text-decoration:none}
img{max-width:100%;display:block}
.wrap{max-width:1080px;margin:0 auto;padding:0 18px}

/* ---------------- header ---------------- */
header{
  position:sticky;top:0;z-index:30;
  backdrop-filter:saturate(160%) blur(20px);-webkit-backdrop-filter:saturate(160%) blur(20px);
  background:rgba(7,8,12,.62);border-bottom:1px solid var(--line);
}
.bar{display:flex;align-items:center;gap:12px;height:66px}
.brand{display:flex;align-items:center;gap:11px;min-width:0}
.brand img{width:38px;height:38px;border-radius:11px;object-fit:cover;
  box-shadow:0 8px 22px -10px rgba(79,141,253,.9);flex:none}
.brand b{font-size:16px;letter-spacing:.2px;white-space:nowrap}
.brand span{display:block;font-size:11px;color:var(--muted);font-weight:400}
.spacer{flex:1}
.btn{
  font:inherit;font-size:13px;font-weight:700;color:var(--ink);cursor:pointer;
  border:1px solid var(--line-2);background:var(--surface);border-radius:12px;
  padding:9px 15px;transition:transform .12s ease,background .18s ease,border-color .18s ease;
}
.btn:hover{background:var(--surface-2)}
.btn:active{transform:scale(.97)}
.btn.primary{
  border:none;color:#fff;
  background:linear-gradient(140deg,var(--accent),#3d6fe0);
  box-shadow:0 14px 30px -16px rgba(79,141,253,.95);
}
.btn.ghost{background:transparent}
.btn.danger{color:var(--bad);border-color:rgba(240,90,106,.35);background:rgba(240,90,106,.08)}
.btn.ok{color:var(--ok);border-color:rgba(49,196,141,.35);background:rgba(49,196,141,.08)}
.btn.sm{padding:7px 11px;font-size:12px;border-radius:10px}
.btn:disabled{opacity:.5;cursor:not-allowed}

/* ---------------- hero ---------------- */
.hero{padding:56px 0 26px;text-align:center}
.badge-dot{display:inline-flex;align-items:center;gap:7px;font-size:11.5px;font-weight:700;
  color:var(--muted);background:var(--surface);border:1px solid var(--line);
  padding:6px 12px;border-radius:999px;margin-bottom:18px}
.badge-dot i{width:7px;height:7px;border-radius:50%;background:var(--ok);
  box-shadow:0 0 0 4px rgba(49,196,141,.15)}
.hero h1{font-size:clamp(30px,7vw,54px);line-height:1.08;margin:0 0 12px;font-weight:800;
  background:linear-gradient(180deg,#fff,#c9d3ff);-webkit-background-clip:text;background-clip:text;
  -webkit-text-fill-color:transparent}
.hero p{max-width:620px;margin:0 auto 26px;color:var(--muted);font-size:15px}
.hero-logo{width:92px;height:92px;margin:0 auto 20px;border-radius:26px;object-fit:cover;
  box-shadow:0 24px 60px -20px rgba(79,141,253,.9);border:1px solid var(--line-2)}
.cta{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.cta .btn{padding:13px 22px;font-size:14px;border-radius:14px}

/* ---------------- cards ---------------- */
.card{
  background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.02));
  border:1px solid var(--line);border-radius:var(--radius);
  backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
  padding:20px;margin:14px 0;
}
.section-title{display:flex;align-items:center;gap:10px;margin:34px 0 6px}
.section-title h2{font-size:17px;margin:0;font-weight:750}
.section-title .spacer{flex:1}
.section-title .count{font-size:11.5px;color:var(--muted)}

/* status */
.status{display:grid;grid-template-columns:1fr auto;gap:16px;align-items:center}
.status .label{font-size:12px;color:var(--muted);margin-bottom:5px}
.status .value{font-size:15px;font-weight:700;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.status .udid{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;
  color:var(--muted);direction:ltr;unicode-bidi:embed;word-break:break-all}
.pill{font-size:11.5px;font-weight:700;padding:5px 11px;border-radius:999px;white-space:nowrap}
.pill.on{color:var(--ok);background:rgba(49,196,141,.12);border:1px solid rgba(49,196,141,.3)}
.pill.off{color:var(--bad);background:rgba(240,90,106,.12);border:1px solid rgba(240,90,106,.3)}
.pill.warn{color:var(--warn);background:rgba(245,165,36,.12);border:1px solid rgba(245,165,36,.3)}
.hint{font-size:12px;color:var(--faint);margin-top:12px}

/* apps */
.apps{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:14px;margin-top:14px}
.app{
  position:relative;overflow:hidden;border-radius:18px;border:1px solid var(--line);
  background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.015));
  transition:transform .16s ease,border-color .16s ease;
}
.app:hover{transform:translateY(-3px);border-color:var(--line-2)}
.app .thumb{aspect-ratio:1/1;width:100%;object-fit:cover;background:#0d0f16}
.app .body{padding:11px 12px 13px}
.app .name{font-size:13px;font-weight:700;line-height:1.35;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.app .sub{font-size:11px;color:var(--muted);margin-top:3px;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.app .tag{font-size:10px;font-weight:700;color:var(--accent);
  background:rgba(79,141,253,.12);border:1px solid rgba(79,141,253,.25);
  padding:2px 7px;border-radius:999px;display:inline-block;margin-top:8px}

/* ---------------- admin ---------------- */
.overlay{
  position:fixed;inset:0;z-index:60;display:none;
  background:rgba(3,4,8,.6);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
  padding:18px;overflow:auto;
}
.overlay.open{display:block}
.panel{
  max-width:920px;margin:24px auto;background:linear-gradient(180deg,#12141c,#0b0d13);
  border:1px solid var(--line-2);border-radius:22px;padding:22px;
  box-shadow:0 40px 90px -30px #000;
}
.panel .head{display:flex;align-items:center;gap:12px;margin-bottom:18px;flex-wrap:wrap}
.panel .head h2{margin:0;font-size:18px}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:18px}
.stat{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px}
.stat .n{font-size:24px;font-weight:800}
.stat .l{font-size:11.5px;color:var(--muted)}
label{display:block;font-size:11.5px;color:var(--muted);margin-bottom:6px;font-weight:700}
input,select{
  width:100%;padding:11px 12px;border-radius:11px;background:#0a0c12;color:var(--ink);
  border:1px solid var(--line);font:inherit;font-size:13px;
}
input:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px rgba(79,141,253,.16)}
.field{margin-bottom:12px}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
table{width:100%;border-collapse:collapse;font-size:12.5px}
th,td{padding:10px 8px;text-align:right;border-bottom:1px solid var(--line);vertical-align:middle}
th{color:var(--muted);font-size:11px;font-weight:700}
tr:last-child td{border-bottom:none}
.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;direction:ltr;unicode-bidi:embed;font-size:11px}
.users-wrap{overflow-x:auto}
.empty{text-align:center;padding:30px 10px;color:var(--muted);font-size:13px}
.err{background:rgba(240,90,106,.1);border:1px solid rgba(240,90,106,.3);color:var(--bad);
  border-radius:11px;padding:10px 13px;font-size:12px;margin-bottom:12px}
.okbox{background:rgba(49,196,141,.1);border:1px solid rgba(49,196,141,.3);color:var(--ok);
  border-radius:11px;padding:10px 13px;font-size:12px;margin-bottom:12px}
.modal{
  position:fixed;inset:0;z-index:70;display:none;place-items:center;
  background:rgba(3,4,8,.7);backdrop-filter:blur(8px);padding:18px;
}
.modal.open{display:grid}
.modal .box{max-width:360px;width:100%;background:#12141c;border:1px solid var(--line-2);
  border-radius:18px;padding:20px}
.toast{
  position:fixed;bottom:22px;left:50%;transform:translateX(-50%) translateY(120px);
  background:#171a23;border:1px solid var(--line-2);color:var(--ink);padding:12px 18px;
  border-radius:12px;font-size:13px;font-weight:700;opacity:0;transition:.28s cubic-bezier(.2,.8,.2,1);
  z-index:90;max-width:calc(100vw - 32px);box-shadow:0 20px 50px -20px #000}
.toast.show{transform:translateX(-50%) translateY(0);opacity:1}

/* footer */
footer{margin-top:48px;border-top:1px solid var(--line);padding:26px 0 40px;text-align:center}
footer .fbrand{font-weight:800;font-size:15px}
footer .fmeta{color:var(--muted);font-size:12.5px;margin-top:6px}
footer .fmeta a{color:var(--accent)}
footer .copy{color:var(--faint);font-size:11px;margin-top:12px}

.hidden{display:none !important}
.center{text-align:center}
.mt{margin-top:14px}
@media(max-width:640px){
  .status{grid-template-columns:1fr}
  .grid3{grid-template-columns:1fr}
  .hero{padding:38px 0 18px}
  th:nth-child(4),td:nth-child(4){display:none}
}
</style>
</head>
<body>

<header>
  <div class="wrap bar">
    <div class="brand">
      <img src="${BRAND.logo}" alt="idk plus">
      <div>
        <b id="brandName">idk plus</b>
        <span>متجر التطبيقات الخاص</span>
      </div>
    </div>
    <div class="spacer"></div>
    <button class="btn ghost" id="btnManage" type="button">إدارة</button>
  </div>
</header>

<main class="wrap">

  <section class="hero">
    <img class="hero-logo" src="${BRAND.logo}" alt="idk plus">
    <div class="badge-dot"><i></i> متجر idk plus — بوابة التفعيل</div>
    <h1>idk plus</h1>
    <p>اسحب معرّف جهازك (UDID) مرة واحدة، وسيظهر حالة اشتراكك هنا تلقائيًا بعد الرجوع من الإعدادات.</p>
    <div class="cta">
      <a class="btn primary" href="/udid.mobileconfig" id="btnUdid">اسحب UDID الآن</a>
      <button class="btn" id="btnCheck" type="button">فحص الحالة</button>
    </div>
    <p class="hint">بعد تثبيت الملف في الإعدادات، عُد إلى هذه الصفحة وسيتم الفحص تلقائيًا.</p>
  </section>

  <section class="card">
    <div class="status">
      <div>
        <div class="label">حالة الاشتراك</div>
        <div class="value" id="statusValue"><span class="pill warn">بانتظار السحب</span></div>
        <div class="udid" id="statusUdid">لم يتم التعرف على الجهاز بعد</div>
      </div>
      <button class="btn sm" id="btnRefresh" type="button">تحديث</button>
    </div>
  </section>

  <div class="section-title">
    <h2>التطبيقات</h2>
    <div class="spacer"></div>
    <span class="count" id="appsCount"></span>
  </div>
  <section>
    <div class="apps" id="appsGrid">
      <div class="empty" style="grid-column:1/-1">جارٍ التحميل…</div>
    </div>
  </section>

</main>

<footer>
  <div class="wrap">
    <div class="fbrand">idk plus</div>
    <div class="fmeta">المطور: <a href="https://t.me/x_arw" dir="ltr">dev idk (@x_arw)</a> &nbsp;•&nbsp; القناة: <a href="https://t.me/xar_ipa" dir="ltr">@xar_ipa</a></div>
    <div class="copy">idk plus — جميع الحقوق محفوظة</div>
  </div>
</footer>

<!-- ============ hidden admin panel ============ -->
<div class="overlay" id="adminOverlay" role="dialog" aria-modal="true">
  <div class="panel">
    <div class="head">
      <h2>لوحة الإدارة</h2>
      <div class="spacer"></div>
      <button class="btn sm ghost" id="btnAdminClose" type="button">إغلاق</button>
    </div>

    <div id="adminLogin">
      <div class="field">
        <label for="adminKey">مفتاح الإدارة (Bearer ADMIN_KEY)</label>
        <input id="adminKey" type="password" autocomplete="current-password" placeholder="أدخل المفتاح">
      </div>
      <button class="btn primary" id="btnAdminLogin" type="button">دخول</button>
    </div>

    <div id="adminBody" class="hidden">
      <div class="grid3">
        <div class="stat"><div class="n" id="statTotal">0</div><div class="l">إجمالي المشتركين</div></div>
        <div class="stat"><div class="n" id="statActive">0</div><div class="l">الاشتراكات الفعّالة</div></div>
        <div class="stat"><div class="n" id="statOff">0</div><div class="l">غير مفعّلة</div></div>
      </div>

      <div id="adminMsg"></div>

      <div class="card" style="margin:0 0 16px">
        <div class="row">
          <div style="flex:2;min-width:180px">
            <label for="newUdid">UDID</label>
            <input id="newUdid" class="mono" placeholder="مثال: 00008110-001A2B3C4D5E">
          </div>
          <div style="flex:2;min-width:140px">
            <label for="newName">اسم الجهاز</label>
            <input id="newName" placeholder="iPhone">
          </div>
          <div style="flex:1;min-width:120px">
            <label for="newActive">الحالة</label>
            <select id="newActive">
              <option value="active">مفعّل</option>
              <option value="inactive">غير مفعّل</option>
            </select>
          </div>
          <div style="flex:0;align-self:end">
            <button class="btn primary" id="btnAdd" type="button">إضافة / تحديث</button>
          </div>
        </div>
      </div>

      <div class="users-wrap">
        <table>
          <thead>
            <tr>
              <th>UDID / الجهاز</th>
              <th>الحالة</th>
              <th>أضيف</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody id="usersBody">
            <tr><td colspan="4" class="empty">جارٍ التحميل…</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>

<!-- key modal -->
<div class="modal" id="keyModal" role="dialog" aria-modal="true">
  <div class="box">
    <h3 style="margin:0 0 6px;font-size:15px">مفتاح الإدارة</h3>
    <p class="hint" style="margin:0 0 12px">أدخل مفتاح الإدارة للوصول إلى اللوحة.</p>
    <div class="field">
      <input id="modalKey" type="password" placeholder="ADMIN_KEY">
    </div>
    <div class="row">
      <button class="btn primary" id="btnModalLogin" type="button">دخول</button>
      <button class="btn ghost" id="btnModalCancel" type="button">إلغاء</button>
    </div>
  </div>
</div>

<div class="toast" id="toast"></div>

<script>
(function () {
  'use strict';

  var LOGO = ${JSON.stringify(BRAND.logo)};
  var BANNER = ${JSON.stringify(BRAND.banner)};
  var state = { udid: '', key: '' };

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function toast(msg, ok) {
    var t = $('toast');
    t.textContent = msg;
    t.style.borderColor = ok === false ? 'rgba(240,90,106,.5)' : 'rgba(49,196,141,.45)';
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function cookie(name) {
    var parts = document.cookie.split(';');
    for (var i = 0; i < parts.length; i++) {
      var c = parts[i].trim();
      if (c.indexOf(name + '=') === 0) return decodeURIComponent(c.slice(name.length + 1));
    }
    return '';
  }

  // ------------------------------------------------------------------ status
  function currentUdid() {
    if (state.udid) return state.udid;
    var q = new URLSearchParams(location.search).get('udid');
    if (q) { state.udid = q; saveUdid(q); return q; }
    var saved = localStorage.getItem('idk_udid');
    if (saved) state.udid = saved;
    return state.udid || '';
  }
  function saveUdid(v) { localStorage.setItem('idk_udid', v); }

  async function refreshStatus() {
    var udid = currentUdid();
    var value = $('statusValue'), text = $('statusUdid');
    if (!udid) {
      value.innerHTML = '<span class="pill warn">بانتظار السحب</span>';
      text.textContent = 'لم يتم التعرف على الجهاز بعد';
      return;
    }
    value.innerHTML = '<span class="pill warn">جارٍ الفحص…</span>';
    text.textContent = udid;
    try {
      var res = await fetch('/api/check?udid=' + encodeURIComponent(udid), { cache: 'no-store' });
      var data = await res.json();
      if (data.active) {
        value.innerHTML = '<span class="pill on">اشتراك فعّال</span>';
        text.textContent = udid + (data.name ? ' — ' + data.name : '') + (data.model ? ' (' + data.model + ')' : '');
      } else {
        value.innerHTML = '<span class="pill off">غير مشترك</span>';
        text.textContent = udid + ' — لم يتم تفعيل هذا الجهاز بعد';
      }
    } catch (e) {
      value.innerHTML = '<span class="pill warn">تعذّر الفحص</span>';
      text.textContent = udid;
    }
  }

  async function pollNonce() {
    var nonce = cookie('idk_nonce');
    if (!nonce) return;
    try {
      var res = await fetch('/api/status?nonce=' + encodeURIComponent(nonce), { cache: 'no-store' });
      var data = await res.json();
      if (data.done && data.udid) {
        state.udid = data.udid;
        saveUdid(data.udid);
        document.cookie = 'idk_nonce=; Max-Age=0; path=/';
        toast('تم استلام معرّف الجهاز');
        refreshStatus();
      }
    } catch (e) { /* ignore */ }
  }

  // ------------------------------------------------------------------ apps
  async function loadApps() {
    var grid = $('appsGrid');
    try {
      var res = await fetch('/api/apps', { cache: 'no-store' });
      var data = await res.json();
      var apps = data.apps || [];
      $('appsCount').textContent = apps.length ? apps.length + ' تطبيق' : '';
      if (!apps.length) {
        grid.innerHTML = '<div class="empty" style="grid-column:1/-1">لا توجد تطبيقات حاليًا</div>';
        return;
      }
      grid.innerHTML = '';
      apps.forEach(function (app) {
        var card = el('div', 'app');
        var img = el('img', 'thumb');
        img.src = app.icon || BANNER;
        img.alt = app.name || '';
        img.loading = 'lazy';
        img.onerror = function () { img.src = BANNER; };
        var body = el('div', 'body');
        body.appendChild(el('div', 'name', app.name || 'تطبيق'));
        body.appendChild(el('div', 'sub', app.subtitle || app.developer || ''));
        if (app.tag) body.appendChild(el('span', 'tag', app.tag));
        card.appendChild(img);
        card.appendChild(body);
        grid.appendChild(card);
      });
    } catch (e) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1">تعذّر تحميل التطبيقات</div>';
    }
  }

  // ------------------------------------------------------------------ admin
  function adminKey() {
    if (state.key) return state.key;
    state.key = sessionStorage.getItem('idk_admin_key') || '';
    return state.key;
  }
  function setAdminKey(v) {
    state.key = v;
    if (v) sessionStorage.setItem('idk_admin_key', v);
    else sessionStorage.removeItem('idk_admin_key');
  }
  function authHeaders() {
    return { 'Authorization': 'Bearer ' + adminKey() };
  }

  function openAdmin() {
    $('adminOverlay').classList.add('open');
    if (adminKey()) { showAdminBody(); loadUsers(); }
    else { showAdminLogin(); }
  }
  function closeAdmin() { $('adminOverlay').classList.remove('open'); }
  function showAdminLogin() {
    $('adminLogin').classList.remove('hidden');
    $('adminBody').classList.add('hidden');
    setTimeout(function () { $('adminKey').focus(); }, 50);
  }
  function showAdminBody() {
    $('adminLogin').classList.add('hidden');
    $('adminBody').classList.remove('hidden');
  }

  async function adminFetch(path, opts) {
    opts = opts || {};
    opts.headers = Object.assign({}, authHeaders(), opts.headers || {});
    var res = await fetch(path, opts);
    if (res.status === 401) {
      setAdminKey('');
      showAdminLogin();
      throw new Error('مفتاح غير صحيح');
    }
    return res;
  }

  async function loadUsers() {
    var body = $('usersBody');
    body.innerHTML = '<tr><td colspan="4" class="empty">جارٍ التحميل…</td></tr>';
    try {
      var res = await adminFetch('/api/admin/users');
      var data = await res.json();
      var users = data.users || [];
      $('statTotal').textContent = users.length;
      $('statActive').textContent = users.filter(function (u) { return u.active; }).length;
      $('statOff').textContent = users.filter(function (u) { return !u.active; }).length;
      if (!users.length) {
        body.innerHTML = '<tr><td colspan="4" class="empty">لا يوجد مشتركين بعد</td></tr>';
        return;
      }
      body.innerHTML = '';
      users.forEach(function (u) { body.appendChild(userRow(u)); });
    } catch (e) {
      body.innerHTML = '<tr><td colspan="4" class="empty">' + e.message + '</td></tr>';
    }
  }

  function userRow(u) {
    var tr = document.createElement('tr');
    var td1 = document.createElement('td');
    var top = el('div', '', u.name || 'جهاز');
    var udid = el('div', 'mono', u.udid || '');
    td1.appendChild(top); td1.appendChild(udid);
    if (u.model) td1.appendChild(el('div', 'mono', u.model));

    var td2 = document.createElement('td');
    td2.appendChild(el('span', 'pill ' + (u.active ? 'on' : 'off'), u.active ? 'مفعّل' : 'غير مفعّل'));

    var td3 = document.createElement('td');
    td3.appendChild(el('span', 'mono', u.createdAt ? String(u.createdAt) : ''));

    var td4 = document.createElement('td');
    var toggle = el('button', 'btn sm ' + (u.active ? 'danger' : 'ok'), u.active ? 'تعطيل' : 'تفعيل');
    toggle.type = 'button';
    toggle.onclick = function () { toggleUser(u); };
    var del = el('button', 'btn sm danger', 'حذف');
    del.type = 'button';
    del.onclick = function () { deleteUser(u); };
    td4.appendChild(toggle); td4.appendChild(document.createTextNode(' ')); td4.appendChild(del);

    tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3); tr.appendChild(td4);
    return tr;
  }

  function adminMsg(text, ok) {
    var box = $('adminMsg');
    box.innerHTML = '';
    if (!text) return;
    box.appendChild(el('div', ok === false ? 'err' : 'okbox', text));
    clearTimeout(box._t);
    box._t = setTimeout(function () { box.innerHTML = ''; }, 4000);
  }

  async function addUser() {
    var udid = $('newUdid').value.trim();
    var name = $('newName').value.trim();
    var active = $('newActive').value === 'active';
    if (!udid) { adminMsg('أدخل UDID', false); return; }
    try {
      var res = await adminFetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ udid: udid, name: name, active: active })
      });
      var data = await res.json();
      if (!res.ok) throw new Error(data.message || 'فشل الإضافة');
      adminMsg('تم حفظ المشترك');
      $('newUdid').value = ''; $('newName').value = '';
      loadUsers();
    } catch (e) { adminMsg(e.message, false); }
  }

  async function toggleUser(u) {
    try {
      var res = await adminFetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ udid: u.udid, action: u.active ? 'disable' : 'enable' })
      });
      if (!res.ok) { var d = await res.json(); throw new Error(d.message || 'فشل'); }
      loadUsers();
    } catch (e) { adminMsg(e.message, false); }
  }

  async function deleteUser(u) {
    if (!confirm('حذف المشترك ' + u.udid + '؟')) return;
    try {
      var res = await adminFetch('/api/admin/users?udid=' + encodeURIComponent(u.udid), { method: 'DELETE' });
      if (!res.ok) { var d = await res.json(); throw new Error(d.message || 'فشل الحذف'); }
      toast('تم الحذف');
      loadUsers();
    } catch (e) { adminMsg(e.message, false); }
  }

  async function tryLogin(inputId) {
    var key = $(inputId).value.trim();
    if (!key) return;
    setAdminKey(key);
    try {
      var res = await fetch('/api/admin/users', { headers: authHeaders() });
      if (res.status === 401) { setAdminKey(''); showAdminLogin(); adminMsg('مفتاح غير صحيح', false); return; }
      if (!res.ok) throw new Error('تعذّر الدخول');
      showAdminBody();
      loadUsers();
    } catch (e) { adminMsg(e.message, false); }
  }

  // ------------------------------------------------------------------ events
  $('btnCheck').onclick = refreshStatus;
  $('btnRefresh').onclick = refreshStatus;
  $('btnUdid').onclick = function () { setTimeout(pollNonce, 1200); };
  $('btnManage').onclick = openAdmin;
  $('btnAdminClose').onclick = closeAdmin;
  $('btnAdminLogin').onclick = function () { tryLogin('adminKey'); };
  $('btnAdd').onclick = addUser;
  $('btnModalLogin').onclick = function () { tryLogin('modalKey'); };
  $('btnModalCancel').onclick = function () { $('keyModal').classList.remove('open'); };

  $('adminOverlay').addEventListener('click', function (e) {
    if (e.target === $('adminOverlay')) closeAdmin();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeAdmin(); $('keyModal').classList.remove('open'); }
  });

  window.addEventListener('pageshow', function (e) { if (e.persisted) refreshStatus(); });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) { pollNonce(); refreshStatus(); }
  });

  // ------------------------------------------------------------------ init
  currentUdid();
  refreshStatus();
  pollNonce();
  loadApps();
  setInterval(pollNonce, 5000);
})();
</script>
</body>
</html>`;
}
