/* Formules et infographies du cours. Les scènes ne modifient pas le carnet. */
(() => {
  'use strict';
  const bank = window.EMLVAtelierData || {};
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = n => new Intl.NumberFormat('fr-FR',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2}).format(n)+' €';
  const get = el => bank[el.getAttribute('cle')];
  const editor={"c1-etats/orienter":{"notion":"Les trois états financiers","trail":"Chapitre 1 › États financiers","nav":"Les trois états financiers","map":[["À une date","Bilan : biens, créances et financements"],["Sur une période","Résultat : produits et charges"],["Entre deux dates","Flux : entrées et sorties d’argent"]]},"c1-etats/bilan":{"notion":"Structure du bilan","trail":"Chapitre 1 › États financiers","nav":"Structure du bilan","question":"Le total des biens et des droits correspond-il au total de leurs sources de financement ?","primary":"Équilibre du bilan","map":[["Emplois · actif","Où les ressources sont-elles investies ?"],["Ressources · passif","Qui finance ces emplois ?"],["Contrôle","Total actif = total passif"]]},"c1-etats/resultat":{"notion":"Produits, charges et résultat","trail":"Chapitre 1 › États financiers","nav":"Produits, charges et résultat","question":"Les produits de la période ont-ils couvert ses charges, et pour quel montant ?","primary":"Résultat de la période"},"c1-etats/flux":{"notion":"Encaissements et décaissements","trail":"Chapitre 1 › États financiers","nav":"Encaissements et décaissements","question":"De combien le montant disponible en banque a-t-il augmenté ou diminué pendant la période ?","primary":"Variation de trésorerie"},"c1-etats/croiser":{"notion":"Rapprochement du résultat et des flux","trail":"Chapitre 1 › États financiers","nav":"Rapprochement du résultat et des flux","question":"Les produits de la période ont-ils couvert ses charges, et pour quel montant ?","primary":"Résultat de la période"}};
  for(const [key,details] of Object.entries(editor)){
    const row=bank[key]||(bank[key]={formulas:[]});Object.assign(row,details);
    if(row.swap && row.formulas.length>1)row.formulas.unshift(row.formulas.splice(1,1)[0]);
    if(row.primary&&row.formulas.length)row.formulas[0].name=row.primary;
  }
  window.EMLVNommer=(group,rows,prefix='')=>{for(const r of rows||[]){const e=editor[group+'/'+prefix+r.id];if(e)r.title=e.nav;}};
  class Formula extends HTMLElement {
    connectedCallback() {
      const row = get(this);
      if(!row || this.childElementCount)return;
      const at=document.createElement('div');at.className='em-where';at.innerHTML='<span>'+escape(row.trail)+'</span>'+(this.previousElementSibling?.textContent?.trim()===row.nav?'':'<strong>'+escape(row.notion)+'</strong>');this.append(at);
      if(!row.formulas?.length)return;
      const [f]=row.formulas;
      this.insertAdjacentHTML('beforeend','<aside class="em-form"><div class="em-kicker">Formule à retenir</div><h3>'+escape(f.name)+'</h3><p class="em-question">'+escape(row.question)+'</p><div class="em-equation">'+f.math+'</div><p>'+escape(row.use||f.use)+'</p><p class="em-symbols">'+(window.EMLVLexique?window.EMLVLexique(f.units):escape(f.units))+'</p>'+(f.condition?'<p class="em-condition">'+escape(f.condition)+'</p>':'')+(row.terms||'')+'</aside>');
    }
  }
  class Secondary extends HTMLElement {
    connectedCallback() {
      const f = get(this)?.formulas?.slice(1) || [];
      if (this.childElementCount || !f.length) return;
      this.innerHTML = f.map(x=>'<div class="em-secondary"><b>'+escape(x.name)+'</b><div class="em-equation">'+x.math+'</div><small>'+escape(x.units||x.use)+'</small></div>').join('');
    }
  }
  const annuity = (step,zero) => {
    const rate=zero?0:.05, payment=50000, periods=30, first=payment/(1+rate), last=payment/(1+rate)**periods;
    const factor=rate===0?periods:-Math.expm1(-periods*Math.log1p(rate))/rate;
    const total=payment*factor;
    const stations=[['Aujourd’hui','Date 0'],['Fin d’année 1','50 000 €'],['Années 2 à 29','28 × 50 000 €'],['Fin d’année 30','50 000 €']];
    const phases=['Situer les paiements','Ramener le premier versement à la date 0','Ramener le dernier versement à la date 0','Additionner à la même date','Tester le rôle du taux'];
    const calculations=['30 × 50 000 € = 1 500 000 € versés au total.', '50 000 ÷ '+(zero?'1':'1,05')+' ≈ '+money(first),'50 000 ÷ '+(zero?'1':'1,05')+'³⁰ ≈ '+money(last),'Pour 1 € par an : '+(zero?'30':'15,37245103')+' € aujourd’hui. Pour 50 000 € : 50 000 × facteur ≈ '+money(total),zero?'30 × 50 000 € = 1 500 000 €':'50 000 × [1 − (1,05)⁻³⁰] ÷ 0,05 ≈ '+money(total)];
    const readings=['Le total reçu est connu. Les deux options doivent encore être comparées à la même date.','Une année d’attente sépare le paiement de sa valeur actuelle.','Le paiement futur reste de 50 000 €. Trente années d’actualisation réduisent son équivalent aujourd’hui.','Le facteur d’annuité additionne trente valeurs actuelles de 1 €. Le million disponible aujourd’hui dépasse la valeur de la rente à 5 %.','À 5 %, le million immédiat vaut davantage.'].map((s,i)=>zero&&i===4?'À 0 %, chaque versement vaut 50 000 € à la date 0. La rente dépasse le million immédiat de 500 000 €.':s);
    const html='<div class="em-time">'+stations.map(([date,val],i)=>'<div class="em-station '+((step===1&&i===1)||(step===2&&i===3)?'em-from':'')+(i===0?' em-home':'')+'"><b>'+date+'</b><span>'+val+'</span></div>').join('')+'</div>'+
      (step===1||step===2?'<div class="em-track" style="--start:'+(step===1?'37.5%':'87.5%')+'"><span></span><i></i></div><div class="em-arrival">Équivalent aujourd’hui <strong>'+money(step===1?first:last)+'</strong></div>':step>=3?'<div class="em-collect" aria-label="Les trente valeurs actualisées se rejoignent à la date zéro"><b>Σ à la date 0</b><span>VA₁</span><span>VA₂ …</span><span>VA₃₀</span><i></i><i></i><i></i></div>'+bars([['Rente à la date 0',total],['Versement immédiat',1000000]],1500000,'€'):'<p class="em-landmark">Premier versement dans un an. Dernier versement à la fin de la 30ᵉ année.</p>');
    return {phase:phases[step],calc:calculations[step],reading:readings[step],html,term:['C et N','1 + r','(1 + r)ᴺ','Somme des valeurs actuelles','Taux par période r'][step]};
  };
  function bars(items,limit,unit) {
    return '<div class="em-bars">'+items.map(([name,value])=>'<div><div class="em-bar-label"><span>'+escape(name)+'</span><b>'+escape(new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(value)+' '+unit)+'</b></div><div class="em-rail"><i style="width:'+Math.min(100,Math.abs(value)/limit*100)+'%"></i></div></div>').join('')+'</div>';
  }
  function diagram(d) {
    if (!d) return '';
    if (d.travel) {
      const [[date,future],[today,present]]=d.travel;
      return '<div class="em-travel"><div><b>'+escape(today)+'</b><span>'+escape(present)+'</span></div><div><b>'+escape(date)+'</b><span>'+escape(future)+'</span></div></div><div class="em-track" style="--start:87.5%"><span></span><i></i></div>';
    }
    if (d.bars) return bars(d.bars,d.max,d.unit);
    if (d.split) {
      const total=d.split.reduce((a,x)=>a+x[1],0);
      return '<div class="em-split" aria-hidden="true">'+d.split.map(([k,v])=>'<i style="flex:'+v+'"></i>').join('')+'</div><div class="em-split-key">'+d.split.map(([k,v])=>'<span>'+escape(k)+' <b>'+escape(new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(v)+' '+d.unit)+'</b></span>').join('')+'</div>';
    }
    const cells=d.cells||[];
    return '<div class="em-nodes '+escape(d.kind||'')+'">'+cells.map(([k,v],i)=>'<div class="em-node'+(i===cells.length-1?' em-target':'')+'"><span>'+escape(k)+'</span><b>'+escape(v)+'</b></div>').join('<span class="em-arrow" aria-hidden="true">'+escape(d.sign||'→')+'</span>')+'</div>';
  }
  class Scene extends HTMLElement {
    connectedCallback() {
      if (this.childElementCount) return;
      const row=get(this);if(row?.motion){const scene=document.createElement('emlv-mouvement');scene.setAttribute('cle',this.getAttribute('cle'));this.append(scene);return;}
      if(row?.map){const fig=document.createElement('div');fig.className='em-map';fig.setAttribute('role','group');fig.setAttribute('aria-label',row.notion);fig.innerHTML=row.map.map(([k,v])=>'<div><small>'+escape(k)+'</small><b>'+escape(v)+'</b></div>').join('');this.append(fig);}
      this.spec=row?.scene;
      if (!this.spec) return;
      this.pos=0;this.alternative=false;
      this.innerHTML='<section class="em-scene"><p class="em-kicker">Démonstration guidée</p><h3>'+escape(this.spec.question)+'</h3><p class="em-inputs"></p><div class="em-stage" aria-live="polite" aria-atomic="true"></div><div class="em-controls"><button type="button" data-em="prev">Précédent</button><button type="button" data-em="next">Suivant</button><button type="button" data-em="replay">Rejouer</button></div></section>';
      this.querySelector('.em-inputs').textContent=this.spec.data;
      this.addEventListener('click',e=>{
        const cmd=e.target.closest('[data-em]')?.dataset.em;if(!cmd)return;
        if(cmd==='next')this.pos=Math.min(this.count()-1,this.pos+1);
        if(cmd==='prev')this.pos=Math.max(0,this.pos-1);
        // Rejouer relance le mouvement de l’étape affichée, au même taux.
        if(cmd==='change')this.alternative=true;
        if(cmd==='reset')this.alternative=false;
        if(this.pos!==this.count()-1)this.alternative=false;
        this.paint();
        if(['next','replay','change'].includes(cmd))this.trace();
        if(cmd==='change'||cmd==='reset')this.querySelector('[data-em="'+(cmd==='change'?'reset':'change')+'"]')?.focus({preventScroll:true});
      });
      this.paint();
    }
    trace(){
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const stage=this.querySelector('.em-stage'),nodes=stage.querySelectorAll('.em-node'),dest=nodes[nodes.length-1],source=nodes[nodes.length-2];
      if(!source || !dest)return;
      const a=source.getBoundingClientRect(),b=dest.getBoundingClientRect(),s=stage.getBoundingClientRect(),pill=document.createElement('i');
      stage.style.position='relative';pill.className='fm-transfer';pill.setAttribute('aria-hidden','true');stage.append(pill);
      const x=a.right-s.left-10,y=a.top+a.height/2-s.top-6,dx=b.left-a.right+10,dy=b.top+b.height/2-a.top-a.height/2;
      pill.style.left=x+'px';pill.style.top=y+'px';
      const target=dest.querySelector('b'),calc=stage.querySelector('.em-calc'),read=stage.querySelector('.em-reading');
      if(!pill.animate){pill.remove();return;}
      target.style.visibility=calc.style.visibility=read.style.visibility='hidden';
      const move=pill.animate([{transform:'translate(0,0)'},{transform:'translate('+dx+'px,'+dy+'px)'}],{duration:850,easing:'ease-in-out',fill:'forwards'});
      move.onfinish=()=>{target.style.visibility=calc.style.visibility=read.style.visibility='';pill.remove();};
    }
    count(){return this.spec.special==='annuite'?5:this.spec.steps.length;}
    paint(){
      const ann=this.spec.special==='annuite',last=this.pos===this.count()-1,alt=this.spec.alt;
      const d=ann?annuity(this.pos,this.alternative):last&&this.alternative&&alt?alt.state:this.spec.steps[this.pos];
      const choices=last&&(ann||alt)?'<div class="em-test"><p><b>À vous de prédire.</b> '+escape(ann?'Et si le taux passait à 0 % ? Quelle option choisiriez-vous ?':alt.ask)+'</p><button type="button" data-em="'+(this.alternative?'reset':'change')+'">'+escape(this.alternative?(ann?'Revenir au taux de 5 %':'Revenir aux valeurs du cours'):(ann?'Tester un taux de 0 %':alt.button))+'</button></div>':'';
      const stage=this.querySelector('.em-stage');
      stage.innerHTML='<div class="em-phase"><span>'+String(this.pos+1)+' / '+this.count()+'</span><strong>'+escape(d.phase)+'</strong></div><div class="em-operation">'+escape(d.term||'')+'</div><div class="em-figure">'+(ann?d.html:diagram(d))+'</div><p class="em-calc">'+escape(d.calc)+'</p><p class="em-reading">'+escape(d.reading)+'</p>'+choices;
      this.querySelector('[data-em="prev"]').disabled=this.pos===0;
      this.querySelector('[data-em="next"]').disabled=last;
    }
  }
/* Guided financial motion. Geometry is fixed during each operation.
   Amounts retain full precision until formatted for display. */
const moneyFmt = new Intl.NumberFormat('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2});
const numFmt = new Intl.NumberFormat('fr-FR',{maximumFractionDigits:5});
const euros = n => moneyFmt.format(Math.abs(n)<.00001?0:n)+' €';
const num = n => numFmt.format(n);
const line = (x,y,X,Y,extra='') => '<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" '+extra+'/>';
const label = (x,y,t,cls='') => '<text x="'+x+'" y="'+y+'" text-anchor="middle" class="'+cls+'">'+escape(t)+'</text>';
const dot = (x,y,r,cls='') => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+cls+'"/>';
const mx=(a,b,p)=>a+(b-a)*p;
const fraction=(t)=>Math.max(0,Math.min(1,t));
function plane(g,desc){return '<svg class="fm-plane" viewBox="0 0 540 175" role="img"><title>'+escape(desc)+'</title>'+g+'</svg>';}
function axis(xs,names){
 return line(xs[0],92,xs[xs.length-1],92,'class="fm-base"')+xs.map((x,j)=>dot(x,92,5,'fm-stop')+label(x,125,names[j],'fm-date')).join('');
}
function trip(a,b,p,word,y=92){
 const x=mx(a,b,p),sgn=Math.sign(b-a)||1;
 const cx=Math.min(471,Math.max(69,x)),width=Math.max(80,Math.min(138,word.length*11+23));
 const badge=word?'<rect x="'+(cx-width/2)+'" y="'+(y-49)+'" width="'+width+'" height="38" rx="14" class="fm-badge"/>'+label(cx,y-22,word,'fm-amount'):'';
 return line(a,y,x,y,'class="fm-trace"')+'<path class="fm-head" d="M '+(x-sgn*9)+' '+(y-6)+' L '+x+' '+y+' L '+(x-sgn*9)+' '+(y+6)+'"/>'+dot(x,y,7,'fm-coin')+badge;
}
function table(rows){return '<dl class="fm-ledger">'+rows.map(([k,v])=>'<div><dt>'+escape(k)+'</dt><dd>'+escape(v)+'</dd></div>').join('')+'</dl>';}
const result=(formula,sub,value,reading,graph,rows=[],phase='')=>({formula,sub,value,reading,graph,rows,phase});
function timeScene(o,i,p){
 const n=o.n||3,rev=o.rev,r=o.rate/100,f=1+r;
 // In reverse, the promised future payment stays fixed when the rate changes.
 const v=t=>rev?o.future/f**(n-t):o.start*f**t;
 const idx=rev?n-i:i,src=rev?Math.min(n,idx+1):Math.max(0,idx-1);
 const tick=j=>60+j*420/n;
 const xs=Array.from({length:n+1},(_,j)=>tick(j));
 const shown=j=>rev?j>idx||j===idx&&(i===0||p===1):j<idx||j===idx&&(i===0||p===1);
 let g=axis(xs,xs.map((_,j)=>'T'+j))+xs.map((x,j)=>shown(j)?label(x,153,euros(v(j)),'fm-data'):'').join('');
 const a=v(src),b=v(idx);if(i)g+=trip(tick(src),tick(idx),p,p===1?euros(b):euros(a));
 const eq=rev?'Valeur à la date précédente = montant futur ÷ (1 + taux)':'Valeur à la date suivante = capital de départ de la période × (1 + taux)';
 const sub=i?euros(a)+(rev?' ÷ ':' × ')+num(f):'T'+idx+' · '+euros(b);
 const interest=rev?a-b:b-a;
 const rows=i?[['Capital à T'+Math.min(src,idx),euros(Math.min(src,idx)===src?a:b)],['Intérêts de la période',euros(interest)],['Dont intérêts sur les intérêts antérieurs',euros((v(Math.min(src,idx))-v(0))*r)]]:[];
 return result(eq,sub,i?euros(b):'',i?(rev?'Un an de moins à rémunérer. À T':'Les intérêts restent placés. À T')+idx+', le capital vaut '+euros(b)+'.':'Repérez la somme connue. Prévoyez le montant à la date suivante avant de lancer le trajet.',plane(g,'Axe du temps et déplacement du capital'),rows,i?'De T'+src+' à T'+idx:'Situer le capital');
}
function annScene(o,i,p){
 const r=o.zero?0:.05,f=1+r,A=50000,PV=t=>A/f**t,total=Array.from({length:30},(_,j)=>PV(j+1)).reduce((a,b)=>a+b,0),xs=[62,200,344,475];
 let g=axis(xs,['T0','An 1','Ans 2 à 29','An 30'])+label(xs[1],153,'50 000 €','fm-data')+label(xs[2],153,'28 × 50 000 €','fm-data')+label(xs[3],153,'50 000 €','fm-data');
 let eq,sub,val='',read,rows=[];
 if(i===0){eq='Total versé = nombre de versements × versement annuel';sub='30 × 50 000 €';val=euros(1500000);read='Chaque versement arrive à sa propre date. Le million est disponible dès aujourd’hui.';}
 if(i===1||i===2){const t=i===1?1:30;eq='Valeur actuelle = versement futur ÷ (1 + taux)ⁿ';sub='50 000 € ÷ '+num(f)+(t===30?'³⁰':'');val=euros(PV(t));g+=trip(xs[i===1?1:3],xs[0],p,p===1?val:'50 000 €');read='Les 50 000 € restent dus en année '+t+'. Leur équivalent aujourd’hui est '+val+'.';}
 if(i>=3){
  eq='Valeur de l’annuité = somme des 30 versements actualisés';sub=r?'50 000 € × [1 − 1,05⁻³⁰] ÷ 0,05':'50 000 € × 30';val=euros(total);
  for(let t=1;t<=30;t++){const u=fraction((p-(t-1)*.008)/.768);g+=dot(mx(185+(t-1)*10,xs[0],u),92-Math.sin(u*Math.PI)*(18+t*.65),3.7,'fm-coin');}
  read=r?'À 5 %, le million disponible dès aujourd’hui vaut davantage que la rente.':'À 0 %, chaque versement conserve sa valeur. La rente dépasse le million de 500 000 €.';
  rows=[['1 € par an vaut aujourd’hui',num(total/A)+' €'],['30 versements à la date 0',val],['Option immédiate',euros(1000000)]];
 }
 return result(eq,sub,val,read,plane(g,'Les versements futurs restent à leurs dates. Leurs équivalents se rejoignent à la date zéro.'),rows,['Situer les deux offres','Actualiser l’année 1','Actualiser l’année 30','Rassembler les 30 valeurs actuelles','Comparer les offres'][i]);
}
function loanScene(o,i,p){
 const r=o.zero?0:.05,P=10000,A=r?P*r/(-Math.expm1(-3*Math.log1p(r))):P/3;
 let debt=P;for(let j=1;j<i;j++)debt-=A-debt*r;
 const it=debt*r,cap=A-it,after=i?Math.max(0,debt-cap):P,full=425,start=58,share=it/A;
 let g='<rect x="58" y="46" width="425" height="22" rx="8" class="fm-soft"/>'+label(270,30,'Échéance annuelle · '+euros(A),'fm-amount');
 if(i){const move=p*40;g+='<rect x="'+start+'" y="'+(46+move)+'" width="'+(share*full)+'" height="22" rx="4" class="fm-interest"/><rect x="'+(start+full*share)+'" y="'+(46+move*1.65)+'" width="'+(full*(1-share))+'" height="22" rx="4" class="fm-main"/>';
  g+=label(112,155,'Intérêts · '+euros(it),'fm-data')+label(370,155,'Capital · '+euros(cap),'fm-data');}
 else g+=label(270,133,'Dette initiale · 10 000 €','fm-date');
 return result(i?'Intérêts = dette de début × taux. Capital remboursé = échéance − intérêts.':'Annuité = capital emprunté ÷ facteur d’annuité',i?euros(debt)+' × '+num(r)+' = '+euros(it)+' ; '+euros(A)+' − '+euros(it):r?'10 000 € × 0,05 ÷ [1 − 1,05⁻³]':'10 000 € ÷ 3',i?euros(cap):euros(A),i?'Le remboursement de '+euros(cap)+' ramène la dette à '+euros(after)+'. Les intérêts rémunèrent la banque.':'Le même versement revient à chaque fin d’année. Prévoyez comment sa composition évoluera.',plane(g,'Part de l’échéance attribuée aux intérêts puis au remboursement du principal'),i?[['Dette avant paiement',euros(debt)],['Intérêts de l’année',euros(it)],['Dette après paiement',euros(after)]]:[],i?'Échéance de l’année '+i:'Recevoir le prêt');
}
function saleScene(o,i,p){
 const a=o.sale,deposit=o.deposit,rest=a-deposit;
 const xs=[93,440];let g=axis(xs,['Client','Entreprise'])+label(93,153,'Reçoit la facture','fm-data')+label(440,153,'Reçoit le paiement','fm-data');
 if(i)g+=trip(i===1?440:93,i===1?93:440,p,i===1?'Facture':'Paiement');
 return result(['Montant de la vente','Créance client = vente − paiement immédiat','Encaissement du solde = créance à régler'][i],[euros(a),euros(a)+' − '+euros(deposit),euros(rest)+' de la créance vers la banque'][i],i===0?'':euros(rest),['Situez la vente et son règlement sur deux dates.','La livraison génère le chiffre d’affaires. La partie impayée devient une créance.','La créance est soldée. Le règlement augmente la banque sans ajouter une deuxième vente.'][i],plane(g,'Facturation puis encaissement du solde'),[['Chiffre d’affaires cumulé',euros(i?a:0)],['Créance client',euros(i===1?rest:0)],['Encaissements cumulés',euros(i===2?a:i===1?deposit:0)]],['Avant la vente',o.when[0]+' · facture',o.when[1]+' · paiement'][i]);
}
function breakScene(o,i,p,from){
 const q=o.volumes[i],previous=from==null?q:from,x=mx(previous,q,p),xx=v=>56+v*.083,yy=v=>146-v/11500;
 const rev=v=>250*v,cost=v=>300000+150*v,margin=v=>rev(v)-cost(v);
 let g=line(56,146,491,146,'class="fm-base"')+line(56,6,56,146,'class="fm-base"');
 g+='<path d="M56 146 L'+xx(3000)+' '+yy(rev(3000))+' L56 '+yy(cost(0))+' Z" class="fm-loss-zone"/><path d="M'+xx(3000)+' '+yy(rev(3000))+' L'+xx(5000)+' '+yy(rev(5000))+' L'+xx(5000)+' '+yy(cost(5000))+' Z" class="fm-gain-zone"/>';
 for(const [fn,cl] of [[rev,'fm-income'],[cost,'fm-cost']])g+=line(56,yy(fn(0)),xx(5000),yy(fn(5000)),'class="'+cl+'"');
 g+=line(xx(x),yy(rev(x)),xx(x),yy(cost(x)),'class="fm-gap"')+dot(xx(x),yy(rev(x)),6,'fm-main')+dot(xx(x),yy(cost(x)),4,'fm-interest')+label(80,171,'0 vélo','fm-data')+label(xx(3000),171,'3 000','fm-data')+label(xx(5000),171,'5 000 vélos','fm-data');
 return result('Résultat = chiffre d’affaires − coût total',num(q)+' × 250 € − (300 000 € + '+num(q)+' × 150 €)',euros(margin(q)),q===3000?'Au croisement, 750 000 € de recettes couvrent 750 000 € de coûts. Chaque vélo supplémentaire apporte ensuite 100 € au résultat.':margin(q)<0?'Les ventes ne couvrent pas encore les frais fixes. L’écart vertical représente la perte.':'Les recettes dépassent les coûts. L’écart vertical représente le bénéfice.',plane(g,'Recettes et coût total en euros selon le nombre de vélos vendus'),[['Recettes · courbe principale',euros(rev(q))],['Coût total · courbe ocre',euros(cost(q))],['Vélos vendus',num(q)]],'Ventes de '+num(q)+' vélos');
}
function perpetScene(o,i,p){
 const r=.07,growth=o.zero?0:.03,v=t=>20000*(1+growth)**(t-1),pv=t=>v(t)/(1+r)**t,x=[65,200,340,472];
 let g=axis(x,['T0','An 1','An 2','An 3'])+x.slice(1).map((a,j)=>label(a,155,euros(v(j+1)),'fm-data')).join('');
 if(i===1||i===2)g+=trip(x[i],x[i+1],p,p===1?euros(v(i+1)):euros(v(i)));
 if(i>=3&&i<=5)g+=trip(x[i-2],x[0],p,p===1?euros(pv(i-2)):euros(v(i-2)));
 const t=i-2;const eq=i<3?'Versement suivant = versement précédent × (1 + croissance)':i<6?'Valeur aujourd’hui = versement futur ÷ (1 + taux d’actualisation)ⁿ':'Valeur de la perpétuité = premier versement ÷ (taux d’actualisation − croissance)';
 const sub=i===0?'Premier versement dans un an':i<3?euros(v(i))+' × '+num(1+growth):i<6?euros(v(t))+' ÷ 1,07^'+t:'20 000 € ÷ (0,07 − '+num(growth)+')';
 return result(eq,sub,i===0?'':euros(i<3?v(i+1):i<6?pv(t):20000/(r-growth)),i<3?'La croissance détermine les montants futurs.':i<6?'Le taux d’actualisation ramène le paiement vers aujourd’hui. Sa date et son montant promis restent visibles.':'La somme représente tous les paiements futurs, jusqu’à l’infini. La croissance doit rester inférieure au taux d’actualisation.',plane(g,'Croissance vers la droite puis actualisation vers la gauche'),[],['Distinguer les deux taux','Faire croître le deuxième versement','Faire croître le troisième versement','Actualiser l’année 1','Actualiser l’année 2','Actualiser l’année 3','Valoriser toute la suite'][i]);
}
function bridgeScene(o,i,p){
 const v=o.other&&o.zero?o.other:o.values,s=o.steps[i],target=v[i],prev=i?v[i-1]:0,scale=Math.max(...o.values,...(o.other||[]))*1.13;
 const fmt=v=>num(v)+' '+o.unit,bar=v=>Math.max(0,420*v/scale),cur=mx(prev,target,p);
 let g=label(270,26,'Même échelle · '+o.unit,'fm-date');
 g+='<rect x="55" y="46" width="'+bar(prev)+'" height="23" rx="3" class="fm-soft"/>'+label(270,88,i?'Étape précédente · '+fmt(prev):'Point de départ','fm-data');
 g+='<rect x="55" y="102" width="'+bar(cur)+'" height="25" rx="3" class="fm-main"/>';
 if(i&&p>0){const a=55+bar(prev),b=55+bar(cur);g+=line(a,138,b,138,'class="fm-cost"')+dot(b,138,4,'fm-interest');}
 g+=label(270,167,p===1?fmt(target):'Calcul en cours','fm-amount');
 const active=o.zero&&o.altSteps?o.altSteps[i]:s;
 return result(active[0],active[1],fmt(target),active[2],plane(g,'Évolution du montant à chaque étape ; les deux barres partagent la même échelle.'),i?[['Montant précédent',fmt(prev)],['Variation de l’étape',(target>prev?'+':'')+fmt(target-prev)],['Nouveau montant',fmt(target)]]:[],active[3]||active[0]);
}
function collectScene(o,i,p){
 const x=[72,270,465];let g=axis(x,['Ventes T4','Banque T1','Ventes T1'])+label(72,152,'380 000 €','fm-data')+label(465,152,'320 000 €','fm-data');
 if(i===1)g+=trip(x[2],x[1],p,'70 %');if(i===2)g+=trip(x[0],x[1],p,'30 %');
 if(i===3){g+=trip(x[0],x[1],p,'')+trip(x[2],x[1],p,'');}
 return result(['Situer la date des ventes et celle des paiements','Encaissement immédiat = ventes T1 × part payée au T1','Encaissement différé = ventes T4 × part payée au T1','Encaissements du T1 = paiements immédiats + règlements différés'][i],['70 % immédiatement et 30 % au trimestre suivant','320 000 € × 0,70','380 000 € × 0,30','224 000 € + 114 000 €'][i],['','224 000 €','114 000 €','338 000 €'][i],['Repérez les ventes de chaque trimestre avant de suivre les paiements.','Cette partie des ventes du trimestre est encaissée immédiatement.','Ce règlement arrive au T1 alors que la vente remonte au T4.','La banque reçoit 338 000 € au T1. Les 96 000 € restants sur les ventes du T1 seront encaissés au T2.'][i],plane(g,'Les paiements de deux trimestres convergent vers la banque au T1.'),[],['Situer les ventes','Encaisser les ventes du T1','Encaisser les factures du T4','Réunir les paiements au T1'][i]);
}

const lenses={bridge:bridgeScene,collect:collectScene,time:timeScene,loan:loanScene,sale:saleScene,seuil:breakScene,ann:annScene,perp:perpetScene};
class FinanceMotion extends HTMLElement {
 connectedCallback(){
  if(this.childElementCount)return;
  this.info=get(this);if(!this.info?.motion)return;
  this.base=this.info.motion;this.o={...this.base};this.i=0;this.alt=false;this.seq=0;
  if(this.o.type==='time' && new URLSearchParams(location.search).get('exemple')==='trois-ans'){this.alt=true;Object.assign(this.o,{n:3,rate:5,start:1000,future:1000*1.05**3,rev:false});}
  let inputs='';
  if(this.o.type==='time')inputs='<label>Taux annuel <input data-fm="rate" type="range" min="0" max="15" step="0.5"> <output></output></label><button data-fm="reverse" type="button"></button><button data-fm="case" type="button"></button>';
  if(this.o.type==='seuil')inputs='<label>Vélos vendus <input data-fm="volume" type="range" min="0" max="5000" step="50"> <output></output></label>';
  if(['loan','perp','ann'].includes(this.o.type)||this.o.other)inputs='<button type="button" data-fm="zero"></button>';
  this.innerHTML='<section class="em-scene fm"><p class="em-kicker">Démonstration guidée</p><h3></h3><p class="em-inputs"></p><div class="em-stage"><div class="em-phase"></div><div class="fm-rule"></div><div class="fm-equation em-calc"></div><div class="fm-board"></div><div class="fm-rows"></div><p class="em-reading" aria-live="polite"></p></div><div class="em-controls"><button type="button" data-em="prev">Précédent</button><button type="button" data-em="next">Suivant</button><button type="button" data-em="replay">Rejouer</button></div>'+(inputs?'<div class="fm-params"><p></p><div>'+inputs+'<button type="button" data-fm="reset">Valeurs du cours</button></div></div>':'')+'</section>';
  this.root=this.firstElementChild;this.$=s=>this.root.querySelector(s);
  this.$('h3').textContent=this.base.question;this.root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
   if(b.dataset.em){const action=b.dataset.em;if(this.o.type==='seuil')this.from=this.o.volumes[this.i];if(action==='next')this.i=Math.min(this.count()-1,this.i+1);if(action==='prev')this.i=Math.max(0,this.i-1);if(action==='replay'&&this.o.type==='seuil')this.from=this.o.volumes[Math.max(0,this.i-1)];this.paint(action!=='prev');return;}
   const act=b.dataset.fm;if(!act)return;
   if(act==='reset'){this.o={...this.base};this.i=0;this.from=null;this.alt=false;}
   if(act==='zero')this.o.zero=!this.o.zero;
   if(act==='case'){this.alt=!this.alt;this.o=this.alt?{...this.base,n:3,rate:5,start:1000,future:1000*1.05**3,rev:false}:{...this.base};this.i=0;}
   if(act==='reverse'){if(!this.o.rev)this.o.future=this.o.start*(1+this.o.rate/100)**this.o.n;else this.o.start=this.o.future/(1+this.o.rate/100)**this.o.n;this.o.rev=!this.o.rev;this.i=0;}
   this.paint(false);
  });
  this.root.addEventListener('input',e=>{if(e.target.dataset.fm==='rate')this.o.rate=Number(e.target.value);
   else if(e.target.dataset.fm==='volume'){this.o.volumes=this.base.volumes.slice();this.o.volumes[this.i]=Number(e.target.value);this.from=this.o.volumes[this.i];}else return;
   this.paint(false);
  });this.paint(false);
 }
 disconnectedCallback(){this.seq++;if(this.frame)cancelAnimationFrame(this.frame);}
 count(){return ({bridge:this.o.values?.length,collect:4,time:this.o.n+1,sale:3,ann:5,perp:7,loan:4,seuil:4})[this.o.type];}
 parameters(){const o=this.o,t=o.type,fmt=t==='time';const params=this.$('.fm-params');
  if(params){params.querySelector('p').textContent=({time:'Avant de changer le taux, prévoyez à quelle date l’écart sera le plus grand.',ann:'Que choisiriez-vous si le taux passait à 0 % ?',seuil:'Prévoyez le signe du résultat, puis déplacez le volume des ventes.',bridge:'Avant de changer le stock final visé, prévoyez la production nécessaire.',perp:'Et si le paiement restait constant au lieu de croître ?',loan:'À taux nul, quelle part du paiement rembourse le capital ?'})[t];}
  if(fmt){this.$('[data-fm=rate]').value=o.rate;this.$('output').textContent=num(o.rate)+' %';this.$('[data-fm=reverse]').textContent=o.rev?'Capitaliser vers le futur':'Actualiser vers T0';this.$('[data-fm=case]').textContent=this.alt?'Reprendre l’exercice':'Comparer avec 1 000 € à 5 % sur 3 ans';}
  if(t==='seuil'){this.$('[data-fm=volume]').value=o.volumes[this.i];this.$('output').textContent=num(o.volumes[this.i])+' vélos';}
  if(this.$('[data-fm=zero]'))this.$('[data-fm=zero]').textContent=t==='bridge'?(o.zero?'Revenir au stock final de 1 200 sacs':'Viser un stock final de 800 sacs'):o.zero?'Rétablir '+(t==='perp'?'la croissance de 3 %':'le taux de 5 %'):(t==='perp'?'Tester une croissance de 0 %':'Tester un taux de 0 %');
  this.$('.em-inputs').textContent=fmt?(o.rev?'Somme promise à T'+o.n+' : '+euros(o.future):'Capital à T0 : '+euros(o.start))+' · '+o.n+' an'+(o.n>1?'s':'')+' · '+num(o.rate)+' % par an.':t==='perp'?'Premier versement à un an : 20 000 € · croissance : '+(o.zero?'0':'3')+' % · actualisation : 7 %.':t==='loan'?'10 000 € empruntés · 3 paiements annuels · '+(o.zero?'0':'5')+' % par an · hors frais et assurance.':t==='ann'?'1 000 000 € aujourd’hui ou 30 versements annuels de 50 000 € · taux : '+(o.zero?'0':'5')+' %.':o.zero&&o.other?o.data.replace('1 200','800'):o.data;
 }
 paint(animate){
  const job=++this.seq;if(this.frame)cancelAnimationFrame(this.frame);
  const o=this.o,i=this.i,draw=lenses[o.type],last=draw(o,i,1,this.from);
  this.parameters();this.$('.em-phase').textContent=(i+1)+' / '+this.count()+' · '+last.phase;
  this.$('.fm-rule').textContent=last.formula;
  this.$('[data-em=prev]').disabled=!i;this.$('[data-em=next]').disabled=i===this.count()-1;
  const motion=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&(i>0||o.type==='seuil');
  const board=this.$('.fm-board'),eq=this.$('.fm-equation'),rows=this.$('.fm-rows'),reading=this.$('.em-reading');
  const finish=()=>{board.innerHTML=last.graph;eq.textContent=last.sub+(last.value?' = '+last.value:'');if(o.type==='sale'&&i===2)eq.textContent='Encaissement du solde : '+last.value;rows.innerHTML=table(last.rows);reading.textContent=last.reading;this.root.dataset.moving='false';};
  if(!motion){finish();return;}
  rows.innerHTML='';reading.textContent='';eq.textContent='';this.root.dataset.moving='true';const start=performance.now();
  const frame=now=>{if(job!==this.seq||!this.isConnected)return;const u=fraction((now-start)/1350);
   if(u===1){finish();return;}const p=u*u*(3-2*u);
   board.innerHTML=draw(o,i,p,this.from).graph;
   const parts=last.sub.split(' ');eq.textContent=parts.slice(0,Math.max(1,Math.ceil(parts.length*Math.min(1,u*1.7)))).join(' ')+' …';
   this.frame=requestAnimationFrame(frame);
  };frame(start);
 }
}

  customElements.define('emlv-mouvement',FinanceMotion);
  for(const [name,component] of [['emlv-formule',Formula],['emlv-ecritures',Secondary],['emlv-scene',Scene]])if(!customElements.get(name))customElements.define(name,component);
})();
