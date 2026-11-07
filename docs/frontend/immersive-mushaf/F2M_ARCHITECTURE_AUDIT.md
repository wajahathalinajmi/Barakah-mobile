# F2-M architecture audit — M1

Active source: C:/Users/wasif/Downloads/Barakah-mobile. Expo58.0.14, RN0.88, Hermes, Expo Router; existing custom Expo Android module and react-native-view-shot6.1.1. No dependency installed.

Working reader: app/(tabs)/quran.tsx contains verse FlatList and flowing Mushaf page footer; PanResponder changes page after a horizontal gesture. Source requests use Al Quran Cloud page/edition, source surah/ayah/juz metadata. Accepted1008 saved-ayah and Juz behavior remains unchanged.

QuranText.tsx → readingDocument.ts → BarakahQuranTextModule.kt. One native TextView shapes the entire document using bundled NotoNaskhArabic, RTL gravity and metric-neutral ForegroundColorSpan. Its native draw can be captured through existing view-shot, but snapshot fidelity is not yet proven. Flowed source-page grouping is not fixed printed line layout or a Madani facsimile. Long pages exceed the viewport; cannot silently shrink, crop or invent pagination to fit textures.

Saved progress currently commits after successful Mushaf page loading; prototype imports no tracker/provider or persistence. No live navigation, Home, module registration, native shaping code, B01 or B02 changed. Prototype native class is additive and UNREGISTERED. Existing Expo module config remains unchanged.

Current page size, text size/theme/edition and source identity must invalidate captures. Android exposes no existing deformable native TextView surface; ordinary React Native transforms cannot produce true curvature. View-shot may capture native drawing but requires physical-device comparison. Reduced-motion hook exists in ScrollTools; harness receives its value explicitly.
