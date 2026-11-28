#engine v8
#define CR_MF_LIBRARY
#include "../src/scripts/crinconlab/Mezcla_Focales.js"
#include "old-polygon.js"
var report={ok:false,checks:[]},work=new MF_Work;
try{
 var ref=work.own(new ImageWindow(192,128,1,32,true,false,MF_unique("TestRef")));
 var shapes=[[[0,0],[192,0],[192,128],[0,128]],[[10,10],[180,20],[150,110],[20,100]],[[10.5,10.5],[180.5,10.5],[180.5,100.5],[10.5,100.5]],[[10,10],[180,10],[180,110],[100,60],[10,110]],[[20.5,10.5],[170.5,100.5],[10.5,110.5]]];
 shapes.forEach(function(shape,i){var points=shape.map(function(p){return{x:p[0],y:p[1]};});var old=MF_oldPolygonMask(ref.mainView,points,work),now=MF_polygonMask(ref.mainView,points,work);var max=0,a=new Float32Array(192*128),b=new Float32Array(a.length);old.mainView.image.getSamples(a);now.mainView.image.getSamples(b);for(var j=0;j<a.length;++j)max=Math.max(max,Math.abs(a[j]-b[j]));if(max!==0)throw new Error("Hard mask differs: "+i+" max="+max);var ob=MF_effectiveMask(old,5,work,null),nb=MF_effectiveMask(now,5,work,null);ob.mainView.image.getSamples(a);nb.mainView.image.getSamples(b);max=0;for(var j=0;j<a.length;++j)max=Math.max(max,Math.abs(a[j]-b[j]));if(max>1e-7)throw new Error("Feather differs: "+i);report.checks.push({shape:i,hardEqual:true,featherMaxDifference:max});});report.ok=true;
}catch(e){report.error=String(e);}finally{work.dispose();}
File.writeTextFile(File.extractDirectory(#__FILE__)+"/native-columns-check.json",JSON.stringify(report,null,2));if(!report.ok)throw new Error(report.error);
