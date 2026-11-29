#engine v8
#feature-id CrinconlabViewsPropagator : Crinconlab > Views Propagator
#feature-icon icons/views_propagator_orange.svg
#feature-info Copies selected preview names and pixel rectangles to compatible open images. Version 1.0.0. Copyright &copy; Carlos Rinc&oacute;n 2026.

CoreApplication.ensureMinimumVersion(1, 9, 4);

/* Views Propagator 1.0.0 - PixInsight 1.9.4+ (V8).
 * Copyright (c) Carlos Rincón 2026.
 * Run via Script > Execute Script File. No external dependencies.
 * Copies preview definitions only, not their processed pixel contents.
 */
(function () {
   'use strict';
   const TITLE = 'Views Propagator 1.0.0';
   function valid(v) { return v != null && !v.isNull; }
   function id(w) { return w.mainView.id; }
   function size(w) { return w.mainView.image; }
   function rect(w, p) {
      let r;
      try { r = w.previewRect(p); } catch (_) { r = null; }
      if (!r || !(r.x1 > r.x0 && r.y1 > r.y0)) r = w.previewRect(p.id);
      if (!r || !(r.x1 > r.x0 && r.y1 > r.y0)) throw Error('Invalid rectangle: ' + p.id);
      return {x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y1};
   }
   function sameRect(a,b) { return a.x0===b.x0 && a.y0===b.y0 && a.x1===b.x1 && a.y1===b.y1; }
   function sameSize(a,b) { return size(a).width===size(b).width && size(a).height===size(b).height; }
   function find(w,n) { return w.previews.find(p=>p.id===n); }
   function msg(s) { new MessageBox(s,TITLE).execute(); }
   function create(w,n,r) {
      const p=w.createPreview(new Rect(r.x0,r.y0,r.x1,r.y1),n);
      if (!valid(p)) throw Error('Cannot create ' + n);
      if (p.id!==n || !sameRect(rect(w,p),r)) {
         w.deletePreview(p);
         throw Error('Created preview did not match name or geometry: '+n);
      }
   }
   const wins=ImageWindow.windows.filter(w=>valid(w)&&valid(w.mainView));
   const sources=wins.filter(w=>w.previews.length>0);
   if (!sources.length) { msg('Open an image with named previews first.'); return; }
   if (wins.length<2) { msg('Open at least one destination image.'); return; }
   class PropagatorDialog extends Dialog {
      constructor() {
         super();
         this.windowTitle=TITLE;
         const d=this;
         this.nppInfo=new Label(this);
         this.nppInfo.text='Copy preview names and pixel rectangles. Main image pixels are not changed.';
         this.nppSource=new ComboBox(this);
         sources.forEach(w=>this.nppSource.addItem(id(w)+'  ('+w.previews.length+' previews)'));
         this.nppSummary=new Label(this);
         this.nppPreviewLabel=new Label(this);
         this.nppPreviewLabel.text='Source previews to propagate (checked items only):';
         this.nppPreviewTree=new TreeBox(this);
         this.nppPreviewTree.numberOfColumns=2;
         this.nppPreviewTree.headerVisible=true;
         this.nppPreviewTree.setHeaderText(0,'Preview name');
         this.nppPreviewTree.setHeaderText(1,'Pixel rectangle (x, y, width, height)');
         this.nppPreviewTree.setMinSize(600,180);
         this.nppPreviewAll=new PushButton(this); this.nppPreviewAll.text='Select all previews';
         this.nppPreviewNone=new PushButton(this); this.nppPreviewNone.text='Deselect all previews';
         this.nppTargetLabel=new Label(this);
         this.nppTargetLabel.text='Destination images:';
         this.nppTargets=new TreeBox(this);
         this.nppTargets.numberOfColumns=3;
         this.nppTargets.headerVisible=true;
         this.nppTargets.setHeaderText(0,'Destination image');
         this.nppTargets.setHeaderText(1,'Dimensions');
         this.nppTargets.setHeaderText(2,'Previews');
         this.nppTargets.setMinSize(600,280);
         this.nppReplace=new CheckBox(this);
         this.nppReplace.text='Replace conflicting previews with the same name (existing preview edits will be lost)';
         this.nppReplace.checked=false;
         this.nppAll=new PushButton(this); this.nppAll.text='Select all compatible destinations';
         this.nppNone=new PushButton(this); this.nppNone.text='Deselect all destinations';
         this.nppRun=new PushButton(this); this.nppRun.text='Propagate';
         this.nppCancelButton=new PushButton(this); this.nppCancelButton.text='Cancel';
         this.nppRows=[];
         this.nppPreviewRows=[];
         this.nppRefresh=function() {
            d.nppTargets.clear(); d.nppRows=[];
            d.nppPreviewTree.clear(); d.nppPreviewRows=[];
            const s=sources[d.nppSource.currentItem];
            d.nppSummary.text='Source: '+size(s).width+' x '+size(s).height+' px | '+s.previews.length+' previews';
            s.previews.forEach(p=>{
               const r=rect(s,p), n=new TreeBoxNode(d.nppPreviewTree);
               n.setText(0,p.id);
               n.setText(1,r.x0+', '+r.y0+', '+(r.x1-r.x0)+', '+(r.y1-r.y0));
               n.checkable=true; n.checked=true;
               d.nppPreviewRows.push({name:p.id,n:n});
            });
            d.nppPreviewTree.adjustColumnWidthToContents(0);
            wins.forEach(w=>{
               if(id(w)===id(s)) return;
               const ok=sameSize(s,w), n=new TreeBoxNode(d.nppTargets);
               n.setText(0,id(w)); n.setText(1,size(w).width+' x '+size(w).height+(ok?'':' (different)'));
               n.setText(2,String(w.previews.length)); n.checkable=ok; if(ok)n.checked=false;
               d.nppRows.push({w:w,n:n,ok:ok});
            });
            d.nppTargets.adjustColumnWidthToContents(0); d.nppTargets.adjustColumnWidthToContents(1);
         };
         this.nppSource.onItemSelected=function(){d.nppRefresh();};
         this.nppPreviewAll.onClick=function(){d.nppPreviewRows.forEach(r=>{r.n.checked=true;});};
         this.nppPreviewNone.onClick=function(){d.nppPreviewRows.forEach(r=>{r.n.checked=false;});};
         this.nppAll.onClick=function(){d.nppRows.forEach(r=>{if(r.ok)r.n.checked=true;});};
         this.nppNone.onClick=function(){d.nppRows.forEach(r=>{if(r.ok)r.n.checked=false;});};
         this.nppRun.onClick=function(){
            const s=sources[d.nppSource.currentItem];
            const selected=d.nppRows.filter(r=>r.ok&&r.n.checked).map(r=>r.w);
            if(!selected.length){msg('Select at least one compatible destination.');return;}
            try {
               const names=d.nppPreviewRows.filter(r=>r.n.checked).map(r=>r.name);
               if(!names.length){msg('Select at least one source preview.');return;}
               const defs=names.map(name=>{
                  const p=find(s,name);
                  if(!valid(p))throw Error('Source preview no longer exists: '+name);
                  return {name:p.id,r:rect(s,p)};
               });
               const jobs=[];
               let unchanged=0,conflicts=0, replaced=0;
               // Preflight all selected destinations before changing any preview.
               selected.forEach(w=>{
                  if(!sameSize(s,w))throw Error('Dimensions changed: '+id(w));
                  defs.forEach(p=>{
                     if(p.r.x0<0||p.r.y0<0||p.r.x1>size(w).width||p.r.y1>size(w).height)throw Error('Out of bounds: '+p.name);
                     const old=find(w,p.name);
                     if(valid(old)){
                        const oldRect=rect(w,old);
                        if(sameRect(oldRect,p.r)){unchanged++;return;}
                        if(!d.nppReplace.checked){conflicts++;return;}
                        jobs.push({w:w,p:p,old:old,oldRect:oldRect});replaced++;
                     }else jobs.push({w:w,p:p,old:null});
                  });
               });
               if(!jobs.length){msg('Nothing to copy. Identical: '+unchanged+'; conflicting (skipped): '+conflicts);return;}
               let done=0;
               console.show();
               console.writeln(TITLE+' | Source: '+id(s));
               console.writeln('Selected previews: '+names.join(', '));
               try {
                  jobs.forEach(j=>{
                     if(valid(j.old))j.w.deletePreview(j.old);
                     try{create(j.w,j.p.name,j.p.r);}catch(e){
                        // Restore the old geometry if replacement fails, when possible.
                        if(j.oldRect&&!valid(find(j.w,j.p.name)))try{create(j.w,j.p.name,j.oldRect);}catch(_){}
                        throw e;
                     }
                     done++;
                     const r=j.p.r;
                     console.writeln(id(j.w)+' -> '+j.p.name+' | x='+r.x0+', y='+r.y0+', w='+(r.x1-r.x0)+', h='+(r.y1-r.y0));
                  });
               }catch(e){msg('Stopped after '+done+' successful copies. '+String(e)+'\nCheck the Process Console before retrying.');d.nppRefresh();return;}
               msg('Done.\nDestinations: '+selected.length+'\nSelected source previews: '+defs.length+'\nCreated or replaced: '+done+'\nReplaced: '+replaced+'\nAlready identical: '+unchanged+'\nConflicts skipped: '+conflicts);
               d.ok();
            }catch(e){msg(String(e));}
         };
         this.nppCancelButton.onClick=function(){d.cancel();};
         const buttons=new HorizontalSizer; buttons.spacing=6;buttons.add(this.nppAll);buttons.add(this.nppNone);buttons.addStretch();buttons.add(this.nppRun);buttons.add(this.nppCancelButton);
         const previewButtons=new HorizontalSizer; previewButtons.spacing=6;previewButtons.add(this.nppPreviewAll);previewButtons.add(this.nppPreviewNone);previewButtons.addStretch();
         this.sizer=new VerticalSizer;this.sizer.margin=12;this.sizer.spacing=8;
         this.sizer.add(this.nppInfo);this.sizer.add(this.nppSource);this.sizer.add(this.nppSummary);this.sizer.add(this.nppPreviewLabel);this.sizer.add(this.nppPreviewTree,100);this.sizer.add(previewButtons);this.sizer.add(this.nppTargetLabel);this.sizer.add(this.nppTargets,100);this.sizer.add(this.nppReplace);this.sizer.add(buttons);
         this.nppCopyright=new Label(this);this.nppCopyright.text="Copyright © Carlos Rincón 2026";this.sizer.add(this.nppCopyright);
         const active=ImageWindow.activeWindow;
         let ix=valid(active)?sources.findIndex(w=>id(w)===id(active)):-1;
         this.nppSource.currentItem=ix>=0?ix:0;
         this.nppRefresh();this.adjustToContents();
      }
   }
   new PropagatorDialog().execute();
})();
