package expo.modules.barakahquran

import android.animation.ValueAnimator
import android.content.Context
import android.os.Bundle
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Color
import android.graphics.Typeface
import android.text.Layout
import android.text.Spannable
import android.text.SpannableString
import android.text.style.BackgroundColorSpan
import android.text.style.ForegroundColorSpan
import android.text.style.ReplacementSpan
import android.util.TypedValue
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.MotionEvent
import android.view.ViewConfiguration
import android.view.View
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.TextView
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView
import org.json.JSONObject
import kotlin.math.abs
import kotlin.math.ceil

class BarakahQuranTextModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("BarakahQuranText")
    AsyncFunction("sanctuaryHaptic") { pulse: String ->
      appContext.currentActivity?.let { activity ->
        activity.runOnUiThread {
          val view = activity.window.decorView
          val tick = if (android.os.Build.VERSION.SDK_INT >= 34) HapticFeedbackConstants.SEGMENT_TICK
            else HapticFeedbackConstants.CLOCK_TICK
          val impact = if (android.os.Build.VERSION.SDK_INT >= 30) HapticFeedbackConstants.CONFIRM
            else HapticFeedbackConstants.VIRTUAL_KEY
          when (pulse) {
            "selection" -> view.performHapticFeedback(tick)
            "impact" -> view.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY)
            "completion" -> {
              view.performHapticFeedback(impact)
              view.postDelayed({ view.performHapticFeedback(tick) }, 85)
            }
          }
        }
      }
    }
    AsyncFunction("setReaderImmersive") { enabled: Boolean ->
      appContext.currentActivity?.let { activity -> activity.runOnUiThread {
        val window = activity.window
        if (android.os.Build.VERSION.SDK_INT >= 30) {
          window.insetsController?.let { controller ->
            if (enabled) {
              controller.hide(android.view.WindowInsets.Type.systemBars())
              controller.systemBarsBehavior = android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            } else controller.show(android.view.WindowInsets.Type.systemBars())
          }
        } else {
          @Suppress("DEPRECATION")
          window.decorView.systemUiVisibility = if (enabled) android.view.View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or android.view.View.SYSTEM_UI_FLAG_FULLSCREEN or android.view.View.SYSTEM_UI_FLAG_HIDE_NAVIGATION else android.view.View.SYSTEM_UI_FLAG_VISIBLE
        }
      } }
    }
    AsyncFunction("createMilestonePoster") { days: Int, title: String, color: String, name: String ->
      val context = appContext.reactContext ?: throw IllegalStateException("App context is unavailable")
      MilestonePosterRenderer.create(context, days, title, color, name)
    }
    View(BarakahQuranTextView::class) {
      Events("onContentSize", "onWord", "onMedallion", "onCanvasTap")
      Prop("fitLines") { view: BarakahQuranTextView, value: Int -> view.fitLines = value }
      Prop("fitHeight") { view: BarakahQuranTextView, value: Double -> view.fitHeightDp = value.toFloat() }
      Prop("fontAsset") { view: BarakahQuranTextView, value: String -> view.bindTypeface(value) }
      Prop("centered") { view: BarakahQuranTextView, value: Boolean -> view.centered = value }
      Prop("canvasTapEnabled") { view: BarakahQuranTextView, value: Boolean -> view.canvasTapEnabled = value }
      Prop("markerColor") { view: BarakahQuranTextView, value: String -> view.markerColor = Color.parseColor(value) }
      Prop("activeMarker") { view: BarakahQuranTextView, value: Int -> view.activeMarker = value }
      Prop("animateMarker") { view: BarakahQuranTextView, value: Boolean -> view.animateMarker = value }
      Prop("justify") { view: BarakahQuranTextView, value: Boolean -> view.justify = value }
      Prop("document") { view: BarakahQuranTextView, value: String -> view.document = JSONObject(value) }
      Prop("textColor") { view: BarakahQuranTextView, value: String -> view.ink = Color.parseColor(value) }
      Prop("highlightColor") { view: BarakahQuranTextView, value: String -> view.highlight = Color.parseColor(value) }
      Prop("focusedWord") { view: BarakahQuranTextView, value: Int -> view.focusedWord = value }
      Prop("wordPressEnabled") { view: BarakahQuranTextView, value: Boolean -> view.wordPressEnabled = value }
      Prop("textSize") { view: BarakahQuranTextView, value: Double -> view.sizeSp = value.toFloat() }
      Prop("lineHeight") { view: BarakahQuranTextView, value: Double -> view.lineSp = value.toFloat() }
      OnViewDidUpdateProps { view: BarakahQuranTextView -> view.renderDocument() }
    }
  }
}

/** A single Android shaping context; colour/highlight spans never change font metrics. */
class BarakahQuranTextView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  private val onContentSize by EventDispatcher()
  private val onWord by EventDispatcher()
  private val onMedallion by EventDispatcher()
  private val markerActionBase = 0x321000
  private val onCanvasTap by EventDispatcher()
  private val medallions = mutableListOf<AyahMedallionSpan>()
  private var shimmer = 0.55f
  private var breathing: ValueAnimator? = null
  var centered = false
  var canvasTapEnabled = false
  var markerColor = Color.rgb(201, 164, 92)
  var activeMarker = -1
  var animateMarker = false
  private val reader = TextView(context)
  private var typefaceAsset = ""
  var document = JSONObject("{\"text\":\"\",\"spans\":[],\"words\":[],\"id\":\"\"}")
  var fitHeightDp = 0f
  var fitLines = 0
  var justify = false
  var ink = Color.rgb(41, 61, 49)
  var highlight = Color.rgb(237, 242, 223)
  var focusedWord = -1
  var wordPressEnabled = false
  var sizeSp = 24f
  var lineSp = 48f
  private var lastFitKey = ""
  private var lastFitSize = 18f
  private var lastHeight = -1
  private var lastDocument = ""
  private var downX = 0f
  private var downY = 0f
  private var moved = false
  override val shouldUseAndroidLayout = true

  init {
    clipChildren = false
    reader.setPadding(2, 4, 2, 6)
    reader.includeFontPadding = true
    reader.textDirection = TEXT_DIRECTION_RTL
    reader.layoutDirection = LAYOUT_DIRECTION_RTL
    reader.textAlignment = TEXT_ALIGNMENT_GRAVITY
    reader.gravity = Gravity.RIGHT or Gravity.TOP
    reader.breakStrategy = Layout.BREAK_STRATEGY_SIMPLE
    reader.hyphenationFrequency = Layout.HYPHENATION_FREQUENCY_NONE
    reader.letterSpacing = 0f
    reader.setHorizontallyScrolling(false)
    addView(reader, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT))
    reader.accessibilityDelegate = object : View.AccessibilityDelegate() {
      override fun onInitializeAccessibilityNodeInfo(host: View, info: AccessibilityNodeInfo) {
        super.onInitializeAccessibilityNodeInfo(host, info)
        for (marker in medallions) {
          val verb = if (marker.passageIndex == activeMarker) "Pause" else "Play"
          info.addAction(AccessibilityNodeInfo.AccessibilityAction(markerActionBase + marker.passageIndex,
            "$verb ayah ${marker.label}"))
        }
      }

      override fun performAccessibilityAction(host: View, action: Int, args: Bundle?): Boolean {
        val index = action - markerActionBase
        if (!medallions.any { it.passageIndex == index }) return super.performAccessibilityAction(host, action, args)
        onMedallion(mapOf("passageIndex" to index))
        return true
      }
    }
    reader.setOnTouchListener { _, event ->
      if (!wordPressEnabled && !canvasTapEnabled && medallions.isEmpty()) return@setOnTouchListener false
      when (event.actionMasked) {
        MotionEvent.ACTION_DOWN -> { downX = event.x; downY = event.y; moved = false; true }
        MotionEvent.ACTION_MOVE -> {
          if (abs(event.x - downX) + abs(event.y - downY) > ViewConfiguration.get(context).scaledTouchSlop) moved = true
          true
        }
        MotionEvent.ACTION_CANCEL -> { moved = true; false }
        MotionEvent.ACTION_UP -> {
          if (!moved) {
            reader.performClick()
            val y = event.y - reader.totalPaddingTop
            val x = event.x - reader.totalPaddingLeft
            val marker = medallions.filter { it.hit(x, y) }.minByOrNull { abs(x - it.centerX()) }
            if (marker != null) {
              onMedallion(mapOf("passageIndex" to marker.passageIndex))
            } else if (!wordPressEnabled || !selectWordAt(x, y)) {
              if (canvasTapEnabled) onCanvasTap(emptyMap<String, Any>())
            }
          }
          true
        }
        else -> false
      }
    }
  }

  private fun selectWordAt(x: Float, y: Float): Boolean {
    val layout = reader.layout ?: return false
    if (y < 0 || y >= layout.height) return false
    val line = layout.getLineForVertical(y.toInt())
    if (x < layout.getLineLeft(line) || x > layout.getLineRight(line)) return false
    val offset = layout.getOffsetForHorizontal(line, x)
    val words = document.getJSONArray("words")
    for (index in 0 until words.length()) {
      val word = words.getJSONObject(index)
      if (offset >= word.getInt("start") && offset < word.getInt("end")) {
        onWord(mapOf("index" to word.getInt("index"), "word" to word.getString("text")))
        return true
      }
    }
    return false
  }

  override fun onDetachedFromWindow() {
    breathing?.cancel()
    breathing = null
    super.onDetachedFromWindow()
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    updateMedallionMotion()
  }

  private fun updateMedallionMotion() {
    val enabled = animateMarker && activeMarker >= 0 && isAttachedToWindow
      && (android.os.Build.VERSION.SDK_INT < 26 || ValueAnimator.areAnimatorsEnabled())
    if (enabled && breathing == null) {
      breathing = ValueAnimator.ofFloat(0.2f, 0.74f).apply {
        duration = 1600
        repeatCount = ValueAnimator.INFINITE
        repeatMode = ValueAnimator.REVERSE
        addUpdateListener {
          shimmer = it.animatedValue as Float
          reader.invalidate()
        }
        start()
      }
    } else if (!enabled && breathing != null) {
      breathing?.cancel()
      breathing = null
      shimmer = 0.55f
    }
  }

  private inner class AyahMedallionSpan(val passageIndex: Int, val label: String) : ReplacementSpan() {
    private val bounds = RectF()
    private val outline = Path()
    private val brush = Paint(Paint.ANTI_ALIAS_FLAG)

    private fun width(paint: Paint) = (paint.textSize * if (label.length > 2) 1.08f else 0.91f)
    override fun getSize(paint: Paint, text: CharSequence, start: Int, end: Int, fm: Paint.FontMetricsInt?): Int =
      ceil(width(paint).toDouble()).toInt()

    // Use the existing shaping context and replace only the app-added bracket marker.
    override fun draw(canvas: Canvas, text: CharSequence, start: Int, end: Int, x: Float, top: Int,
      y: Int, bottom: Int, paint: Paint) {
      val size = width(paint)
      val centerX = x + size / 2f
      val centerY = y - paint.textSize * 0.27f
      val radius = size * 0.35f
      val shoulder = radius * 0.415f
      bounds.set(x, top.toFloat(), x + size, bottom.toFloat())
      outline.reset()
      outline.moveTo(centerX - shoulder, centerY - radius)
      outline.lineTo(centerX + shoulder, centerY - radius)
      outline.lineTo(centerX + radius, centerY - shoulder)
      outline.lineTo(centerX + radius, centerY + shoulder)
      outline.lineTo(centerX + shoulder, centerY + radius)
      outline.lineTo(centerX - shoulder, centerY + radius)
      outline.lineTo(centerX - radius, centerY + shoulder)
      outline.lineTo(centerX - radius, centerY - shoulder)
      outline.close()
      brush.set(paint)
      brush.color = markerColor
      brush.isAntiAlias = true
      if (passageIndex == activeMarker) {
        brush.style = Paint.Style.FILL
        brush.alpha = (shimmer * 40f).toInt()
        canvas.drawCircle(centerX, centerY, radius * 1.29f, brush)
      }
      brush.alpha = if (passageIndex == activeMarker) 255 else 216
      brush.style = Paint.Style.STROKE
      brush.strokeWidth = resources.displayMetrics.density * 0.75f
      canvas.drawPath(outline, brush)
      brush.style = Paint.Style.FILL
      brush.textSize = paint.textSize * 0.48f
      brush.textAlign = Paint.Align.CENTER
      canvas.drawText(label, centerX, centerY - (brush.ascent() + brush.descent()) / 2f, brush)
    }

    fun centerX() = bounds.centerX()
    fun hit(x: Float, y: Float): Boolean {
      if (bounds.isEmpty) return false
      val halfTarget = resources.displayMetrics.density * 24f
      return abs(x - centerX()) <= maxOf(halfTarget, bounds.width() / 2f)
        && abs(y - bounds.centerY()) <= maxOf(halfTarget, bounds.height() / 2f)
    }
  }

  fun bindTypeface(file: String) {
    if (file == typefaceAsset) return
    reader.typeface = Typeface.createFromAsset(context.assets, "barakah-quran/$file")
    typefaceAsset = file
    lastFitKey = ""
  }

  fun renderDocument() {
    if (android.os.Build.VERSION.SDK_INT >= 26) {
      reader.justificationMode = if (justify) Layout.JUSTIFICATION_MODE_INTER_WORD else Layout.JUSTIFICATION_MODE_NONE
      reader.breakStrategy = if (justify) Layout.BREAK_STRATEGY_HIGH_QUALITY else Layout.BREAK_STRATEGY_SIMPLE
    }
    reader.gravity = (if (centered) Gravity.CENTER_HORIZONTAL else Gravity.RIGHT) or Gravity.TOP
    val content = SpannableString(document.getString("text"))
    medallions.clear()
    document.optJSONArray("markers")?.let { markers ->
      for (index in 0 until markers.length()) {
        val marker = markers.getJSONObject(index)
        val span = AyahMedallionSpan(marker.getInt("passageIndex"), marker.getString("label"))
        content.setSpan(span, marker.getInt("start"), marker.getInt("end"), Spannable.SPAN_EXCLUSIVE_EXCLUSIVE)
        medallions.add(span)
      }
    }
    updateMedallionMotion()
    val spans = document.getJSONArray("spans")
    for (index in 0 until spans.length()) {
      val span = spans.getJSONObject(index)
      val start = span.getInt("start")
      val end = span.getInt("end")
      if (start >= 0 && end > start && end <= content.length) {
        content.setSpan(ForegroundColorSpan(Color.parseColor(span.getString("color"))), start, end, Spannable.SPAN_EXCLUSIVE_EXCLUSIVE)
      }
    }
    val words = document.getJSONArray("words")
    for (index in 0 until words.length()) {
      val word = words.getJSONObject(index)
      if (word.getInt("index") == focusedWord && wordPressEnabled) {
        content.setSpan(BackgroundColorSpan(highlight), word.getInt("start"), word.getInt("end"), Spannable.SPAN_EXCLUSIVE_EXCLUSIVE)
      }
    }
    reader.setTextColor(ink)
    applyTextMetrics(sizeSp, lineSp)
    reader.text = content
    post { measureReader() }
  }

  override fun onLayout(changed: Boolean, left: Int, top: Int, right: Int, bottom: Int) {
    measureReader()
  }

  private fun applyTextMetrics(size: Float, leading: Float) {
    reader.setTextSize(TypedValue.COMPLEX_UNIT_SP, size)
    val pixels = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, leading, resources.displayMetrics)
    reader.setLineSpacing((pixels - reader.paint.fontSpacing).coerceAtLeast(0f), 1f)
  }

  private fun measureReader() {
    if (width <= 0) return
    val widthSpec = MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY)
    val heightSpec = MeasureSpec.makeMeasureSpec(0, MeasureSpec.UNSPECIFIED)
    if (fitHeightDp > 0f && sizeSp > 0f) {
      val limit = fitHeightDp * resources.displayMetrics.density
      val fitKey = "${document.getString("id")}:$width:$fitHeightDp:$fitLines:$sizeSp:$lineSp:$justify:${resources.configuration.fontScale}"
      val ratio = if (fitLines > 0) lineSp / sizeSp else 1.7f
      if (lastFitKey != fitKey) {
        // At the minimum size the view can still grow into the scroll container.
        val minimum = (if (fitLines > 0) 16f else 18f).coerceAtMost(sizeSp)
        var low = minimum
        var high = sizeSp
        var best = minimum
        repeat(9) {
          val candidate = (low + high) / 2f
          applyTextMetrics(candidate, candidate * ratio)
          reader.measure(widthSpec, heightSpec)
          if (reader.measuredHeight <= limit && (fitLines == 0 || reader.lineCount <= fitLines)) {
            best = candidate
            low = candidate
          } else {
            high = candidate
          }
        }
        lastFitKey = fitKey
        lastFitSize = best
      }
      applyTextMetrics(lastFitSize, lastFitSize * ratio)
    }
    reader.measure(widthSpec, heightSpec)
    reader.layout(0, 0, width, reader.measuredHeight)
    val id = document.getString("id")
    val heightDp = ceil(reader.measuredHeight / resources.displayMetrics.density.toDouble()).toInt()
    if (lastHeight != heightDp || lastDocument != id) {
      lastHeight = heightDp
      lastDocument = id
      post { if (isAttachedToWindow) onContentSize(mapOf("height" to heightDp, "id" to id)) }
    }
  }
}
