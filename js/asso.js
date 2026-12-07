/* theme */
/* theme.js: سكربت الربط بين قالب بلوجر وتصميم المدونة. بيشتغل قبل core.js في كل الصفحات.
   - لون الصفحة (--sc/--sc2) واللينك الحالي في القائمة، حسب نوع الموضوع أو القسم
   - أسماء التسميات بالعربي وألوانها (بلوجر بيطلّع الاسم الإنجليزي: mobile, review...)
   - التواريخ بالعربي
   - أماكن الإعلانات: بتتملا بس لما يتحط كود AdSense في theme.config.json، وغير كده مستخبية
   - صفحة القسم والبحث: الفلاتر والترتيب وشكل العرض و"اعرض مواضيع أكتر" (بيجيب الصفحة اللي بعدها من بلوجر نفسه)
   البيانات من القالب: window.ASSO_LABELS و window.ASSO_ADS */
(function () {
  var d = document, b = d.body, HOME = (b.getAttribute('data-home') || '/').split('?')[0], L = window.ASSO_LABELS || {}, ADS = window.ASSO_ADS || {};
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var lab = function (k) { return L[k] || null; };
  var TYPES = ['review', 'specs', 'download', 'howto', 'compare', 'news'];
  var NAV = { review: 'review', howto: 'howto', download: 'dl', 'asso-games': 'asso', 'asso-apps': 'asso' };
  var fmt = function (iso) { try { var t = new Date(iso); return isNaN(t) ? '' : t.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } };
  // التسميات القديمة (عربي) بتتحوّل للأقسام الجديدة المقابلة (legacy-labels.js)، والأصلية بتفضل في الآخر
  var canon = function (ls) {
    var o = [], add = function (x) { if (o.indexOf(x) < 0) o.push(x); };
    ls.forEach(function (l) { ((L[l] && L[l].to) || []).forEach(add); }); ls.forEach(add); return o;
  };
  window.ASSO_CANON = canon;
  var labelsOf = function (el) { return canon($$('[data-l]', el).map(function (i) { return i.getAttribute('data-l'); })); };
  var typeOf = function (ls) { for (var i = 0; i < TYPES.length; i++) if (ls.indexOf(TYPES[i]) > -1) return TYPES[i]; return ''; };
  // تسمية ملهاش قسم مقابل (زي حلقات): بتظهر باسمها
  var anyOf = function (ls) { for (var i = 0; i < ls.length; i++) if (L[ls[i]] && ls[i] !== 'featured') return ls[i]; return ''; };
  var topicOf = function (ls) { for (var i = 0; i < ls.length; i++) if (L[ls[i]] && L[ls[i]].kind === 'topic') return ls[i]; return ''; };
  var paint = function (k) { var l = lab(k); if (!l) return; b.style.setProperty('--sc', l.c); b.style.setProperty('--sc2', l.sc2 || l.c); var nk = (l.to && l.to[0]) || k; if (NAV[nk]) b.setAttribute('data-nav', NAV[nk]); };

  /* ---------- لون الصفحة ---------- */
  var meta = $('#post-meta'), cat = $('#cat-page'), pc = $('[data-page-c]');
  if (meta) {
    var ls = labelsOf(meta), ty = typeOf(ls), tp = topicOf(ls);
    paint(ty || tp);
    if (NAV[tp] === 'asso') b.setAttribute('data-nav', 'asso');
    $$('[data-lname]').forEach(function (el) { var l = lab(ty || tp); if (l) { el.textContent = l.n; el.style.setProperty('--tc', l.c); } });
    $$('[data-licon]').forEach(function (el) { var l = lab(tp || ty); if (l) el.setAttribute('href', '#' + l.i); });
    // "مواضيع تانية" في الجنب: من نفس القسم
    $$('[data-feed=""]').forEach(function (el) { el.setAttribute('data-feed', tp || ty || ''); });
    // مسار الصفحة: القسم بالعربي
    var cr = $('[data-crumb-topic]'); if (cr) { var t = lab(tp || ty); if (t) { cr.textContent = t.n; cr.href = HOME + 'search/label/' + (tp || ty); } else cr.parentNode.remove(); }
  } else if (cat) {
    paint(cat.getAttribute('data-label'));
  } else if (pc) {
    var c = pc.getAttribute('data-page-c').split(','); b.style.setProperty('--sc', c[0]); b.style.setProperty('--sc2', c[1] || c[0]);
    if (pc.getAttribute('data-nav')) b.setAttribute('data-nav', pc.getAttribute('data-nav'));
  }

  /* ---------- التسميات بالعربي ---------- */
  $$('[data-ln]').forEach(function (el) { var l = lab(el.getAttribute('data-ln')); if (l) { el.textContent = l.n; el.style.setProperty('--tc', l.c); } });
  // التاج اللي على كروت المواضيع: النوع (مراجعة/شرح...) ولو مفيش، القسم
  $$('[data-ltag]').forEach(function (el) {
    var box = el.closest('a,article') || el.parentNode, ls = labelsOf(box), k = el.getAttribute('data-ltag') === 'topic' ? (topicOf(ls) || typeOf(ls)) : (typeOf(ls) || topicOf(ls)), l = lab(k || anyOf(ls)), t = lab(topicOf(ls)) || l;
    if (l) { el.textContent = l.n; box.style.setProperty('--tc', l.c); } else el.hidden = true;
    box.setAttribute('data-k', typeOf(ls) || 'news');
    var th = $('.thumb', box); if (th && t) th.style.setProperty('--tc', t.c);
    var u = $('.ph use', box); if (u && t) u.setAttribute('href', '#' + t.i);
  });

  /* ---------- صور الكروت ---------- */
  // موضوع صورته فيديو يوتيوب: بلوجر بيدّي الصورة الصغيرة (120×90)، فبناخد الأكبر. وصور المدونة القديمة على http بتبقى https
  $$('.thumb img').forEach(function (i) {
    var s = i.getAttribute('src') || '', y = s.match(/^https?:\/\/(?:img\.youtube\.com|i\d?\.ytimg\.com)\/vi\/([\w-]+)\/\w*default\.jpg/);
    if (y) i.src = 'https://i.ytimg.com/vi/' + y[1] + '/hqdefault.jpg';
    else if (/^http:\/\/[^/]*(bp\.blogspot\.com|googleusercontent\.com)/.test(s)) i.src = s.replace(/^http:/, 'https:');
  });

  /* ---------- التواريخ ---------- */
  $$('time[data-fmt]').forEach(function (t) { var s = fmt(t.getAttribute('datetime')); if (s) t.textContent = s; });

  /* ---------- الإعلانات ---------- */
  // من غير كود AdSense: الأماكن مستخبية (CSS). بالكود ومن غير أرقام وحدات: Auto ads هي اللي بتحط الإعلانات، فالأماكن بتفضل مستخبية
  var slots = ADS.slots || {};
  if (ADS.client && (slots.h || slots.side || slots['in'])) {
    d.documentElement.classList.add('ads');
    $$('.ad').forEach(function (a) {
      var kind = a.classList.contains('ad-side') ? 'side' : a.classList.contains('ad-in') ? 'in' : 'h', s = slots[kind] || slots.h;
      if (!s) { a.hidden = true; return; }
      var ins = d.createElement('ins'); ins.className = 'adsbygoogle'; ins.style.display = 'block';
      ins.setAttribute('data-ad-client', ADS.client); ins.setAttribute('data-ad-slot', s);
      if (kind === 'in') { ins.setAttribute('data-ad-layout', 'in-article'); ins.setAttribute('data-ad-format', 'fluid'); ins.style.textAlign = 'center'; }
      else { ins.setAttribute('data-ad-format', 'auto'); ins.setAttribute('data-full-width-responsive', 'true'); }
      a.appendChild(ins); try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { }
    });
  }

  /* ---------- صفحة القسم + البحث + الأرشيف ---------- */
  // قايمة الأقسام في الجنب، والقسم الحالي متعلّم عليه
  var cl = $('#cat-list');
  if (cl) {
    var cur = cat ? cat.getAttribute('data-label') : '', home = HOME;
    cl.innerHTML = ['asso-games', 'asso-apps', 'mobile', 'review', 'hardware', 'software', 'games', 'programs', 'apps', 'howto', 'compare', 'download', 'news'].filter(lab).map(function (k) {
      var l = lab(k);
      return '<li><a href="' + home + 'search/label/' + k + '" style="--tc:' + l.c + '"' + (k === cur ? ' aria-current="page"' : '') + '><span class="mi"><svg class="ico"><use href="#' + l.i + '"/></svg></span>' + l.n + '</a></li>';
    }).join('');
  }
  var grid = $('#posts');
  if (!grid) return;
  var cards = function () { return $$('.card', grid); };
  cards().forEach(function (c, i) { c.setAttribute('data-i', i); });
  var chips = $('#chips'), sort = $('#sort'), more = $('#more'), none = $('#none'), live = $('#cat-live'), pager = $('.pager');
  var f = 'all';
  // الفلاتر: بتظهر بس أنواع المواضيع اللي موجودة فعلاً
  var draw = function (anim) {
    var list = cards(), n = 0;
    list.forEach(function (x, i) {
      var on = f === 'all' || x.getAttribute('data-k') === f; x.classList.toggle('hide', !on);
      if (on) { n++; if (anim) { x.classList.remove('fade-in'); void x.offsetWidth; x.style.setProperty('--i', n % 6); x.classList.add('fade-in'); } }
    });
    if (none) none.hidden = n > 0 || !list.length;
    if (live) live.textContent = 'ظاهر ' + n + ' من ' + list.length + ' موضوع';
  };
  var syncChips = function () {
    if (!chips) return;
    var have = {}; cards().forEach(function (c) { have[c.getAttribute('data-k')] = 1; });
    $$('button', chips).forEach(function (bt) { var k = bt.getAttribute('data-f'); bt.hidden = k !== 'all' && !have[k]; });
    chips.hidden = $$('button:not([hidden])', chips).length < 3;
  };
  if (chips) chips.addEventListener('click', function (e) {
    var bt = e.target.closest('button'); if (!bt) return; f = bt.getAttribute('data-f');
    $$('button', chips).forEach(function (x) { x.setAttribute('aria-pressed', x === bt); }); draw(true);
  });
  if (sort) sort.onchange = function () { var s = sort.value; cards().sort(function (x, y) { return (s === 'new' ? 1 : -1) * (+x.getAttribute('data-i') - +y.getAttribute('data-i')); }).forEach(function (x) { grid.appendChild(x); }); draw(true); };
  // شبكة ولا قايمة (بيتحفظ)
  var vt = $('.view-t'), setV = function (v) { grid.classList.toggle('list', v === 'list'); $$('.view-t button').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-v') === v); }); try { localStorage.setItem('asso-view', JSON.stringify(v)); } catch (e) { } };
  if (vt) { vt.addEventListener('click', function (e) { var bt = e.target.closest('button'); if (bt) setV(bt.getAttribute('data-v')); }); try { setV(JSON.parse(localStorage.getItem('asso-view') || '"grid"')); } catch (e) { setV('grid'); } }
  // "اعرض مواضيع أكتر": بيجيب الصفحة اللي بعدها من بلوجر، وبياخد الكروت منها. لو الجافاسكربت مش شغال، الترقيم العادي موجود
  var olderOf = function (doc) { var a = doc.getElementById('older-link'); return a ? new URL(a.getAttribute('href'), location.href).href : ''; };
  var next = olderOf(d);
  if (!cards().length) { var nr = $('#no-res'); if (nr) nr.hidden = false; if (chips) chips.hidden = true; var rb = $('meta[name="robots"]'); if (rb && cat) rb.setAttribute('content', 'noindex,follow'); }
  if (more) {
    if (!next) more.parentNode.hidden = true; else if (pager) pager.hidden = true;
    more.onclick = function () {
      if (!next || more.disabled) return; more.disabled = true; var lbl = $('span', more), old = lbl.textContent; lbl.textContent = 'بنحمّل…';
      fetch(next).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (h) {
        var doc = new DOMParser().parseFromString(h, 'text/html'), g = doc.getElementById('posts'), base = cards().length;
        if (!g) throw 0;
        $$('.card', g).forEach(function (c, i) { c.setAttribute('data-i', base + i); grid.appendChild(d.importNode(c, true)); });
        next = olderOf(doc);
        window.dispatchEvent(new Event('asso:cards'));
        lbl.textContent = old; more.disabled = false; if (!next) more.parentNode.hidden = true;
        syncChips(); draw(true);
      }).catch(function () { lbl.textContent = old; more.disabled = false; if (pager) pager.hidden = false; more.parentNode.hidden = true; });
    };
  }
  // المواضيع اللي جت من الصفحة اللي بعدها: تاخد نفس التاجات والتواريخ
  window.addEventListener('asso:cards', function () {
    $$('#posts [data-ltag]').forEach(function (el) {
      if (el.textContent) return; var box = el.closest('a'), ls = labelsOf(box), k = typeOf(ls) || topicOf(ls), l = lab(k || anyOf(ls)), t = lab(topicOf(ls)) || l;
      if (l) { el.textContent = l.n; box.style.setProperty('--tc', l.c); } else el.hidden = true; box.setAttribute('data-k', typeOf(ls) || 'news');
      var th = $('.thumb', box); if (th && t) th.style.setProperty('--tc', t.c); var u = $('.ph use', box); if (u && t) u.setAttribute('href', '#' + t.i);
    });
    $$('#posts time[data-fmt]').forEach(function (t) { if (!t.textContent) t.textContent = fmt(t.getAttribute('datetime')); });
  });
  syncChips(); draw();
  // عدد مواضيع القسم: من الـ feed (رقم حقيقي من بلوجر)
  var cnt = $('#cat-count');
  if (cnt && cat) fetch(HOME + 'feeds/posts/summary/-/' + encodeURIComponent(cat.getAttribute('data-label')) + '?alt=json&max-results=0')
    .then(function (r) { return r.json(); }).then(function (j) { var n = +((j.feed.openSearch$totalResults || {}).$t); if (n) { $('b', cnt).textContent = n.toLocaleString('ar-EG'); cnt.hidden = false; } }).catch(function () { });
})();
;
/* core */
/* core.js: الحاجات المشتركة في كل الصفحات الداخلية
   (القوائم، البحث، المحفوظات، الاختصارات، البوب أب، مؤشر اللوجو، الفهرس، أدوات القراية، المشاركة...)
   مفيش مكتبات. كل حاجة بتشتغل لو العنصر بتاعها موجود في الصفحة بس */
(()=>{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const use=id=>`<svg class="ico"><use href="#${id}"/></svg>`;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(hover: hover) and (pointer: fine)').matches;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const ROOT=document.body.dataset.root||'../';

/* ---------- الأقسام (في بلوجر: روابط التسميات /search/label/...) ---------- */
const CATS=[
 {k:'agames',n:'ألعاب أسوو',d:'ألعاب من تطويرنا',c:'--c-agames',i:'i-pad',h:'/p/asso.html'},
 {k:'aapps',n:'برامج أسوو',d:'برامج وأدوات من تطويرنا',c:'--c-aapps',i:'i-code',h:'/p/asso.html#apps'},
 {k:'mobile',n:'موبايلات',d:'أخبار ومواصفات وأسعار',c:'--c-mobile',i:'i-mobile',h:'/search/label/mobile'},
 {k:'review',n:'مراجعات',d:'رأينا بعد التجربة',c:'--c-review',i:'i-star',h:'/search/label/review'},
 {k:'hw',n:'هاردوير',d:'قطع وتجميعات',c:'--c-hw',i:'i-cpu',h:'/search/label/hardware'},
 {k:'sw',n:'سوفت وير',d:'أنظمة وتحديثات',c:'--c-sw',i:'i-code',h:'/search/label/software'},
 {k:'games',n:'ألعاب',d:'أخبار وعروض',c:'--c-games',i:'i-pad',h:'/search/label/games'},
 {k:'progs',n:'برامج',d:'للكمبيوتر',c:'--c-progs',i:'i-win',h:'/search/label/programs'},
 {k:'apps',n:'تطبيقات',d:'أندرويد وآيفون',c:'--c-apps',i:'i-apps',h:'/search/label/apps'},
 {k:'howto',n:'شروحات',d:'خطوة بخطوة',c:'--c-howto',i:'i-book',h:'/search/label/howto'},
 {k:'compare',n:'مقارنات',d:'مين يكسب؟ جنب بعض',c:'--c-compare',i:'i-scale',h:'/p/compare.html'},
 {k:'dl',n:'مركز التحميل',d:'من المصادر الرسمية',c:'--c-dl',i:'i-dl',h:'/search/label/download'},
];
const cat=k=>CATS.find(c=>c.k===k);

/* ---------- عام ---------- */
let tt;function toast(m){const t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2600)}
function burst(x,y,cols){if(RM)return;for(let i=0;i<12;i++){const p=document.createElement('i');p.className='burst-p';p.style.background=cols[i%cols.length];p.style.left=(x-4)+'px';p.style.top=(y-4)+'px';document.body.appendChild(p);
  const a=Math.random()*Math.PI*2,d=26+Math.random()*46;
  p.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(${180*Math.random()}deg) scale(.2)`,opacity:0}],{duration:650+Math.random()*300,easing:'cubic-bezier(.23,1,.32,1)'}).onfinish=()=>p.remove()}}
const midOf=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
function tilt(el,target,max){if(!FINE||RM)return;el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;target.style.setProperty('--ry',(x*max)+'deg');target.style.setProperty('--rx',(-y*max)+'deg')});el.addEventListener('pointerleave',()=>{target.style.removeProperty('--ry');target.style.removeProperty('--rx')})}
function seg(el,onPick){ // تبويبات بمؤشر منزلق: الأزرار مكتوبة في الـ HTML نفسه
  const ind=$('.ind',el),btns=$$('button',el);
  const place=b=>{if(!b||!ind)return;ind.style.width=b.offsetWidth+'px';ind.style.left=b.offsetLeft+'px';ind.style.setProperty('--ic',b.dataset.c||'var(--sc)')};
  const pick=(b,focus,silent)=>{btns.forEach(x=>{x.setAttribute('aria-selected',x===b);x.tabIndex=x===b?0:-1});place(b);if(focus)b.focus();if(!silent)onPick(b.dataset.k,b)};
  btns.forEach(b=>b.addEventListener('click',()=>pick(b)));
  el.addEventListener('keydown',e=>{const i=btns.indexOf(document.activeElement);if(i<0)return;
    if(e.key==='ArrowLeft'){e.preventDefault();pick(btns[(i+1)%btns.length],1)}
    if(e.key==='ArrowRight'){e.preventDefault();pick(btns[(i-1+btns.length)%btns.length],1)}});
  const cur=()=>btns.find(b=>b.getAttribute('aria-selected')==='true')||btns[0];
  const re=()=>place(cur());addEventListener('resize',re);if(document.fonts)document.fonts.ready.then(re);requestAnimationFrame(re);
  return {pick:(k,silent)=>{const b=btns.find(x=>x.dataset.k===k);if(b)pick(b,0,silent)},cur};
}

/* ---------- القوائم ---------- */
const catLink=(c,i,cls,extra='')=>`<a class="${cls}" href="${c.h}" style="--tc:var(${c.c});--i:${i}" ${extra}><span class="mi">${use(c.i)}</span>${c.n}</a>`;
if($('#mega'))$('#mega').innerHTML=CATS.slice(2,11).map((c,i)=>catLink(c,i,'cat')).join('')+
 `<a class="feat cut hov" href="/p/asso.html" style="--sc:#A3E635"><span class="glow"></span><span class="tag" style="--tc:#A3E635">من صنع أسوو</span><h4>ألعاب وبرامج أسوو</h4><p>حاجات عملناها بإيدينا، وبتنزل هنا الأول.</p></a>`;
if($('#drawer-nav'))$('#drawer-nav').innerHTML=CATS.map((c,i)=>catLink(c,i,'cut hov','data-close')).join('');
if($('#ft-cats1'))$('#ft-cats1').innerHTML=CATS.slice(0,6).map(c=>`<li><a href="${c.h}" style="--tc:var(${c.c})"><i></i>${c.n}</a></li>`).join('');
if($('#ft-cats2'))$('#ft-cats2').innerHTML=CATS.slice(6).map(c=>`<li><a href="${c.h}" style="--tc:var(${c.c})"><i></i>${c.n}</a></li>`).join('');
if($('#yr'))$('#yr').textContent=new Date().getFullYear();
// اللينك الحالي في القائمة والبار اللي تحت
const nav=document.body.dataset.nav;if(nav)$$(`[data-nav="${nav}"]`).forEach(a=>{a.classList.add('on');a.setAttribute('aria-current','page')});

const mm=$('#mm'),mmBtn=mm&&$('button',mm);let mmT;
const setMM=o=>{if(!mm)return;mm.classList.toggle('open',o);mmBtn.setAttribute('aria-expanded',o)};
if(mm){if(FINE){mm.addEventListener('mouseenter',()=>{clearTimeout(mmT);setMM(true)});mm.addEventListener('mouseleave',()=>{mmT=setTimeout(()=>setMM(false),200)})}
  mmBtn.addEventListener('click',()=>setMM(!mm.classList.contains('open')));
  mm.addEventListener('focusout',e=>{if(!mm.contains(e.relatedTarget))setMM(false)});
  document.addEventListener('click',e=>{if(!mm.contains(e.target))setMM(false)})}

const drawer=$('#drawer'),burger=$('#burger');let drawerFrom;
const setDrawer=o=>{if(!drawer)return;if(o)drawerFrom=document.activeElement;drawer.classList.toggle('open',o);drawer.setAttribute('aria-hidden',!o);if(burger)burger.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':'';
  if(o)setTimeout(()=>$('.drawer-top .icon-btn').focus(),60);else if(drawerFrom&&drawerFrom.focus)drawerFrom.focus({preventScroll:true})};
if(burger)burger.addEventListener('click',()=>setDrawer(true));
if($('#bn-cats'))$('#bn-cats').addEventListener('click',()=>setDrawer(true));
if(drawer)drawer.addEventListener('click',e=>{if(e.target.closest('[data-close]'))setDrawer(false)});

/* ---------- المودالات (عامة) ---------- */
let modalFrom;
function openModal(m,focusEl){modalFrom=document.activeElement;m.classList.add('open');m.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';setTimeout(()=>{const f=focusEl||$('[data-close].icon-btn',m)||$('button,a,input',m);if(f)f.focus()},30)}
function closeModal(m){m.classList.remove('open');m.setAttribute('aria-hidden','true');document.body.style.overflow='';if(modalFrom&&modalFrom.focus)modalFrom.focus({preventScroll:true})}
document.addEventListener('click',e=>{const m=e.target.closest('.modal.open,.sheet.open');if(m&&e.target.closest('[data-close]')&&!e.target.closest('#saved-list [data-un]'))closeModal(m)});
const openMs=()=>$$('.modal.open,.sheet.open');

/* ---------- البحث السريع ---------- */
const INDEX=[
 ...CATS.map(c=>({g:'الأقسام',t:c.n,h:c.h,c:`var(${c.c})`,i:c.i,e:c.d})),
 {g:'صفحات',t:'من نحن',h:'/p/about.html',c:'var(--cyan)',i:'i-book'},{g:'صفحات',t:'اتصل بنا',h:'/p/contact.html',c:'var(--cyan)',i:'i-mail'},
 {g:'صفحات',t:'سياسة الخصوصية',h:'/p/privacy.html',c:'var(--cyan)',i:'i-shield'},{g:'صفحات',t:'اتفاقية الاستخدام',h:'/p/terms.html',c:'var(--cyan)',i:'i-shield'},
 ...(window.PAGE_INDEX||[]),
];
const cmdk=$('#cmdk'),q=$('#q'),res=$('#res');let act=0,shown=[];
const norm=s=>s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
const hi=(t,v)=>{if(!v)return esc(t);const i=norm(t).indexOf(v);return i<0?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+v.length))+'</mark>'+esc(t.slice(i+v.length))};
function renderRes(){
  const v=norm(q.value.trim());shown=INDEX.filter(x=>!v||norm(x.t+' '+(x.e||'')+' '+x.g).includes(v));act=0;
  if(!shown.length){res.innerHTML=`<p class="empty" style="margin:8px">مفيش نتايج سريعة لـ "${esc(q.value)}".</p><a class="all-s act" href="/search?q=${encodeURIComponent(q.value.trim())}" role="option" data-i="0" aria-selected="true" style="--tc:var(--cyan)"><span class="mi"><svg class="ico"><use href="#i-search"/></svg></span><bdi>دوّر في كل مواضيع المدونة</bdi><em>Enter</em></a>`;return}
  let g='',h='';shown.forEach((x,i)=>{if(x.g!==g){g=x.g;h+=`<h5>${g}</h5>`}h+=`<a href="${x.h}" role="option" data-i="${i}" style="--tc:${x.c}"><span class="mi">${use(x.i)}</span><bdi>${hi(x.t,v)}</bdi>${x.e?`<em>${x.e}</em>`:''}</a>`});
  res.innerHTML=h;hl();
}
function hl(){$$('a',res).forEach(a=>{const on=+a.dataset.i===act;a.classList.toggle('act',on);a.setAttribute('aria-selected',on)});const a=$(`a[data-i="${act}"]`,res);if(a)a.scrollIntoView({block:'nearest'})}
function openK(){if(!cmdk)return;q.value='';renderRes();openModal(cmdk,q)}
if(cmdk){
  $$('[data-cmdk]').forEach(b=>b.addEventListener('click',()=>setTimeout(openK,drawer&&drawer.classList.contains('open')?350:0)));
  q.addEventListener('input',renderRes);
  q.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){e.preventDefault();act=Math.min(act+1,shown.length-1);hl()}
    if(e.key==='ArrowUp'){e.preventDefault();act=Math.max(act-1,0);hl()}
    if(e.key==='Enter'){e.preventDefault();const a=$(`a[data-i="${act}"]`,res);if(a){closeModal(cmdk);location.href=a.getAttribute('href')}}});
  res.addEventListener('mousemove',e=>{const a=e.target.closest('a');if(a&&+a.dataset.i!==act){act=+a.dataset.i;hl()}});
  res.addEventListener('click',e=>{if(e.target.closest('a'))closeModal(cmdk)});
}

/* ---------- المحفوظات (نفس المفتاح بتاع الرئيسية) ---------- */
let saved=store.get('asso-saved',[]);if(!Array.isArray(saved))saved=[];
const svN=$('#sv-n'),svM=$('#saved-m'),kbM=$('#kb-m');
function syncBm(){$$('.bm').forEach(b=>b.setAttribute('aria-pressed',saved.some(s=>s.k===b.dataset.bm)))}
function syncSaved(bump){store.set('asso-saved',saved);if(!svN)return;
  svN.textContent=saved.length;svN.classList.toggle('has',saved.length>0);$('#saved-btn').setAttribute('aria-label',`المحفوظات (${saved.length})`);
  if(bump){svN.classList.remove('bump');void svN.offsetWidth;svN.classList.add('bump')}syncBm()}
function drawSaved(){$('#saved-list').innerHTML=saved.length?saved.map((s,i)=>`<li style="animation-delay:${i*40}ms"><a href="${esc(s.h)}" data-close>${use('i-bm')}${esc(s.t)}</a><button class="icon-btn" data-un="${esc(s.k)}" aria-label="شيل ${esc(s.t)} من المحفوظات">${use('i-x')}</button></li>`).join('')
  :`<li class="empty">لسه مفيش حاجة محفوظة. دوس على علامة الحفظ في أي صفحة وهتلاقيها هنا.</li>`}
document.addEventListener('click',e=>{const b=e.target.closest('.bm');if(!b)return;e.preventDefault();
  const k=b.dataset.bm,i=saved.findIndex(s=>s.k===k);
  if(i>-1){saved.splice(i,1);toast('اتشال من المحفوظات')}
  else{saved.push({k,t:b.dataset.bt||document.title,h:b.dataset.bh||location.pathname});toast('اتحفظ. هتلاقيه في المحفوظات فوق');burst(...midOf(b),['#F472B6','#E879F9','#6CF4F8'])}
  syncSaved(true)});
if(svM){$('#saved-btn').onclick=()=>{drawSaved();openModal(svM)};
  svM.addEventListener('click',e=>{const u=e.target.closest('[data-un]');if(u){saved=saved.filter(s=>s.k!==u.dataset.un);syncSaved();drawSaved();const f=$('[data-close].icon-btn',svM);if(f)f.focus()}})}
$$('[data-kb]').forEach(b=>b.addEventListener('click',()=>{if(cmdk&&cmdk.classList.contains('open'))closeModal(cmdk);openModal(kbM)}));
syncSaved();

/* ---------- الكيبورد ---------- */
document.addEventListener('keydown',e=>{
  const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if(((e.key==='/'&&!typing)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))&&cmdk){e.preventDefault();if(!cmdk.classList.contains('open'))openK();return}
  if(e.key==='Escape'){const m=openMs().pop();if(m)closeModal(m);else if(drawer&&drawer.classList.contains('open'))setDrawer(false);else setMM(false);return}
  if(e.key==='Tab'){const m=openMs().pop()||(drawer&&drawer.classList.contains('open')?drawer:null);if(!m)return;
    const f=$$('a[href],button:not([disabled]),input,textarea,select',m).filter(x=>x.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}return}
  if(typing||e.ctrlKey||e.metaKey||e.altKey||openMs().length)return;
  if(e.key==='?'&&kbM){e.preventDefault();openModal(kbM)}
  else if(e.code==='KeyB'&&svM){e.preventDefault();drawSaved();openModal(svM)}
  else if(e.code==='KeyT'){e.preventDefault();scrollTo({top:0,behavior:RM?'auto':'smooth'})}
});

/* ---------- سكرول: تقدّم + إخفاء الهيدر + لأول الصفحة ---------- */
const hdr=$('#hdr'),toTop=$('#toTop'),progEl=$('#progress');let lastY=scrollY,ticking=false;const onScrollFns=[];
function onScroll(){ticking=false;const y=scrollY,max=document.documentElement.scrollHeight-innerHeight,p=max>0?Math.min(1,y/max):0;
  if(progEl)progEl.style.setProperty('--p',p.toFixed(4));if(toTop){toTop.style.setProperty('--p',p.toFixed(4));toTop.classList.toggle('show',y>900)}
  if(hdr&&Math.abs(y-lastY)>6){hdr.classList.toggle('hide',y>lastY&&y>320&&!(mm&&mm.classList.contains('open')));lastY=y}
  onScrollFns.forEach(f=>f(y,p))}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
if(toTop)toTop.onclick=()=>scrollTo({top:0,behavior:RM?'auto':'smooth'});

/* ---------- ظهور متتابع ---------- */
const revealIO=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;revealIO.unobserve(el);el.classList.add('in');
  if(el.hasAttribute('data-stagger'))setTimeout(()=>{el.removeAttribute('data-stagger');el.classList.remove('in')},700+el.children.length*60)}),{rootMargin:'0px 0px -8% 0px'});
const watchReveal=()=>{$$('.sh:not(.in)').forEach(s=>revealIO.observe(s));$$('[data-stagger]').forEach(el=>{[...el.children].forEach((c,i)=>c.style.setProperty('--i',i));revealIO.observe(el)});const f=$('#ft-frame');if(f)revealIO.observe(f)};
watchReveal();
document.addEventListener('animationend',e=>{if(e.animationName==='fadein'&&e.target.classList&&e.target.classList.contains('fade-in'))e.target.classList.remove('fade-in')});

/* ---------- ألوان الخلفية: من لون القسم، وبتتغير بنعومة مع الأجزاء اللي عليها data-aur ---------- */
const aurI=$$('.aurora i');
const setAur=(a,b,c)=>aurI.forEach((x,j)=>x.style.backgroundColor=[a,b,c][j]);
{const cs=getComputedStyle(document.body);const sc=cs.getPropertyValue('--sc').trim(),sc2=cs.getPropertyValue('--sc2').trim();if(sc&&!sc.startsWith('var'))setAur(sc,sc2||'#A78BFA','#6CF4F8')}
const aurIO=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const c=e.target.dataset.aur.split(',');setAur(...c)}),{rootMargin:'-45% 0px -50% 0px'});
$$('[data-aur]').forEach(el=>aurIO.observe(el));

/* ---------- الأكورديون ---------- */
document.addEventListener('click',e=>{const h=e.target.closest('.acc-h');if(!h)return;const b=document.getElementById(h.getAttribute('aria-controls'));const o=h.getAttribute('aria-expanded')!=='true';
  const acc=h.closest('.acc');if(acc&&acc.dataset.single!==undefined)$$('.acc-h',acc).forEach(x=>{if(x!==h){x.setAttribute('aria-expanded','false');const bb=document.getElementById(x.getAttribute('aria-controls'));if(bb)bb.classList.remove('open')}});
  h.setAttribute('aria-expanded',o);if(b)b.classList.toggle('open',o)});

/* ---------- نسخ ---------- */
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(_){const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}a.remove();return ok}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;
  const src=b.dataset.copy;const t=src==='url'?location.href:src.startsWith('#')?($(src)||{}).innerText||'':src;
  if(await copy(t)){toast(b.dataset.msg||'اتنسخ');burst(...midOf(b),['#6CF4F8','#A9A2F5'])}else toast('ماعرفتش أنسخ، جرّب تنسخ بإيدك')});

/* ---------- مشاركة ---------- */
$$('[data-share]').forEach(a=>{const u=encodeURIComponent(location.href),t=encodeURIComponent(document.title);
  const m={wa:`https://wa.me/?text=${t}%20${u}`,fb:`https://www.facebook.com/sharer/sharer.php?u=${u}`,x:`https://x.com/intent/post?text=${t}&url=${u}`,tg:`https://t.me/share/url?url=${u}&text=${t}`}[a.dataset.share];
  if(m){a.href=m;a.target='_blank';a.rel='noopener'}});
$$('[data-native-share]').forEach(b=>{if(!navigator.share){b.hidden=true;return}b.addEventListener('click',()=>navigator.share({title:document.title,url:location.href}).catch(()=>{}))});

/* ---------- يوتيوب خفيف ---------- */
// الصورة المصغّرة الحقيقية من يوتيوب أول ما يتحط رقم الفيديو (hqdefault موجودة لكل فيديو، وبنقصّ الحواف السودا بـ cover)
$$('.yt-lite').forEach(y=>{const id=y.dataset.id;if(!id||id.startsWith('[')||$('img',y))return;
  y.insertAdjacentHTML('afterbegin',`<img src="https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg" alt="" loading="lazy" decoding="async" width="480" height="360">`)});
document.addEventListener('click',e=>{const y=e.target.closest('.yt-lite');if(!y||$('iframe',y))return;e.preventDefault();const id=y.dataset.id;
  if(!id||id.startsWith('[')){toast('هنا هيشتغل الفيديو لما يتحط رقم الفيديو الحقيقي');return}
  y.insertAdjacentHTML('beforeend',`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0" title="${esc(y.dataset.title||'فيديو')}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`)});

/* ---------- خطوات بعلامة "خلّصتها" (بتتحفظ لكل صفحة على جهاز القارئ) ---------- */
$$('.stepper').forEach(sp=>{const key='asso-steps-'+sp.dataset.key,steps=$$('.st',sp);let done=store.get(key,[]);
  const draw=()=>{steps.forEach((s,i)=>{s.classList.toggle('done',done.includes(i));$('.done-btn',s).setAttribute('aria-pressed',done.includes(i))});
    $('.sp-n',sp).textContent=done.length;$('.sp-t',sp).textContent=steps.length;$('.sp-bar i',sp).style.width=(done.length/steps.length*100)+'%';store.set(key,done)};
  steps.forEach((s,i)=>$('.done-btn',s).addEventListener('click',e=>{const k=done.indexOf(i);if(k>-1)done.splice(k,1);else{done.push(i);burst(...midOf(e.currentTarget),['#FFB020','#F472B6','#6CF4F8'])}
    draw();if(done.length===steps.length)toast('برافو! خلّصت كل الخطوات')}));
  draw()});

/* ---------- عارض الصور ---------- */
const lb=$('#lb');
document.addEventListener('click',e=>{const z=e.target.closest('[data-zoom]');if(!z||!lb)return;$('#lb-cap').textContent=z.dataset.zoom||'';
  // صورة حقيقية (من بلوجر): بنعرضها بحجمها الكامل. صور بلوجر بنطلب منها نسخة كبيرة (s1600)
  const src=z.dataset.src||($('img',z)||{}).src,box=$('.ph-img',lb);if(src&&box){box.innerHTML=`<img src="${esc(/blogger\.googleusercontent|bp\.blogspot/.test(src)?src.replace(/\/(s|w)\d+(-h\d+)?(-c)?\//,'/s1600/'):src)}" alt="${esc(z.dataset.zoom||'')}" decoding="async">`;box.classList.add('has')}
  openModal(lb)});

/* ---------- الفهرس + أدوات القراية ---------- */
const prose=$('.prose');
if(prose){
  const hs=$$('h2[id]',prose);const tocs=$$('[data-toc]');
  tocs.forEach(t=>t.innerHTML=`<ol>${hs.map(h=>`<li><a href="#${h.id}" data-to="${h.id}">${esc(h.textContent)}<i></i></a></li>`).join('')}</ol>`);
  const links=$$('[data-to]');let words=(prose.innerText.match(/\S+/g)||[]).length;const WPM=180;
  const leftEl=$('#read-left'),pctEls=$$('.tpct');let fabY=scrollY;
  onScrollFns.push(()=>{const top=prose.getBoundingClientRect().top+scrollY,h=prose.offsetHeight,y=scrollY+innerHeight*.35;
    const p=Math.max(0,Math.min(1,(y-top)/h));pctEls.forEach(e=>e.textContent=Math.round(p*100)+'%');
    if(leftEl){const m=Math.max(0,Math.ceil(words*(1-p)/WPM));leftEl.textContent=m?`${m} دقيقة`:'خلصت!'}
    let cur=null;hs.forEach((hh,i)=>{const a=hh.getBoundingClientRect().top+scrollY,b=hs[i+1]?hs[i+1].getBoundingClientRect().top+scrollY:top+h;const tp=Math.max(0,Math.min(1,(y-a)/(b-a)));
      links.filter(l=>l.dataset.to===hh.id).forEach(l=>{l.style.setProperty('--tp',tp.toFixed(3));l.classList.toggle('on',tp>0&&tp<1)});if(tp>0&&tp<1)cur=hh.id});
    const fab=$('.toc-fab');if(fab){fab.classList.toggle('hidden',y<top+200||p>=1);const dy=scrollY-fabY;if(Math.abs(dy)>6){fab.classList.toggle('mini',dy>0);fabY=scrollY}}});
  // أدوات القراية: حجم الخط، المسافات، وضع التركيز (بتتحفظ على جهاز القارئ)
  const R=store.get('asso-read',{fs:0,lh:0,focus:false});
  const FS=[16,17,18.5,20],LH=[1.8,1.95,2.15];
  const apply=()=>{prose.style.setProperty('--fs',FS[R.fs+1]+'px');prose.style.setProperty('--lh',LH[R.lh]);document.body.classList.toggle('focus',!!R.focus);
    $$('[data-fs]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.fs===R.fs));$$('[data-lh]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.lh===R.lh));
    $$('[data-focus]').forEach(b=>b.setAttribute('aria-pressed',!!R.focus));store.set('asso-read',R);onScroll()};
  if(innerWidth<620&&R.fs===0&&!store.get('asso-read-set',0))R.fs=-1;
  document.addEventListener('click',e=>{const f=e.target.closest('[data-fs]'),l=e.target.closest('[data-lh]'),fo=e.target.closest('[data-focus]');
    if(f){R.fs=+f.dataset.fs;store.set('asso-read-set',1);apply()}if(l){R.lh=+l.dataset.lh;apply()}if(fo){R.focus=!R.focus;apply();toast(R.focus?'وضع التركيز: الشريط الجانبي والإعلانات استخبوا':'رجعنا للوضع العادي')}});
  apply();
  // زرار الفهرس على الموبايل
  const sh=$('#toc-sheet');if(sh){$('.toc-fab').addEventListener('click',()=>openModal(sh));sh.addEventListener('click',e=>{if(e.target.closest('[data-to]'))closeModal(sh)})}
  // الموضوع اللي بعده
  const nu=$('.next-up');if(nu){let closed=false;$('.x',nu).addEventListener('click',()=>{closed=true;nu.classList.remove('show')});
    onScrollFns.push((y)=>{const end=prose.getBoundingClientRect().bottom;nu.classList.toggle('show',!closed&&end<innerHeight*.9)})}
}
onScroll();

/* ---------- البوب أب الذكي + مؤشر اللوجو + المغناطيس والميلان ---------- */
const txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
const TIPS=[
 ['.brand','عرب تكنو|دوسة وترجع للصفحة الرئيسية'],
 ['.nav-asso','ألعاب وبرامج أسوو|حاجات عملناها بإيدينا، بتنزل هنا الأول'],
 ['.mm>button','كل الأقسام|كل قسم ليه لونه. افتح واختار'],
 ['.search-btn','بتدوّر على حاجة؟|اكتب اسم موبايل أو برنامج أو شرح. الاختصار: / أو Ctrl+K'],
 ['.hdr-act .btn.yt','اشترك في عرب تكنو|انضم لعيلة القناة على يوتيوب'],
 ['#saved-btn','محفوظاتك|كل حاجة علّمت عليها مستنياك هنا. الاختصار: B'],
 ['#toTop','لأول الصفحة|الدايرة بتوريك قريت قد إيه. الاختصار: T'],
 ['.bm','احفظه لبعدين|هتلاقيه في المحفوظات فوق'],
 ['.socials a',el=>`${el.getAttribute('aria-label')||'تابعنا'}|تابعنا هناك كمان`],
 ['.crumbs a',el=>`${txt(el)}|ارجع خطوة لورا`],
 ['[data-share]',el=>`${el.getAttribute('aria-label')}|ابعته لحد صاحبك`],
 ['[data-copy="url"]','انسخ الرابط|علشان تبعته في أي مكان'],
 ['[data-fs]','حجم الخط|اختار الحجم المريح لعينك، وهيتحفظ للمرة الجاية'],
 ['[data-lh]','المسافة بين السطور|مسافة أكبر = قراية أريح'],
 ['[data-focus]','وضع التركيز|بيخبّي أي حاجة جنب المقال علشان تركّز في القراية'],
];
const MAG='.btn,.arrow,.icon-btn,.bm,.socials a,.share a,.share button';
const TILT='.card,.p-card,.dl,.win,.qf,.hl>div,.req>div';
function decorate(){
  TIPS.forEach(([s,v])=>$$(s).forEach((el,i)=>{if(!el.dataset.tip){const t=typeof v==='function'?v(el,i):v;if(t&&!t.startsWith('|'))el.dataset.tip=t}}));
  if(FINE&&!RM){$$(MAG).forEach(el=>el.classList.add('mag'));$$(TILT).forEach(el=>el.classList.add('tiltable'))}
  syncBm();
}
let decQ=0;
new MutationObserver(ms=>{if(decQ)return;if(!ms.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&!n.classList.contains('burst-p')&&!n.classList.contains('rip'))))return;decQ=requestAnimationFrame(()=>{decQ=0;decorate()})}).observe(document.body,{childList:true,subtree:true});
decorate();
const colOf=el=>{const cs=getComputedStyle(el);for(const v of ['--tc','--pc','--gc','--hc','--ic','--qc','--s','--ac','--sc']){const c=cs.getPropertyValue(v).trim();if(c)return c}return '#6CF4F8'};
document.addEventListener('pointerdown',e=>{if(RM)return;const el=e.target.closest('.btn,a.cut,.cut.hov');if(!el)return;
  const r=el.getBoundingClientRect(),s=document.createElement('span');s.className='rip';s.style.left=(e.clientX-r.left)+'px';s.style.top=(e.clientY-r.top)+'px';s.style.setProperty('--rc',colOf(el));
  if(getComputedStyle(el).position==='static')el.style.position='relative';el.appendChild(s);s.addEventListener('animationend',()=>s.remove())});
if(FINE){
  const tip=$('#tip'),tb=$('b',tip),ts=$('.tip-s',tip),cr=$('#cursor'),cd=$('#cursor-dot');
  let mx=-100,my=-100,tgt=null,raf=0,tEl=null,tT=0,shown=false,cx=-100,cy=-100,cOn=false,curEl=null,magEl=null,tlEl=null,cRaf=0,rot=0;
  const place=()=>{const w=tip.offsetWidth,h=tip.offsetHeight;let x=mx-w-18,y=my+22;
    if(x<8)x=mx+18;if(x+w>innerWidth-8)x=innerWidth-w-8;if(y+h>innerHeight-8)y=my-h-18;if(y<8)y=8;tip.style.translate=`${Math.round(x)}px ${Math.round(y)}px`};
  const hide=()=>{clearTimeout(tT);tEl=null;shown=false;tip.classList.remove('show')};
  const show=(el,kb)=>{const [a,b]=el.dataset.tip.split('|');tb.textContent=a;ts.textContent=b||'';ts.hidden=!b;tip.style.setProperty('--tipc',colOf(el));
    if(kb){const r=el.getBoundingClientRect();mx=r.left+r.width/2+tip.offsetWidth/2+18;my=r.bottom+4}
    place();tip.classList.add('show');shown=true};
  const curLoop=()=>{cRaf=0;const dx=mx-cx,dy=my-cy;cx+=dx*.28;cy+=dy*.28;
    rot+=((Math.max(-14,Math.min(14,dx*.5)))-rot)*.2;const st=1+Math.min(.18,Math.hypot(dx,dy)*.004);
    cr.style.translate=`${cx.toFixed(1)}px ${cy.toFixed(1)}px`;cr.style.transform=`rotate(${rot.toFixed(2)}deg) scaleX(${st.toFixed(3)})`;
    if(Math.abs(dx)+Math.abs(dy)>.3||Math.abs(rot)>.1)cRaf=requestAnimationFrame(curLoop)};
  function frame(){raf=0;const el=tgt&&tgt.closest?tgt:null;
    const sp=el&&el.closest('.spot'),m=!RM&&el&&el.closest('.mag'),t=!RM&&el&&el.closest('.tiltable');
    if(sp){const r=sp.getBoundingClientRect();sp.style.setProperty('--mx',(mx-r.left)+'px');sp.style.setProperty('--my',(my-r.top)+'px')}
    if(shown)place();
    if(RM)return;
    cd.style.translate=`${mx}px ${my}px`;
    const off=el&&(el.closest('.ad')||el.closest('input,textarea,select,[contenteditable]'));cr.classList.toggle('txt',!!off);cd.classList.toggle('txt',!!off);
    if(!cOn){cOn=true;cx=mx;cy=my;cr.classList.add('on');cd.classList.add('on');if(!document.documentElement.classList.contains('lite'))document.documentElement.classList.add('has-cur')}
    if(!cRaf)cRaf=requestAnimationFrame(curLoop);
    if(magEl&&magEl!==m)magEl.style.translate='';magEl=m;
    if(m){const r=m.getBoundingClientRect();m.style.translate=`${((mx-r.left-r.width/2)*.18).toFixed(1)}px ${((my-r.top-r.height/2)*.3).toFixed(1)}px`}
    if(tlEl&&tlEl!==t){tlEl.classList.remove('tilting');tlEl.style.removeProperty('--rx');tlEl.style.removeProperty('--ry')}tlEl=t;
    if(t){const r=t.getBoundingClientRect();t.classList.add('tilting');const x=(mx-r.left)/r.width-.5,y=(my-r.top)/r.height-.5,k=r.width>420?3:6;t.style.setProperty('--ry',(x*k).toFixed(2)+'deg');t.style.setProperty('--rx',(-y*k).toFixed(2)+'deg')}
  }
  document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;tgt=e.target;if(!raf)raf=requestAnimationFrame(frame)},{passive:true});
  document.addEventListener('pointerover',e=>{
    const el=e.target.closest('[data-tip]');
    if(el!==tEl){hide();if(el){tEl=el;tT=setTimeout(()=>show(el),380)}}
    if(!RM){const c=e.target.closest('a,button,[data-tip],label,summary,.ba');if(c!==curEl){curEl=c;cr.classList.toggle('big',!!c);const col=c?colOf(c):'#6CF4F8';cr.style.setProperty('--cur',col);cd.style.setProperty('--cur',col)}}
  });
  document.addEventListener('pointerdown',()=>{hide();cr.classList.add('press');cd.classList.add('press')});document.addEventListener('pointerup',()=>{cr.classList.remove('press');cd.classList.remove('press')});
  const curOff=()=>{cOn=false;cr.classList.remove('on');cd.classList.remove('on');if(magEl){magEl.style.translate='';magEl=null}};
  document.documentElement.addEventListener('pointerleave',curOff);
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)curOff()});
  addEventListener('scroll',()=>{if(shown||tEl)hide()},{passive:true});
  document.addEventListener('focusin',e=>{const el=e.target.closest('[data-tip]');if(el&&el.matches(':focus-visible')){hide();tEl=el;show(el,true)}});
  document.addEventListener('focusout',()=>{if(tEl&&!tEl.matches(':hover'))hide()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
}

/* للصفحات: أدوات جاهزة */
window.ASSO={$,$$,use,esc,toast,burst,midOf,tilt,seg,store,copy,openModal,closeModal,onScroll:f=>onScrollFns.push(f),RM,FINE,CATS,cat,decorate,watchReveal,aur:setAur};
})();
;
/* kit */
/* kit.js: تشغيل المواضيع اللي طالعة من مولّد المواضيع (postkit) جوه قالب بلوجر
   - بيملا التاريخ واللوجو في الهيرو من بيانات القالب (#post-meta)
   - المراجعة: الدايرة والأشرطة وشريط التقييم الثابت وتقييم القارئ (على جهازه بس)
   - المواصفات: الموبايل الـ 3D والألوان والبحث في المواصفات والمقارنة
   - التحميل: اختيار النظام من غير بيانات متكتبة في السكربت، والعداد
   - قوايم المواضيع من بلوجر ([data-feed]) عن طريق JSON feed
   - بوست مكتوب بإيد في بلوجر (من غير المولّد): بياخد تنسيق المقال لوحده
   بيعتمد على window.ASSO من core.js */
(() => {
  const A = window.ASSO; if (!A) return;
  const { $, $$, use, esc, store, toast, burst, midOf, onScroll, seg, aur, RM } = A;
  const meta = $('#post-meta'), M = meta ? meta.dataset : {};
  const kit = $('.kit'), card = (() => { try { return JSON.parse(($('script.asso-card') || {}).textContent || 'null'); } catch (e) { return null; } })();
  const SLUG = (card && card.slug) || location.pathname.split('/').pop().replace('.html', '');
  const LOGO = M.logo || (document.querySelector('.brand img') || {}).src || '';

  /* ---------- بوست مكتوب بإيد: تنسيق المقال ---------- */
  const pb = $('#post-body');
  if (pb && !$('.kit,.prose', pb)) { pb.classList.add('prose'); pb.id = 'prose'; legacy(pb); }
  $$('.phero h1').forEach(h => { if (h.textContent.trim().length > 70) h.classList.add('long'); });

  /* ---------- المواضيع القديمة (اتكتبت في محرر بلوجر قبل القالب): تنضيف التنسيق اللي جوه الموضوع ---------- */
  // المحرر القديم بيحط ألوان وخطوط وخلفيات ثابتة: الأسود مش باين على الخلفية الغامقة، والخلفية البيضا بتبوّظ النص
  function legacy(root) {
    // الصفحة ليها H1 واحد (العنوان): أي H1 جوه الموضوع بيبقى H2
    $$('h1', root).forEach(h => { const n = document.createElement('h2'); n.innerHTML = h.innerHTML; h.replaceWith(n); });
    // يوتيوب: صورة الفيديو بس، والمشغّل بيتحمّل لما تدوس (الـ iframe الكامل بيحمّل حوالي 1MB لكل فيديو)
    $$('iframe[src*="youtube.com/embed/"],iframe[src*="youtube-nocookie.com/embed/"]', root).forEach(f => {
      const id = ((f.getAttribute('src') || '').match(/embed\/([\w-]{6,})/) || [])[1]; if (!id) return;
      const t = ($('h1') || {}).textContent || document.title;
      const y = document.createElement('button'); y.className = 'yt-lite'; y.type = 'button'; y.dataset.id = id; y.dataset.title = t; y.setAttribute('aria-label', 'شغّل الفيديو: ' + t);
      if (!document.getElementById('video')) y.id = 'video'; // زرار "شوف بالفيديو" في الهيرو
      y.innerHTML = `<img src="https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg" alt="" loading="lazy" decoding="async" width="480" height="360"><span class="play" aria-hidden="true">${use('i-play')}</span>`;
      f.replaceWith(y);
    });
    const rgb = c => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
    const SZ = { 'xx-small': '', 'x-small': '', small: '', medium: '', large: '1.1em', 'x-large': '1.25em', 'xx-large': '1.4em', 'xxx-large': '1.4em' };
    $$('[style],font', root).forEach(el => {
      const s = el.style;
      if (s.fontFamily) s.fontFamily = '';
      // نص منسوخ من مواقع تانية: بيمنع السطر يتكسر، وبيلغي تباعد السطور بتاع القالب
      if (s.whiteSpace === 'nowrap') s.whiteSpace = '';
      if (s.lineHeight) s.lineHeight = '';
      if (el.tagName === 'FONT') { el.removeAttribute('face'); if (el.getAttribute('size')) { el.removeAttribute('size'); } }
      if (s.backgroundColor || s.backgroundImage) { s.background = ''; }
      if (s.fontSize) { const v = s.fontSize; if (v in SZ) s.fontSize = SZ[v]; else if (parseFloat(v) > 22 && /px|pt/.test(v)) s.fontSize = '1.3em'; }
      if (s.color || el.getAttribute('color')) {
        const [r, g, b] = rgb(getComputedStyle(el).color), mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, l = (mx + mn) / 2;
        if (l >= .55) return; // فاتح كفاية على الخلفية الغامقة
        el.removeAttribute('color'); s.color = '';
        const sat = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1));
        if (sat > .2) { // لون مقصود (زي الأحمر أو الأزرق): نفس اللون بس أفتح
          const d = mx - mn, R = r / 255, G = g / 255, B = b / 255;
          let h = mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; h = Math.round(h * 60 + 360) % 360;
          s.color = `hsl(${h} ${Math.round(Math.max(sat, .6) * 100)}% 72%)`;
        }
      }
    });
    // صور المدونة القديمة على http
    $$('img[src^="http://"]', root).forEach(i => { if (/bp\.blogspot\.com|googleusercontent\.com/.test(i.src)) i.src = i.src.replace(/^http:/, 'https:'); });
    $$('a[href^="http://"]', root).forEach(a => { if (/bp\.blogspot\.com|googleusercontent\.com/.test(a.href)) a.href = a.href.replace(/^http:/, 'https:'); });
    // لينكات بتفتح في تاب جديد: من غير ما الصفحة التانية تقدر تتحكم في صفحتنا
    $$('a[target="_blank"]', root).forEach(a => { if (!/noopener/.test(a.rel)) a.rel = (a.rel + ' noopener').trim(); });
    // الصور من غير وصف: أول صورة غالباً غلاف الفيديو اللي عليه العنوان. الباقي بيتكتب بإيد لما الموضوع يتراجع
    const noAlt = $$('img:not([alt])', root); if (noAlt[0]) noAlt[0].alt = ($('h1') || {}).textContent || document.title;
    root.classList.add('legacy');
  }

  /* ---------- بيانات من القالب ---------- */
  const fmt = iso => { try { return new Date(iso).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return iso; } };
  // أزرار الهيرو العام: بتظهر بس لو الحاجة اللي بتودّي لها موجودة في الموضوع
  $$('[data-if]').forEach(el => { if (!$(el.dataset.if)) el.remove(); });
  const prose = $('#prose');
  $$('[data-fill]').forEach(el => {
    const k = el.dataset.fill;
    if (k === 'logo') { if (LOGO) el.src = LOGO; return; }
    if (k === 'rt') { const w = prose ? prose.textContent.trim().split(/\s+/).length : 0; const m = Math.max(1, Math.round(w / 180)); el.textContent = (m === 1 ? 'دقيقة' : m === 2 ? 'دقيقتين' : m <= 10 ? m + ' دقايق' : m + ' دقيقة') + ' قراية'; return; }
    if (k === 'steps') { const n = $$('.stepper .st').length; if (n) el.textContent = String(n).padStart(2, '0'); else el.remove(); return; }
    const iso = k === 'updated' ? (M.updated || M.date) : M.date;
    if (!iso) return;
    if (el.tagName === 'TIME') el.setAttribute('datetime', iso);
    el.textContent = fmt(iso);
  });

  /* ---------- قوايم المواضيع من بلوجر ---------- */
  // <ol data-feed="review" data-n="4"> = آخر 4 مواضيع في التسمية دي، من غير الموضوع اللي إنت فيه
  const feedCache = {}, LBL = window.ASSO_LABELS || {};
  // التسميات القديمة (عربي) بتتحوّل للأقسام الجديدة المقابلة (legacy-labels.js): ['شروحات','ويندوز'] ← ['howto','software','شروحات','ويندوز']
  const canon = window.ASSO_CANON || (ls => ls);
  // نص قصير من أول الموضوع للمواضيع اللي مفيهاش ملخص (القديمة): من غير التحية اللي في أول كل موضوع
  const excerpt = h => h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[#\w]+;/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/^ال?سلام عليكم(?: ورحم[ةه] الله)?(?: وبركات[ةه])?[\s.,،!]*/, '').slice(0, 170).replace(/\s+\S*$/, '…');
  A.feed = (label, n = 6) => {
    // القسم الجديد + التسميات القديمة اللي بتقابله، متجمّعين ومرتبين من الأحدث
    const leg = label ? Object.keys(LBL).filter(x => (LBL[x].to || []).includes(label)) : [];
    if (!leg.length) return one(label, n);
    return Promise.all([label].concat(leg).map(x => one(x, n))).then(ls => {
      const seen = {}; return [].concat(...ls).filter(p => !seen[p.u] && (seen[p.u] = 1)).sort((a, b) => Date.parse(b.d) - Date.parse(a.d)).slice(0, n);
    });
  };
  const one = (label, n) => {
    const k = label + '|' + n;
    if (!feedCache[k]) {
      const u = '/feeds/posts/default' + (label ? '/-/' + encodeURIComponent(label) : '') + '?alt=json&max-results=' + (n + 1);
      // الرئيسية بتبدأ طلب خلاصة السلايدر من الـ head (ASSO_PRE)، فبناخد نفس الطلب بدل ما نطلبه تاني
      const pre = (window.ASSO_PRE || {})[u];
      feedCache[k] = (pre || fetch(u).then(r => { if (!r.ok) throw 0; return r.json(); })).then(j => (j.feed.entry || []).map(e => {
        const link = (e.link || []).find(l => l.rel === 'alternate') || {};
        const html = (e.content || e.summary || {}).$t || '';
        // ترتيب الـ attributes ممكن يتغيّر لما بلوجر يحفظ البوست، فبندوّر على الكلاس بس
        const c = (() => { const m = html.match(/<script[^>]*asso-card[^>]*>([\s\S]*?)<\/script>/); try { return m ? JSON.parse(m[1]) : {}; } catch (_) { return {}; } })();
        // المواضيع القديمة مفيهاش كارت: فيديو يوتيوب اللي جوه الموضوع هو فيديو الموضوع
        if (!c.yt) { const v = html.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]{6,})/); if (v) c.yt = v[1]; }
        let img = c.img || (e.media$thumbnail || {}).url || '';
        if (/blogger\.googleusercontent|bp\.blogspot/.test(img)) img = img.replace(/\/s\d+(-c)?\//, '/w640-h360-p-k-no-nu-rj-l85/').replace(/^http:/, 'https:'); // -rj-l85: JPEG جودة 85. صور المدونة أغلبها PNG، والـ WebP (-rw) بتاع بلوجر بيطلع من غير ضغط، فالـ JPEG أصغر بأكتر من النص بنفس الشكل
        // موضوع صورته فيديو يوتيوب: بلوجر بيدّي الصورة الصغيرة (120×90)، فبناخد الأكبر
        img = img.replace(/^https?:\/\/(?:img\.youtube\.com|i\d?\.ytimg\.com)\/vi\/([\w-]+)\/\w*default\.jpg/, 'https://i.ytimg.com/vi/$1/hqdefault.jpg');
        return { t: e.title.$t, u: link.href, d: e.published.$t, labels: canon((e.category || []).map(c => c.term)), img, card: c, ex: c.sum ? '' : excerpt(html) };
      }).filter(p => p.u && p.u.split('?')[0] !== location.href.split('?')[0].split('#')[0]).slice(0, n)).catch(() => []);
    }
    return feedCache[k];
  };
  $$('[data-feed]').forEach(el => {
    A.feed(el.dataset.feed, +el.dataset.n || 4).then(list => {
      const box = el.closest('.side-card') || el;
      if (!list.length) { box.hidden = true; return; }
      el.innerHTML = list.map(p => `<li><a href="${esc(p.u)}">${esc(p.t)}</a>${p.card.score != null ? ` <small>${p.card.score} من 10</small>` : ''}</li>`).join('');
    });
  });
  $$('[data-feed-select]').forEach(sel => {
    A.feed(sel.dataset.feedSelect, 20).then(list => {
      const sec = sel.closest('section');
      if (!list.length) { if (sec) sec.hidden = true; return; }
      sel.innerHTML = list.map(p => `<option value="${esc(p.card.slug || '')}">${esc(p.card.product || p.t)}</option>`).join('');
      sel.dispatchEvent(new Event('change'));
    });
  });

  /* ---------- قبل/بعد ---------- */
  $$('.ba').forEach(b => { const r = $('input', b); if (r) r.addEventListener('input', () => b.style.setProperty('--pos', r.value + '%')); });

  if (!kit) return;
  const type = kit.dataset.kit;

  /* ---------- المراجعة ---------- */
  if (type === 'review') {
    const ring = $('#ring'), s = ring ? parseFloat(ring.dataset.score) : NaN;
    const fillRing = () => { if (!isNaN(s)) { $('.val', ring).style.strokeDasharray = `${s * 10} 100`; } };
    const fillBars = () => $$('#bars .bar').forEach(b => { const v = parseFloat(b.dataset.v); if (!isNaN(v)) $('i', b).style.width = v * 10 + '%'; });
    if (ring) { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); fillRing(); } }, { threshold: .3 }); io.observe(ring); }
    const bars = $('#bars');
    if (bars) { const io2 = new IntersectionObserver(es => { if (es[0].isIntersecting) { io2.disconnect(); fillBars(); } }); io2.observe(bars); }
    $$('#bars .bar').forEach(b => b.addEventListener('click', () => b.classList.toggle('open')));
    const sb = $('#score-bar'), top = $('.kit-hero'), ver = $('#verdict');
    if (sb && top) onScroll(() => { const show = top.getBoundingClientRect().bottom < 0 && (!ver || ver.getBoundingClientRect().top > innerHeight * .3); sb.classList.toggle('show', show); sb.setAttribute('aria-hidden', !show); const a = $('a', sb); if (a) a.tabIndex = show ? 0 : -1; });
    const stars = $('#stars');
    if (stars) {
      const KEY = 'asso-rate-review-' + SLUG; let my = store.get(KEY, 0);
      stars.innerHTML = [1, 2, 3, 4, 5].map(n => `<button role="radio" aria-checked="false" aria-label="${n} من 5" data-n="${n}" data-tip="${n} من 5|قول رأيك إنت كمان" style="--i:${n}">${use('i-star')}</button>`).join('');
      const sbn = $$('button', stars), paint = n => sbn.forEach(b => b.classList.toggle('lit', +b.dataset.n <= n));
      const setR = n => { my = n; paint(n); sbn.forEach(b => { b.setAttribute('aria-checked', +b.dataset.n === n); b.tabIndex = (+b.dataset.n === (n || 1)) ? 0 : -1; }); }; setR(my);
      sbn.forEach(b => { b.addEventListener('mouseenter', () => paint(+b.dataset.n)); b.addEventListener('click', () => { setR(+b.dataset.n); stars.classList.remove('pop'); void stars.offsetWidth; stars.classList.add('pop'); store.set(KEY, my); burst(...midOf(b), ['#FFB020', '#FF8A3D', '#F472B6']); toast(`اتسجل تقييمك: ${my} من 5`); }); });
      stars.addEventListener('mouseleave', () => paint(my));
      stars.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); const n = Math.min(5, Math.max(1, (my || 0) + (e.key === 'ArrowRight' ? 1 : -1))); setR(n); sbn[n - 1].focus(); } });
    }
  }

  /* ---------- مواصفات موبايل ---------- */
  if (type === 'specs') {
    const page = $('#phone-page'), ID = page.dataset.id;
    const p = $('#p3d');
    if (p) {
      const b = $('.body3d', p); let ry = -18, rx = 4, v = 0, drag = null, raf = 0;
      const set = () => { b.style.setProperty('--ry', ry.toFixed(1) + 'deg'); b.style.setProperty('--rx', rx.toFixed(1) + 'deg'); };
      const spin = () => { raf = 0; if (drag) return; if (Math.abs(v) > .05) { ry += v; v *= .94; set(); raf = requestAnimationFrame(spin); } };
      p.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, ry, rx, t: performance.now(), lx: e.clientX }; p.classList.add('drag'); p.setPointerCapture(e.pointerId); v = 0; });
      p.addEventListener('pointermove', e => { if (!drag) return; const now = performance.now(); ry = drag.ry + (e.clientX - drag.x) * .6; rx = Math.max(-18, Math.min(18, drag.rx - (e.clientY - drag.y) * .25)); v = (e.clientX - drag.lx) * .6 / Math.max(1, (now - drag.t) / 16); drag.lx = e.clientX; drag.t = now; set(); });
      const end = () => { if (!drag) return; drag = null; p.classList.remove('drag'); rx = 4; set(); if (!RM && !raf) raf = requestAnimationFrame(spin); };
      p.addEventListener('pointerup', end); p.addEventListener('pointercancel', end); p.addEventListener('dblclick', () => { ry += 180; set(); });
      set();
    }
    const colors = $('#colors');
    if (colors) colors.addEventListener('click', e => {
      const c = e.target.closest('button[data-c]'); if (!c) return;
      $$('#colors button').forEach(x => x.setAttribute('aria-pressed', x === c)); if (p) p.style.setProperty('--ac', c.dataset.c);
      document.body.style.setProperty('--sc', c.dataset.c); document.body.style.setProperty('--sc2', c.dataset.c2); aur(c.dataset.c, c.dataset.c2, '#6CF4F8');
      burst(...midOf(c), [c.dataset.c, c.dataset.c2, '#fff']);
    });
    const q = $('#sp-q'), groups = $$('#specs>div'), allBtn = $('#sp-all');
    const norm = s => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
    const openG = (g, o) => { $('.acc-h', g).setAttribute('aria-expanded', o); $('.acc-b', g).classList.toggle('open', o); };
    const txt = el => $('.acc-h', el).textContent;
    if (q) q.addEventListener('input', () => {
      const v = norm(q.value.trim()); let any = 0;
      groups.forEach(g => {
        let hit = 0;
        $$('.sg-rows>div', g).forEach(r => {
          const dt = $('dt', r), raw = dt.dataset.raw || (dt.dataset.raw = dt.textContent);
          const m = v && norm(raw + ' ' + $('dd', r).textContent).indexOf(v) > -1; r.classList.toggle('hit', !!m);
          const j = v ? norm(raw).indexOf(v) : -1; dt.innerHTML = j > -1 ? esc(raw.slice(0, j)) + '<mark>' + esc(raw.slice(j, j + v.length)) + '</mark>' + esc(raw.slice(j + v.length)) : esc(raw); if (m) hit++;
        });
        const gm = !v || hit || norm(txt(g)).includes(v); g.classList.toggle('nomatch', !gm); if (v && gm) openG(g, true); if (gm) any++;
      });
      $('#sp-none').hidden = !!any;
    });
    if (allBtn) allBtn.onclick = () => { const open = groups.some(g => $('.acc-h', g).getAttribute('aria-expanded') !== 'true'); groups.forEach(g => openG(g, open)); $('span', allBtn).textContent = open ? 'اقفل الكل' : 'افتح الكل'; };
    // المقارنة: نفس القايمة بتاعة صفحة المقارنة (/p/compare.html)
    let cmp = store.get('asso-cmp', []); if (!Array.isArray(cmp)) cmp = [];
    const addB = $('#add-cmp'), CMP = (M.home || '/') + 'p/compare.html';
    const drawC = () => {
      const on = cmp.includes(ID); addB.setAttribute('aria-pressed', on); $('span', addB).textContent = on ? 'في المقارنة ✓' : 'أضفه للمقارنة';
      $('#cmp-txt').textContent = cmp.length ? `فيه ${cmp.length} من 3 موبايلات في المقارنة.` : 'مفيش موبايلات في المقارنة لسه.';
      $('#cmp-open').href = CMP + (cmp.length ? '?p=' + cmp.join(',') : ''); store.set('asso-cmp', cmp);
    };
    if (addB) {
      addB.onclick = () => { const i = cmp.indexOf(ID); if (i > -1) { cmp.splice(i, 1); toast('اتشال من المقارنة'); } else { if (cmp.length >= 3) { toast('المقارنة فيها 3 خلاص، شيل واحد الأول'); return; } cmp.push(ID); burst(...midOf(addB), ['#7FA6FF', '#E879F9', '#6CF4F8']); toast('اتضاف للمقارنة'); } drawC(); };
      drawC();
    }
    const vs = $('#vs-sel'), vg = $('#vs-go');
    if (vs && vg) vs.onchange = () => { vg.href = `${CMP}?p=${ID},${vs.value}`; };
  }

  /* ---------- تحميل برنامج ---------- */
  if (type === 'download') {
    const panel = $('#dl-panel'), btn = $('#dl-btn'), link = $('#dl-link'), cd = $('#cd'), cdIn = $('#cd-in'), note = $('#dl-note'), segEl = $('#os-seg');
    if (!panel || !segEl) return;
    let tmr;
    const reset = () => { clearInterval(tmr); cd.classList.remove('run'); btn.hidden = false; btn.disabled = false; link.hidden = true; cdIn.innerHTML = '<svg class="ico ico-dl"><use href="#i-dl"/></svg>'; note.textContent = 'التحميل بيتم من موقع الشركة المطوّرة نفسها، مش من عندنا.'; };
    const s = seg(segEl, (k, b) => {
      const o = b.dataset; $('#f-ver').textContent = o.ver; $('#f-size').textContent = o.size; $('#f-arch').textContent = o.arch;
      $('#f-os').innerHTML = `<bdi>${esc(o.n)}</bdi> ${esc(o.req || '')}`; link.href = o.link;
      panel.style.setProperty('--sc', o.c); panel.classList.remove('swapin'); void panel.offsetWidth; panel.classList.add('swapin'); reset();
    });
    const has = k => !!$(`#os-seg [data-k="${k}"]`);
    const ua = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent, nua = navigator.userAgent;
    const det = /android/i.test(nua) ? 'android' : /iphone|ipad/i.test(nua) ? 'ios' : /win/i.test(ua) ? 'win' : /mac/i.test(ua) ? 'mac' : /linux/i.test(ua) ? 'linux' : null;
    if (det && has(det)) { s.pick(det, false, false); $('#os-name').textContent = $(`#os-seg [data-k="${det}"]`).dataset.n; $('#detect').hidden = false; }
    else if (/android|iphone|ipad/i.test(nua) && (has('win') || has('mac') || has('linux'))) {
      $('#detect').hidden = false; $('#detect span').textContent = 'إنت فاتح من موبايل. البرنامج ده للكمبيوتر، ابعت الرابط لنفسك وافتحه من الجهاز.';
      const sb = document.createElement('button'); sb.type = 'button'; sb.className = 'btn ghost sm'; sb.style.marginInlineStart = '8px'; sb.innerHTML = use('i-share') + 'ابعته لنفسك';
      sb.onclick = () => navigator.share ? navigator.share({ title: document.title, url: location.href }).catch(() => {}) : A.copy(location.href, 'الرابط اتنسخ');
      $('#detect').appendChild(sb);
    }
    btn.onclick = () => {
      let n = 3; btn.disabled = true; cd.style.setProperty('--cdd', RM ? '0s' : '3s'); cd.classList.remove('run'); void cd.offsetWidth; cd.classList.add('run');
      cdIn.innerHTML = `<b>${n}</b>`; note.textContent = 'بنجهّز الرابط الرسمي…';
      tmr = setInterval(() => {
        n--; if (n > 0) { cdIn.innerHTML = `<b>${n}</b>`; return; }
        clearInterval(tmr); cdIn.innerHTML = '<svg class="ico ico-dl" style="color:var(--c-games)"><use href="#i-check"/></svg>'; btn.hidden = true; link.hidden = false; link.focus();
        note.textContent = 'الرابط جاهز. هيفتح صفحة التحميل الرسمية في تاب جديد.'; burst(...midOf(cd), ['#4ADE80', '#6CF4F8', '#38BDF8']);
      }, RM ? 10 : 1000);
    };
  }
})();
;
/* home */
/* home.js: الصفحة الرئيسية في قالب بلوجر.
   نفس شكل design/asso-blog.html وحركته، بس كل قسم بيتملا من مواضيع حقيقية عن طريق JSON feed (ASSO.feed من kit.js)
   وبيقرا بيانات الكارت (asso-card) اللي المولّد بيحطها في أول كل موضوع.
   القسم اللي لسه مفيهوش مواضيع بيستخبى هو واللينك بتاعه في الدوك (مفيش أي محتوى متألف).
   "إيه الجديد النهارده" جاي من بلوجر نفسه (Blog1) علشان جوجل يشوف لينكات آخر المواضيع من غير جافاسكربت. */
(() => {
  // بيشتغل في الرئيسية، وكمان في صفحة أسوو (/p/asso.html) علشان الألعاب والبرامج بنفس الشكل. كل جزء بيشتغل لو العنصر بتاعه موجود بس
  const A = window.ASSO, visor = document.getElementById('visor');
  if (!A || !A.feed) return;
  const { $, $$, use, esc, toast, burst, midOf, tilt, store, RM, FINE } = A;
  const L = window.ASSO_LABELS || {}, HOME = (document.body.dataset.home || '/').split('?')[0]; // من غير ?m=1 بتاع الموبايل
  const lab = k => L[k] || { n: k, c: '#6CF4F8', sc2: '#A78BFA', i: 'i-star' };
  const kindOf = (p, kind) => p.labels.find(l => L[l] && L[l].kind === kind) || '';
  const topic = p => kindOf(p, 'topic') || kindOf(p, 'type') || p.labels.find(l => L[l] && l !== 'featured') || 'news';
  const type = p => p.card.type || kindOf(p, 'type') || 'news';
  const nm = p => p.card.product || p.t;
  const sum = p => p.card.sum || p.ex || '';
  const fmt = iso => { try { return new Date(iso).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } };
  const lbl = k => HOME + 'search/label/' + encodeURIComponent(k);
  const yt = p => p.card.yt ? 'https://www.youtube.com/watch?v=' + encodeURIComponent(p.card.yt) : '';
  // صور بلوجر بتيجي بمقاس 640 (kit.js)، فبنضيف مقاسات أصغر والمتصفح يختار على قد المكان (sz = عرضها الحقيقي على الشاشة)
  // pri: صورة أول شريحة هي أكبر حاجة بتترسم (LCP)، فبتحمّل على طول ومن غير lazy
  const SS = [160, 320, 480, 640];
  const img = (p, w = 640, h = 360, sz = '', pri = false) => {
    if (!p.img) return '';
    const set = sz && /\/w640-h360-p-k-no-nu-rj-l85\//.test(p.img) ? ` srcset="${SS.map(x => esc(p.img.replace('/w640-h360-', `/w${x}-h${x * 9 / 16}-`)) + ` ${x}w`).join(', ')}" sizes="${sz}"` : '';
    return `<img src="${esc(p.img)}"${set} alt="" ${pri ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="${w}" height="${h}">`;
  };
  const OSN = { win: 'Windows', mac: 'macOS', linux: 'Linux', android: 'Android', ios: 'iOS' };
  const pk = (a, i) => a[i % a.length];
  const tip = (t, s) => ` data-tip="${esc(String(t).replace(/\|/g, '-'))}|${esc(s)}"`;
  const hide = id => { const s = document.getElementById(id); if (s) s.hidden = true; const a = $(`#dock a[href="#${id}"]`); if (a) a.hidden = true; };
  const done = el => { if (el) { [...el.children].forEach((c, i) => c.style.setProperty('--i', i)); } A.watchReveal(); };

  /* ---------- الدوك ---------- */
  const DOCK = [['top', 'الرئيسية', '#6CF4F8'], ['asso-games', 'ألعاب أسوو', '#A3E635'], ['asso-apps', 'برامج أسوو', '#818CF8'], ['cats', 'الأقسام', '#6CF4F8'], ['news', 'آخر المواضيع', '#2FE0C4'], ['phones', 'موبايلات', '#7FA6FF'], ['reviews', 'مراجعات', '#FF8A3D'], ['howto', 'شروحات', '#FFB020'], ['downloads', 'التحميل', '#6CF4F8'], ['games', 'ألعاب', '#4ADE80'], ['channel', 'القناة', '#FF2E4D']];
  const dock = $('#dock');
  if (dock) dock.innerHTML = DOCK.map(([id, n, c]) => `<a href="#${id}" data-spy="${id}" style="--dc:${c}" aria-label="${n}" data-tip="${n}|نُط على القسم ده"><i></i><span aria-hidden="true">${n}</span></a>`).join('');

  /* ---------- إعدادات أداة النشر (صفحة asso-config على المدونة، JSON جوه #asso-cfg) ----------
     فيها: أرقام المتابعين، وشكل الرئيسية (ترتيب الأقسام وإخفاؤها، وإعلانات مثبّتة في شريط الأخبار).
     آخر نسخة بتتحفظ في المتصفح (asso-cfg) وبتتطبّق على طول، والجديدة بتتجاب بعد ما الصفحة تخلص تحميل.
     لو الصفحة مش موجودة أو فيها مشكلة، الرئيسية بتفضل بالشكل اللي في القالب. */
  const SECS = ['asso-games', 'asso-apps', 'resume', 'cats', 'news', 'phones', 'reviews', 'howto', 'downloads', 'games', 'channel'];
  const isHome = !!$('#main #cats');
  let cfgP = null, lastLay = '', preview = false;
  const getCfg = () => cfgP || (cfgP = fetch('/feeds/pages/default?alt=json&max-results=100').then(r => r.json()).then(j => {
    const e = (j.feed.entry || []).find(x => x.title.$t === 'asso-config'); if (!e) return null;
    const el = new DOMParser().parseFromString(e.content.$t, 'text/html').querySelector('#asso-cfg'); if (!el) return null;
    const c = JSON.parse(el.textContent);
    try { localStorage.setItem('asso-cfg', JSON.stringify({ layout: c.layout || null })); } catch (x) {}
    return c;
  }).catch(() => null));

  /* ---------- شريط الأخبار (والإعلانات المثبّتة من الأداة في أوله) ---------- */
  const tk = $('#tk');
  let tkFeed = null, tkPins = [];
  const drawTk = () => {
    if (!tk || !tkFeed) return;
    const items = tkPins.map(x => `<a${/^https:\/\//.test(x.u || '') ? ` href="${esc(x.u)}"` : ''} class="pin" style="--tc:#FF2E4D;color:var(--text);font-weight:600">${esc(x.t)}</a>`).join('') + tkFeed.map(p => `<a href="${esc(p.u)}" style="--tc:${lab(topic(p)).c}">${esc(p.t)}</a>`).join('');
    $('#ticker').hidden = !items; if (!items) return;
    tk.innerHTML = items + items.replace(/<a /g, '<a aria-hidden="true" tabindex="-1" ');
  };
  if (tk) A.feed('', 8).then(list => { tkFeed = list; drawTk(); });

  // ترتيب الأقسام بيتبدّل في أماكنها نفسها (الإعلانات بتفضل مكانها)، والمستخبي بيستخبى هو ولينكه في الدوك
  const applyLayout = lay => {
    if (!isHome) return;
    lay = lay && typeof lay === 'object' ? lay : {};
    const key = JSON.stringify(lay); if (key === lastLay) return; lastLay = key;
    const els = SECS.map(id => document.getElementById(id)).filter(Boolean);
    // "آخر المواضيع" جوه ويدجت Blog1 بتاع بلوجر، فاللي بيتحرّك هو الصندوق الكبير اللي جوه #main على طول
    const unit = el => { let u = el; while (u.parentElement && u.parentElement.id !== 'main') u = u.parentElement; return u.parentElement ? u : el; };
    const want = (Array.isArray(lay.order) ? lay.order : []).filter((id, i, a) => SECS.includes(id) && a.indexOf(id) === i).map(id => document.getElementById(id)).filter(Boolean);
    els.forEach(el => { if (!want.includes(el)) want.push(el); });
    const U = new Map(els.map(el => [el, unit(el)])); // قبل ما حاجة تتشال من مكانها
    const marks = [...U.values()].sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1).map(u => { const m = document.createComment(''); u.replaceWith(m); return m; });
    marks.forEach((m, i) => m.replaceWith(U.get(want[i])));
    const off = new Set(Array.isArray(lay.hide) ? lay.hide : []);
    els.forEach(el => { if (off.has(el.id)) el.style.setProperty('display', 'none', 'important'); else el.style.removeProperty('display'); });
    if (dock) want.forEach(el => { const a = $(`a[data-spy="${el.id}"]`, dock); if (a) { dock.append(a); a.style.display = off.has(el.id) ? 'none' : ''; } });
    tkPins = (Array.isArray(lay.ticker) ? lay.ticker : []).filter(x => x && x.t).slice(0, 3); drawTk();
  };
  if (isHome) {
    try { const c = JSON.parse(localStorage.getItem('asso-cfg') || 'null'); if (c && c.layout) applyLayout(c.layout); } catch (e) {}
    const fresh = () => getCfg().then(c => { if (c && !preview) applyLayout(c.layout); });
    if (document.readyState === 'complete') setTimeout(fresh, 300); else addEventListener('load', () => setTimeout(fresh, 300));
    // معاينة "شكل المدونة" في أداة النشر: الأداة (على الجهاز بس) بتبعت الشكل وإنت بتعدّل، ومفيش حاجة بتتحفظ
    if (window.parent !== window) {
      addEventListener('message', e => { if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(e.origin) || !e.data || !e.data.assoLayout) return; preview = true; applyLayout(e.data.assoLayout); });
      window.parent.postMessage({ assoReady: 1 }, '*');
    }
  }
  const tkp = $('#tkp');
  if (tkp) tkp.onclick = function () { const p = $('#ticker').classList.toggle('paused'); this.setAttribute('aria-pressed', p); this.setAttribute('aria-label', p ? 'تشغيل شريط الأخبار' : 'إيقاف شريط الأخبار'); $('use', this).setAttribute('href', p ? '#i-play' : '#i-pause'); };

  /* ---------- السلايدر ---------- */
  const fanSvg = `<svg viewBox="0 0 380 170"><path class="rgb" d="M14 30 L30 14 H366 V140 L350 156 H14 Z" fill="#111a27" stroke-width="2"/>${[110, 260].map(x => `<g transform="translate(${x} 85)"><circle r="56" fill="#070c13" stroke="#A78BFA" stroke-opacity=".5"/><g class="fan" fill="#2a3346">${[0, 60, 120, 180, 240, 300].map(a => `<use href="#bl" transform="rotate(${a})"/>`).join('')}</g><circle r="12" fill="#A78BFA"/></g>`).join('')}<path class="rgb" d="M40 30 H120" stroke-width="3"/></svg>`;
  const LOGO = ($('.brand img') || {}).src || '';
  const art = (p, first) => {
    if (p.img) return `<div class="s-img cut">${img(p, 640, 360, '(max-width:980px) 84vw, 370px', first)}</div>`;
    const t = topic(p);
    if (t === 'mobile') return `<div class="float" style="position:relative;display:grid;place-items:center"><div class="phone" style="--ac:#7FA6FF"></div><div class="phone b" style="--ac:#F472B6"></div></div>`;
    if (t === 'hardware') return `<div class="gpu float">${fanSvg}</div>`;
    if (t === 'asso-games' || t === 'asso-apps') return `<div class="asso-art float"><img src="${esc(LOGO)}" alt="" width="240" height="44"><svg class="ico"><use href="#${lab(t).i}"/></svg></div>`;
    return `<svg class="float" viewBox="0 0 24 24" style="width:min(240px,64%);color:${lab(t).c};fill:none;stroke:currentColor;stroke-width:.9;stroke-linejoin:round;filter:drop-shadow(0 0 18px color-mix(in srgb,${lab(t).c} 45%,transparent))"><use href="#${lab(t).i}"/></svg>`;
  };
  if (visor) Promise.all([A.feed('featured', 5), A.feed('', 5)]).then(([f, l]) => {
    let S = (f.length ? f : l).slice(0, 5);
    // مدونة جديدة لسه مفيهاش مواضيع: شريحة ترحيب حقيقية (من غير أي محتوى متألف)
    const welcome = !S.length;
    if (welcome) S = [{ t: 'أهلاً بيك في مدونة عرب تكنو', u: 'https://www.youtube.com/@3rabtechno', d: '', labels: ['asso-games'], img: '', card: { sum: 'أول المواضيع نازلة قريب: أخبار ومراجعات وشروحات وتحميلات من المصادر الرسمية. لحد ما تنزل، الفيديوهات مستنياك على القناة.' } }];
    $('#slides').innerHTML = S.map((p, i) => {
      const t = lab(type(p) === 'news' ? topic(p) : type(p)), ac = lab(topic(p)).c, v = yt(p), ti = i ? ' tabindex="-1"' : '';
      const chips = [p.d ? fmt(p.d) : '', p.card.score != null ? `تقييمنا ${p.card.score} من 10` : '', p.card.dur ? `فيديو ${p.card.dur}` : '', /asso-/.test(topic(p)) ? 'من صنع أسوو' : ''].filter(Boolean);
      return `<div class="slide${i ? '' : ' on'}" role="group" aria-roledescription="شريحة" aria-label="${i + 1} من ${S.length}"${i ? ' aria-hidden="true"' : ''}>
  <div class="txt"><span class="tag" style="--tc:${welcome ? 'var(--cyan)' : t.c}">${welcome ? 'عرب تكنو' : t.n}</span><h2${p.t.length > 60 ? ' class="long"' : ''}><a href="${esc(p.u)}"${ti}${welcome ? ' target="_blank" rel="noopener"' : ''}>${esc(p.t)}</a></h2><p>${esc(sum(p))}</p>
  ${chips.length ? `<div class="meta">${chips.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>` : ''}
  <div class="acts">${welcome ? `<a class="btn yt" href="https://www.youtube.com/@3rabtechno?sub_confirmation=1" target="_blank" rel="noopener">${use('i-yt')}اشترك في القناة</a>` : `<a class="btn" href="${esc(p.u)}"${ti}>اقرا الموضوع</a>${v ? `<a class="btn ghost" href="${v}" target="_blank" rel="noopener" style="--sc:${ac}"${ti}>${use('i-play')}شوف الفيديو</a>` : ''}<button class="bm" data-bm="${esc(p.u)}" data-bt="${esc(p.t)}" data-bh="${esc(p.u)}" aria-pressed="false" aria-label="احفظ الموضوع"${ti}>${use('i-bm')}</button>`}</div></div>
  <div class="art" style="--ac:${ac}" aria-hidden="true"><span class="ring-deco"></span><div class="tilt${!welcome && p.img ? ' has-img' : ''}">${welcome ? `<div class="asso-art float"><img src="${esc(LOGO)}" alt="" width="240" height="44"><svg class="ico"><use href="#i-yt"/></svg></div>` : art(p, !i)}</div></div></div>`;
    }).join('');
    const ACS = S.map(p => lab(topic(p)).c);
    $('#dots').innerHTML = S.length > 1 ? S.map((p, i) => `<button aria-label="الشريحة ${i + 1}" aria-current="${!i}" style="--dc:${ACS[i]}" data-tip="الشريحة ${i + 1}|الخط اللي في نص الإطار بيعدّ لحد الشريحة الجاية"><i></i></button>`).join('') : '';
    const slides = $$('.slide'), prog = $('#prog'), dots = $$('#dots button'); let cur = 0, timer, hover = false; const DUR = 6000;
    visor.style.setProperty('--ac', ACS[0]);
    if (slides.length < 2) { $('.hero-ctrl').hidden = true; visor.classList.remove('run'); }
    const go = n => {
      slides[cur].classList.remove('on'); slides[cur].setAttribute('aria-hidden', 'true'); $$('a,button', slides[cur]).forEach(a => a.tabIndex = -1);
      cur = (n + slides.length) % slides.length;
      slides[cur].classList.add('on'); slides[cur].removeAttribute('aria-hidden'); $$('a,button', slides[cur]).forEach(a => a.removeAttribute('tabindex'));
      dots.forEach((d, i) => d.setAttribute('aria-current', i === cur)); visor.style.setProperty('--ac', ACS[cur]); restart();
    };
    const restart = () => { if (slides.length < 2) return; clearTimeout(timer); visor.classList.remove('run'); void prog.getBoundingClientRect(); visor.classList.add('run'); if (!RM && !hover) timer = setTimeout(() => go(cur + 1), DUR); };
    $('#next').onclick = () => go(cur + 1); $('#prev').onclick = () => go(cur - 1);
    dots.forEach((d, i) => d.onclick = () => go(i));
    visor.addEventListener('mouseenter', () => { hover = true; clearTimeout(timer); visor.classList.add('paused'); });
    visor.addEventListener('mouseleave', () => { hover = false; visor.classList.remove('paused'); restart(); });
    visor.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(cur + 1); if (e.key === 'ArrowRight') go(cur - 1); });
    let sx = null, sy = null;
    visor.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
    visor.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx > 0 ? 1 : -1)); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else restart(); });
    $$('.slide .art').forEach(a => tilt(a, $('.tilt', a), 16));
    restart();
  });

  /* ---------- الأكثر تداولاً: من ويدجت "المشاركات الشائعة" في بلوجر، ولو لسه فاضي آخر المواضيع ---------- */
  const trend = $('#trend');
  if (trend) {
    const pop = $$('#pop-src li a').slice(0, 4).map(a => ({ t: a.textContent.trim(), u: a.href, d: a.dataset.d || '', labels: [], card: {} }));
    const drawT = (list, hot) => {
      if (!list.length) { trend.closest('.trend').hidden = true; return; }
      trend.innerHTML = list.map((p, i) => { const t = lab(topic(p)); return `<li><a href="${esc(p.u)}" style="--tc:${hot ? pk(['#FF2E4D', '#FF8A3D', '#FFB020', '#F472B6'], i) : t.c}"${tip(p.t, pk(['الناس كلها بتقرا ده دلوقتي', 'ده اللي مولّع النهارده', 'لو فاتك، الحق اقراه', 'الموضوع اللي الكل بيسأل عنه'], i))}><div><span class="tag">${hot ? 'رائج #' + (i + 1) : t.n}</span><h3>${esc(p.t)}</h3>${p.d ? `<small>${fmt(p.d)}</small>` : ''}</div></a></li>`; }).join('');
      done(trend);
    };
    if (pop.length) drawT(pop, true); else { trend.closest('.trend').querySelector('h2').lastChild.textContent = 'آخر المواضيع'; A.feed('', 4).then(l => drawT(l, false)); }
  }

  /* ---------- ألعاب أسوو ---------- */
  const AG = ['#A3E635', '#22D3EE', '#F472B6'];
  const agList = $('#ag-list'), agStage = $('#ag-stage');
  if (agList) A.feed('asso-games', 3).then(G => {
    const cta = `<li class="ln-cta cut"><b>عندك فكرة لعبة؟</b>ابعتهالنا في كومنتات القناة، ممكن تبقى لعبتنا الجاية.</li>`;
    if (!G.length) {
      agList.innerHTML = cta;
      agStage.style.setProperty('--gc', AG[0]);
      agStage.innerHTML = `<div class="ln-info"><span class="tag" style="--tc:${AG[0]}">قريباً</span><h3>أول لعبة من أسوو جاية</h3><p>بنشتغل عليها دلوقتي. أول ما تنزل هتلاقيها هنا الأول، ومعاها التحميل والتريلر.</p>
        <div class="acts"><a class="btn yt" href="https://www.youtube.com/@3rabtechno?sub_confirmation=1" target="_blank" rel="noopener">${use('i-yt')}فعّل الجرس علشان توصلك</a></div></div>
        <div class="ln-art" aria-hidden="true"><span class="sun"></span><span class="floor"><i></i></span><div class="ln-tilt"><svg class="ico hero-ico"><use href="#i-pad"/></svg></div></div>`;
      tilt(agStage, agStage, 16); return;
    }
    let agI = 0;
    agList.innerHTML = G.map((p, i) => `<li><button class="ln-btn cut" role="tab" id="agb-${i}" aria-selected="${!i}" aria-controls="ag-stage" tabindex="${i ? -1 : 0}" style="--gc:${AG[i % 3]}" data-i="${i}"${tip(nm(p), pk(['لعبة من صنع أسوو، اعرف عنها كل حاجة', 'دوس وشوف تفاصيلها', 'جرّبها قبل أي حد'], i))}><span class="ln-ico">${use('i-pad')}</span><span><b>${esc(nm(p))}</b><small>${esc([p.card.ver ? 'الإصدار ' + p.card.ver : '', (p.card.os || []).map(o => OSN[o] || o).join(' و')].filter(Boolean).join(' · ') || fmt(p.d))}</small></span></button></li>`).join('') + cta;
    const btns = $$('.ln-btn', agList);
    const agGo = (i, focus) => {
      agI = (i + G.length) % G.length; const p = G[agI], c = AG[agI % 3], v = yt(p);
      agStage.style.setProperty('--gc', c); agStage.setAttribute('aria-labelledby', 'agb-' + agI);
      btns.forEach((b, j) => { b.setAttribute('aria-selected', j === agI); b.tabIndex = j === agI ? 0 : -1; }); if (focus) btns[agI].focus();
      const chips = [p.card.ver ? 'الإصدار ' + p.card.ver : '', p.card.size || '', ...(p.card.os || []).map(o => OSN[o] || o)].filter(Boolean);
      agStage.innerHTML = `<div class="ln-info swapin"><span class="tag" style="--tc:${c}">من صنع أسوو</span><h3>${esc(nm(p))}</h3><p>${esc(sum(p))}</p>
       ${chips.length ? `<div class="meta">${chips.map(x => `<span class="chip"><bdi>${esc(x)}</bdi></span>`).join('')}</div>` : ''}
       <div class="acts"><a class="btn" href="${esc(p.u)}" style="--sc:${c}">${use('i-dl')}حمّل اللعبة</a>${v ? `<a class="btn ghost" href="${v}" target="_blank" rel="noopener" style="--sc:${c}">${use('i-play')}شوف التريلر</a>` : ''}<button class="bm" data-bm="${esc(p.u)}" data-bt="${esc(p.t)}" data-bh="${esc(p.u)}" aria-pressed="false" aria-label="احفظ اللعبة">${use('i-bm')}</button></div></div>
       <div class="ln-art" aria-hidden="true"><span class="sun"></span><span class="floor"><i></i></span><div class="ln-tilt">${p.img ? `<div class="ln-shot cut">${img(p)}</div>` : '<svg class="ico hero-ico"><use href="#i-pad"/></svg>'}</div></div>`;
    };
    agList.addEventListener('click', e => { const b = e.target.closest('.ln-btn'); if (b) agGo(+b.dataset.i); });
    agList.addEventListener('keydown', e => { const dd = { ArrowLeft: 1, ArrowRight: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (dd) { e.preventDefault(); agGo(agI + dd, true); } });
    agGo(0); tilt(agStage, agStage, 16);
  });

  /* ---------- برامج أسوو ---------- */
  const AA = [['#818CF8', 'i-win'], ['#6CF4F8', 'i-code'], ['#FB7185', 'i-apps']];
  const aa = $('#aa-grid');
  if (aa) A.feed('asso-apps', 3).then(P => {
    aa.innerHTML = P.length ? P.map((p, i) => {
      const [c, ic] = AA[i % 3], os = (p.card.os || []).map(o => OSN[o] || o);
      return `<article class="win cut hov" style="--tc:${c};--i:${i}"${tip(nm(p), pk(['برنامج عملناه بنفسنا علشانك', 'قف عليه وشوف بيعمل إيه', 'أداة صغيرة، بس هتوفّر عليك وقت كتير'], i))}>
 <div class="win-bar"><span class="wd" aria-hidden="true"><i></i><i></i><i></i></span><bdi>ASSO</bdi>${p.card.ver ? `<span class="ver"><bdi>${esc(p.card.ver)}</bdi></span>` : ''}</div>
 <div class="win-body"><span class="app-badge" aria-hidden="true">${use(ic)}</span><h3>${esc(nm(p))}</h3><p>${esc(sum(p))}</p>
 ${os.length ? `<ul class="feat-l">${os.map(o => `<li><bdi>${esc(o)}</bdi></li>`).join('')}</ul>` : ''}
 <div class="term" aria-hidden="true">&gt; <span class="ty">asso install ${esc(p.card.slug || 'app')}</span></div>
 <div class="acts"><a class="btn sm" href="${esc(p.u)}" style="--sc:${c}">${use('i-dl')}تحميل</a>${yt(p) ? `<a class="btn ghost sm" href="${yt(p)}" target="_blank" rel="noopener" style="--sc:${c}">${use('i-play')}الشرح</a>` : ''}<button class="bm" data-bm="${esc(p.u)}" data-bt="${esc(p.t)}" data-bh="${esc(p.u)}" aria-pressed="false" aria-label="احفظ البرنامج">${use('i-bm')}</button></div></div></article>`;
    }).join('')
      : `<article class="win cut" style="--tc:#818CF8"><div class="win-bar"><span class="wd" aria-hidden="true"><i></i><i></i><i></i></span><bdi>ASSO</bdi></div><div class="win-body"><span class="app-badge" aria-hidden="true">${use('i-code')}</span><h3>أول برنامج من أسوو جاي</h3><p>أول ما ينزل هتلاقيه هنا، ومعاه رابط التحميل وشرح الاستخدام.</p><div class="term" aria-hidden="true">&gt; <span class="ty">asso build --soon</span></div></div></article>`;
    done(aa);
  });

  /* ---------- الأقسام (بنتو) ---------- */
  const bento = $('#bento');
  if (bento) {
    const order = ['mobile', 'agames', 'aapps', 'review', 'hw', 'sw', 'games', 'progs', 'apps', 'howto', 'compare', 'dl'];
    bento.innerHTML = order.map(k => {
      const c = A.cat(k); if (!c) return ''; const cls = k === 'mobile' ? 'big' : (['agames', 'aapps', 'howto', 'compare', 'dl'].includes(k) ? 'wide' : '');
      return `<a class="tile cut spot ${cls}" href="${c.h}" style="--tc:var(${c.c})"><span class="deco" aria-hidden="true">${use(c.i)}</span>
 ${k === 'mobile' ? `<div><span class="t-ico">${use(c.i)}</span><div><h3>${c.n}</h3><span class="d">${c.d}</span></div></div><div class="t-art" aria-hidden="true"><div class="phone float" style="--ac:#7FA6FF"></div></div>`
          : `<span class="t-ico">${use(c.i)}</span><div class="row"><div><h3>${c.n}</h3><span class="d">${c.d}</span></div><span class="t-go" aria-hidden="true">${use('i-left')}</span></div>`}</a>`;
    }).join('');
    done(bento);
  }

  /* ---------- آخر المواضيع (من Blog1): فلترة حسب القسم + حمّل أكتر ---------- */
  const nb = $('#news-box'), nseg = $('#news-seg'), nmore = $('#news-more');
  if (nb) {
    const items = () => $$('.news-lead,.n-item', nb);
    const labelsOf = el => (window.ASSO_CANON || (x => x))($$('[data-l]', el).map(i => i.dataset.l));
    if (!items().length) { nb.innerHTML = `<p class="empty">أول المواضيع نازلة قريب.</p>`; if (nmore) nmore.parentNode.hidden = true; }
    const F = [['all', 'الكل', '#6CF4F8'], ['mobile', 'موبايلات', '#7FA6FF'], ['hardware', 'هاردوير', '#A78BFA'], ['software', 'سوفت وير', '#2FE0C4'], ['games', 'ألعاب', '#4ADE80']];
    let f = 'all';
    const draw = () => {
      let n = 0; items().forEach(el => { const on = f === 'all' || labelsOf(el).includes(f); el.hidden = !on; if (on) n++; });
      nb.classList.toggle('nolead', f !== 'all' || !$('.news-lead', nb));
      let em = $('.empty', nb); if (!n && !em) { nb.insertAdjacentHTML('beforeend', `<p class="empty">مفيش مواضيع في القسم ده هنا. جرّب "الكل" أو <a href="${lbl(f)}">افتح القسم</a>.</p>`); } else if (n && em) em.remove();
    };
    if (nseg && items().length > 2) {
      nseg.insertAdjacentHTML('beforeend', F.map(([k, n, c], i) => `<button role="tab" data-k="${k}" data-c="${c}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-tip="${n}|${pk(['اعرض بس اللي يهمك', 'فلتر ووفّر وقتك', 'دوس وشوف المحتوى بيتغير قدامك'], i)}">${n}</button>`).join(''));
      A.seg(nseg, k => { f = k; draw(); });
    } else if (nseg) nseg.hidden = true;
    // رابط الصفحة اللي بعدها: من الترقيم العادي اللي بلوجر بيطلّعه (بيفضل ظاهر لو الجافاسكربت مش شغال)
    const olderOf = doc => { const a = doc.getElementById('older-link'); return a ? new URL(a.getAttribute('href'), location.href).href : ''; };
    let next = olderOf(document);
    if (nmore) {
      if (!next) nmore.parentNode.hidden = true; else { const pg2 = $('#news .pager'); if (pg2) pg2.hidden = true; }
      nmore.onclick = () => {
        if (!next || nmore.disabled) return; nmore.disabled = true; const s = $('span', nmore); s.textContent = 'بنحمّل…';
        fetch(next).then(r => { if (!r.ok) throw 0; return r.text(); }).then(h => {
          const doc = new DOMParser().parseFromString(h, 'text/html'), g = doc.getElementById('news-box') || doc.getElementById('posts'); if (!g) throw 0;
          const list = $('.news-list', nb);
          $$('.news-lead,.n-item,.card', g).forEach(el => {
            // الصفحة اللي بعدها ممكن تبقى صفحة بحث بكروت: بنحوّلها لنفس شكل الأخبار
            const a = document.createElement('a'); a.className = 'n-item cut spot fade-in'; a.href = el.getAttribute('href');
            a.innerHTML = `${($('.thumb', el) || {}).outerHTML || ''}<div><span class="tag" data-ltag="topic"></span><h3>${esc(($('h3', el) || {}).textContent || '')}</h3><small>${($('time', el) || {}).outerHTML || ''}</small></div>${($('.lbls', el) || {}).outerHTML || ''}`;
            list.appendChild(a);
          });
          next = olderOf(doc);
          window.dispatchEvent(new Event('asso:cards')); fillTags();
          s.textContent = 'حمّل مواضيع أكتر'; nmore.disabled = false; if (!next) { nmore.disabled = true; s.textContent = 'ده كل اللي عندنا دلوقتي'; }
          draw(); toast('اتحمّل مواضيع زيادة');
        }).catch(() => { location.href = next; });
      };
    }
    const fillTags = () => $$('[data-ltag]', nb).forEach(el => {
      if (el.textContent) return; const box = el.closest('a'), ls = labelsOf(box), k = ls.find(l => L[l] && L[l].kind === 'topic') || ls.find(l => L[l] && L[l].kind === 'type') || ls.find(l => L[l] && l !== 'featured'), t = lab(k || 'news');
      if (!k) { el.hidden = true; return; }
      el.textContent = t.n; box.style.setProperty('--tc', t.c); const th = $('.thumb', box); if (th) th.style.setProperty('--tc', t.c); const u = $('.ph use', box); if (u) u.setAttribute('href', '#' + t.i);
      const tm = $('time', box); if (tm && !tm.textContent) tm.textContent = fmt(tm.getAttribute('datetime'));
    });
    $$('.news-lead,.n-item', nb).forEach((el, i) => { if (!el.dataset.tip) el.dataset.tip = `${($('h3', el) || {}).textContent || ''}|${pk(['التفاصيل كاملة جوه، ومعاها رأينا بصراحة', 'اعرف إيه اللي اتغير، وده يفرق معاك في إيه', 'خلاصة الموضوع في دقيقتين قراية', 'ادخل قبل ما الكل يتكلم فيه'], i)}`; });
  }

  /* ---------- الموبايلات + المقارنة ---------- */
  const pg = $('#phones-grid'), tray = $('#tray');
  const CMP = HOME + 'p/compare.html';
  let picked = store.get('asso-cmp', []); if (!Array.isArray(picked)) picked = [];
  const PH = {};
  if (pg) A.feed('specs', 4).then(list => {
    if (!list.length) { hide('phones'); return; }
    const DEF = [['#7FA6FF', '#E8F6F8', '#334155'], ['#F472B6', '#FDE68A', '#A78BFA'], ['#2FE0C4', '#38BDF8', '#E879F9'], ['#FFB020', '#FF8A3D', '#E8F6F8']];
    pg.innerHTML = list.map((p, i) => {
      const c = p.card, id = c.slug || ('p' + i), cols = (c.colors && c.colors.length ? c.colors : DEF[i % 4]).slice(0, 3), hl = c.hl || {};
      PH[id] = { n: nm(p), c: cols[0] };
      const rows = [['الشاشة', hl.screen], ['المعالج', hl.cpu], ['البطارية', hl.battery], ['الكاميرا', hl.camera]].filter(r => r[1]);
      return `<article class="p-card cut hov" style="--ac:${cols[0]}" data-id="${esc(id)}">
 <div class="stage"><div class="phone" aria-hidden="true"></div><button class="bm" data-bm="${esc(p.u)}" data-bt="${esc(p.t)}" data-bh="${esc(p.u)}" aria-pressed="false" aria-label="احفظ ${esc(nm(p))}">${use('i-bm')}</button>
 ${cols.length > 1 ? `<div class="swatches" role="group" aria-label="لون الموبايل">${cols.map((x, j) => `<button style="--s:${esc(x)}" data-col="${esc(x)}" aria-pressed="${!j}" aria-label="لون ${j + 1}" data-tip="لون ${j + 1}|${pk(['جرّب اللون ده، الكارت كله هيتلوّن', 'شوفه بلون تاني', 'اختار اللون اللي على مزاجك'], j)}"><i></i></button>`).join('')}</div>` : ''}</div>
 <div class="body"><h3><a href="${esc(p.u)}"${tip(nm(p), pk(['المواصفات كاملة، وهل يستاهل سعره؟', 'شوف بيكسب فين وبيخسر فين', 'قارنه بمنافسينه في ثانية', 'كل اللي محتاج تعرفه قبل ما تشتريه'], i))}>${esc(nm(p))}</a></h3>
 ${rows.length ? `<dl class="specs">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : `<p class="p-sum">${esc(sum(p))}</p>`}
 <div class="p-foot">${c.price ? `<span class="price" data-tip="السعر|سعره وقت كتابة الموضوع، والأسعار بتتغير">${esc(c.price)}</span>` : '<span></span>'}<button class="cmp" data-id="${esc(id)}" aria-pressed="false" data-tip="حطه في المقارنة|اختار لحد 3 موبايلات وشوف مين يكسب"><span class="box">${use('i-check')}</span>قارن</button></div></div></article>`;
    }).join('');
    picked = picked.filter(x => PH[x] || typeof x === 'string').slice(0, 3);
    done(pg); drawTray();
  }); else if (!pg) hide('phones');
  function drawTray() {
    if (!tray) return;
    const known = picked.filter(id => PH[id]);
    $('#slots').innerHTML = [0, 1, 2].map(i => { const id = picked[i], p = PH[id]; return id ? `<div class="slot full" style="--sa:${p ? p.c : '#7FA6FF'}"><span>${esc(p ? p.n : 'موبايل من المقارنة')}</span><button class="x" data-rm="${esc(id)}" aria-label="شيله من المقارنة">${use('i-x')}</button></div>` : `<div class="slot">مكان فاضي</div>`; }).join('');
    $('#tray-hint').textContent = picked.length < 2 ? 'اختار موبايل كمان' : 'جاهز للمقارنة';
    $('#cmp-go').disabled = picked.length < 2;
    $$('.cmp').forEach(b => { const on = picked.includes(b.dataset.id); b.setAttribute('aria-pressed', on); b.disabled = !on && picked.length >= 3; });
    tray.classList.toggle('show', known.length > 0); document.body.classList.toggle('tray-open', known.length > 0);
    store.set('asso-cmp', picked);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.cmp'); if (b && !b.disabled) { const i = picked.indexOf(b.dataset.id); if (i < 0) { picked.push(b.dataset.id); burst(...midOf(b), ['#7FA6FF', '#E879F9', '#6CF4F8']); } else picked.splice(i, 1); drawTray(); return; }
    const r = e.target.closest('[data-rm]'); if (r) { picked.splice(picked.indexOf(r.dataset.rm), 1); drawTray(); return; }
    const s = e.target.closest('.swatches button'); if (s) { const card = s.closest('.p-card'), ph = $('.phone', card); card.style.setProperty('--ac', s.dataset.col); $$('button', s.parentNode).forEach(x => x.setAttribute('aria-pressed', x === s)); ph.classList.remove('swap'); void ph.offsetWidth; ph.classList.add('swap'); }
  });
  const cgo = $('#cmp-go'); if (cgo) cgo.onclick = () => { location.href = CMP + '?p=' + picked.map(encodeURIComponent).join(','); };

  /* ---------- المراجعات ---------- */
  const rvMain = $('#rv-main');
  if (rvMain) A.feed('review', 5).then(list => {
    if (!list.length) { hide('reviews'); return; }
    const [m, ...rest] = list, c = m.card, slug = c.slug || m.u;
    const ring = $('#ring');
    if (c.score != null) { ring.dataset.score = c.score; $('#ring-v').textContent = c.score; } else ring.hidden = true;
    $('#rv-title').innerHTML = `<a href="${esc(m.u)}">${esc(m.t)}</a>`; $('#rv-verdict').textContent = sum(m);
    if (c.product) { const t = $('#rv-tag'); t.textContent = 'مراجعة ' + c.product; }
    const bm = $('#rv-bm'); bm.dataset.bm = m.u; bm.dataset.bt = m.t; bm.dataset.bh = m.u;
    // تقييم القارئ: نفس المفتاح بتاع صفحة المراجعة نفسها، فالتقييم بيبان في المكانين
    const stars = $('#stars'), KEY = 'asso-rate-review-' + slug; let my = store.get(KEY, 0);
    stars.innerHTML = [1, 2, 3, 4, 5].map(n => `<button role="radio" aria-checked="false" aria-label="${n} من 5" data-n="${n}" style="--i:${n}" data-tip="${n} من 5|قول رأيك إنت كمان، تقييمك بيتحفظ على جهازك">${use('i-star')}</button>`).join('');
    const sb = $$('button', stars), paint = n => sb.forEach(b => b.classList.toggle('lit', +b.dataset.n <= n));
    const setR = n => { my = n; paint(n); sb.forEach(b => { b.setAttribute('aria-checked', +b.dataset.n === n); b.tabIndex = (+b.dataset.n === (n || 1)) ? 0 : -1; }); }; setR(my);
    sb.forEach(b => { if (FINE) b.addEventListener('mouseenter', () => paint(+b.dataset.n)); b.addEventListener('click', () => { setR(+b.dataset.n); stars.classList.remove('pop'); void stars.offsetWidth; stars.classList.add('pop'); store.set(KEY, my); burst(...midOf(b), ['#FFB020', '#FF8A3D', '#FACC15', '#F472B6']); toast(`اتسجل تقييمك: ${my} من 5`); }); });
    stars.addEventListener('mouseleave', () => paint(my));
    stars.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); const n = Math.min(5, Math.max(1, (my || 0) + (e.key === 'ArrowRight' ? 1 : -1))); setR(n); sb[n - 1].focus(); } });
    const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); const s = parseFloat(ring.dataset.score); if (!isNaN(s)) $('.val', ring).style.strokeDasharray = `${s * 10} 100`; }, { threshold: .35 });
    io.observe(rvMain);
    const side = $('#rv-side');
    side.innerHTML = rest.map((p, i) => `<a class="rv-s cut spot" href="${esc(p.u)}" style="--tc:${lab(topic(p)).c}"${tip(p.t, pk(['الحكم النهائي جوه، وممكن يفاجئك', 'المميزات والعيوب من غير لف ودوران', 'قبل ما تشتري، اقرا دي الأول', 'يستاهل ولا لأ؟ الإجابة جوه'], i))}><div class="thumb" style="--tc:${lab(topic(p)).c}">${img(p) || `<span class="ph" aria-hidden="true"><svg class="ico" style="width:28%;height:auto"><use href="#${lab(topic(p)).i}"/></svg></span>`}</div><div class="body"><span class="tag">${lab(topic(p)).n}</span><h3>${esc(p.t)}</h3>${p.card.score != null ? `<span class="sc">${p.card.score} من 10</span>` : ''}</div></a>`).join('');
    if (!rest.length) side.hidden = true; done(side);
  });

  /* ---------- الشروحات: آخر الشروحات كخطوات ---------- */
  const stL = $('#steps');
  if (stL) A.feed('howto', 4).then(H => {
    if (!H.length) { hide('howto'); return; }
    const C = ['#FFB020', '#FF8A3D', '#F472B6', '#E879F9'];
    let stp = 0;
    stL.innerHTML = H.map((p, i) => `<li style="--stc:${C[i % 4]}"><button class="step-btn" role="tab" id="stb-${i}" aria-selected="${!i}" aria-controls="step-panel" tabindex="${i ? -1 : 0}" data-s="${i}"><span class="n">${i + 1}</span><span><b>${esc(p.t)}</b><small>${p.card.steps ? p.card.steps + ' خطوات' : fmt(p.d)}${p.card.dur ? ' · فيديو ' + esc(p.card.dur) : ''}</small></span></button></li>`).join('');
    const btns = $$('.step-btn'), panel = $('#step-panel'), si = $('#step-in');
    const goS = (n, focus) => {
      stp = Math.max(0, Math.min(H.length - 1, n)); const p = H[stp], c = C[stp % 4];
      btns.forEach((b, i) => { b.setAttribute('aria-selected', i === stp); b.tabIndex = i === stp ? 0 : -1; });
      panel.style.setProperty('--stc', c); panel.setAttribute('aria-labelledby', 'stb-' + stp);
      si.innerHTML = `<div class="step-vis" aria-hidden="true">${p.img ? `<div class="st-img cut">${img(p, 640, 360, '190px')}</div>` : `<svg class="ico"><use href="#${lab(topic(p)).i}"/></svg>`}<span class="big-n">0${stp + 1}</span></div>
   <div class="step-txt"><span class="tag" style="--tc:${c}">شرح ${stp + 1} من ${H.length}</span><h3>${esc(p.t)}</h3><p>${esc(sum(p))}</p><div class="acts" style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn sm" href="${esc(p.u)}" style="--sc:${c}">ابدأ الشرح</a>${yt(p) ? `<a class="btn ghost sm" href="${yt(p)}" target="_blank" rel="noopener" style="--sc:${c}">${use('i-play')}شوفه بالفيديو</a>` : ''}</div></div>`;
      si.classList.remove('swapin'); void si.offsetWidth; si.classList.add('swapin');
      $('#step-bar').style.width = ((stp + 1) / H.length * 100) + '%';
      $('#st-prev').disabled = stp === 0; $('#st-next .lbl').textContent = stp === H.length - 1 ? 'ارجع للأول' : 'الشرح اللي بعده';
      if (focus) btns[stp].focus();
    };
    stL.addEventListener('click', e => { const b = e.target.closest('.step-btn'); if (b) goS(+b.dataset.s); });
    stL.addEventListener('keydown', e => { const dd = { ArrowLeft: 1, ArrowRight: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (dd) { e.preventDefault(); goS(stp + dd, true); } });
    $('#st-prev').onclick = () => goS(stp - 1); $('#st-next').onclick = () => goS(stp === H.length - 1 ? 0 : stp + 1);
    if (H.length < 2) $('.step-nav').hidden = true;
    goS(0);
  });

  /* ---------- مركز التحميل ---------- */
  const dlg = $('#dl-grid');
  if (dlg) A.feed('download', 24).then(D => {
    if (!D.length) { hide('downloads'); return; }
    const TABS = [['all', 'الكل', '#6CF4F8'], ['programs', 'برامج', '#38BDF8'], ['games', 'ألعاب', '#4ADE80'], ['apps', 'تطبيقات', '#F472B6'], ['asso-apps', 'من أسوو', '#818CF8']].filter(([k], i) => !i || D.some(p => p.labels.includes(k)));
    const OSL = ['win', 'mac', 'linux', 'android', 'ios'].filter(o => D.some(p => (p.card.os || []).includes(o)));
    let tab = 'all', os = 'all';
    $('#os-f').innerHTML = OSL.length > 1 ? ['all', ...OSL].map(o => `<button data-os="${o}" aria-pressed="${o === 'all'}" data-tip="${o === 'all' ? 'كل الأنظمة' : OSN[o]}|اعرض اللي بيشتغل على جهازك بس">${o === 'all' ? 'كل الأنظمة' : `<bdi>${OSN[o]}</bdi>`}</button>`).join('') : '';
    const seg = $('#dl-seg');
    if (TABS.length > 2) { seg.insertAdjacentHTML('beforeend', TABS.map(([k, n, c], i) => `<button role="tab" data-k="${k}" data-c="${c}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${n}</button>`).join('')); A.seg(seg, k => { tab = k; draw(); }); } else seg.hidden = true;
    const q = $('#dl-q');
    const draw = () => {
      const v = q.value.trim().toLowerCase();
      const list = D.filter(p => (tab === 'all' || p.labels.includes(tab)) && (os === 'all' || (p.card.os || []).includes(os)) && (!v || (nm(p) + ' ' + p.t + ' ' + sum(p)).toLowerCase().includes(v)));
      dlg.innerHTML = list.length ? list.map((p, i) => {
        const c = lab(topic(p)).c, n = nm(p), osn = (p.card.os || []).map(o => OSN[o] || o);
        return `<article class="dl cut hov spot fade-in" style="--tc:${c};--i:${i % 6}">
  <span class="app-ico" aria-hidden="true">${p.img ? img(p, 96, 96) : esc(n.replace(/[^A-Za-z0-9؀-ۿ]/g, '').slice(0, 2) || 'A')}</span>
  <div><h3><bdi>${esc(n)}</bdi></h3><p>${esc(sum(p))}</p></div>
  <div class="facts">${p.card.ver ? `<span>الإصدار <bdi>${esc(p.card.ver)}</bdi></span>` : ''}${p.card.size ? `<span>الحجم <bdi>${esc(p.card.size)}</bdi></span>` : ''}${osn.map(o => `<span><bdi>${esc(o)}</bdi></span>`).join('')}</div>
  <div class="acts"><a class="btn sm go" href="${esc(p.u)}#dl-panel"${tip('حمّل ' + n, pk(['من المصدر الرسمي، نضيف ومن غير لف', '3 ثواني وتبدأ التحميل', 'نسخة رسمية ومجانية، حمّل وإنت مطمّن'], i))}><span class="fill"></span>${use('i-dl')}<span class="lbl">تحميل</span></a>${yt(p) ? `<a class="btn ghost sm" href="${yt(p)}" target="_blank" rel="noopener" style="--sc:${c}">${use('i-play')}الشرح</a>` : ''}<button class="bm" data-bm="${esc(p.u)}" data-bt="${esc(p.t)}" data-bh="${esc(p.u)}" aria-pressed="false" aria-label="احفظ ${esc(n)}">${use('i-bm')}</button></div></article>`;
      }).join('') : `<p class="empty" style="grid-column:1/-1">مفيش نتايج. جرّب كلمة تانية أو "كل الأنظمة".</p>`;
    };
    q.addEventListener('input', draw);
    $('#os-f').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; os = b.dataset.os; $$('#os-f button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
    draw();
  });

  /* ---------- الألعاب ---------- */
  const gc = $('#games-grid');
  const GC = [['#16A34A', '#04140B'], ['#7C3AED', '#0B0618'], ['#EA580C', '#160805'], ['#0284C7', '#04101A'], ['#DB2777', '#14030A'], ['#CA8A04', '#140E02'], ['#0D9488', '#03120F']];
  if (gc) A.feed('games', 10).then(G => {
    if (!G.length) { hide('games'); return; }
    gc.innerHTML = G.map((p, i) => { const [a, b] = GC[i % GC.length]; return `<article class="g-card fade-in" style="--g1:${a};--g2:${b};--i:${i}">
   <a class="poster cut" href="${esc(p.u)}" aria-label="${esc(nm(p))}"${tip(nm(p), pk(['الصور والمتطلبات والتحميل جوه', 'هل جهازك يشغّلها؟ اعرف جوه', 'شوف ليه الكل بيلعبها', 'التفاصيل كاملة، والتحميل من مكانه الرسمي'], i))}><span class="pz">${p.img ? img(p, 400, 560) : '<svg class="ico"><use href="#i-pad"/></svg>'}<span class="glare"></span></span></a>
   <h3><a href="${esc(p.u)}">${esc(p.t)}</a></h3>
   <div class="row"><small>${lab(type(p)).n}${p.d ? '، ' + fmt(p.d) : ''}</small><a class="btn ghost sm" href="${esc(p.u)}" style="--sc:${a}">التفاصيل</a><button class="bm" data-bm="${esc(p.u)}" data-bt="${esc(p.t)}" data-bh="${esc(p.u)}" aria-pressed="false" aria-label="احفظ ${esc(nm(p))}">${use('i-bm')}</button></div></article>`; }).join('');
    $$('.poster', gc).forEach(p => tilt(p, $('.pz', p), 14));
    const gStep = () => { const c = $('.g-card', gc); return c ? c.offsetWidth + 14 : 300; };
    // RTL: السكرول ناحية الشمال قيمته بالسالب
    $('#g-next').onclick = () => gc.scrollBy({ left: -gStep(), behavior: RM ? 'auto' : 'smooth' });
    $('#g-prev').onclick = () => gc.scrollBy({ left: gStep(), behavior: RM ? 'auto' : 'smooth' });
    let gd = null, justDragged = false;
    gc.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; gd = { x: e.clientX, s: gc.scrollLeft, moved: false }; });
    addEventListener('pointermove', e => { if (!gd) return; const dx = e.clientX - gd.x; if (!gd.moved && Math.abs(dx) > 6) { gd.moved = true; gc.classList.add('drag'); } if (gd.moved) gc.scrollLeft = gd.s - dx; });
    addEventListener('pointerup', () => { if (!gd) return; const m = gd.moved; gd = null; if (!m) return; justDragged = true; gc.classList.remove('drag'); const w = gStep(); gc.scrollTo({ left: Math.round(gc.scrollLeft / w) * w, behavior: RM ? 'auto' : 'smooth' }); setTimeout(() => justDragged = false, 50); });
    gc.addEventListener('click', e => { if (justDragged) { e.preventDefault(); e.stopPropagation(); } }, true);
    gc.addEventListener('dragstart', e => e.preventDefault());
  });

  /* ---------- القناة: فيديوهات المواضيع + العدادات ---------- */
  const vids = $('#vids'), VCOL = ['#FF2E4D', '#FF8A3D', '#A78BFA', '#38BDF8'];
  if (vids) A.feed('', 25).then(list => {
    const V = list.filter(p => p.card.yt).slice(0, 4);
    if (!V.length) { vids.hidden = true; $('#channel .channel').classList.add('no-vids'); return; }
    vids.innerHTML = V.map((p, i) => `<a class="vid cut" href="${yt(p)}" target="_blank" rel="noopener" style="--vc:${VCOL[i]}"${tip('فيديو من القناة', pk(['شوفه كامل على القناة', 'اتفرج واكتبلنا رأيك في الكومنتات', 'فيه تفاصيل بالصوت والصورة مش مكتوبة هنا', 'افتحه، وماتنساش تعمل لايك'], i))}><div class="thumb"><img src="https://i.ytimg.com/vi/${encodeURIComponent(p.card.yt)}/hqdefault.jpg" alt="" loading="lazy" decoding="async" width="480" height="360"><span class="play" aria-hidden="true">${use('i-play')}</span><span class="vbar"></span></div><h3>${esc(p.t)}</h3></a>`).join('');
    done(vids);
  });
  const fmtN = (v, plus) => (plus ? '+' : '') + (v >= 1e6 ? (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'K' : String(Math.round(v)));
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target); const b = e.target, to = +b.dataset.count, pl = b.hasAttribute('data-plus');
    if (RM) return; const t0 = performance.now(), D = 1600;
    const step = t => { const p = Math.min(1, (t - t0) / D), v = to * (1 - Math.pow(1 - p, 3)); b.textContent = fmtN(Math.max(v, 1000), pl); if (p < 1) requestAnimationFrame(step); else b.textContent = fmtN(to, pl); }; requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(b => cio.observe(b));
  // أرقام المتابعين بتتعدّل من أداة النشر: صفحة اسمها asso-config على المدونة، فيها JSON في #asso-cfg.
  // لو الصفحة مش موجودة أو فيها مشكلة، الأرقام اللي في القالب بتفضل زي ما هي.
  const stBox = $('#channel .stats'), SICO = { facebook: 'i-fb', tiktok: 'i-tt', youtube: 'i-yt', instagram: 'i-ig', x: 'i-xs', threads: 'i-th', telegram: 'i-tg', snapchat: 'i-sc', whatsapp: 'i-wa', kick: 'i-kick', twitch: 'i-twitch', linkedin: 'i-in' };
  if (stBox) {
    const so = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return; so.disconnect();
      getCfg().then(c => {
        const Ls = ((c && c.platforms) || []).filter(x => x.show !== false && +x.count > 0); if (!Ls.length) return;
        const tot = Ls.reduce((s, x) => s + +x.count, 0), col = c => /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#6CF4F8';
        stBox.innerHTML = `<div class="stat total" style="--sc:var(--cyan)">${use('i-star')}<div><b data-count="${tot}" data-plus>${fmtN(tot, 1)}</b><small>متابع على كل المنصات</small></div></div>` + Ls.map(x => {
          const a = /^https:\/\//.test(x.url || '');
          return `<${a ? 'a' : 'div'} class="stat"${a ? ` href="${esc(x.url)}" target="_blank" rel="noopener"` : ''} style="--sc:${col(x.color)}">${use(SICO[x.key] || 'i-star')}<div><b data-count="${+x.count}">${fmtN(+x.count)}</b><small>${esc(x.name || '')}</small></div></${a ? 'a' : 'div'}>`;
        }).join('');
        $$('[data-count]', stBox).forEach(b => cio.observe(b));
      }).catch(() => {});
    }, { rootMargin: '900px' });
    so.observe(stBox);
  }

  /* ---------- القسم الحالي في القائمة والدوك + ألوان الخلفية ---------- */
  const AUR = { top: ['#6CF4F8', '#A78BFA', '#F472B6'], cats: ['#6CF4F8', '#F472B6', '#FFB020'], news: ['#2FE0C4', '#38BDF8', '#A78BFA'], phones: ['#7FA6FF', '#E879F9', '#6CF4F8'], reviews: ['#FF8A3D', '#FFB020', '#F472B6'], howto: ['#FFB020', '#F472B6', '#E879F9'], downloads: ['#6CF4F8', '#A78BFA', '#2FE0C4'], games: ['#4ADE80', '#FACC15', '#2FE0C4'], 'asso-games': ['#A3E635', '#6CF4F8', '#F472B6'], 'asso-apps': ['#818CF8', '#6CF4F8', '#FB7185'], channel: ['#FF2E4D', '#F472B6', '#6CF4F8'] };
  const spyLinks = $$('[data-spy]');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const id = e.target.dataset.sid;
    spyLinks.forEach(a => { const on = a.dataset.spy === id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    if (AUR[id]) A.aur(...AUR[id]);
  }), { rootMargin: '-45% 0px -50% 0px' });
  const hero = $('.hero');
  if (hero) { hero.dataset.sid = 'top'; spy.observe(hero); Object.keys(AUR).filter(k => k !== 'top').forEach(id => { const el = document.getElementById(id); if (el) { el.dataset.sid = id; spy.observe(el); } }); }

  /* ---------- شبكة جزيئات في الهيرو بتهرب من الماوس ---------- */
  if (visor && FINE && !RM) {
    const fx = $('#fx');
    if (fx && fx.getContext) {
      const ctx = fx.getContext('2d'); let W = 0, H = 0, P = [], run = false, px = -1e4, py = -1e4, col = '#6CF4F8', fr = 0; const dpr = Math.min(devicePixelRatio || 1, 2);
      const size = () => { W = visor.clientWidth; H = visor.clientHeight; fx.width = W * dpr; fx.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); const n = Math.round(Math.min(46, W * H / 16000)); P = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4 })); };
      size(); addEventListener('resize', size);
      visor.addEventListener('pointermove', e => { const r = visor.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
      visor.addEventListener('pointerleave', () => { px = py = -1e4; });
      const step = () => {
        if (!run) return; if (!(fr++ % 20)) col = getComputedStyle(visor).getPropertyValue('--ac').trim() || '#6CF4F8';
        ctx.clearRect(0, 0, W, H); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1;
        for (const p of P) { const dx = p.x - px, dy = p.y - py, d = Math.hypot(dx, dy); if (d < 130 && d > 0) { const f = (1 - d / 130) * 2.2; p.x += dx / d * f; p.y += dy / d * f; } p.x += p.vx; p.y += p.vy; if (p.x < 0) { p.x = 0; p.vx *= -1; } if (p.x > W) { p.x = W; p.vx *= -1; } if (p.y < 0) { p.y = 0; p.vy *= -1; } if (p.y > H) { p.y = H; p.vy *= -1; } ctx.globalAlpha = .8; ctx.fillRect(p.x - 1.2, p.y - 1.2, 2.4, 2.4); }
        for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 115) { ctx.globalAlpha = (1 - d / 115) * .3; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
        for (const p of P) { const d = Math.hypot(p.x - px, p.y - py); if (d < 190) { ctx.globalAlpha = (1 - d / 190) * .45; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(px, py); ctx.stroke(); } }
        requestAnimationFrame(step);
      };
      let vis = false; const upd = () => { const was = run; run = vis && !document.hidden && !document.documentElement.classList.contains('lite'); if (run && !was) requestAnimationFrame(step); }; addEventListener('asso:lite', upd);
      new IntersectionObserver(([e]) => { vis = e.isIntersecting; upd(); }).observe(visor); document.addEventListener('visibilitychange', upd);
    }
  }
  // التبويبات والأخبار بتتملا متأخر: نوزّع "--i" للظهور المتتابع
  A.watchReveal();
})();
;
/* pages */
/* pages.js: الصفحات الثابتة في بلوجر (/p/...). كل جزء بيشتغل لو العنصر بتاعه موجود في جسم الصفحة بس.
   - من نحن / اتصل بنا / الخصوصية / الاتفاقية: فورم التواصل
   - قارن الموبايلات (/p/compare.html): من مواضيع المواصفات الحقيقية (تسمية specs)
   - ألعاب وبرامج أسوو (/p/asso.html): التبويبات وسجل التطوير والأرقام (الألعاب والبرامج نفسها من home.js) */
(() => {
  const A = window.ASSO; if (!A) return;
  const { $, $$, use, esc, store, toast, burst, midOf, seg, aur, RM } = A;
  const fmt = iso => { try { return new Date(iso).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } };

  /* ---------- فورم التواصل ----------
     لو ويدجت "نموذج الاتصال" (ContactForm) متضاف في التخطيط، الرسالة بتتبعت من خلاله وبتوصل على إيميل المدونة.
     ولو مش متضاف، بيفتح برنامج الإيميل والرسالة مكتوبة جاهزة */
  const f = $('#cform');
  if (f) {
    const m = $('#cf-m'), err = $('#cf-err'), cnt = $('#cf-c');
    m.addEventListener('input', () => cnt.textContent = `${m.value.length} / 1000`);
    const qp = new URLSearchParams(location.search);
    if (qp.get('r') === 'broken') {
      const n = (qp.get('n') || '').slice(0, 80), ref = /^https?:/.test(document.referrer) ? document.referrer.slice(0, 200) : '';
      m.value = `رابط تحميل مش شغال: ${n}${ref ? '\nالصفحة: ' + ref : ''}\nإيه اللي حصل معاك: `; m.dispatchEvent(new Event('input'));
    }
    f.addEventListener('submit', e => {
      e.preventDefault(); const n = $('#cf-n').value.trim(), em = $('#cf-e').value.trim(), msg = m.value.trim();
      const bad = !n ? ['#cf-n', 'اكتب اسمك'] : !/^\S+@\S+\.\S+$/.test(em) ? ['#cf-e', 'الإيميل شكله مش مظبوط'] : msg.length < 10 ? ['#cf-m', 'الرسالة قصيرة أوي، اكتب تفاصيل أكتر'] : null;
      if (bad) { err.textContent = bad[1]; err.hidden = false; $(bad[0]).focus(); return; }
      err.hidden = true;
      const cf = document.getElementById('ContactForm1_contact-form-name'), btn = $('.btn', f);
      if (cf) {
        cf.value = n; document.getElementById('ContactForm1_contact-form-email').value = em; document.getElementById('ContactForm1_contact-form-email-message').value = msg;
        document.getElementById('ContactForm1_contact-form-submit').click();
        btn.disabled = true; let tries = 0;
        const watch = setInterval(() => {
          const ok = document.getElementById('ContactForm1_contact-form-success-message'), no = document.getElementById('ContactForm1_contact-form-error-message');
          const okT = ok && ok.textContent.trim(), noT = no && no.textContent.trim();
          if (okT || noT || ++tries > 40) {
            clearInterval(watch); btn.disabled = false;
            if (okT) { burst(...midOf(btn), ['#F472B6', '#6CF4F8', '#A78BFA']); toast('الرسالة اتبعتت. شكراً، هنرد عليك قريب'); f.reset(); cnt.textContent = '0 / 1000'; }
            else { err.textContent = 'الرسالة ماتبعتتش. جرّب تاني، أو ابعتلنا على الإيميل اللي فوق.'; err.hidden = false; }
          }
        }, 250);
      } else {
        const to = (($('a[href^="mailto:"]') || {}).href || '').replace('mailto:', '');
        location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('رسالة من المدونة: ' + n) + '&body=' + encodeURIComponent(msg + '\n\n' + n + ' (' + em + ')');
        toast('هيفتح برنامج الإيميل والرسالة جاهزة، دوس إرسال بس');
      }
    });
  }

  /* ---------- قارن الموبايلات ---------- */
  const cmpT = $('#cmp-t');
  if (cmpT && A.feed) {
    const COL = ['#7FA6FF', '#F472B6', '#2FE0C4', '#FFB020', '#A78BFA', '#4ADE80'];
    // علامة "الأحسن" بس في البنود اللي فيها رقم يتقارن، وحسب اسم البند
    const HIGH = /(سعة|البطارية|الرام|المساحة|التخزين|معدل التحديث|السطوع|الشحن)/, LOW = /(السعر|الوزن|السُمك|السمك)/;
    const num = s => { const m = s && String(s).replace(/[,٬]/g, '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/[\d.]+/); return m ? parseFloat(m[0]) : NaN; };
    A.feed('specs', 60).then(list => {
      const PH = list.map((p, i) => ({ id: p.card.slug || 'p' + i, n: p.card.product || p.t, u: p.u, c: (p.card.colors && p.card.colors[0]) || COL[i % COL.length], g: p.card.specs || [], hl: p.card.hl || {}, price: p.card.price || '' }));
      const ph = id => PH.find(p => p.id === id);
      if (!PH.length) {
        $('#picks').innerHTML = `<p class="sb-empty">${use('i-info')}لسه مفيش صفحات مواصفات موبايلات في المدونة. أول ما تنزل، هتقدر تقارن بينها من هنا.</p>`;
        $('#cmp-wrap').hidden = true; $('.cmp-opts').hidden = true; return;
      }
      let sel = (new URLSearchParams(location.search).get('p') || '').split(',').filter(ph);
      if (!sel.length) sel = (store.get('asso-cmp', []) || []).filter(ph);
      if (!sel.length) sel = PH.slice(0, 2).map(p => p.id); sel = sel.slice(0, 3);
      // كل البنود من كل المواصفات، بنفس ترتيب أول موبايل
      const groups = () => {
        const G = [];
        sel.map(ph).forEach(p => p.g.forEach(([gn, rows]) => {
          let g = G.find(x => x[0] === gn); if (!g) { g = [gn, []]; G.push(g); }
          (rows || []).forEach(([k]) => { if (!g[1].includes(k)) g[1].push(k); });
        }));
        const extra = [['السعر', 'price']];
        if (!G.length) G.push(['أهم المواصفات', ['الشاشة', 'المعالج', 'الكاميرا', 'البطارية']]);
        return [G, extra];
      };
      const val = (p, gn, k) => {
        const g = p.g.find(x => x[0] === gn); const r = g && (g[1] || []).find(x => x[0] === k); if (r) return String(r[1]);
        const H = { 'الشاشة': p.hl.screen, 'المعالج': p.hl.cpu, 'الكاميرا': p.hl.camera, 'البطارية': p.hl.battery }; return H[k] || null;
      };
      const save = () => { store.set('asso-cmp', sel); const u = new URL(location.href); u.searchParams.set('p', sel.join(',')); history.replaceState(null, '', u); };
      const draw = () => {
        $('#picks').innerHTML = [0, 1, 2].map(i => {
          const p = ph(sel[i]);
          if (!p) return PH.length > sel.length ? `<div class="pick empty cut"><span class="plus">${use('i-plus')}</span><label class="sr" for="add-${i}">ضيف موبايل</label><select id="add-${i}" data-add>${['<option value="">+ ضيف موبايل</option>', ...PH.filter(x => !sel.includes(x.id)).map(x => `<option value="${esc(x.id)}">${esc(x.n)}</option>`)].join('')}</select></div>` : '';
          return `<div class="pick cut hov" style="--sc:${p.c};--edge:color-mix(in srgb,${p.c} 55%,transparent)"><div class="phone float" style="--ac:${p.c}" aria-hidden="true"></div><div><h3><a href="${esc(p.u)}">${esc(p.n)}</a></h3>
      <div class="ctl" style="margin-top:8px"><button class="arrow" data-mv="${i}" data-d="-1" aria-label="حرّكه يمين" ${i ? '' : 'disabled'} style="width:34px;height:34px">${use('i-right')}</button><button class="arrow" data-rm="${esc(p.id)}" aria-label="شيل ${esc(p.n)}" style="width:34px;height:34px">${use('i-x')}</button><button class="arrow" data-mv="${i}" data-d="1" aria-label="حرّكه شمال" ${i < sel.length - 1 ? '' : 'disabled'} style="width:34px;height:34px">${use('i-left')}</button></div></div></div>`;
        }).join('');
        const ps = sel.map(ph), wins = Object.fromEntries(sel.map(id => [id, 0])); let judged = 0;
        const [G] = groups();
        let h = `<thead><tr><th scope="col" style="position:sticky;right:0;z-index:3"><span class="sr">البند</span></th>${ps.map((p, i) => `<th scope="col" data-col="${i}" style="--pc:${p.c}"><span class="dot"></span>${esc(p.n)}</th>`).join('')}</tr></thead><tbody>`;
        const row = (n, vs) => {
          const known = vs.every(v => v != null), same = known && vs.every(v => v === vs[0]); let best = -1;
          const better = LOW.test(n) ? 'low' : HIGH.test(n) ? 'high' : '';
          if (known && better && !same && ps.length > 1) { const ns = vs.map(num); if (ns.every(x => !isNaN(x))) { const t = better === 'high' ? Math.max(...ns) : Math.min(...ns); if (ns.filter(x => x === t).length === 1) { best = ns.indexOf(t); wins[sel[best]]++; judged++; } } }
          return `<tr class="${same ? 'same' : ''}"><th scope="row">${esc(n)}</th>${vs.map((v, i) => `<td data-col="${i}" style="--pc:${ps[i].c}" class="${i === best ? 'win' : ''}">${v == null ? '<span class="na">مش متاح</span>' : esc(v)}${i === best ? ' <span class="sr">(الأحسن)</span>' : ''}</td>`).join('')}</tr>`;
        };
        G.forEach(([gn, keys]) => { h += `<tr class="grp"><th colspan="${ps.length + 1}" scope="colgroup">${esc(gn)}</th></tr>`; keys.forEach(k => { h += row(k, ps.map(p => val(p, gn, k))); }); });
        if (ps.some(p => p.price)) { h += `<tr class="grp"><th colspan="${ps.length + 1}" scope="colgroup">السعر</th></tr>`; h += row('السعر وقت الكتابة', ps.map(p => p.price || null)); }
        cmpT.innerHTML = h + '</tbody>'; cmpT.style.setProperty('--n', ps.length);
        $('#board').innerHTML = judged ? ps.map(p => `<div class="sb-i" style="--pc:${p.c}"><b>${wins[p.id]}</b><span>${esc(p.n)}</span><i style="width:${wins[p.id] / judged * 100}%"></i></div>`).join('')
          : `<p class="sb-empty">${use('i-info')}${ps.length < 2 ? 'ضيف موبايل تاني علشان تشوف مين بيكسب.' : 'مفيش بنود فيها أرقام تتقارن بين الموبايلات دي.'}</p>`;
        save();
      };
      document.addEventListener('change', e => { const s = e.target.closest('[data-add]'); if (s && s.value) { sel.push(s.value); draw(); const c = $$('.pick')[sel.length - 1]; if (c) burst(...midOf(c), [ph(s.value).c, '#fff', '#E879F9']); } });
      $('#picks').addEventListener('click', e => {
        const r = e.target.closest('[data-rm]'), mv = e.target.closest('[data-mv]');
        if (r) { if (sel.length <= 1) { toast('لازم يفضل موبايل واحد على الأقل'); return; } sel = sel.filter(x => x !== r.dataset.rm); draw(); }
        if (mv) { const i = +mv.dataset.mv, j = i + +mv.dataset.d; if (j < 0 || j >= sel.length) return; [sel[i], sel[j]] = [sel[j], sel[i]]; draw(); }
      });
      $('#only-diff').onchange = e => $('#cmp-wrap').classList.toggle('only-diff', e.target.checked);
      $('#mark-win').onchange = e => $('#cmp-wrap').classList.toggle('no-win', !e.target.checked);
      $('#reset').onclick = () => { sel = PH.slice(0, 2).map(p => p.id); draw(); toast('رجعنا للمقارنة الأساسية'); };
      $('#cmp-wrap').addEventListener('pointerover', e => { const c = e.target.closest('[data-col]'); $$('#cmp-t .hc').forEach(x => x.classList.remove('hc')); if (c) $$(`#cmp-t [data-col="${c.dataset.col}"]`).forEach(x => x.classList.add('hc')); });
      $('#cmp-wrap').addEventListener('pointerleave', () => $$('#cmp-t .hc').forEach(x => x.classList.remove('hc')));
      draw();
    });
    // مقارنات مكتوبة (تسمية compare)
    const pc = $('#pop-cmp');
    if (pc) A.feed('compare', 3).then(list => {
      if (!list.length) { pc.closest('section').hidden = true; return; }
      pc.innerHTML = list.map(p => `<a class="card cut spot" href="${esc(p.u)}" style="--tc:#E879F9"><div class="thumb" style="--tc:#E879F9">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy" decoding="async" width="640" height="360">` : `<span class="ph" aria-hidden="true">${use('i-scale')}</span>`}</div><div class="body"><span class="tag">مقارنة</span><h3>${esc(p.t)}</h3><small>${fmt(p.d)}</small></div></a>`).join('');
      A.watchReveal();
    });
  }

  /* ---------- ألعاب وبرامج أسوو ---------- */
  const hub = $('#hub-seg');
  if (hub && A.feed) {
    // سطور "الإقلاع" بتتكتب حرف حرف
    $$('.boot .bl').forEach((l, i) => { const t = l.dataset.t; if (RM) { l.textContent = t; return; } setTimeout(() => { let n = 0; const iv = setInterval(() => { l.textContent = t.slice(0, ++n); if (n >= t.length) clearInterval(iv); }, 28); }, 500 + i * 650); });
    const COLS = { games: ['#A3E635', '#F472B6', '#6CF4F8'], apps: ['#818CF8', '#6CF4F8', '#FB7185'], log: ['#6CF4F8', '#A3E635', '#818CF8'] };
    const tabs = seg(hub, k => {
      $$('.hub-panel').forEach(p => { const on = p.id === 'p-' + k; p.hidden = !on; if (on) { p.classList.remove('swapin'); void p.offsetWidth; p.classList.add('swapin'); } });
      aur(...COLS[k]); document.body.style.setProperty('--sc', COLS[k][0]); if (location.hash.slice(1) !== k) history.replaceState(null, '', k === 'games' ? location.pathname : '#' + k);
    });
    const fromHash = () => { const h = location.hash.slice(1); if (COLS[h]) tabs.pick(h); }; fromHash(); addEventListener('hashchange', fromHash);
    // الأرقام وسجل التطوير: من مواضيع أسوو الحقيقية
    Promise.all([A.feed('asso-games', 30), A.feed('asso-apps', 30)]).then(([g, a]) => {
      if (!g.length && !a.length) { const rb = $('meta[name="robots"]'); if (rb) rb.setAttribute('content', 'noindex,follow'); }
      const st = $$('.hub-stats b'); if (st.length >= 3) { st[0].textContent = g.length; st[1].textContent = a.length; st[2].textContent = g.length + a.length; }
      const all = g.map(p => [p, 'لعبة', '#A3E635']).concat(a.map(p => [p, 'برنامج', '#818CF8'])).sort((x, y) => new Date(y[0].d) - new Date(x[0].d));
      const tl = $('#asso-log');
      if (tl) tl.innerHTML = all.length ? all.map(([p, k, c]) => `<li style="--tc:${c}"><span class="dotm">${use('i-flag')}</span><div class="tl-c cut"><small>${fmt(p.d)} · ${k}</small><h3><a href="${esc(p.u)}">${esc(p.t)}</a></h3>${p.card.sum ? `<p>${esc(p.card.sum)}</p>` : ''}</div></li>`).join('')
        : `<li style="--tc:#6CF4F8"><span class="dotm">${use('i-flag')}</span><div class="tl-c cut"><small>قريباً</small><h3>أول تحديث في السجل جاي</h3><p>كل إصدار أو تحديث لألعاب وبرامج أسوو هيتسجل هنا بالتاريخ.</p></div></li>`;
    });
    // شبكة HUD في الهيرو
    const fx = $('#hud-fx'), hero = $('#asso-hero');
    if (fx && fx.getContext && !RM && A.FINE) {
      const ctx = fx.getContext('2d'); let W = 0, H = 0, P = [], run = false, px = -1e4, py = -1e4; const dpr = Math.min(devicePixelRatio || 1, 2);
      const size = () => { W = hero.clientWidth; H = hero.clientHeight; fx.width = W * dpr; fx.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); P = Array.from({ length: Math.round(Math.min(40, W * H / 18000)) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 })); };
      size(); addEventListener('resize', size);
      hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
      hero.addEventListener('pointerleave', () => { px = py = -1e4; });
      const step = () => {
        if (!run) return; ctx.clearRect(0, 0, W, H); ctx.fillStyle = ctx.strokeStyle = '#A3E635';
        for (const p of P) { const dx = p.x - px, dy = p.y - py, d = Math.hypot(dx, dy); if (d < 120 && d > 0) { p.x += dx / d * 1.8; p.y += dy / d * 1.8; } p.x = (p.x + p.vx + W) % W; p.y = (p.y + p.vy + H) % H; ctx.globalAlpha = .7; ctx.fillRect(p.x - 1, p.y - 1, 2, 2); }
        for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 100) { ctx.globalAlpha = (1 - d / 100) * .25; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
        requestAnimationFrame(step);
      };
      let vis = false; const upd = () => { const was = run; run = vis && !document.hidden && !document.documentElement.classList.contains('lite'); if (run && !was) requestAnimationFrame(step); };
      addEventListener('asso:lite', upd); new IntersectionObserver(([e]) => { vis = e.isIntersecting; upd(); }).observe(hero); document.addEventListener('visibilitychange', upd);
    }
  }
})();
;
/* 404 */
if(document.getElementById('nf-q'))(()=>{const {$}=ASSO;
/* الكلام اللي في آخر الرابط (زي /2026/12/obs-studio-download.html) بيبقى اقتراح بحث جاهز */
let w='';try{w=decodeURIComponent(location.pathname.split('/').pop()||'')}catch(_){}
w=w.replace(/\.html?$/i,'').replace(/[-_+.]+/g,' ').replace(/\s+/g,' ').trim().slice(0,40);
if(/[a-z\u0600-\u06FF]{3}/i.test(w)&&!/^404$/.test(w)){const b=$('#nf-q');b.querySelector('span').textContent=`دوّر على «${w}»`;b.hidden=false;
  b.addEventListener('click',()=>{const o=$('[data-cmdk]');if(o)o.click();setTimeout(()=>{const q=$('#q');if(q){q.value=w;q.dispatchEvent(new Event('input',{bubbles:true}))}},80)})}
})();
;
/* boost */
/* boost.js: تحسينات مشتركة بين الرئيسية والصفحات الداخلية (أداء + تجربة)
   - الوضع الخفيف: بيتحدد في الـ head قبل أول رسم، وهنا زرار التبديل واختصار L
   - الحركة بتقف للأقسام اللي برّه الشاشة
   - الصفحة بتتحمّل قبل ما تدوس عليها (prefetch)، علشان تفتح على طول
   - كمّل من مكان ما وقفت: المقالات والمراجعات بتسجّل لحد فين قريت (على جهازك بس)
   - شارك جملة: علّم على جملة في المقال، يظهرلك نسخ وواتساب وX
   - الصور بتظهر بنعومة لما تحمّل
   مفيش حاجة هنا بتبعت بيانات لأي مكان. كله في localStorage على جهاز القارئ. */
(()=>{
const d=document,H=d.documentElement,$=(s,r=d)=>r.querySelector(s),$$=(s,r=d)=>[...r.querySelectorAll(s)];
const ls={get(k,f){try{const v=localStorage.getItem(k);return v==null?f:JSON.parse(v)}catch(_){return f}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const say=m=>{if(window.ASSO&&ASSO.toast)ASSO.toast(m);else{const t=$('#toast');if(t){t.textContent=m;t.classList.add('show');clearTimeout(t._b);t._b=setTimeout(()=>t.classList.remove('show'),2600)}}};
const ico=id=>`<svg class="ico" aria-hidden="true"><use href="#${id}"/></svg>`;

/* ---------- 1) الوضع الخفيف ---------- */
const isLite=()=>H.classList.contains('lite');
function setLite(on,user){H.classList.toggle('lite',on);if(user)try{localStorage.setItem('asso-lite',on?'1':'0')}catch(_){}
  if(on)H.classList.remove('has-cur');else if($('.cursor.on'))H.classList.add('has-cur');
  $$('[data-lite]').forEach(b=>b.setAttribute('aria-pressed',on));dispatchEvent(new Event('asso:lite'))}
const copyRow=$('footer .copy');
if(copyRow){const b=d.createElement('button');b.type='button';b.className='lite-t';b.dataset.lite='';b.setAttribute('aria-pressed',isLite());
  b.innerHTML=`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>وضع خفيف`;
  b.title='بيوقف الحركة والمؤثرات علشان الصفحة تبقى أسرع وتوفّر بطارية';copyRow.append(b)}
d.addEventListener('click',e=>{const b=e.target.closest('[data-lite]');if(!b)return;const on=!isLite();setLite(on,true);say(on?'الوضع الخفيف اشتغل: الحركة وقفت والصفحة بقت أخف':'رجعنا الحركة والمؤثرات')});
d.addEventListener('keydown',e=>{if((e.key==='l'||e.key==='L'||e.key==='م')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable]')){const on=!isLite();setLite(on,true);say(on?'الوضع الخفيف اشتغل':'رجعنا الحركة')}});
// سطر في نافذة الاختصارات
const kq=$$('.modal li kbd').find(k=>k.textContent.trim()==='?');
if(kq){const li=d.createElement('li');li.innerHTML='الوضع الخفيف (حركة أقل)<kbd>L</kbd>';kq.parentElement.after(li)}

/* ---------- 2) الحركة بتقف برّه الشاشة ---------- */
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('off',!e.isIntersecting)),{rootMargin:'200px 0px'});
  $$('main section,main>header,footer,.visor').forEach(s=>io.observe(s));
}

/* ---------- 3) فتح أسرع: الصفحة بتتحمّل قبل الضغطة ---------- */
const conn=navigator.connection||{};
if(!conn.saveData&&!/2g/.test(conn.effectiveType||'')){
  const okLink=a=>a&&a.href&&a.origin===location.origin&&!a.hash&&a.target!=='_blank'&&!a.hasAttribute('download')&&!/\/feeds\/|\.xml($|\?)/.test(a.pathname)&&(a.pathname+a.search)!==(location.pathname+location.search);
  if(window.HTMLScriptElement&&HTMLScriptElement.supports&&HTMLScriptElement.supports('speculationrules')){
    // Chrome: قواعد جاهزة. "moderate" = بيحمّل لما الماوس يقف على اللينك أو الصباع يلمسه
    const s=d.createElement('script');s.type='speculationrules';
    s.textContent=JSON.stringify({prefetch:[{where:{and:[{href_matches:'/*'},{not:{href_matches:'/feeds/*'}},{not:{selector_matches:'[target=_blank],[download],[rel~=nofollow]'}}]},eagerness:'moderate'}]});
    d.head.append(s);
  }else{
    const done=new Set();let t;
    const go=a=>{const u=a.href.split('#')[0];if(done.has(u))return;done.add(u);const l=d.createElement('link');l.rel='prefetch';l.href=u;d.head.append(l)};
    d.addEventListener('pointerover',e=>{const a=e.target.closest('a');if(!okLink(a))return;clearTimeout(t);t=setTimeout(()=>go(a),80)},{passive:true});
    d.addEventListener('pointerout',()=>clearTimeout(t),{passive:true});
    d.addEventListener('touchstart',e=>{const a=e.target.closest('a');if(okLink(a))go(a)},{passive:true});
  }
}

/* ---------- 4) كمّل من مكان ما وقفت (بيتسجّل في المقالات والمراجعات) ---------- */
const prose=$('.prose'),h1=$('h1');
if(prose&&h1&&$('article')){
  const key=location.pathname+location.search;
  const words=(prose.innerText.match(/\S+/g)||[]).length;
  const tag=$('.phero .tag');
  const col=getComputedStyle(d.body).getPropertyValue('--sc').trim()||'#6CF4F8';
  let last=0;
  const save=()=>{const top=prose.getBoundingClientRect().top+scrollY,h=prose.offsetHeight||1;
    const p=Math.max(0,Math.min(100,Math.round((scrollY+innerHeight*.35-top)/h*100)));if(p<4)return;
    const L=ls.get('asso-history',[]).filter(x=>x&&x.u!==key);
    L.unshift({u:key,t:h1.textContent.trim().slice(0,110),k:tag?tag.textContent.trim().slice(0,30):'',c:col,p,m:Math.max(0,Math.ceil(words*(1-p/100)/180)),at:Date.now()});
    ls.set('asso-history',L.slice(0,8))};
  addEventListener('scroll',()=>{const n=Date.now();if(n-last>1500){last=n;save()}},{passive:true});
  addEventListener('pagehide',save);d.addEventListener('visibilitychange',()=>{if(d.hidden)save()});
}

/* ---------- 5) شارك جملة من المقال ---------- */
if(prose){
  const bar=d.createElement('div');bar.className='selbar cut';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','شارك الجملة دي');
  bar.innerHTML=`<button type="button" data-q="copy">${ico('i-copy')}انسخ</button><button type="button" data-q="wa">${ico('i-share')}واتساب</button><button type="button" data-q="x"><b aria-hidden="true" style="font-family:var(--f-tech)">𝕏</b>بوست</button>`;
  d.body.append(bar);let txt='';
  const hide=()=>bar.classList.remove('show');
  const check=()=>{const s=getSelection();if(!s||s.isCollapsed||!s.rangeCount){hide();return}
    const r=s.getRangeAt(0);if(!prose.contains(r.commonAncestorContainer)){hide();return}
    txt=s.toString().replace(/\s+/g,' ').trim();if(txt.length<12||txt.length>400){hide();return}
    const b=r.getBoundingClientRect();if(!b.width)return;
    const touch=matchMedia('(pointer:coarse)').matches; // على الموبايل تحت التحديد علشان مايغطّيش قايمة النسخ بتاعة الموبايل
    bar.classList.add('show');const w=bar.offsetWidth,hh=bar.offsetHeight;
    let x=b.left+b.width/2-w/2,y=touch?b.bottom+14:b.top-hh-10;x=Math.max(8,Math.min(innerWidth-w-8,x));if(y<8)y=b.bottom+12;if(y+hh>innerHeight-70)y=b.top-hh-10;
    bar.style.translate=`${Math.round(x)}px ${Math.round(y)}px`};
  let tm;d.addEventListener('selectionchange',()=>{clearTimeout(tm);tm=setTimeout(check,180)});
  addEventListener('scroll',hide,{passive:true});d.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
  bar.addEventListener('pointerdown',e=>e.preventDefault()); // علشان التحديد مايضيعش لما تدوس
  bar.addEventListener('click',async e=>{const b=e.target.closest('[data-q]');if(!b)return;const url=location.href.split('#')[0],q=`«${txt}»`;
    if(b.dataset.q==='copy'){const ok=window.ASSO&&ASSO.copy?await ASSO.copy(`${q}\n${url}`):(navigator.clipboard&&await navigator.clipboard.writeText(`${q}\n${url}`).then(()=>1,()=>0));say(ok?'اتنسخت الجملة ومعاها الرابط':'مقدرناش ننسخ، جرّب تاني')}
    else{const u=b.dataset.q==='wa'?`https://wa.me/?text=${encodeURIComponent(q+'\n'+url)}`:`https://x.com/intent/post?text=${encodeURIComponent(q)}&url=${encodeURIComponent(url)}`;open(u,'_blank','noopener')}
    hide();getSelection().removeAllRanges()});
}

/* ---------- 6) الصور بتظهر بنعومة ---------- */
H.classList.add('imgfx');
const fade=img=>{if(img.complete&&img.naturalWidth)img.classList.add('ok');else{img.addEventListener('load',()=>img.classList.add('ok'),{once:true});img.addEventListener('error',()=>img.classList.add('ok'),{once:true})}};
$$('img[loading=lazy]').forEach(fade);
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.matches('img[loading=lazy]'))fade(n);n.querySelectorAll&&n.querySelectorAll('img[loading=lazy]').forEach(fade)}))).observe(d.body,{childList:true,subtree:true});
})();