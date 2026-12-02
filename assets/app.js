/* ── ตัวเลขไทย ─────────────────────────────────────── */
const TH = ['๐','๑','๒','๓','๔','๕','๖','๗','๘','๙'];
const th = n => String(n).replace(/\d/g, d => TH[+d]);

/* ── แถบความคืบหน้า + ปุ่มกลับขึ้นบน ───────────────── */
const bar = document.getElementById('progress');
const toTop = document.getElementById('toTop');
const onScroll = () => {
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  toTop.classList.toggle('on', h.scrollTop > 700);
  spy();
};
document.addEventListener('scroll', onScroll, {passive: true});
toTop.addEventListener('click', () => window.scrollTo({top: 0, behavior: 'smooth'}));

/* ── เผยเนื้อหาตอนเลื่อน ─────────────────────────────── */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, {rootMargin: '0px 0px -8% 0px', threshold: .06});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ── ไฮไลต์เมนูตามตำแหน่งที่อ่าน ───────────────────── */
const barEl = document.querySelector('.topbar');
const navLinks = [...document.querySelectorAll('.nav a')];
const links = navLinks.filter(a => a.getAttribute('href').indexOf('#r') === 0);
const secs = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);

/* ความสูงแถบเมนูจริง (จอแคบเมนูตัดบรรทัดได้ สูงกว่าเดิม) ใช้ร่วมกันทั้งการเลื่อนและการไฮไลต์ */
function barH() {
  const h = barEl ? barEl.offsetHeight : 64;
  document.documentElement.style.setProperty('--barh', h + 'px');
  return h;
}

function spy() {
  /* เกณฑ์ต้องไม่น้อยกว่าระยะที่ anchor เลื่อนไปหยุด (scroll-margin-top = --barh + 16)
     ถ้าเกณฑ์แคบกว่านั้น หัวข้อที่เพิ่งคลิกจะยังไม่ถูกนับ แล้วไฮไลต์จะค้างอยู่ที่ตำรับก่อนหน้า 1 อัน */
  const thr = barH() + 26;
  let cur = null;
  secs.forEach(s => { if (s.getBoundingClientRect().top - thr <= 0) cur = s.id; });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && secs.length) {
    cur = secs[secs.length - 1].id;
  }
  navLinks.forEach(a => {
    const h = a.getAttribute('href');
    a.classList.toggle('active', h === '#' + cur || (!cur && h === '#top'));
  });
  /* ถ้าแถบเมนูเลื่อนแนวนอนได้ (จอมือถือ) ให้เลื่อนไฮไลต์เข้ามาในจอเสมอ */
  const navBox = barEl && barEl.querySelector('.nav');
  const act = navBox && navBox.querySelector('a.active');
  if (navBox && act && navBox.scrollWidth > navBox.clientWidth) {
    const r = act.getBoundingClientRect(), b = navBox.getBoundingClientRect();
    if (r.left < b.left || r.right > b.right) {
      navBox.scrollTo({left: navBox.scrollLeft + (r.left - b.left) - 10, behavior: 'smooth'});
    }
  }
}

/* คลิกเมนู → ไฮไลต์ทันที ไม่ต้องรออนิเมชันเลื่อนจบ */
navLinks.forEach(a => a.addEventListener('click', () => {
  navLinks.forEach(x => x.classList.remove('active'));
  a.classList.add('active');
}));

barH();
window.addEventListener('resize', () => { barH(); spy(); });

/* ── ไลท์บ็อกซ์ ─────────────────────────────────────── */
const items = [...document.querySelectorAll('.ph-item')].map(el => ({
  src: el.dataset.full,
  cap: el.dataset.cap || ''
}));
const lb = document.getElementById('lb');
const lbImg = document.getElementById('lbImg');
const lbCap = document.getElementById('lbCap');
const lbCount = document.getElementById('lbCount');
let idx = 0;

function show(i) {
  idx = (i + items.length) % items.length;
  const it = items[idx];
  lbImg.src = it.src;
  lbImg.alt = it.cap;
  lbCap.textContent = it.cap;
  lbCount.textContent = th(idx + 1) + ' / ' + th(items.length);
  [idx - 1, idx + 1].forEach(k => {
    const n = items[(k + items.length) % items.length];
    const pre = new Image(); pre.src = n.src;
  });
}
function open(i) { lb.classList.add('on'); document.body.style.overflow = 'hidden'; show(i); }
function close() { lb.classList.remove('on'); document.body.style.overflow = ''; }

document.querySelectorAll('.ph-item').forEach((el, i) => {
  el.addEventListener('click', ev => { ev.preventDefault(); open(i); });
});
document.getElementById('lbClose').addEventListener('click', close);
document.getElementById('lbPrev').addEventListener('click', () => show(idx - 1));
document.getElementById('lbNext').addEventListener('click', () => show(idx + 1));
lb.addEventListener('click', e => { if (e.target === lb) close(); });
document.addEventListener('keydown', e => {
  if (!lb.classList.contains('on')) return;
  if (e.key === 'Escape') close();
  if (e.key === 'ArrowLeft') show(idx - 1);
  if (e.key === 'ArrowRight') show(idx + 1);
});
let tx = null;
lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, {passive: true});
lb.addEventListener('touchend', e => {
  if (tx === null) return;
  const dx = e.changedTouches[0].clientX - tx;
  if (Math.abs(dx) > 55) show(idx + (dx < 0 ? 1 : -1));
  tx = null;
}, {passive: true});

/* ── พิมพ์ ──────────────────────────────────────────── */
document.getElementById('btnPrint').addEventListener('click', () => window.print());

onScroll();
