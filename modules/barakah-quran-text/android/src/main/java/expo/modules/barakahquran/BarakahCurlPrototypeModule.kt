package expo.modules.barakahquran

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.*
import android.os.Build
import android.net.Uri
import android.view.MotionEvent
import android.view.VelocityTracker
import android.view.WindowInsets
import android.view.animation.DecelerateInterpolator
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView
import java.io.File
import kotlin.math.*

class BarakahCurlPrototypeModule : Module(){
 override fun definition()=ModuleDefinition{
  Name("BarakahCurlPrototype")
  View(CurlPrototypeView::class){
   Events("onTurn","onDiagnostic")
   Prop("frontUri"){v:CurlPrototypeView,s:String->v.load(s,false)}
   Prop("adjacentUri"){v:CurlPrototypeView,s:String->v.load(s,true)}
   Prop("paper"){v:CurlPrototypeView,s:String->v.paper=Color.parseColor(s);v.invalidate()}
   Prop("direction"){v:CurlPrototypeView,n:Int->v.reset();v.direction=if(n<0)-1 else 1}
   Prop("geometry"){v:CurlPrototypeView,s:String->v.reset();v.geometry=if(s=="cylinder")s else "corner"}
   Prop("reducedMotion"){v:CurlPrototypeView,b:Boolean->v.reset();v.reduced=b}
  }
 }
}
/** Staging-only surface experiment. Never writes Quran progress. */
class CurlPrototypeView(context:Context,appContext:AppContext):ExpoView(context,appContext){
 private val onTurn by EventDispatcher();private val onDiagnostic by EventDispatcher()
 private var front:Bitmap?=null;private var adjacent:Bitmap?=null
 var paper=Color.rgb(250,248,242);var direction=1;var reduced=false;var geometry="corner"
 private var progress=0f;private var startX=0f;private var startY=0f
 private var fingerX=0f;private var fingerY=0f;private var bottom=false
 private var valid=false;private var settled=false
 private var velocity:VelocityTracker?=null;private var animator:ValueAnimator?=null
 private val paint=Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
 private val shade=Paint(Paint.ANTI_ALIAS_FLAG)
 private val rect=RectF();private val fold=CornerFold();private val baseline=CylinderBaseline()
 private val columns=24;private val rows=32
 private val points=FloatArray((columns+1)*(rows+1)*4)
 private val mesh=FloatArray((columns+1)*(rows+1)*2)
 private val frontPath=Path();private val backPath=Path()
 init{setWillNotDraw(false);importantForAccessibility=IMPORTANT_FOR_ACCESSIBILITY_NO}
 fun reset(){val running=animator;animator=null;running?.cancel();progress=0f;valid=false;settled=false;velocity?.recycle();velocity=null;parent?.requestDisallowInterceptTouchEvent(false);invalidate()}
 fun load(uri:String,next:Boolean){
  reset()
  try{
   val parsed=Uri.parse(uri);require(parsed.scheme==null||parsed.scheme=="file")
   val f=File(parsed.path?:"").canonicalFile
   require(listOfNotNull(context.cacheDir,context.externalCacheDir).any{f.path.startsWith(it.canonicalPath+File.separator)})
   val options=BitmapFactory.Options().apply{inJustDecodeBounds=true};BitmapFactory.decodeFile(f.path,options)
   require(options.outWidth in 1..4096&&options.outHeight in 1..4096&&options.outWidth.toLong()*options.outHeight<=8_000_000)
   val bitmap=BitmapFactory.decodeFile(f.path)?:error("capture")
   if(next){adjacent?.recycle();adjacent=bitmap}else{front?.recycle();front=bitmap}
   onDiagnostic(mapOf("ready" to (front!=null&&adjacent!=null),"textureBytes" to ((front?.allocationByteCount?:0)+(adjacent?.allocationByteCount?:0))))
  }catch(_:Exception){if(next){adjacent?.recycle();adjacent=null}else{front?.recycle();front=null};onDiagnostic(mapOf("ready" to false,"error" to "Page capture unavailable; live text retained"))}
  invalidate()
 }
 private fun triangle(path:Path,a:Int,b:Int,c:Int){val positive=(mesh[b*2]-mesh[a*2])*(mesh[c*2+1]-mesh[a*2+1])-(mesh[b*2+1]-mesh[a*2+1])*(mesh[c*2]-mesh[a*2])>=0;val second=if(positive)b else c;val third=if(positive)c else b;path.moveTo(mesh[a*2],mesh[a*2+1]);path.lineTo(mesh[second*2],mesh[second*2+1]);path.lineTo(mesh[third*2],mesh[third*2+1]);path.close()}
 override fun onDraw(canvas:Canvas){
  super.onDraw(canvas)
  // Native overlay is transparent at rest: the original TextView stays authoritative.
  if(!valid&&animator==null&&!settled)return
  val bitmap=front?:return;val under=adjacent?:return
  val w=width.toFloat();val h=height.toFloat();if(w<=0||h<=0)return
  rect.set(0f,0f,w,h);canvas.drawBitmap(under,null,rect,paint)
  if(settled)return
  if(geometry=="cylinder"){baseline.draw(canvas,bitmap,under,paper,progress,direction,w,h);return}
  fold.update(w,h,fingerX,fingerY,bottom)
  for(y in 0..rows)for(x in 0..columns){
   val i=y*(columns+1)+x;val worldX=w*x/columns
   fold.project(if(direction>0)worldX else w-worldX,h*y/rows,points,i*4)
   mesh[i*2]=if(direction>0)points[i*4] else w-points[i*4];mesh[i*2+1]=points[i*4+1]
  }
  frontPath.rewind();backPath.rewind()
  for(y in 0 until rows)for(x in 0 until columns){
   val a=y*(columns+1)+x;val b=a+1;val c=a+columns+1;val d=c+1
   triangle(if(CornerFold.frontFacing(mesh,points,a,b,d))frontPath else backPath,a,b,d)
   triangle(if(CornerFold.frontFacing(mesh,points,a,d,c))frontPath else backPath,a,d,c)
  }
  // Soft multi-stroke contact shadow follows the diagonal, elevated back-face.
  shade.shader=null;shade.style=Paint.Style.STROKE
  val lift=sin(progress.coerceIn(0f,1f)*PI.toFloat()).coerceAtLeast(0f)
  for(i in 4 downTo 1){shade.strokeWidth=(2f+i*3f)*resources.displayMetrics.density*(.3f+lift);shade.color=Color.argb(((4+i*2)*(.2f+.8f*lift)).toInt(),0,0,0);canvas.drawPath(backPath,shade)}
  val save=canvas.save();canvas.clipPath(frontPath)
  canvas.drawBitmapMesh(bitmap,columns,rows,mesh,0,null,0,paint);canvas.restoreToCount(save)
  // Back-facing triangles are deliberately blank, never mirrored Quran glyphs.
  shade.style=Paint.Style.FILL;shade.alpha=255
  val edge=Color.rgb((Color.red(paper)*.83f).toInt(),(Color.green(paper)*.83f).toInt(),(Color.blue(paper)*.83f).toInt())
  val fx=if(direction>0)fingerX else w-fingerX
  shade.shader=LinearGradient(fx,fingerY,fx+direction*w*.22f,fingerY+(if(bottom)-1 else 1)*h*.18f,intArrayOf(paper,edge,paper),null,Shader.TileMode.CLAMP)
  canvas.drawPath(backPath,shade);shade.shader=null
 }
 private fun track(e:MotionEvent){fingerX=((e.x-startX)*direction).coerceIn(0f,width*2.4f);fingerY=((if(bottom)height.toFloat() else 0f)+(e.y-startY)).coerceIn(-height*.4f,height*1.4f);progress=(fingerX/width).coerceIn(0f,1f);invalidate()}
 override fun onTouchEvent(e:MotionEvent):Boolean{
  if(reduced||front==null||adjacent==null||settled)return false
  if(width<=0||height<=0||listOfNotNull(front,adjacent).any{abs(it.width.toDouble()*height-it.height.toDouble()*width)>max(it.width,it.height)*2.0})return false
  when(e.actionMasked){
   MotionEvent.ACTION_DOWN->{
    if(animator!=null||width<=0)return false
    val insets=if(Build.VERSION.SDK_INT>=30)rootWindowInsets?.getInsets(WindowInsets.Type.systemGestures()) else null
    val inset=max(32f*resources.displayMetrics.density,(if(direction>0)(insets?.left?:0).toFloat() else (insets?.right?:0).toFloat())+8f*resources.displayMetrics.density)
    valid=if(direction>0)e.x>=inset&&e.x<width*.38f else e.x<=width-inset&&e.x>width*.62f
    if(!valid)return false
    startX=e.x;startY=e.y;bottom=e.y>height*.5f;fingerX=0f;fingerY=if(bottom)height.toFloat() else 0f
    velocity=VelocityTracker.obtain();velocity?.addMovement(e);parent?.requestDisallowInterceptTouchEvent(true)
   }
   MotionEvent.ACTION_MOVE->{if(!valid)return false;if(e.pointerCount!=1){reset();return true};velocity?.addMovement(e);track(e)}
   MotionEvent.ACTION_UP,MotionEvent.ACTION_CANCEL->{
    if(!valid)return false;velocity?.addMovement(e);track(e);velocity?.computeCurrentVelocity(1000)
    val accepted=CornerFold.accepts(fingerX,(velocity?.xVelocity?:0f)*direction,width.toFloat(),e.actionMasked==MotionEvent.ACTION_CANCEL)
    velocity?.recycle();velocity=null;valid=false
    val fromX=fingerX;val fromY=fingerY;val endX=if(accepted)width*2.4f else 0f;val endY=if(bottom)height.toFloat() else 0f
    animator=ValueAnimator.ofFloat(0f,1f).apply{
     duration=if(accepted)280 else 240;interpolator=DecelerateInterpolator(1.5f)
     addUpdateListener{val t=it.animatedValue as Float;fingerX=fromX+(endX-fromX)*t;fingerY=fromY+(endY-fromY)*t;progress=(fingerX/width).coerceIn(0f,1f);invalidate()}
     addListener(object:android.animation.AnimatorListenerAdapter(){private var cancelled=false;override fun onAnimationCancel(a:android.animation.Animator){cancelled=true};override fun onAnimationEnd(a:android.animation.Animator){animator=null;parent?.requestDisallowInterceptTouchEvent(false);if(!cancelled){settled=accepted;if(accepted)onTurn(mapOf("direction" to direction))};invalidate()}});start()
    }
   }
   else->{reset();return false}
  };return true
 }
 override fun onWindowFocusChanged(hasWindowFocus:Boolean){super.onWindowFocusChanged(hasWindowFocus);if(!hasWindowFocus)reset()}
 override fun onSizeChanged(w:Int,h:Int,oldw:Int,oldh:Int){super.onSizeChanged(w,h,oldw,oldh);reset()}
 override fun onDetachedFromWindow(){reset();front?.recycle();front=null;adjacent?.recycle();adjacent=null;super.onDetachedFromWindow()}
}
