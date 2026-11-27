const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(__dirname+'/../src/scripts/crinconlab/RGB_Ha_Blend.js','utf8');
new vm.Script(source.split('\n').filter(l=>!l.startsWith('#')).join('\n'));
const body=source.slice(source.indexOf('function RD_prepareInputs('),source.indexOf('function RD_linkedSTF('));
function run(rgbSolved,dualSolved,behavior,mode='Coordinates'){
 let owned=[],calls=[],projected=0;
 function window(id,solved){let w={isNull:false,hasAstrometricSolution:solved,hide(){},forceClose(){this.isNull=true},copyAstrometricSolution(x){this.hasAstrometricSolution=x.hasAstrometricSolution},mainView:{id,image:{width:100,height:100,fill(){}},beginProcess(){},endProcess(){}}};return w}
 const rgb=window('originalRGB',rgbSolved),dual=window('originalDual',dualSolved);
 function copy(w,id){let c=window(id,w.hasAstrometricSolution);owned.push(c);return c}
 const ctx={RD_cloneReference:v=>copy(v.window,'rgbCopy'),RD_cloneInput:v=>copy(v.window,'dualCopy'),RD_closeOwned:w=>w.forceClose(),RD_uniqueId:x=>x,RD_cropGeometry(){},RD_largestRectangle:()=>({x:0,y:0,width:100,height:100}),AstrometricMetadata:function(){this.ExtractMetadata=()=>{}},InterpolationAlgorithm:{Auto:1,NearestNeighbor:0},ImageWindow:function(){let w=window('support',false);owned.push(w);return w},ImageReprojection:function(){this.reprojectedImage=()=>{projected++;return copy(rgb,'projected'+projected)}}};
 vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('function RD_ensureSolution('),source.indexOf('function RD_getSPCC('))+body,ctx);
 let result,error;try{result=ctx.RD_prepareInputs({rgb:{window:rgb},dual:{window:dual},registration:mode},{solve:(w,seed)=>{calls.push([w.mainView.id,seed.mainView.id]);if(behavior==='cancel')return false;if(behavior==='throw')throw Error('solver failed');if(behavior!=='noSolution')w.hasAstrometricSolution=true;return true}})}catch(e){error=e}
 assert.equal(rgb.isNull,false);assert.equal(dual.isNull,false);assert.equal(rgb.hasAstrometricSolution,rgbSolved);assert.equal(dual.hasAstrometricSolution,dualSolved);
 return {result,error,calls,projected,owned};
}
let r=run(true,false,'ok');assert(r.result);assert.deepEqual(r.calls,[['dualCopy','originalDual']]);assert.equal(r.projected,2);
r=run(false,false,'ok');assert(r.result);assert.deepEqual(r.calls,[['rgbCopy','originalRGB'],['dualCopy','originalDual']]);
r=run(true,true,'ok');assert(r.result);assert.equal(r.calls.length,0);
for(const behavior of ['cancel','throw','noSolution']){r=run(true,false,behavior);assert(!r.result);assert.equal(r.projected,0);assert(r.owned.every(w=>w.isNull));if(behavior==='noSolution')assert.match(r.error.message,/Dual Band.*ImageSolver/)}
r=run(true,false,'ok','Registered');assert(r.result);assert.equal(r.calls.length,0);
console.log('PASS: syntax and 7 solver-flow scenarios; originals preserved, canceled/failed copies closed. Native PixInsight validation pending.');

const helper=source.slice(source.indexOf('function RD_ensureSolution('),source.indexOf('function RD_getSPCC('));
let c={console:{abortRequested:false}};vm.createContext(c);vm.runInContext(helper,c);
let blind=0,manual=0,w={hasAstrometricSolution:false};
let services={blindSolve:w=>{blind++;w.hasAstrometricSolution=true},solve:w=>{manual++;w.hasAstrometricSolution=true;return true},confirmFallback:()=>true};
assert(c.RD_ensureSolution(w,{},'Blind','RGB',services));assert.equal(blind,1);assert.equal(manual,0);
assert(c.RD_ensureSolution(w,{},'Blind','RGB',services));assert.equal(blind,1);
w={hasAstrometricSolution:false};services.blindSolve=()=>{throw Error('Missing index')};assert(c.RD_ensureSolution(w,{},'Blind','RGB',services));assert.equal(manual,1);
w={hasAstrometricSolution:false};services.confirmFallback=()=>false;assert.equal(c.RD_ensureSolution(w,{},'Blind','RGB',services),false);assert.equal(manual,1);
assert.throws(()=>c.RD_ensureSolution(w,{},'Solved','RGB',services),/has no astrometric solution/);
console.log('PASS: production source regression checks.');
