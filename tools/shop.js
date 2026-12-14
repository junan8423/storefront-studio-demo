// Rebuild shop/index.html, the published sample storefront: node tools/shop.js [template]
'use strict';
const fs=require('fs');
const path=require('path');
globalThis.window=globalThis;
require('../sample.js');
const api=require('../engine.js');
const template=api.templates.find(t=>t.id===(process.argv[2]||window.YunluStudioSample.template))||api.templates[0];
const html=api.build({...window.YunluStudioSample,template:template.id,...template.defaults});
fs.writeFileSync(path.join(__dirname,'..','shop','index.html'),html.replace('<head>','<head><meta name="robots" content="noindex,nofollow">'));
console.log('shop/index.html',template.id,Math.round(html.length/1024)+' KB');
