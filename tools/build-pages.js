/* =====================================================================
   TẠO CÁC TRANG NỘI DUNG RIÊNG (SEO) TỪ index.html
   Chạy: node tools/build-pages.js   (từ thư mục Code)

   - Lời văn khấn lấy thẳng từ TEMPLATES trong index.html → trang và app luôn khớp.
   - Thuật toán âm lịch lấy thẳng từ khối ==CORE_START== … ==CORE_END== của index.html.
   - Sinh ra: van-khan-ngay-gio.html, van-khan-mung-mot.html, van-khan-ngay-ram.html,
     doi-ngay-gio-am-sang-duong.html và cập nhật sitemap.xml.
   Sửa index.html (văn khấn hoặc lịch) xong thì chạy lại script này rồi mới commit.
   ===================================================================== */
const fs = require('fs'), path = require('path'), vm = require('vm');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://lich-gio-chap.netlify.app';
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const between = (a, b) => {
  const i = html.indexOf(a), j = html.indexOf(b, i);
  if (i < 0 || j < 0) throw new Error('Không tìm thấy đoạn: ' + a);
  return html.slice(i, j);
};

// Lấy TEMPLATES và mã lõi âm lịch
const ctx = {};
vm.createContext(ctx);
vm.runInContext(between('const TEMPLATES = {', '\nconst VanKhan = {') + '\nthis.TEMPLATES = TEMPLATES;', ctx);
const TEMPLATES = ctx.TEMPLATES;
const CORE = between('// ==CORE_START==', '// ==CORE_END==');

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = new Date();
const isoDay = today.toISOString().slice(0, 10);

/* Lời văn khấn dạng đọc được: ô tự điền hiển thị thành [Tên người mất]… */
const LABELS = {
  NGUOI_CUNG: 'Tên người cúng', NGUOI_MAT: 'Tên người mất', DIA_CHI: 'Địa chỉ',
  NGAY_AM: 'ngày … tháng … năm … (Âm lịch)', NGAY_DUONG: 'ngày …/…/… (Dương lịch)'
};
const prayerHtml = text => esc(text).replace(/\{([A-Z_]+)\}/g, (m, k) => LABELS[k] ? `<span class="ph">[${LABELS[k]}]</span>` : m);

/* ---------- Khung trang dùng chung ---------- */
function page({ file, title, h1, description, keywords, body, extraHead = '', jsonLd }) {
  const url = `${SITE}/${file}`;
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#7a1f2b">
<!-- Trang sinh tự động bởi tools/build-pages.js — sửa ở index.html rồi chạy lại script -->
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="keywords" content="${esc(keywords)}">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/png" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-192.png">
<meta property="og:type" content="article">
<meta property="og:locale" content="vi_VN">
<meta property="og:site_name" content="Lịch Giỗ Chạp Gia Đình">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Noto+Serif:wght@400;600;700&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
<style>
  :root { --man:#7a1f2b; --man-d:#5e1620; --kem:#fdf6e3; --kem-2:#f8eac4; --vien:#efd89a; --vang:#c99a2e; --chu:#292524; --mo:#57534e; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--kem); color:var(--chu); font:17px/1.65 "Be Vietnam Pro", system-ui, "Segoe UI", Roboto, sans-serif; padding-bottom:96px; overflow-wrap:anywhere; }
  header { background:var(--man); color:var(--kem); }
  .wrap { max-width:760px; margin:0 auto; padding:0 16px; }
  header .wrap { display:flex; align-items:center; gap:12px; padding-top:12px; padding-bottom:12px; }
  header a { color:inherit; text-decoration:none; display:flex; align-items:center; gap:12px; }
  .logo { width:40px; height:40px; border-radius:50%; background:var(--vang); color:var(--man-d); display:grid; place-items:center; font:700 22px "Noto Serif", serif; flex-shrink:0; }
  .brand b { font:700 18px "Noto Serif", serif; display:block; line-height:1.2; }
  .brand small { color:var(--vien); font-size:13px; }
  nav.crumb { font-size:14px; color:var(--mo); margin:16px 0 4px; }
  nav.crumb a { color:var(--man); }
  h1 { font:700 28px/1.3 "Noto Serif", serif; color:var(--man-d); margin:4px 0 12px; }
  h2 { font:700 21px/1.35 "Noto Serif", serif; color:var(--man-d); margin:28px 0 10px; }
  p, li { color:var(--chu); }
  .lead { font-size:18px; color:var(--mo); }
  .card { background:#fffdf7; border:1px solid var(--vien); border-radius:16px; padding:18px; box-shadow:0 1px 2px rgba(0,0,0,.04); }
  .prayer { font:19px/1.9 "Noto Serif", Georgia, serif; white-space:pre-wrap; }
  .ph { background:var(--kem-2); color:var(--man-d); font-weight:600; border-radius:4px; padding:0 4px; }
  .cta { display:block; text-align:center; background:var(--man); color:#fff; font-weight:700; text-decoration:none; padding:14px 18px; border-radius:14px; margin:18px 0; box-shadow:0 2px 6px rgba(122,31,43,.25); }
  .cta:hover { background:var(--man-d); }
  .cta small { display:block; font-weight:500; opacity:.85; }
  .related { display:grid; gap:10px; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); padding:0; list-style:none; }
  .related a { display:block; background:#fff; border:1px solid var(--vien); border-radius:12px; padding:12px 14px; color:var(--man); font-weight:600; text-decoration:none; }
  .related a:hover { border-color:var(--vang); }
  .tool { display:grid; gap:12px; grid-template-columns:1fr 1fr; }
  .tool label { font-size:14px; color:var(--mo); display:block; }
  .tool select, .tool input { width:100%; max-width:100%; font:inherit; padding:12px; border:1px solid var(--vien); border-radius:12px; background:#fff; margin-top:4px; }
  table { width:100%; border-collapse:collapse; margin-top:12px; font-size:16px; }
  th, td { text-align:left; padding:9px 8px; border-bottom:1px solid var(--kem-2); }
  th { color:var(--mo); font-weight:600; font-size:14px; }
  .note { font-size:14px; color:var(--mo); }
  .result { font-size:18px; margin-top:12px; }
  footer { margin-top:40px; padding:20px 0; border-top:1px solid var(--vien); text-align:center; font-size:14px; color:var(--mo); }
  footer a { color:var(--man); }
  @media (max-width:480px) { h1 { font-size:24px; } .tool { grid-template-columns:1fr; } .prayer { font-size:18px; } }
</style>
${extraHead}
</head>
<body>
<header><div class="wrap"><a href="./" aria-label="Về ứng dụng Lịch Giỗ Chạp Gia Đình"><span class="logo" aria-hidden="true">祭</span><span class="brand"><b>Lịch Giỗ Chạp Gia Đình</b><small>&amp; Văn Khấn Tự Điền</small></span></a></div></header>
<main class="wrap">
<nav class="crumb"><a href="./">Lịch Giỗ Chạp Gia Đình</a> › ${esc(h1)}</nav>
<h1>${esc(h1)}</h1>
${body}
<h2>Xem thêm</h2>
<ul class="related">
  ${RELATED.filter(r => r.file !== file).map(r => `<li><a href="${r.file}">${esc(r.label)}</a></li>`).join('\n  ')}
  <li><a href="./">📅 Mở ứng dụng Lịch Giỗ Chạp</a></li>
</ul>
</main>
<footer class="wrap">
  <p><b>Lịch Giỗ Chạp Gia Đình &amp; Văn Khấn Tự Điền</b> · Miễn phí · Không quảng cáo · Dữ liệu lưu trên máy của bạn</p>
  <p>Phát triển bởi A Hưng · <a href="mailto:mdahahung@gmail.com">mdahahung@gmail.com</a></p>
</footer>
</body>
</html>
`;
}

const RELATED = [
  { file: 'van-khan-ngay-gio.html', label: '📜 Văn khấn ngày giỗ gia tiên' },
  { file: 'van-khan-mung-mot.html', label: '🌑 Văn khấn mùng Một' },
  { file: 'van-khan-ngay-ram.html', label: '🌕 Văn khấn ngày Rằm' },
  { file: 'doi-ngay-gio-am-sang-duong.html', label: '🔁 Đổi ngày giỗ Âm sang Dương' }
];

/* ---------- 3 trang văn khấn ---------- */
const PRAYERS = [
  {
    key: 'gio', file: 'van-khan-ngay-gio.html',
    title: 'Văn khấn ngày giỗ gia tiên (giỗ thường hằng năm) – tự điền tên',
    h1: 'Văn khấn ngày giỗ gia tiên',
    description: 'Bài văn khấn ngày giỗ gia tiên (giỗ thường, chính kỵ) đầy đủ, dễ đọc. Tự điền tên người cúng, người mất, địa chỉ và ngày Âm lịch bằng ứng dụng miễn phí.',
    keywords: 'văn khấn ngày giỗ, văn khấn giỗ gia tiên, văn khấn giỗ thường, văn khấn chính kỵ, bài cúng giỗ, văn khấn giỗ ông bà',
    lead: 'Bài văn khấn dùng trong ngày giỗ thường (chính kỵ) hằng năm, đọc trước ban thờ gia tiên khi dâng lễ.',
    tips: [
      'Ngày giỗ tính theo <b>ngày mất Âm lịch</b>, nên mỗi năm rơi vào một ngày Dương lịch khác. Có thể <a href="doi-ngay-gio-am-sang-duong.html">đổi ngày giỗ sang Dương lịch</a> để biết trước.',
      'Nếu người mất vào ngày 30 mà tháng Âm năm đó chỉ có 29 ngày, nhiều gia đình cúng vào ngày 29.',
      'Đọc chậm, rõ ràng; phần trong ngoặc vuông thay bằng thông tin của gia đình.'
    ]
  },
  {
    key: 'mung1', file: 'van-khan-mung-mot.html',
    title: 'Văn khấn mùng Một hằng tháng – cúng gia tiên và Thần linh',
    h1: 'Văn khấn mùng Một',
    description: 'Bài văn khấn mùng Một đầu tháng cúng gia tiên và Thần linh, Thổ địa, Táo quân. Xem ngày mùng Một sắp tới và tự điền tên người cúng, địa chỉ.',
    keywords: 'văn khấn mùng 1, văn khấn mùng một, văn khấn mùng 1 hàng tháng, bài cúng mùng 1, văn khấn gia tiên mùng 1',
    lead: 'Bài văn khấn ngày mùng Một đầu tháng Âm lịch, cúng gia tiên và các vị Thần linh trong nhà.',
    tips: [
      'Ngày mùng Một sắp tới: <b id="next-day">…</b>.',
      'Lễ vật thường gồm hương, hoa, trà, quả; tùy phong tục từng nhà.',
      'Phần trong ngoặc vuông thay bằng thông tin của gia đình.'
    ],
    nextLunarDay: 1
  },
  {
    key: 'ram', file: 'van-khan-ngay-ram.html',
    title: 'Văn khấn ngày Rằm (15 Âm lịch) – cúng gia tiên và Thần linh',
    h1: 'Văn khấn ngày Rằm',
    description: 'Bài văn khấn ngày Rằm (15 Âm lịch) hằng tháng cúng gia tiên và Thần linh. Xem ngày Rằm sắp tới và tự điền tên người cúng, địa chỉ bằng ứng dụng miễn phí.',
    keywords: 'văn khấn ngày rằm, văn khấn rằm hàng tháng, văn khấn 15 âm lịch, bài cúng rằm, văn khấn gia tiên ngày rằm',
    lead: 'Bài văn khấn ngày Rằm (15 Âm lịch) hằng tháng, cúng gia tiên và các vị Thần linh trong nhà.',
    tips: [
      'Ngày Rằm sắp tới: <b id="next-day">…</b>.',
      'Lễ vật thường gồm hương, hoa, trà, quả; tùy phong tục từng nhà.',
      'Phần trong ngoặc vuông thay bằng thông tin của gia đình.'
    ],
    nextLunarDay: 15
  }
];

/* Script nhỏ tính ngày mùng 1 / Rằm sắp tới (dùng lõi âm lịch của app) */
const nextDayScript = d => `<script>
${CORE}
(function(){
  var t=new Date(); t=new Date(t.getFullYear(),t.getMonth(),t.getDate());
  for (var i=0;i<=31;i++){ var x=new Date(t.getFullYear(),t.getMonth(),t.getDate()+i);
    var l=Lunar.solarToLunar(x.getDate(),x.getMonth()+1,x.getFullYear());
    if(l.day===${d}){ var p=function(n){return (n<10?'0':'')+n};
      document.getElementById('next-day').textContent=(i===0?'hôm nay, ':'')+['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'][x.getDay()]+', '+p(x.getDate())+'/'+p(x.getMonth()+1)+'/'+x.getFullYear()+(i>0?' (còn '+i+' ngày)':''); break; } }
})();
</script>`;

const written = [];
for (const P of PRAYERS) {
  const T = TEMPLATES[P.key];
  const body = `
<p class="lead">${esc(P.lead)}</p>
<a class="cta" href="./?tab=vankhan&amp;tpl=${P.key}">✍ Tự điền tên vào bài khấn này<small>Mở ứng dụng miễn phí · có chế độ đọc chữ to trên ban thờ</small></a>
<h2>Lưu ý</h2>
<ul>${P.tips.map(t => `<li>${t}</li>`).join('')}</ul>
<h2>${esc(T.ten)}</h2>
<div class="card prayer">${prayerHtml(T.noi_dung)}</div>
<a class="cta" href="./?tab=vankhan&amp;tpl=${P.key}">🕯 Mở bài khấn trong ứng dụng<small>Tự điền tên · Đọc chữ to · In ra giấy A4/A5</small></a>
${P.nextLunarDay ? nextDayScript(P.nextLunarDay) : ''}`;
  const out = page({
    file: P.file, title: P.title, h1: P.h1, description: P.description, keywords: P.keywords, body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'Article', headline: P.title, description: P.description,
      inLanguage: 'vi', url: `${SITE}/${P.file}`, image: `${SITE}/og-image.png`, dateModified: isoDay,
      author: { '@type': 'Person', name: 'A Hưng' },
      isPartOf: { '@type': 'WebSite', name: 'Lịch Giỗ Chạp Gia Đình & Văn Khấn Tự Điền', url: SITE + '/' }
    }
  });
  fs.writeFileSync(path.join(ROOT, P.file), out);
  written.push(P.file);
}

/* ---------- Trang công cụ đổi ngày giỗ Âm → Dương ---------- */
{
  const file = 'doi-ngay-gio-am-sang-duong.html';
  const title = 'Đổi ngày giỗ Âm lịch sang Dương lịch các năm – tra nhanh, miễn phí';
  const description = 'Nhập ngày giỗ theo Âm lịch, xem ngay ngày Dương lịch tương ứng của năm nay và các năm tới. Có đổi ngày Dương sang Âm, Can Chi, xử lý tháng thiếu ngày 30.';
  const dayOpts = Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}">${i < 10 ? 'mùng ' : ''}${i + 1}</option>`).join('');
  const monOpts = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">Tháng ${i === 0 ? 'Giêng' : i === 11 ? 'Chạp' : i + 1}</option>`).join('');
  const body = `
<p class="lead">Ngày giỗ tính theo Âm lịch nên mỗi năm rơi vào một ngày Dương lịch khác nhau. Chọn ngày, tháng Âm lịch của ngày giỗ để xem ngày Dương lịch các năm.</p>
<div class="card">
  <div class="tool">
    <label>Ngày (Âm lịch)<select id="d">${dayOpts}</select></label>
    <label>Tháng (Âm lịch)<select id="m">${monOpts}</select></label>
  </div>
  <table aria-live="polite"><thead><tr><th>Năm Âm lịch</th><th>Ngày Dương lịch</th><th>Còn</th></tr></thead><tbody id="rows"></tbody></table>
  <p class="note" id="note"></p>
  <a class="cta" id="save" href="./?them=1">💾 Lưu ngày giỗ này vào ứng dụng<small>Tự đếm ngược và nhắc trước 7 ngày, năm nào cũng tự đổi ngày</small></a>
</div>
<h2>Đổi ngày Dương lịch sang Âm lịch</h2>
<div class="card">
  <label class="note" for="sd">Chọn ngày Dương lịch</label>
  <div class="tool" style="grid-template-columns:1fr"><input type="date" id="sd"></div>
  <p class="result" id="sr"></p>
</div>
<h2>Cách tính</h2>
<ul>
  <li>Âm lịch Việt Nam tính theo múi giờ GMT+7, dựa trên điểm Sóc (trăng mới) và Trung khí.</li>
  <li>Năm có tháng nhuận: ngày giỗ tính theo tháng chính, không tính tháng nhuận.</li>
  <li>Giỗ ngày 30 mà tháng Âm năm đó chỉ có 29 ngày: bảng ghi rõ và lấy ngày 29.</li>
</ul>
<script>
${CORE}
(function(){
  var THU=['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
  var p=function(n){return (n<10?'0':'')+n};
  var dEl=document.getElementById('d'), mEl=document.getElementById('m');
  function today(){var t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate());}
  function render(){
    var d=+dEl.value, m=+mEl.value, t=today();
    var L=Lunar.solarToLunar(t.getDate(),t.getMonth()+1,t.getFullYear()), todayJd=L.jd, adj=false, rows='';
    for (var y=L.year; y<=L.year+5; y++){
      var dd=d, a=false;
      if (d===30 && Lunar.monthLength(m,y)===29){dd=29;a=true;adj=true;}
      var s=Lunar.lunarToSolar(dd,m,y,0), jd=Lunar.jdFromDate(s[0],s[1],s[2]), dt=new Date(s[2],s[1]-1,s[0]);
      var left=jd-todayJd;
      rows+='<tr><td>'+Lunar.yearCanChi(y)+' '+y+'</td><td><b>'+THU[dt.getDay()]+', '+p(s[0])+'/'+p(s[1])+'/'+s[2]+'</b>'+(a?' <span class="note">(tháng thiếu, ngày 29)</span>':'')+'</td><td>'+(left<0?'đã qua':left===0?'hôm nay':left+' ngày')+'</td></tr>';
    }
    document.getElementById('rows').innerHTML=rows;
    document.getElementById('note').textContent=adj?'Ghi chú: năm tháng Âm chỉ có 29 ngày thì giỗ ngày 30 được tính vào ngày 29.':'';
    document.getElementById('save').href='./?them=1&ngay='+d+'&thang='+m;
    try{history.replaceState(null,'','?ngay='+d+'&thang='+m);}catch(e){}
  }
  var q=new URLSearchParams(location.search), qd=+q.get('ngay'), qm=+q.get('thang');
  if(qd>=1&&qd<=30) dEl.value=qd; if(qm>=1&&qm<=12) mEl.value=qm;
  dEl.addEventListener('change',render); mEl.addEventListener('change',render); render();
  var sd=document.getElementById('sd'), t=today();
  sd.value=t.getFullYear()+'-'+p(t.getMonth()+1)+'-'+p(t.getDate());
  function solar(){ var v=sd.value.split('-').map(Number); if(v.length!==3||!v[0]) return;
    var l=Lunar.solarToLunar(v[2],v[1],v[0]);
    document.getElementById('sr').innerHTML='Ngày <b>'+(l.day<=10?'mùng ':'')+l.day+' '+Lunar.monthName(l.month,l.leap)+'</b> năm <b>'+Lunar.yearCanChi(l.year)+'</b> · ngày '+Lunar.dayCanChi(l.jd)+', tháng '+Lunar.monthCanChi(l.month,l.year);
  }
  sd.addEventListener('change',solar); solar();
})();
</script>`;
  const out = page({
    file, title, h1: 'Đổi ngày giỗ Âm lịch sang Dương lịch', description,
    keywords: 'đổi ngày âm sang dương, đổi ngày giỗ, ngày giỗ âm lịch năm nay, tra ngày giỗ, lịch âm dương, đổi lịch âm',
    body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Đổi ngày giỗ Âm lịch sang Dương lịch',
      url: `${SITE}/${file}`, description, inLanguage: 'vi', applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Mọi trình duyệt', offers: { '@type': 'Offer', price: '0', priceCurrency: 'VND' }
    }
  });
  fs.writeFileSync(path.join(ROOT, file), out);
  written.push(file);
}

/* ---------- sitemap.xml ---------- */
const urls = [{ loc: SITE + '/', pr: '1.0' }].concat(RELATED.map(r => ({ loc: `${SITE}/${r.file}`, pr: '0.8' })));
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'),
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${isoDay}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${u.pr}</priority>
  </url>`).join('\n')}
</urlset>
`);
written.push('sitemap.xml');
console.log('Đã tạo: ' + written.join(', '));
