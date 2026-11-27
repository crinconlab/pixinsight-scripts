#engine v8
#define RGB_DUAL_LIBRARY
#include "../src/scripts/crinconlab/RGB_Ha_Blend.js"
var report={ok:false,checks:[],signatures:[]};
function check(value,name){if(!value)throw new Error(name);report.checks.push(name);}
try{
 check(typeof RD_ensureSolution==="function","solver helper loaded in native V8");
 var solver=new ImageSolver;check(typeof solver.astrometricIndexFilePath==="function","native index availability API exists");check(BlindSolverMode.Always===1 && BlindSolverMode.Disabled===2,"native solver mode constants");
 var setup=new RD_Dialog;check(setup.registration.numberOfItems===4,"four registration choices");check(setup.registration.currentItem===2,"Stars default");
 var count=0,w={hasAstrometricSolution:false};var service={blindSolve:function(t){t.hasAstrometricSolution=true;},solve:function(t){count++;t.hasAstrometricSolution=true;return true;},confirmFallback:function(){return true;}};
 check(RD_ensureSolution(w,{},"Blind","RGB",service)&&count===0,"blind solution reused without manual solver");
 w={hasAstrometricSolution:false};service.blindSolve=function(){throw new Error("simulated missing index");};check(RD_ensureSolution(w,{},"Blind","RGB",service)&&count===1,"missing-index fallback");
 w={hasAstrometricSolution:false};service.confirmFallback=function(){return false;};check(!RD_ensureSolution(w,{},"Blind","RGB",service)&&count===1,"fallback cancel");
 var base=File.extractDirectory(#__FILE__)+"/../src/scripts/crinconlab/";
 ["RGB_Ha_Blend.js","FITS_XISF_Header_Editor_EN.js","Mezcla_Focales.js","PolyMask_EN.js","ProtectedPaths.jsh","PolyMaskProjects.jsh"].forEach(function(name){var sig=name.endsWith(".jsh")?Security.getCodeSignature(base+name):Security.getScriptSignature(base+name);check(sig.valid&&sig.developerId==="Carlos_Rincon_Astrophoto","retained signature: "+name);report.signatures.push({file:name,valid:sig.valid,developerId:sig.developerId});});
 report.ok=true;
}catch(e){report.error=String(e);}
File.writeTextFile(File.extractDirectory(#__FILE__)+"/native-release-check.json",JSON.stringify(report,null,2));
if(!report.ok)throw new Error(report.error);
console.writeln("PASS: native release checks");
