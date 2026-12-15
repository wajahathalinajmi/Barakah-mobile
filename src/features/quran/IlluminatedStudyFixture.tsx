import React, { useState } from 'react';
import { IlluminatedStudyReader, StudyAction, type StudyLayer } from './IlluminatedStudyReader';

// Only the CI launcher can mount this fixture. Its fixed content comes from the
// Illuminated Reader and Editorial Expand HTML, including the sample commentary.
const passages = [
  { numberInSurah: 1,
    text: 'تَبَارَكَ ٱلَّذِى بِيَدِهِ ٱلْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَىْءٍ قَدِيرٌ',
    translation: 'Blessed is He in whose hand is dominion, and He is over all things competent.' },
  { numberInSurah: 2,
    text: 'ٱلَّذِى خَلَقَ ٱلْمَوْتَ وَٱلْحَيَوٰةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا ۚ وَهُوَ ٱلْعَزِيزُ ٱلْغَفُورُ',
    translation: 'He who created death and life to test you as to which of you is best in deed — and He is the Exalted in Might, the Forgiving.' },
];
const mushafSample = [
  { numberInSurah: 1, text: 'تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ' },
  { numberInSurah: 2, text: 'الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا ۚ وَهُوَ الْعَزِيزُ الْغَفُورُ' },
  { numberInSurah: 3, text: 'الَّذِي خَلَقَ سَبْعَ سَمَاوَاتٍ طِبَاقًا ۖ مَّا تَرَىٰ فِي خَلْقِ الرَّحْمَٰنِ مِن تَفَاوُتٍ ۖ فَارْجِعِ الْبَصَرَ هَلْ تَرَىٰ مِن فُطُورٍ' },
  { numberInSurah: 4, text: 'ثُمَّ ارْجِعِ الْبَصَرَ كَرَّتَيْنِ يَنقَلِبْ إِلَيْكَ الْبَصَرُ خَاسِئًا وَهُوَ حَسِيرٌ' },
  { numberInSurah: 5, text: 'وَلَقَدْ زَيَّنَّا السَّمَاءَ الدُّنْيَا بِمَصَابِيحَ وَجَعَلْنَاهَا رُجُومًا لِّلشَّيَاطِينِ ۖ وَأَعْتَدْنَا لَهُمْ عَذَابَ السَّعِيرِ' },
  { numberInSurah: 6, text: 'وَلِلَّذِينَ كَفَرُوا بِرَبِّهِمْ عَذَابُ جَهَنَّمَ ۖ وَبِئْسَ الْمَصِيرُ' },
  { numberInSurah: 7, text: 'إِذَا أُلْقُوا فِيهَا سَمِعُوا لَهَا شَهِيقًا وَهِيَ تَفُورُ' },
  { numberInSurah: 8, text: 'تَكَادُ تَمَيَّزُ مِنَ الْغَيْظِ ۖ كُلَّمَا أُلْقِيَ فِيهَا فَوْجٌ سَأَلَهُمْ خَزَنَتُهَا أَلَمْ يَأْتِكُمْ نَذِيرٌ' },
  { numberInSurah: 9, text: 'قَالُوا بَلَىٰ قَدْ جَاءَنَا نَذِيرٌ فَكَذَّبْنَا وَقُلْنَا مَا نَزَّلَ اللَّهُ مِن شَيْءٍ إِنْ أَنتُمْ إِلَّا فِي ضَلَالٍ كَبِيرٍ' },
  { numberInSurah: 10, text: 'وَقَالُوا لَوْ كُنَّا نَسْمَعُ أَوْ نَعْقِلُ مَا كُنَّا فِي أَصْحَابِ السَّعِيرِ' },
  { numberInSurah: 11, text: 'فَاعْتَرَفُوا بِذَنبِهِمْ فَسُحْقًا لِّأَصْحَابِ السَّعِيرِ' },
  { numberInSurah: 12, text: 'إِنَّ الَّذِينَ يَخْشَوْنَ رَبَّهُم بِالْغَيْبِ لَهُم مَّغْفِرَةٌ وَأَجْرٌ كَبِيرٌ' },
].map(ayah => ({ ...ayah, surah: { number: 67, name: 'الْمُلْك' } }));
const commentary = 'Allah glorifies Himself and declares that absolute sovereignty over the heavens, the earth, and all creation rests solely in His Hand.';

const comparisons = [
  { edition: 'en.pickthall', translator: 'Marmaduke Pickthall',
    text: 'Blessed is He in Whose hand is the Sovereignty, and, He is Able to do all things.' },
  { edition: 'en.yusufali', translator: 'Abdullah Yusuf Ali',
    text: 'Blessed be He in Whose hands is Dominion; and He over all things hath Power;' },
];

export function IlluminatedStudyFixture({ onBack }: { onBack: () => void }) {
  const [index, setIndex] = useState(0);
  const [saved, setSaved] = useState(false);
  const [page, setPage] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(0);
  const [layer, setLayer] = useState<StudyLayer>('translation');
  const [word, setWord] = useState<{ index: number; word: string }>();
  return <IlluminatedStudyReader surahId={67} surahName="Al-Mulk" surahArabic="الْمُلْك" ayahCount={30} ayah={passages[index]}
    page={page ? { number: 562 + step, ayahs: mushafSample, activeIndex: index } : undefined}
    audio={{ playing, progress: playing ? .36 : 0, reciter: 'Mishary Rashid Alafasy',
      activeKey: playing ? `67:${passages[index].numberInSurah}` : undefined,
      onToggle: () => setPlaying(value => !value) }}
    loading={false} error="" warning="" textScale={1} tajweed={false} saved={index === 0 && saved}
    layer={layer} onLayer={setLayer} word={word} onWord={(index, word) => setWord({ index, word })}
    comparisons={index === 0 ? comparisons : []}
    tafsir={{ text: index === 0 ? commentary : '', blocks: index === 0 ? [
      { kind: 'heading', text: 'Allah’s Sovereignty' }, { kind: 'prose', text: commentary },
    ] : undefined, error: index === 0 ? '' : 'No commentary in this fixture.',
      loading: false, onRetry: () => {} }}
    onBack={onBack} onBookmark={() => setSaved(value => !value)} onRetry={() => {}}
    onPrevious={page ? (step ? () => setStep(0) : undefined) :
      index > 0 ? () => { setWord(undefined); setIndex(index - 1); } : undefined}
    onNext={page ? (!step ? () => setStep(1) : undefined) :
      index + 1 < passages.length ? () => { setWord(undefined); setIndex(index + 1); } : undefined}
    modeOptions={close => <StudyAction label={page ? 'Illuminated Study' : 'Pure Mushaf'}
      onPress={() => { setPage(value => !value); setPlaying(false); setIndex(0); close(); }} />}
    jumpOptions={() => null} settings={<StudyAction label="Fixture audio controls" onPress={() => setPlaying(value => !value)} />} />;
}
