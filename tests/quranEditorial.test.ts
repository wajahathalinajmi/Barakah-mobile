import { loadEditorialTranslations, parseTafsirBlocks } from '../src/services/quranEditorial';

const fetchOriginal = globalThis.fetch;
afterEach(() => { globalThis.fetch = fetchOriginal; });

function reply(rows: unknown) {
  globalThis.fetch = jest.fn(async () => ({
    ok: true,
    json: async () => ({ code: 200, data: rows }),
  } as Response));
}

it('returns attributable comparison text in edition order for the selected ayah', async () => {
  reply([
    { surah: { number: 67 }, numberInSurah: 1, text: 'Fixture Ali text', edition: { identifier: 'en.yusufali' } },
    { surah: { number: 67 }, numberInSurah: 1, text: 'Fixture Pickthall text', edition: { identifier: 'en.pickthall' } },
  ]);
  await expect(loadEditorialTranslations(67, 1, new AbortController().signal)).resolves.toEqual([
    { edition: 'en.pickthall', translator: 'Marmaduke Pickthall', text: 'Fixture Pickthall text' },
    { edition: 'en.yusufali', translator: 'Abdullah Yusuf Ali', text: 'Fixture Ali text' },
  ]);
  await expect(loadEditorialTranslations(67, 2, new AbortController().signal)).rejects.toThrow('different or incomplete ayah');
});

it('keeps the source headings and full commentary in order', () => {
  expect(parseTafsirBlocks('<p>Before.</p><h2>Source &amp; section</h2><p>First<br>line.</p><p>Last paragraph.</p>')).toEqual([
    { kind: 'prose', text: 'Before.' },
    { kind: 'heading', text: 'Source & section' },
    { kind: 'prose', text: 'First\nline.' },
    { kind: 'prose', text: 'Last paragraph.' },
  ]);
});
