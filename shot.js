// Renders the sample room's DOM into a static HTML file so the layout can be
// checked without a browser (jsdom has no CSS engine, so this shows structure).
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync('nfc-site/index.html','utf8');
const vc=new VirtualConsole();
const dom=new JSDOM(html,{url:'http://localhost/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
  const p=w.HTMLDialogElement.prototype;
  p.showModal=function(){this.setAttribute('open','')};p.close=function(){this.removeAttribute('open')};
  Object.defineProperty(p,'open',{get(){return this.hasAttribute('open')},set(v){v?this.setAttribute('open',''):this.removeAttribute('open')}});
  w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});
  w.HTMLElement.prototype.scrollIntoView=function(){};
}});
const w=dom.window,d=w.document;
['assets/js/product-samples.js','assets/js/sample-art.js','assets/js/pixel-api.js','assets/js/store.js','assets/js/auth-modal.js'].forEach(f=>{const s=d.createElement('script');s.textContent=fs.readFileSync('nfc-site/'+f,'utf8');d.body.appendChild(s);});
w.PixelStore.open('premium-portfolio-card');
const room=d.getElementById('sampleRoomBody').innerHTML;
const cards=[...d.querySelectorAll('.sr-card')].map(c=>c.outerHTML).join('');
const block=d.querySelector('.card3d-block').outerHTML;
// Build a readable static page using the real CSS.
const css=['assets/css/style.css','assets/css/store.css'].map(f=>fs.readFileSync('nfc-site/'+f,'utf8')).join('\n');
fs.writeFileSync('/home/user/room.html',`<!doctype html><html data-theme="dark"><head><meta charset="utf-8"><style>${css}</style>
<style>body{background:#0c1011;margin:0}.sr-grid{grid-template-columns:repeat(3,1fr)}</style></head>
<body><div class="sample-screen-content" style="overflow:visible">${room.replace(/<section class="card3d-block"[\s\S]*?<\/section>/,'')}${block}</div></body></html>`);
console.log('wrote room.html cards:',d.querySelectorAll('.sr-card').length);
