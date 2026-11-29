const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(__dirname+'/../src/scripts/crinconlab/Views_Propagator.js','utf8').split('\n').filter(l=>!l.startsWith('#')).join('\n');
function run({replace=false,identical=false,different=false,cancel=false,fail=false,one=false}={}){
 let notices=[],logs=[];function w(name,width=100){return {isNull:false,mainView:{isNull:false,id:name,image:{width,height:80}},previews:[],previewRect(p){if(typeof p==='string')p=this.previews.find(v=>v.id===p);return p.r},createPreview(r,n){if(fail&&name==='target'&&n==='A')throw Error('injected failure');let p={isNull:false,id:n,r};this.previews.push(p);return p},deletePreview(p){this.previews=this.previews.filter(x=>x!==p);p.isNull=true}}}
 let src=w('source'),target=w('target',different?101:100);src.createPreview({x0:10,y0:12,x1:40,y1:50},'A');src.createPreview({x0:50,y0:10,x1:70,y1:30},'B');
 if(identical||replace||fail)target.previews.push({isNull:false,id:'A',r:identical?{x0:10,y0:12,x1:40,y1:50}:{x0:1,y0:1,x1:5,y1:5}});
 class C{constructor(){this.currentItem=0} setText(){} addItem(){} setMinSize(){} setHeaderText(){} adjustColumnWidthToContents(){} adjustToContents(){} clear(){} add(){} addStretch(){}}
 class D extends C{ok(){this.accepted=true}cancel(){}execute(){this.nppReplace.checked=replace;if(cancel){this.nppCancelButton.onClick();return}this.nppRows.forEach(r=>{if(r.ok)r.n.checked=true});if(one)this.nppPreviewRows[1].n.checked=false;this.nppRun.onClick();}}
 const ctx={CoreApplication:{ensureMinimumVersion(){}},ImageWindow:{windows:[src,target],activeWindow:src},Dialog:D,Label:C,ComboBox:C,TreeBox:C,TreeBoxNode:C,PushButton:C,CheckBox:C,HorizontalSizer:C,VerticalSizer:C,Rect:class{constructor(x0,y0,x1,y1){Object.assign(this,{x0,y0,x1,y1})}},MessageBox:class{constructor(s){notices.push(s)}execute(){}},console:{show(){},writeln(x){logs.push(x)}}};vm.createContext(ctx);vm.runInContext(source,ctx);assert.equal(src.previews.length,2);return{target,notices,logs};
}
let r=run();assert.equal(r.target.previews.length,2);
r=run({one:true});assert.equal(r.target.previews.length,1);
r=run({identical:true});assert.equal(r.target.previews.length,2);assert(r.notices.some(x=>x.includes('Already identical: 1')));
r=run({replace:true});assert.equal(r.target.previews[0].r.x0,10);
r=run({fail:true,replace:true});assert(r.notices.some(x=>x.includes('Stopped after')));
r=run({different:true});assert.equal(r.target.previews.length,0);
r=run({cancel:true});assert.equal(r.target.previews.length,0);
console.log('PASS: copy, selection, identical skip, conflict replacement, failure, dimensions and cancel; source unchanged.');
