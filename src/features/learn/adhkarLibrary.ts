import adhkarSource from '../../../assets/data/morning-evening-adhkar-en.json';
export type Adhkar = { order: number; content: string; translation: string; transliteration?: string; count?: number; count_description?: string; fadl?: string; source?: string; type?: number; audio?: string; hadith_english_text?: string };
export const adhkar = adhkarSource as Adhkar[];
export function routine(mode: 'morning' | 'evening' | 'prophetic', search = '') {
  const query = search.trim().toLocaleLowerCase();
  return adhkar.filter(item => mode !== 'prophetic' && (item.type === 0 || item.type === (mode === 'morning' ? 1 : 2)))
    .filter(item => !query || `${item.content} ${item.translation} ${item.transliteration} ${item.source} ${item.fadl}`.toLocaleLowerCase().includes(query));
}
