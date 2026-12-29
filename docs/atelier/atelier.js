const $=s=>document.querySelector(s);
const styles={
 a:['Soft Clay','Měkký polštářek','Oblá písmena se širokým bříškem. Knoflíky mají čočkovitý průřez a měkký přechod od světla ke stínu.','#568e80','#cd8068','#ffebcf'],
 b:['Handcrafted Clay','Válečky a otisky spoje','Každý tah nadpisu je samostatně tvarovaný váleček. Okraje destiček uhýbají pod tlakem prstů a mezi vrstvami zůstává měkká spára.','#367c77','#bb634a','#f7deb0'],
 c:['Premium Clay','Reliéf na podložce','Úzké verzálky sedí na dvouvrstvém štítku. Tlačítka mají zkosená ramena, klenutý líc a přiznanou spodní vrstvu.','#354f61','#987047','#f4e3bf']
};
let variant='b',view='menu',choice=null,confirmed=null,modifiers=true;
const src=k=>'objets/'+variant+'-'+k+'.webp';
const names={new:'Nová hra',resume:'Pokračovat',rules:'Pravidla',settings:'Nastavení',stats:'Statistiky',cards:'Kolekce',confirm:'Potvrdit'};
const object=(k,disabled=false)=>'<button class="obj '+(['new','resume'].includes(k)?'major':'')+'" data-key="'+k+'" '+(disabled?'disabled':'')+'><img alt="'+names[k]+'" src="'+src(k)+'"></button>';
const word=()=>'<img class="word" src="'+src('titre')+'" alt="Tramvaj hrůzy">';
const cards=[['ester','Ester Ledecká','Olympijská vítězka v alpském lyžování i snowboardingu.'],['ewa','Ewa Farna','Česko-polská zpěvačka, která zpívá česky i polsky.']];
function popup(html){$('#content').innerHTML=html;$('dialog').showModal()}
function switches(){const el=$('#motion');el.setAttribute('aria-checked',modifiers);el.innerHTML=variant==='old'?(modifiers?'☑':'☐'):'<img alt="" src="'+src('switch'+Number(modifiers))+'">';}
function draw(){
 $('#status').textContent='';
 const old=variant==='old',s=styles[variant]||['Současný design','Původní obrazovky','Pro návrat do dílny zvolte jednu ze tří variant.','#487464','#debc96','#fff2dc'];
 $('#name').textContent=s[0];$('#method').textContent=s[1];$('#note').textContent=s[2];$('#swatches').innerHTML=s.slice(3).map(c=>'<i style="background:'+c+'"></i>').join('');
 $('#ref').src=view==='board'?'vues/ruka.jpg':'vues/menu.jpg';switches();
 document.querySelectorAll('[data-variant]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.variant===variant));
 document.querySelectorAll('[data-view]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.view===view);b.disabled=old&&b.dataset.view==='macro'});
 const stage=$('#stage');stage.style.setProperty('--back',({a:'#ecdfcd',b:'#e7d4b8',c:'#e8e3d8'})[variant]||'#fff5e3');
 if(old){stage.innerHTML='<img class="current" alt="Současná obrazovka" src="'+$('#ref').getAttribute('src')+'">';return;}
 if(view==='menu')stage.innerHTML='<div class="cover"><div class="menu">'+word()+'<div class="controls">'+Object.keys(names).slice(0,6).map(k=>object(k,k==='resume'&&choice===null)).join('')+'</div></div><div class="poster" role="img" aria-label="Plastelínová Praha s tramvají"></div></div>';
 if(view==='macro')stage.innerHTML='<div class="macro">'+word()+object('new')+'<div class="loupes"><figure><div style="background-image:url('+src('titre')+')"></div><figcaption>Průřez písmen</figcaption></figure><figure><div style="background-image:url('+src('new')+')"></div><figcaption>Vrstvy ikony a okraj tlačítka</figcaption></figure></div></div>';
 if(view==='board'){
 stage.style.setProperty('--slab','url('+src('card0')+')');stage.style.setProperty('--picked','url('+src('card1')+')');
 stage.innerHTML='<img class="city" src="../../docs/rc72/hoste-v-praze.jpg" alt="Pražská herní deska"><div class="hand">'+cards.map(([k,n,t],i)=>'<button class="card" data-choice="'+i+'" aria-pressed="'+(choice===i)+'"><img alt="" src="../../assets/portraits/'+k+'.webp"><strong>'+n+'</strong><small>'+t+'</small></button>').join('')+'</div><div class="foot">'+object('confirm',choice===null||choice===confirmed)+'</div>'}
}
$('#variants').innerHTML=Object.entries(styles).map(([v,s])=>'<button data-variant="'+v+'" style="--chip:'+s[3]+'"><b>'+v.toUpperCase()+'</b>'+s[0]+'</button>').join('');
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.variant){variant=b.dataset.variant;draw();return;}
 if(b.dataset.view){view=b.dataset.view;draw();return;}
 if(b.id==='original'){variant='old';if(view==='macro')view='menu';draw();return;}
 if(b.id==='reference'){popup('<img src="'+$('#ref').getAttribute('src')+'" alt="Současný design v plné velikosti">');return;}
 if(b.id==='close'){$('dialog').close();return;}
 if(b.id==='motion'||b.id==='dialogSwitch'){modifiers=!modifiers;switches();if(b.id==='dialogSwitch'){b.textContent='Modifikátory '+(modifiers?'zapnuté':'vypnuté');b.setAttribute('aria-checked',modifiers)}return;}
 if(b.dataset.choice!==undefined){const i=Number(b.dataset.choice);choice=choice===i?null:i;confirmed=null;draw();$('#stage [data-choice="'+i+'"]').focus({preventScroll:true});$('#status').textContent='';return;}
 switch(b.dataset.key){
 case 'new':choice=null;confirmed=null;
 case 'resume':view='board';draw();$('#status').textContent='Vyberte ukázkovou kartu a potvrďte výběr.';break;
 case 'confirm':confirmed=choice;draw();$('#status').textContent='Potvrzeno · '+cards[choice][1];break;
 case 'settings':popup('<h2>Nastavení ukázky</h2><button id="dialogSwitch" role="switch" aria-checked="'+modifiers+'">Modifikátory '+(modifiers?'zapnuté':'vypnuté')+'</button>');break;
 case 'rules':popup('<h2>Pravidla ukázky</h2><p>V herní ruce vyberte jednu kartu. Druhým klepnutím ji odznačíte. Potvrzenou volbu uvidíte pod stolem.</p>');break;
 case 'stats':popup('<h2>Poslední výběr</h2><p>'+(confirmed===null?'Zatím jste nepotvrdili žádnou kartu.':cards[confirmed][1])+'</p>');break;
 case 'cards':popup('<h2>Kolekce ukázky</h2>'+cards.map(([k,n])=>'<figure style="display:inline-block;margin:8px"><img width="144" src="../../assets/portraits/'+k+'.webp" alt=""><figcaption>'+n+'</figcaption></figure>').join(''));break;}
});
draw();
