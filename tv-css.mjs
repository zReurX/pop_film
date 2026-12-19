// Adatta il CSS di Tailwind 4, gia' compilato da Next.js, a Chromium 79 (LG webOS 6).
// Dipendenze: npm i -D postcss postcss-preset-env
// Si attiva solo con la variabile d'ambiente NEXT_PUBLIC_TV=1: senza, il CSS resta quello originale.
// Uso in package.json:  "build": "next build && node tv-css.mjs"   +   "browserslist": ["chrome 79"]
// Limiti: gap gestito per flex, inline-flex, flex-col e flex-wrap con le classi gap-* di Tailwind, non su classi CSS proprie.
// translate/rotate non sono convertiti: nei componenti si usa transform scritto per esteso.
import fs from 'fs';import path from 'path';import postcss from 'postcss';import presetEnv from 'postcss-preset-env';
if(process.env.NEXT_PUBLIC_TV!=='1'){console.log('tv-css: build normale, CSS invariato');process.exit(0)}
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const init={};
// :where() (Chrome 88) diventa :is(), che preset-env espande in selettori semplici (serve al tema di vidstack).
// :focus-visible (Chrome 86) diventa :focus: sulla TV il focus arriva sempre dal telecomando.
const grab={postcssPlugin:'grab',Once(root){root.walkRules(r=>{if(/:where\(|:focus-visible/.test(r.selector))r.selector=r.selector.replace(/:where\(/g,':is(').replace(/:focus-visible/g,':focus')});
 // sulla TV si naviga solo col telecomando: quello che appare col mouse appare col focus. Ogni :hover diventa
 // :focus-within (cosi' il puntatore nascosto non evidenzia nulla), fuori da @media (hover:hover)
 const moved=new Map();root.walkRules(r=>{if(!r.selector.includes(':hover'))return;r.selector=r.selector.replace(/:hover/g,':focus-within');const m=r.parent;
  if(m.type==='atrule'&&/hover/.test(m.params)){if(!moved.has(m))moved.set(m,[]);moved.get(m).push(r.remove())}});
 moved.forEach((list,m)=>{m.after(list);if(!m.nodes.length)m.remove()});
 root.walkAtRules('property',a=>{let v;a.walkDecls('initial-value',d=>{v=d.value});if(v!==undefined)init[a.params]=v==='0'&&/width|blur|spacing|translate/.test(a.params)?'0px':v;a.remove()})}};
const post={postcssPlugin:'post',Once(root,{Rule,Declaration}){
 root.walkDecls('inset',d=>{const[t,r=t,b=t,l=r]=d.value.match(/var\([^)]*\)|[^\s]+/g);[['top',t],['right',r],['bottom',b],['left',l]].forEach(([prop,value])=>d.cloneBefore({prop,value}));d.remove()});
 // il CSS minificato scrive "var(--a)var(--b)" senza spazio; scale() vuole numeri, non percentuali
 root.walkDecls(/^--tw-scale-/,q=>{q.value=q.value.replace(/^(-?[\d.]+)%$/,(_,p)=>String(p/100))});
 root.walkDecls('scale',d=>{const[x,y=x]=d.value.match(/var\([^)]*\)|[^\s]+/g);d.replaceWith(new Declaration({prop:'transform',value:`scale(${x}, ${y})`}))});
 // gap nei flex (Chrome 84) -> margini sui figli. Anche inline-flex, gap-x/gap-y e flex-wrap (margine a destra e sotto);
 // i figli con ml-auto/mx-auto/mt-auto tengono il loro margine.
 root.walkDecls(/^(gap|column-gap|row-gap)$/,d=>{const r=d.parent;if(r.type!=='rule'||!/^\.(\S*\\:)?gap-/.test(r.selector))return;const s=r.selector,v=d.value,x=d.prop!=='row-gap',y=d.prop!=='column-gap';
  const R=(sel,...p)=>new Rule({selector:sel}).append(...p.map(([prop,value])=>new Declaration({prop,value})));const out=[];
  if(x)out.push(R(`.flex${s} > * + *:not(.ml-auto):not(.mx-auto)`,['margin-left',v]),R(`.inline-flex${s} > * + *:not(.ml-auto):not(.mx-auto)`,['margin-left',v]));
  if(y)out.push(R(`.flex-col${s} > * + *:not(.mt-auto):not(.mx-auto)`,['margin-top',v],['margin-left','0']));
  out.push(R(`.flex-wrap${s} > *`,...[x&&['margin-right',v],y&&['margin-bottom',v]].filter(Boolean)),R(`.flex-wrap${s} > * + *:not(.ml-auto):not(.mx-auto)`,['margin-left','0'],['margin-top','0']));
  r.after(out)});
 // dvh/svh/lvh (Chrome 108): sulla TV il viewport non cambia, vh basta
 root.walkDecls(d=>{if(/\d[dsl]vh\b/.test(d.value))d.value=d.value.replace(/(\d)[dsl]vh\b/g,'$1vh')});
 // aspect-ratio (Chrome 88): spaziatore su ::after, perche' .shimmer usa gia' ::before in position:absolute
 root.walkDecls('aspect-ratio',d=>{const m=d.value.match(/([\d.]+)\s*\/\s*([\d.]+)/);if(!m)return;
  d.parent.after(new Rule({selector:d.parent.selector+'::after'}).append(new Declaration({prop:'content',value:'""'}),new Declaration({prop:'float',value:'left'}),new Declaration({prop:'padding-top',value:(m[2]/m[1]*100).toFixed(4)+'%'})))});
 const r=new Rule({selectors:['*','::before','::after']});r.append(new Declaration({prop:'--tw-ring-inset',value:'var(--tw-empty,/*!*/ /*!*/)'}));Object.entries(init).forEach(([prop,value])=>r.append(new Declaration({prop,value})));root.prepend(r)}};
for(const f of walk('.next/static').filter(f=>f.endsWith('.css'))){
 let css=fs.readFileSync(f,'utf8');
 css=(await postcss([grab,presetEnv({browsers:'chrome 79',stage:0,preserve:false})]).process(css,{from:f})).css;
 css=(await postcss([post]).process(css,{from:f})).css;fs.writeFileSync(f,css);console.log(f,css.length)}
