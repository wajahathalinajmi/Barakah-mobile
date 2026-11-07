package expo.modules.barakahquran

import android.content.Context
import android.graphics.*
import java.io.File
import kotlin.math.cos
import kotlin.math.sin

/** The website rewards.js poster geometry, at its original 1080 x 1350 export size. */
object MilestonePosterRenderer {
  fun create(context: Context, days: Int, title: String, color: String, name: String): String {
    require(days in listOf(3, 7, 14, 30, 60, 100)) { "Unknown milestone" }
    val bitmap = Bitmap.createBitmap(1080, 1350, Bitmap.Config.ARGB_8888)
    try {
      val canvas = Canvas(bitmap)
      val paint = Paint(Paint.ANTI_ALIAS_FLAG)
      paint.shader = LinearGradient(0f, 0f, 1080f, 1350f, Color.parseColor("#F7F7F0"), Color.parseColor("#E9EFE5"), Shader.TileMode.CLAMP)
      canvas.drawRect(0f, 0f, 1080f, 1350f, paint); paint.shader = null
      paint.color = Color.parseColor("#DCE5D7"); paint.style = Paint.Style.STROKE; paint.strokeWidth = 2f
      canvas.drawRect(40f, 40f, 1040f, 1310f, paint); canvas.drawRect(58f, 58f, 1022f, 1292f, paint)
      paint.style = Paint.Style.FILL
      fun star(x: Float, y: Float, radius: Float, color: String) {
        val path = Path()
        for (i in 0..15) {
          val a = -Math.PI / 2 + i * Math.PI / 8
          val r = if (i % 2 == 0) radius else radius * .34f
          val px = x + cos(a).toFloat() * r; val py = y + sin(a).toFloat() * r
          if (i == 0) path.moveTo(px, py) else path.lineTo(px, py)
        }
        path.close(); paint.color = Color.parseColor(color); canvas.drawPath(path, paint)
      }
      fun text(value: String, baseline: Float, size: Float, color: String, serif: Boolean = false, bold: Boolean = false, spacing: Float = 0f) {
        paint.color = Color.parseColor(color); paint.textSize = size
        paint.typeface = Typeface.create(if (serif) "serif" else "sans-serif", if (bold) Typeface.BOLD else Typeface.NORMAL)
        paint.textAlign = Paint.Align.CENTER
        paint.textScaleX = 1f
        val width = paint.measureText(value)
        if (width > 900f) paint.textScaleX = 900f / width
        if (spacing == 0f) canvas.drawText(value, 540f, baseline, paint)
        else {
          paint.textAlign = Paint.Align.LEFT
          val total = paint.measureText(value) + spacing * (value.length - 1)
          var x = 540f - total / 2
          for (char in value) { val s = char.toString(); canvas.drawText(s, x, baseline, paint); x += paint.measureText(s) + spacing }
        }
        paint.textScaleX = 1f
      }
      star(540f, 202f, 42f, "#274A3B")
      text("barakah.", 286f, 31f, "#274A3B", bold = true)
      text("A SPIRITUAL JOURNEY", 382f, 18f, "#8A9585", bold = true, spacing = 4f)
      text(if (name.isBlank()) "A quiet milestone" else "${name.take(120)} reached a milestone", 486f, 46f, "#304B3B", serif = true)
      paint.color = Color.WHITE; canvas.drawCircle(540f, 730f, 175f, paint)
      paint.color = Color.parseColor(color); canvas.drawCircle(540f, 730f, 151f, paint)
      paint.color = Color.parseColor("#F5F3DF"); canvas.drawCircle(540f, 730f, 128f, paint)
      star(540f, 708f, 54f, color)
      text("$days DAYS", 799f, 31f, "#274A3B", bold = true)
      text(title, 1008f, 37f, "#304B3B", serif = true, bold = true)
      text("Small steps, with intention.", 1060f, 23f, "#778276")
      text("A personal reminder to keep returning with care.", 1180f, 16f, "#9AA496")
      // Local cache only; never includes a name unless the caller opts in. Reuse bounded files.
      val file = File(context.cacheDir, "barakah-${days}-day-${if (name.isBlank()) "private" else "named"}-badge.png")
      file.outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
      return android.net.Uri.fromFile(file).toString()
    } finally { bitmap.recycle() }
  }
}
