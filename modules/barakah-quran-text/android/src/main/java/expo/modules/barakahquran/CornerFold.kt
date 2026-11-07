package expo.modules.barakahquran

import kotlin.math.*

/** Pure geometry: no Android, Quran, bitmap or persistence dependencies. */
class CornerFold {
  private var width=1f; private var height=1f
  private var nx=-1f;private var ny=0f;private var mx=0f;private var my=0f
  private var radius=1f;private var active=false
  fun update(w:Float,h:Float,fingerX:Float,fingerY:Float,bottom:Boolean){
    require(w.isFinite()&&h.isFinite()&&w>0&&h>0&&fingerX.isFinite()&&fingerY.isFinite())
    width=w;height=h
    val cy=if(bottom)h else 0f
    val fx=fingerX.coerceIn(0f,w*2.4f);val fy=fingerY.coerceIn(-h*.4f,h*1.4f)
    val distance=hypot(fx,fy-cy);active=distance>.01f
    if(!active)return
    nx=-fx/distance;ny=(cy-fy)/distance
    radius=w*(.035f+.065f*(1f-(distance/(w*2f)).coerceIn(0f,1f)))
    // Offset the neutral axis by half the curved arc so the fully folded
    // corner approaches the finger rather than lagging by pi*radius.
    mx=fx*.5f-nx*PI.toFloat()*radius*.5f
    my=(cy+fy)*.5f-ny*PI.toFloat()*radius*.5f
  }
  /** Writes screen x/y, elevation, and front-facing normal into a reused buffer. */
  fun project(x:Float,y:Float,out:FloatArray,offset:Int){
    if(!active){out[offset]=x;out[offset+1]=y;out[offset+2]=0f;out[offset+3]=1f;return}
    val d=(x-mx)*nx+(y-my)*ny
    var px=x;var py=y;var z=0f;var facing=1f
    if(d>0){
      val angle=(d/radius).coerceAtMost(PI.toFloat())
      val bent=if(d<=PI.toFloat()*radius)radius*sin(angle) else -(d-PI.toFloat()*radius)
      px+=nx*(bent-d);py+=ny*(bent-d)
      z=radius*(1f-cos(angle));facing=cos(angle)
    }
    val camera=width*3.5f
    val perspective=camera/(camera-z)
    out[offset]=width*.5f+(px-width*.5f)*perspective
    out[offset+1]=height*.5f+(py-height*.5f)*perspective
    out[offset+2]=z;out[offset+3]=facing
  }
  companion object {
    /** Positive projected winding and front normals prevent mirrored texture faces. */
    @JvmStatic fun frontFacing(mesh:FloatArray,normals:FloatArray,a:Int,b:Int,c:Int):Boolean {
      val area=(mesh[b*2]-mesh[a*2])*(mesh[c*2+1]-mesh[a*2+1])-(mesh[b*2+1]-mesh[a*2+1])*(mesh[c*2]-mesh[a*2])
      return area>.01f&&normals[a*4+3]+normals[b*4+3]+normals[c*4+3]>0f
    }
    @JvmStatic fun accepts(distance:Float,velocity:Float,width:Float,cancelled:Boolean):Boolean =
      !cancelled&&distance.isFinite()&&velocity.isFinite()&&width.isFinite()&&width>0&&
      (distance/width>=.45f||(distance/width>=.12f&&velocity>=900f))
  }
}
