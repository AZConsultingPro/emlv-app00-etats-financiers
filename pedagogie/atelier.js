/* Formules et infographies du cours. Les scènes ne modifient pas le carnet. */
(() => {
  'use strict';
  const bank = window.EMLVAtelierData || {};
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = n => new Intl.NumberFormat('fr-FR',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2}).format(n)+' €';
  const get = el => bank[el.getAttribute('cle')];
  class Formula extends HTMLElement {
    connectedCallback() {
      const row = get(this);
      if (!row?.formulas?.length || this.childElementCount) return;
      const [f] = row.formulas;
      this.innerHTML = '<aside class="em-form"><div class="em-kicker">Formule à retenir</div><h3>'+escape(f.name)+'</h3><div class="em-equation">'+f.math+'</div><p>'+escape(f.use)+'</p><p class="em-symbols">'+(window.EMLVLexique?window.EMLVLexique(f.units):escape(f.units))+'</p>'+(f.condition?'<p class="em-condition">'+escape(f.condition)+'</p>':'')+(row.terms||'')+'</aside>';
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
      this.spec=get(this)?.scene;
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
        if(cmd==='change'||cmd==='reset')this.querySelector('[data-em="'+(cmd==='change'?'reset':'change')+'"]')?.focus({preventScroll:true});
      });
      this.paint();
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
  for(const [name,component] of [['emlv-formule',Formula],['emlv-ecritures',Secondary],['emlv-scene',Scene]])if(!customElements.get(name))customElements.define(name,component);
})();
