const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
{
  const repo=path.basename(path.join(__dirname,'..'));
  const root=path.join(__dirname,'..');
  const dom=new JSDOM('<button class="add-list"></button><div class="content"></div>',{url:'https://test.invalid',runScripts:'outside-only'});
  const w=dom.window;
  const attack='<img src=x onerror="window.compromised=true"><svg onload="window.compromised=true">';
  const state=[{id:'list-" data-injected="true',type:'LIST',title:attack,cards:[{id:'card-" onclick="evil()',type:'CARD',title:attack,description:attack}]}];
  w.localStorage.setItem('APP_STATE',JSON.stringify(state));
  const constants=fs.readFileSync(path.join(root,'src/constants/index.js'),'utf8').replaceAll('export const','var');
  const utils=fs.readFileSync(path.join(root,'src/utils/index.js'),'utf8').replace(/^import .*?;\s*/s,'').replaceAll('export const','var');
  const app=fs.readFileSync(path.join(root,'src/index.js'),'utf8').replace(/^import[\s\S]*?from "\.\/constants";\s*/,'').replace('import "./styles.css";','').replace(/import[\s\S]*?from "\.\/utils";/,'');
  w.eval(constants+'\n'+utils+'\n'+app);
  w.dispatchEvent(new w.Event('DOMContentLoaded'));
  assert.equal(w.document.querySelector('.list-title').textContent,attack);
  assert.equal(w.document.querySelector('.card-title').textContent,attack);
  assert.equal(w.document.querySelector('.card-description').textContent,attack);
  assert.equal(w.document.querySelectorAll('img,svg,[onclick],[onerror],[data-injected]').length,0);
  assert.equal(w.compromised,undefined);
  assert.deepEqual(JSON.parse(w.localStorage.getItem('APP_STATE')),state);
  w.localStorage.setItem('bad','{}');
  assert.throws(()=>w.eval('getFromLocalStore("bad")'),/invalid/i);
  assert.equal(w.localStorage.getItem('bad'),'{}');
  console.log(repo+': persisted HTML and attribute injection stayed inert; invalid storage preserved');
  w.close();
}
