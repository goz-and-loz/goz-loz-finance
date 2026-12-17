/* جوز ولوز - برنامج 30 يوم | منطق التطبيق */
(function(){
'use strict';
var KEY='glz-fin30-v1';
var WEEK_TITLES={1:'الأسبوع الأول: أساسيات الفلوس (أيام 1-7)',2:'الأسبوع التاني: الكاش والمخزون والشراء (أيام 8-13)',3:'الأسبوع التالت: إدارة وقتك وشغلك (أيام 14-22)',4:'الأسبوع الرابع: الأرقام والنمو (أيام 23-30)'};
var WEEKLY=['إجمالي المبيعات (جنيه)','هامش مجمل الربح (%)','صافي الكاش الداخل (تحصيلات)','إجمالي المصاريف المدفوعة (جنيه)','رصيد الكاش الفعلي (خزنة + بنك)','عدد الأوردرات / العملاء الجدد','نسبة المرتجعات أو الشكاوى (%)','أهم 3 مهام إدارية تم إنجازها','أكبر عقبة واجهت الفريق'];

var state=load();
function load(){
  try{var s=JSON.parse(localStorage.getItem(KEY)||'{}');return {done:s.done||{},answers:s.answers||{},weekly:s.weekly||{},last:s.last||1};}
  catch(e){return {done:{},answers:{},weekly:{},last:1};}
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
function esc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function bidi(t){
  return String(t).replace(/(\(?\d[\d,]*(?:\.\d+)?\)?(?:\s*[×÷=+−\-]\s*\(?\d[\d,]*(?:\.\d+)?\)?)+)/g,'<span class="ltr" dir="ltr">$1</span>');
}
function txt(t){return bidi(esc(t));}
function toast(msg){var t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove('show');},1600);}
function doneCount(){return Object.keys(state.done).filter(function(k){return state.done[k];}).length;}
function splitSentences(t){
  var parts=String(t).split('. '),out=[];
  for(var i=0;i<parts.length;i++){var p=parts[i].trim();if(!p)continue;out.push(i<parts.length-1?p+'.':p);}
  return out;
}
function norm(s){
  return String(s||'').toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g,'')
    .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
    .replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\w\u0600-\u06FF ]/g,' ')
    .replace(/\s+/g,' ').trim();
}

/* ---------- header progress ---------- */
function paintProgress(){
  var n=doneCount(),pct=Math.round(n/DAYS.length*100);
  $('#pbar').style.width=pct+'%';
  $('#ptext').textContent=n+' من '+DAYS.length+' يوم';
  $('#ppct').textContent=pct+'%';
}

/* ---------- views ---------- */
function show(view,opts){
  opts=opts||{};
  $$('.view').forEach(function(v){v.classList.remove('active');});
  var target=$('#view-'+view); if(!target) return;
  target.classList.add('active');
  $$('nav.tabs button,.bottomnav button').forEach(function(b){b.setAttribute('aria-selected',String(b.dataset.view===view));});
  if(view==='program') renderProgram();
  if(view==='terms') renderTerms();
  if(view==='frames') renderFrames();
  if(view==='weekly') renderWeekly();
  if(view==='progress') renderProgress();
  if(view==='day') renderDay(opts.day||state.last||1);
  if(!opts.keepScroll) window.scrollTo(0,0);
  try{history.replaceState(null,'','#'+(view==='day'?'day-'+(opts.day||state.last||1):view));}catch(e){}
}

/* ---------- program list ---------- */
function renderProgram(){
  var host=$('#weekblocks'); if(!host) return;
  host.innerHTML='';
  [1,2,3,4].forEach(function(w){
    var h=el('h2',null,WEEK_TITLES[w]); host.appendChild(h);
    var grid=el('div','week-grid');
    DAYS.filter(function(d){return d.w===w;}).forEach(function(d){
      var b=el('button','dayrow'+(state.done[d.d]?' done':''));
      b.innerHTML='<span class="num">'+(state.done[d.d]?'✓':d.d)+'</span><span class="ttl">'+esc(d.t)+'<span class="sub">'+esc(d.s)+'</span></span>'+(state.done[d.d]?'<span class="tick">تم</span>':'');
      b.addEventListener('click',function(){state.last=d.d;save();show('day',{day:d.d});});
      grid.appendChild(b);
    });
    host.appendChild(grid);
  });
}

/* ---------- day ---------- */
function renderDay(n){
  var d=DAYS.filter(function(x){return x.d===n;})[0]||DAYS[0];
  state.last=d.d; save();
  $('#dayWeek').textContent='يوم '+d.d+' · '+WEEK_TITLES[d.w].split(':')[0];
  var host=$('#dayBody'); host.innerHTML='';
  var card=el('div','card');
  card.innerHTML='<span class="badge">'+esc(d.s)+'</span><h2 style="margin:8px 0 4px">'+d.d+'. '+esc(d.t)+'</h2>';
  var lesson=el('div','lesson');
  splitSentences(d.l).forEach(function(sent){ lesson.appendChild(el('p',null,txt(sent))); });
  card.appendChild(lesson);
  if(d.a) card.appendChild(el('div','angle','<span class="lbl">من زاوية تانية</span>'+txt(d.a)));
  card.appendChild(el('div','exercise','<span class="lbl">تمرين اليوم (10 إلى 15 دقيقة)</span>'+txt(d.e)));
  card.appendChild(el('div','question','<span class="lbl">سؤال التقييم</span>'+txt(d.q)));
  var lbl=el('label','lbl','مساحة إجاباتك'); lbl.setAttribute('for','answerBox');
  var ta=document.createElement('textarea'); ta.id='answerBox'; ta.placeholder='اكتب إجابتك هنا في سطرين...'; ta.value=state.answers[d.d]||'';
  var note=el('div','savenote','');
  var timer=null;
  ta.addEventListener('input',function(){
    clearTimeout(timer);
    timer=setTimeout(function(){state.answers[d.d]=ta.value;save();note.textContent='اتحفظ على جهازك';},500);
  });
  card.appendChild(lbl); card.appendChild(ta); card.appendChild(note);
  var row=el('div','row'); row.style.marginTop='14px';
  var doneBtn=el('button','btn '+(state.done[d.d]?'':'gold'),state.done[d.d]?'✓ خلصت اليوم ده':'علّم إنك خلصت اليوم');
  doneBtn.addEventListener('click',function(){
    state.done[d.d]=!state.done[d.d];
    if(!state.done[d.d]) delete state.done[d.d];
    save(); paintProgress();
    doneBtn.textContent=state.done[d.d]?'✓ خلصت اليوم ده':'علّم إنك خلصت اليوم';
    doneBtn.className='btn '+(state.done[d.d]?'':'gold');
    toast(state.done[d.d]?'تمام، اتسجل إنك خلصت يوم '+d.d:'اتشالت علامة الإتمام');
  });
  row.appendChild(doneBtn); card.appendChild(row);
  host.appendChild(card);
  var nav=el('div','navbtns');
  var prev=el('button','btn ghost','→ اليوم السابق'); prev.disabled=d.d<=1;
  prev.addEventListener('click',function(){show('day',{day:Math.max(1,d.d-1)});});
  var next=el('button','btn','اليوم التالي ←'); next.disabled=d.d>=DAYS.length;
  next.addEventListener('click',function(){show('day',{day:Math.min(DAYS.length,d.d+1)});});
  nav.appendChild(prev); nav.appendChild(next); host.appendChild(nav);
}

/* ---------- terms ---------- */
var termCat='الكل', termQ='';
function renderTerms(){
  var host=$('#termList'); if(!host) return;
  var q=norm(termQ);
  var list=TERMS.filter(function(t){
    if(termCat!=='الكل'&&t.c!==termCat) return false;
    if(!q) return true;
    return norm(t.en+' '+t.ar+' '+t.m+' '+t.x+' '+t.c).indexOf(q)>-1;
  });
  $('#termCount').textContent=(q?('نتايج البحث عن "'+termQ+'": '):(termCat==='الكل'?'كل المصطلحات: ':('مصطلحات '+termCat+': ')))+list.length;
  host.innerHTML='';
  if(!list.length){host.appendChild(el('div','empty','مفيش مصطلح بالبحث ده. جرب كلمة تانية زي: هامش، كاش، تقييم.'));return;}
  list.forEach(function(t){
    var c=el('div','term');
    c.innerHTML='<div class="th"><div><div class="en">'+esc(t.en)+'</div><div class="ar">'+esc(t.ar)+'</div></div><span class="cat '+esc(t.c)+'">'+esc(t.c)+'</span></div>'+
      '<p class="m">'+txt(t.m)+'</p><div class="x"><b>مثال:</b> '+txt(t.x)+'</div>';
    host.appendChild(c);
  });
}

/* ---------- frames ---------- */
function renderFrames(){
  var host=$('#frameList'); if(!host) return;
  if(host.dataset.ready) return;
  host.dataset.ready='1';
  FRAMES.forEach(function(f,i){
    var d=document.createElement('details'); d.className='frame'; if(i===0) d.open=true;
    var s=document.createElement('summary'); s.textContent=f.t;
    var body=el('div','body');
    body.appendChild(el('p','small',txt(f.q)));
    var ol=document.createElement('ol');
    f.s.forEach(function(st){ol.appendChild(el('li',null,txt(st)));});
    body.appendChild(ol);
    body.appendChild(el('div','keybox','<b>اللي يحسم القرار:</b> '+txt(f.k)));
    d.appendChild(s); d.appendChild(body); host.appendChild(d);
  });
}

/* ---------- weekly ---------- */
function updateDiff(tr){
  var t=parseFloat((tr.children[1].querySelector('input')||{}).value),a=parseFloat((tr.children[2].querySelector('input')||{}).value);
  tr.children[3].textContent=(!isNaN(t)&&!isNaN(a))?((a-t>0?'+':'')+(Math.round((a-t)*100)/100)):'—';
}
function renderWeekly(){
  var tb=$('#weeklyTable tbody'); if(!tb||tb.dataset.ready) return;
  tb.dataset.ready='1';
  WEEKLY.forEach(function(name,i){
    var tr=document.createElement('tr');
    var th=document.createElement('td'); th.textContent=(i+1)+'. '+name; tr.appendChild(th);
    ['target','actual','decision'].forEach(function(k){
      var td=document.createElement('td');
      var inp=document.createElement('input');
      inp.type=(k==='decision')?'text':'text';
      inp.inputMode=(k==='decision')?'text':'decimal';
      inp.placeholder=(k==='decision')?'':'—';
      inp.value=(state.weekly[i]&&state.weekly[i][k])||'';
      inp.addEventListener('input',function(){
        state.weekly[i]=state.weekly[i]||{};
        state.weekly[i][k]=inp.value;
        if(k!=='decision'&&state.weekly[i].target&&state.weekly[i].actual){
          var t=parseFloat(state.weekly[i].target),a=parseFloat(state.weekly[i].actual);
          if(!isNaN(t)&&!isNaN(a)){var diff=a-t;tr.children[3].textContent=(diff>0?'+':'')+ (Math.round(diff*100)/100);}
        }
      });
      td.appendChild(inp); tr.appendChild(td);
      if(k==='actual'){var df=document.createElement('td'); df.className='small'; df.textContent='—'; tr.appendChild(df);}
      inp.addEventListener('blur',function(){updateDiff(tr);});
    });
    tb.appendChild(tr);
  });
}

/* ---------- progress ---------- */
function renderProgress(){
  var n=doneCount(), answers=Object.keys(state.answers).filter(function(k){return (state.answers[k]||'').trim().length>0;}).length;
  var st=$('#progStats');
  st.innerHTML='<div class="stat"><b>'+n+'</b><span>يوم خلصته</span></div><div class="stat"><b>'+(DAYS.length-n)+'</b><span>يوم فاضل</span></div><div class="stat"><b>'+answers+'</b><span>إجابة مكتوبة</span></div><div class="stat"><b>'+Math.round(n/DAYS.length*100)+'%</b><span>من البرنامج</span></div>';
  var wp=$('#weekProgress'); wp.innerHTML='';
  [1,2,3,4].forEach(function(w){
    var days=DAYS.filter(function(d){return d.w===w;});
    var dn=days.filter(function(d){return state.done[d.d];}).length;
    var pct=Math.round(dn/days.length*100);
    var row=el('div'); row.style.margin='10px 0';
    row.innerHTML='<div class="row between small"><span>'+WEEK_TITLES[w]+'</span><b>'+dn+'/'+days.length+'</b></div><div class="pbar" style="background:#eef4f0;margin-top:4px"><i style="width:'+pct+'%"></i></div>';
    wp.appendChild(row);
  });
  $('#answersCount').textContent='عندك '+answers+' إجابة محفوظة من '+DAYS.length+'.';
}

/* ---------- init ---------- */
function init(){
  $$('nav.tabs button,.bottomnav button').forEach(function(b){
    b.addEventListener('click',function(){show(b.dataset.view);});
  });
  $('#backToList').addEventListener('click',function(){show('program');});
  $('#termSearch').addEventListener('input',function(e){termQ=e.target.value;renderTerms();});
  $$('#termChips button').forEach(function(b){
    b.addEventListener('click',function(){
      termCat=b.dataset.cat;
      $$('#termChips button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});
      renderTerms();
    });
  });
  $('#saveWeekly').addEventListener('click',function(){save();$('#weeklyNote').textContent='اتحفظ على جهازك ✓';toast('القالب الأسبوعي اتحفظ');});
  $('#resetAll').addEventListener('click',function(){
    if(!confirm('متأكد؟ هتمسح كل علامات الإتمام والإجابات والقالب الأسبوعي من الجهاز.')) return;
    state={done:{},answers:{},weekly:{},last:1}; save(); paintProgress();
    $('#weeklyTable tbody').dataset.ready=''; $('#weeklyTable tbody').innerHTML='';
    renderProgress(); toast('اتمسح، تقدر تبدأ من جديد');
  });
  var h=(location.hash||'').replace('#','');
  if(/^day-\d+$/.test(h)){show('day',{day:parseInt(h.split('-')[1],10)});}
  else if(['terms','frames','weekly','progress'].indexOf(h)>-1){show(h);}
  else {show('program');}
  paintProgress();
  if('serviceWorker' in navigator){
    window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});
  }
}
document.addEventListener('DOMContentLoaded',init);
})();
