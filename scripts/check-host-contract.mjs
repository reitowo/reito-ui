import { chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';

// The consumer URL must serve an independent tarball installation, without Tailwind plugins.
const lab = (process.env.RING_LAB_URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
const consumer = process.env.RING_CONSUMER_URL || 'http://127.0.0.1:5174/';
const storybook = (process.env.STORYBOOK_URL || 'http://127.0.0.1:6006').replace(/\/$/, '');
const browser = await chromium.launch({headless:true,channel:process.env.RING_BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)});
const measurements=[];
const fields=['fontFamily','fontSize','fontWeight','lineHeight','height','borderRadius','color','backgroundColor'];
const catalog=JSON.parse(await readFile('apps/lab/src/catalog-manifest.json','utf8'));
const version=JSON.parse(await readFile('package.json','utf8')).version;
const storyUrl=(layer,id,theme,density)=>`${storybook}/iframe.html?id=${encodeURIComponent(catalog.entries.find(e=>e.layer===layer&&e.id===id).storyId)}&viewMode=story&globals=theme:${theme};density:${density}`;
const densityMeasurements=[];
try {
  for(const theme of ['dark','light']) for(const density of ['compact','comfortable']) {
    const targets=[
      {host:'lab',url:`${lab}/docs/components/button`,selector:'.site-preview-stage [data-rui-button][data-size="default"][data-variant="default"]'},
      {host:'storybook',url:storyUrl('basic','button',theme,density),selector:'[data-rui-button][data-size="default"][data-variant="default"]'},
      {host:'tarball',url:`${consumer}?theme=${theme}&density=${density}`,selector:'[data-testid="control-default"]'},
    ];
    const row={theme,density,hosts:{}};
    for(const target of targets) {
      const page=await browser.newPage({viewport:{width:1440,height:1000}});
      await page.addInitScript(({theme,density})=>{localStorage.setItem('ring-theme',theme);localStorage.setItem('ring-density',density);},{theme,density});
      await page.goto(target.url,{waitUntil:'domcontentloaded'});
      const button=page.locator(target.selector).first();
      try { await button.waitFor({state:'visible'}); } catch(error) { throw new Error(`Default Button missing in ${target.host} (${theme}, ${density}) at ${page.url()}`, {cause:error}); }
      await page.waitForFunction(({theme,density})=>document.documentElement.dataset.theme===theme&&document.documentElement.dataset.density===density,{theme,density});
      await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(document.getAnimations().filter(a=>Number.isFinite(a.effect?.getTiming().iterations??Infinity)).map(a=>a.finished.catch(()=>{})));});
      row.hosts[target.host]=await button.evaluate((element,fields)=>Object.fromEntries(fields.map(field=>[field,getComputedStyle(element)[field]])),fields);
      await page.close();
    }
    row.passed=Object.values(row.hosts).every(value=>JSON.stringify(value)===JSON.stringify(row.hosts.lab));measurements.push(row);
    for(const component of ['data-table','code-block']) {
      const hosts={};
      const targets=component==='data-table' ? [
        {host:'lab',url:`${lab}/docs/components/data-table`,selector:'.site-preview-stage tbody td'},
        {host:'storybook',url:storyUrl('complex','data-table',theme,density),selector:'#storybook-root tbody td'},
        {host:'tarball',url:`${consumer}?theme=${theme}&density=${density}`,selector:'[data-testid="consumer-data-table"] tbody td'},
      ] : [
        {host:'lab',url:`${lab}/docs/components/code-block`,selector:'.site-preview-stage [data-slot="code-block"] pre'},
        {host:'storybook',url:storyUrl('content','code-block',theme,density),selector:'#storybook-root [data-slot="code-block"] pre'},
        {host:'tarball',url:`${consumer}?theme=${theme}&density=${density}`,selector:'[data-slot="code-block"] pre' },
      ];
      for(const target of targets) {
        const page=await browser.newPage({viewport:{width:1440,height:1000}});
        await page.addInitScript(({theme,density})=>{localStorage.setItem('ring-theme',theme);localStorage.setItem('ring-density',density);},{theme,density});
        await page.goto(target.url,{waitUntil:'domcontentloaded'});
        const element=page.locator(target.selector).first();await element.waitFor({state:'visible'});
        await page.waitForFunction(({theme,density})=>document.documentElement.dataset.theme===theme&&document.documentElement.dataset.density===density,{theme,density});
        await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(document.getAnimations().filter(a=>Number.isFinite(a.effect?.getTiming().iterations??Infinity)).map(a=>a.finished.catch(()=>{})));});
        hosts[target.host]=await element.evaluate(e=>{const s=getComputedStyle(e);return {paddingTop:s.paddingTop,paddingRight:s.paddingRight,paddingBottom:s.paddingBottom,paddingLeft:s.paddingLeft,fontSize:s.fontSize,lineHeight:s.lineHeight,...(e.tagName==='PRE'?{parentPadding:getComputedStyle(e.closest('[data-slot="code-block"]')).padding}:{})};});
        await page.close();
      }
      densityMeasurements.push({theme,density,component,hosts,passed:Object.values(hosts).every(value=>JSON.stringify(value)===JSON.stringify(hosts.lab))});
    }
  }
} finally {await browser.close();}
const passed=[...measurements,...densityMeasurements].every(x=>x.passed);
await writeFile(`.logs/host-contract-v${version.replaceAll('.','')}.json`,JSON.stringify({version,checkedAt:new Date().toISOString(),fields,scope:'Identical default Button props plus DataTable cells and standalone CodeBlock content in Lab, Storybook and independent tarball consumer; content width intentionally excluded.',passed,measurements,densityMeasurements},null,2)+'\n');
console.log(JSON.stringify({passed,buttonContracts:measurements.length,contentContracts:densityMeasurements.length,failures:[...measurements,...densityMeasurements].filter(x=>!x.passed)}));
if(!passed)process.exitCode=1;
