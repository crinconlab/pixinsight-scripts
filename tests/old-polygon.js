function MF_oldPolygonMask(reference,vertices,work)
{
   MF_assertView(reference,"Long-focal-length detail");
   var points=MF_polygon(vertices,reference.image.width,reference.image.height),inside="0";
   // Even-odd ray crossing rule, evaluated at each pixel center.
   // Skip horizontal edges to avoid division by zero in PixelMath.
   for (var i=0;i<points.length;++i)
   {
      var a=points[i],b=points[(i+1)%points.length];
      if (a.y===b.y) continue;
      var crossing="((("+a.y+">(y()+0.5)) != ("+b.y+">(y()+0.5))) && "+
         "((x()+0.5)<("+a.x+"+((y()+0.5)-"+a.y+")*("+(b.x-a.x)+")/("+(b.y-a.y)+"))))";
      inside="("+inside+" != "+crossing+")";
   }
   return MF_math("iif("+inside+",1,0)",reference,work,"CoberturaPoligonal",false);
}
