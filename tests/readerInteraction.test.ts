import {readerSwipeCommits} from '../src/features/quran/immersive/readerInteraction';
test('short intentional horizontal swipe commits without half-page drag',()=>{expect(readerSwipeCommits(12,0,0)).toBe(true);expect(readerSwipeCommits(7,0,250)).toBe(true);});
test('tap jitter and vertical motion do not advance Quran',()=>{expect(readerSwipeCommits(3,0,900)).toBe(false);expect(readerSwipeCommits(12,30,800)).toBe(false);expect(readerSwipeCommits(-30,0,1000)).toBe(false);expect(readerSwipeCommits(NaN,0,1000)).toBe(false);});
