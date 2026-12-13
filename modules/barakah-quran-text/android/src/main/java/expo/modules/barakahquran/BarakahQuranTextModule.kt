package expo.modules.barakahquran

import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.text.Layout
import android.text.Spannable
import android.text.SpannableString
import android.text.style.BackgroundColorSpan
import android.text.style.ForegroundColorSpan
import android.util.TypedValue
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.MotionEvent
import android.view.ViewConfiguration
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
      Events("onContentSize", "onWord")
      Prop("fitHeight") { view: BarakahQuranTextView, value: Double -> view.fitHeightDp = value.toFloat() }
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
  private val reader = TextView(context)
  var document = JSONObject("{\"text\":\"\",\"spans\":[],\"words\":[],\"id\":\"\"}")
  var fitHeightDp = 0f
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
    reader.typeface = Typeface.createFromAsset(context.assets, "barakah-quran/NotoNaskhArabic.ttf")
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
    reader.setOnTouchListener { _, event ->
      if (!wordPressEnabled) return@setOnTouchListener false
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
            val textLayout = reader.layout
            if (textLayout != null) {
              val y = event.y.toInt() - reader.totalPaddingTop
              val x = event.x - reader.totalPaddingLeft
              if (y in 0 until textLayout.height) {
                val line = textLayout.getLineForVertical(y)
                if (x >= textLayout.getLineLeft(line) && x <= textLayout.getLineRight(line)) {
                  val offset = textLayout.getOffsetForHorizontal(line, x)
                  val words = document.getJSONArray("words")
                  for (index in 0 until words.length()) {
                    val word = words.getJSONObject(index)
                    if (offset >= word.getInt("start") && offset < word.getInt("end")) {
                      onWord(mapOf("index" to word.getInt("index"), "word" to word.getString("text")))
                      break
                    }
                  }
                }
              }
            }
          }
          true
        }
        else -> false
      }
    }
  }

  fun renderDocument() {
    if (android.os.Build.VERSION.SDK_INT >= 26) {
      reader.justificationMode = if (justify) Layout.JUSTIFICATION_MODE_INTER_WORD else Layout.JUSTIFICATION_MODE_NONE
      reader.breakStrategy = if (justify) Layout.BREAK_STRATEGY_HIGH_QUALITY else Layout.BREAK_STRATEGY_SIMPLE
    }
    val content = SpannableString(document.getString("text"))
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
    reader.setTextSize(TypedValue.COMPLEX_UNIT_SP, sizeSp)
    reader.setLineSpacing((lineSp * resources.displayMetrics.scaledDensity - reader.paint.fontSpacing).coerceAtLeast(0f), 1f)
    reader.text = content
    post { measureReader() }
  }

  override fun onLayout(changed: Boolean, left: Int, top: Int, right: Int, bottom: Int) {
    measureReader()
  }

  private fun measureReader() {
    if (width <= 0) return
    reader.measure(MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY), MeasureSpec.makeMeasureSpec(0, MeasureSpec.UNSPECIFIED))
    if (fitHeightDp > 0f) {
      val limit = fitHeightDp * resources.displayMetrics.density
      val fitKey = "${document.getString("id")}:$width:$fitHeightDp:$sizeSp:${resources.displayMetrics.scaledDensity}"
      if (lastFitKey != fitKey) {
      var low = 18f
      var high = sizeSp.coerceAtLeast(low)
      var best = low
      repeat(9) {
        val candidate = (low + high) / 2f
        reader.setTextSize(TypedValue.COMPLEX_UNIT_SP, candidate)
        reader.setLineSpacing((candidate * 1.7f * resources.displayMetrics.scaledDensity - reader.paint.fontSpacing).coerceAtLeast(0f), 1f)
        reader.measure(MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY), MeasureSpec.makeMeasureSpec(0, MeasureSpec.UNSPECIFIED))
        if (reader.measuredHeight <= limit) { best = candidate; low = candidate } else high = candidate
      }
      lastFitKey = fitKey
      lastFitSize = best
      }
      reader.setTextSize(TypedValue.COMPLEX_UNIT_SP, lastFitSize)
      reader.setLineSpacing((lastFitSize * 1.7f * resources.displayMetrics.scaledDensity - reader.paint.fontSpacing).coerceAtLeast(0f), 1f)
      reader.measure(MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY), MeasureSpec.makeMeasureSpec(0, MeasureSpec.UNSPECIFIED))
    }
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
