package expo.modules.barakahquran
import android.graphics.*
import kotlin.math.*
class CylinderBaseline {
 private val paint=Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
 private val strip=Rect()
 private val target=RectF()
 fun draw(canvas:Canvas,bitmap:Bitmap,adjacent:Bitmap?,paper:Int,progress:Float,direction:Int,w:Float,h:Float){
   canvas.drawColor(paper);target.set(0f,0f,w,h)
   adjacent?.let{canvas.drawBitmap(it,null,target,paint)}
    // A cylindrical cross section, not a flat translating page. Back-facing
    // strips use blank paper, never horizontally mirrored Arabic glyphs.
    val radius=w*.14f
    val hinge=progress*(w+PI.toFloat()*radius)
    val save=canvas.save()
    if(direction<0){canvas.translate(w,0f);canvas.scale(-1f,1f)}
    for(i in 63 downTo 0){
      val a=w*i/64f;val b=w*(i+1)/64f
      fun project(x:Float):Float { val t=((hinge-x)/radius).coerceIn(0f,PI.toFloat());return if(x>=hinge)x else hinge-radius*sin(t) }
      val angle=((hinge-(a+b)/2)/radius).coerceIn(0f,PI.toFloat())
      val x1=project(a);val x2=project(b)
      target.set(min(x1,x2),0f,max(x1,x2)+.5f,h)
      if(target.left>=w||target.right<=0||target.width()<.1f)continue
      if(angle<=PI.toFloat()/2){
        val sourceIndex=if(direction>0)i else 63-i; strip.set(bitmap.width*sourceIndex/64,0,bitmap.width*(sourceIndex+1)/64,bitmap.height)
        // Undo geometric reflection for the bitmap itself in previous direction.
        if(direction<0){val s=canvas.save();canvas.scale(-1f,1f,target.centerX(),0f);canvas.drawBitmap(bitmap,strip,target,paint);canvas.restoreToCount(s)}
        else canvas.drawBitmap(bitmap,strip,target,paint)
      }else{paint.color=paper;canvas.drawRect(target,paint)}
      paint.color=Color.argb((sin(angle)*48).toInt(),0,0,0);canvas.drawRect(target,paint);paint.color=Color.WHITE
    }
    canvas.restoreToCount(save)

 }
}
