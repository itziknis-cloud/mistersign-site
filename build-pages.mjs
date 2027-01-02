// Makes the static pages of sign.mistersign.app from the Worker's own /s, /reset and /r pages. Usage: node build-pages.mjs <worker.mjs> <out dir> [api origin]
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const [,,wk,out,API='https://mistersign-api.itzik-nis.workers.dev']=process.argv;const src=fs.readFileSync(wk,'utf8');
const tmp=path.resolve(out,'../.pages-tmp.mjs');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(tmp,src+'\nexport{linkPage,resetPage,RESET_TEXT,tenantPage};');
const W=await import(tmp);fs.unlinkSync(tmp);const must=(s,a,b)=>{if(s.split(a).length!==2)throw new Error('expected once: '+a);return s.replace(a,()=>b)};
let s=await W.linkPage().text(),r=await W.resetPage('en').text();
s=must(s,"fetch('/v1/link/'",`fetch('${API}/v1/link/'`);r=must(r,"fetch('/v1/auth/reset'",`fetch('${API}/v1/auth/reset'`);
const te=must(await W.tenantPage().text(),"fetch('/v1/tenant/'",`fetch('${API}/v1/tenant/'`);
const t=JSON.stringify(W.RESET_TEXT.en).replace(/</g,'\\u003c');
r=must(r,'const T='+t+',',`const TT=${JSON.stringify(W.RESET_TEXT).replace(/</g,'\\u003c')},q=new URLSearchParams(location.search).get('l'),l=Object.hasOwn(TT,q||'')?q:'en',T=TT[l];document.documentElement.lang=l;document.documentElement.dir=l==='he'||l==='ar'?'rtl':'ltr';\nconst `);
const hash=x=>"'sha256-"+crypto.createHash('sha256').update(x).digest('base64')+"'";let heads='';
for(const [n,h0] of [['s',s],['reset',r],['r',te]]){const h=h0.replace(/ nonce="[0-9a-f]+"/g,'');fs.writeFileSync(path.join(out,n+'.html'),h);
const sc=h.match(/<script>([\s\S]*?)<\/script>/)[1],st=h.match(/<style>([\s\S]*?)<\/style>/)[1];
heads+=`/${n}\n  Cache-Control: no-store\n  Referrer-Policy: no-referrer\n  X-Frame-Options: DENY\n  X-Content-Type-Options: nosniff\n  Content-Security-Policy: default-src 'none'; script-src ${hash(sc)}; style-src ${hash(st)}; connect-src ${API}; base-uri 'none'; form-action 'none'; frame-ancestors 'none'\n`}
fs.writeFileSync(path.join(out,'_headers'),heads);fs.writeFileSync(path.join(out,'_redirects'),'/ https://mistersign.app/ 302\n');fs.writeFileSync(path.join(out,'404.html'),'<!DOCTYPE html><meta charset="utf-8"><title>MisterSign</title><p><a href="https://mistersign.app/">mistersign.app</a></p>');
