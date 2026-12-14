import React, { useState } from 'react';
import { IlluminatedStudyReader, type StudyLayer } from './IlluminatedStudyReader';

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
const commentary = 'Allah glorifies Himself and declares that absolute sovereignty over the heavens, the earth, and all creation rests solely in His Hand.';

export function IlluminatedStudyFixture({ onBack }: { onBack: () => void }) {
  const [index, setIndex] = useState(0);
  const [saved, setSaved] = useState(false);
  const [layer, setLayer] = useState<StudyLayer>('translation');
  const [word, setWord] = useState<{ index: number; word: string }>();
  return <IlluminatedStudyReader surahId={67} surahName="Al-Mulk" ayahCount={30} ayah={passages[index]}
    loading={false} error="" warning="" textScale={1} tajweed={false} saved={index === 0 && saved}
    layer={layer} onLayer={setLayer} word={word} onWord={(index, word) => setWord({ index, word })}
    tafsir={{ text: index === 0 ? commentary : '', error: index === 0 ? '' : 'No commentary in this fixture.',
      loading: false, onRetry: () => {} }}
    onBack={onBack} onBookmark={() => setSaved(value => !value)} onRetry={() => {}}
    onPrevious={index > 0 ? () => { setWord(undefined); setIndex(index - 1); } : undefined}
    onNext={index + 1 < passages.length ? () => { setWord(undefined); setIndex(index + 1); } : undefined}
    modeOptions={() => null} jumpOptions={() => null} settings={null} />;
}
