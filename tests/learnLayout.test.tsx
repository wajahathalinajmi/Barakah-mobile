import React from 'react';
import { Alert } from 'react-native';
import type { Root } from 'test-renderer';
import { mount, act } from './mounted';
import { LearnHub, HadithSection } from '../src/features/learn/LearnHub';
import { AdhkarCard } from '../src/features/learn/DhikrSection';
import { NotesSection } from '../src/features/learn/NotesSection';
import { DuaDetail } from '../src/features/learn/DuaSection';
import { duaLibrary } from '../src/features/learn/library';
import { defaultTrackerState } from '../src/types/tracker';
jest.mock('react-native/Libraries/Components/Pressable/Pressable', () => ({ __esModule: true, default: 'Pressable' }));
jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), navigate: jest.fn() }), useScrollToTop: jest.fn() }));
let mockSession:any;const mockDrafts=new Map<string,any>();
jest.mock('../src/services/noteDrafts',()=>({readNoteDraft:async(owner:string)=>mockDrafts.get(owner)??null,writeNoteDraft:async(owner:string,draft:any)=>{mockDrafts.set(owner,JSON.parse(JSON.stringify(draft)));}}));
let mockCommit:undefined|((change:(draft:any)=>void)=>Promise<void>);
const mockState = defaultTrackerState();
const mockUpdate = jest.fn((update: (draft: typeof mockState) => void) => update(mockState));
jest.mock('../src/components/ui', () => ({ useColors: () => ({ dark: true, panel: '#19221C', background: '#111813', text: '#E4EBE4', muted: '#A5B1A6', line: '#354238', accent: '#C0D0A7', sage: '#274A3B', olive: '#83946D' }) }));
jest.mock('../src/state/AppProvider', () => ({ useApp: () => ({ state: mockState, session:mockSession, updateState: mockUpdate, commitState:mockCommit }) }));
jest.mock('../src/features/learn/LearnAudio', () => ({ LearnAudio: 'LearnAudio' }));
let root: Root;
const nodes = (predicate: (node: { props: Record<string, any> }) => boolean) => root.container.queryAll(predicate, { matchDeepestOnly: true });
async function render(element: React.ReactElement) {
  if (root) await act(async () => root.render(element)); else root = await mount(element);
}
async function press(label: string) {
  const button = nodes(node => node.props.accessibilityLabel === label && !!node.props.onPress)[0];
  expect(button).toBeDefined(); await act(async () => button.props.onPress());
}
async function fill(label: string, value: string) {
  await act(async () => nodes(node => node.props.accessibilityLabel === label && !!node.props.onChangeText)[0].props.onChangeText(value));
}
beforeEach(() => { mockSession=undefined;mockDrafts.clear();mockCommit=undefined;Object.assign(mockState, defaultTrackerState()); jest.clearAllMocks(); });
afterEach(async () => { if (root) await act(async () => root.unmount()); root = undefined as unknown as Root; jest.restoreAllMocks(); });

describe('mounted Learn interaction baseline', () => {
  it('opens all four sections from the hub', async () => {
    const onSelect = jest.fn(); await render(<LearnHub onSelect={onSelect} />);
    const cards = nodes(node => node.props.accessibilityRole === 'button');
    expect(cards.map(node => node.props.accessibilityLabel)).toEqual(['Hadith', 'Dhikr', 'Du’a', 'Notes']);
    for (const label of ['Hadith', 'Dhikr', 'Du’a', 'Notes']) await press(label);
    expect(onSelect.mock.calls.map(call => call[0])).toEqual(['hadith', 'dhikr', 'dua', 'notes']);
  });
  it('presents all three Hadith books as cited source links', async () => {
    await render(<HadithSection />); const links = nodes(node => node.props.accessibilityRole === 'link');
    expect(links).toHaveLength(3); expect(links[0].props.accessibilityLabel).toContain('Sahih al-Bukhari');
  });
  it('keeps counting after the source target', async () => {
    const item = { order: 999, content: 'Synthetic Arabic layout fixture', translation: 'Meaning fixture', count: 1, type: 0 };
    await render(<AdhkarCard item={item} mode="morning" />);
    for (let i = 0; i < 2; i++) {
      await act(async () => nodes(node => node.props.accessibilityLabel?.startsWith('Count recitation') && !!node.props.onPress)[0].props.onPress());
      await render(<AdhkarCard item={item} mode="morning" />);
    }
    expect(nodes(node => node.props.accessibilityLabel?.startsWith('Count recitation'))[0].props.accessibilityLabel).toContain('2 of 1');
  });
  it('expands source context without duplicating transliteration in evidence', async () => {
    const item = { order: 1000, content: 'Synthetic Arabic layout fixture', translation: 'Meaning fixture', transliteration: 'Transliteration fixture', source: 'Cited source', fadl: 'Virtue fixture', hadith_english_text: 'English report fixture' };
    await render(<AdhkarCard item={item} mode="evening" />);
    expect(JSON.stringify(root.container.toJSON())).not.toContain('English report fixture');
    await act(async () => nodes(node => node.props.accessibilityState?.expanded === false && !!node.props.onPress)[0].props.onPress());
    const content = JSON.stringify(root.container.toJSON());
    expect(content).toContain('English report fixture'); expect(content).toContain('Virtue fixture');
    expect(content.match(/Transliteration fixture/g)).toHaveLength(1);
  });
  it('creates a note through typed fields and Save note', async () => {
    await render(<NotesSection onEdit={jest.fn()} />);
    await fill('Note title', 'A test reflection'); await fill('Your reflection', 'A test body'); await press('Save note');
    expect(mockState.learnNotes).toHaveLength(1);
    expect(mockState.learnNotes[0]).toMatchObject({ title: 'A test reflection', body: 'A test body' });
    expect(mockState.learnNotes[0].createdAt).toBeTruthy();
  });
  it('keeps editor text when the existing local tracker rejects a save',async()=>{
    mockCommit=jest.fn(async()=>{throw Error('Synthetic local write failure');});await render(<NotesSection onEdit={jest.fn()}/>);await fill('Note title','Keep this draft');await fill('Your reflection','Not yet saved');await press('Save note');
    expect(nodes(n=>n.props.accessibilityLabel==='Note title')[0].props.value).toBe('Keep this draft');expect(nodes(n=>n.props.accessibilityLabel==='Your reflection')[0].props.value).toBe('Not yet saved');expect(mockState.learnNotes).toHaveLength(0);expect(JSON.stringify(root.container.toJSON())).toContain('Synthetic local write failure');
  });
  it('waits for local acceptance before clearing the note editor',async()=>{
    let accept!:()=>void;mockCommit=change=>new Promise<void>(resolve=>{accept=()=>{change(mockState);resolve();};});await render(<NotesSection onEdit={jest.fn()}/>);await fill('Note title','Pending draft');await fill('Your reflection','Pending body');await act(async()=>{void nodes(n=>n.props.accessibilityLabel==='Save note'&&!!n.props.onPress)[0].props.onPress();});expect(nodes(n=>n.props.accessibilityLabel==='Note title')[0].props.value).toBe('Pending draft');await act(async()=>accept());expect(mockState.learnNotes).toHaveLength(1);expect(nodes(n=>n.props.accessibilityLabel==='Note title')[0].props.value).toBe('');
  });
  it('restores an uncertain creation identity and retries without duplicating the saved note',async()=>{
    mockSession={user:{id:'A'}};mockDrafts.set('A',{version:1,editing:'',creationId:'stable-created-note',title:'Recovered draft',body:'Recovered text'});mockState.learnNotes.push({id:'stable-created-note',title:'Previously saved',body:'Earlier text',date:'2026-01-01',tags:['keep']});mockCommit=async change=>{change(mockState);};await render(<NotesSection onEdit={jest.fn()}/>);await press('Save note');expect(mockState.learnNotes).toHaveLength(1);expect(mockState.learnNotes[0]).toMatchObject({id:'stable-created-note',body:'Recovered text',date:'2026-01-01',tags:['keep']});
  });
  it('flushes and restores the owner draft across a section unmount without showing it to another account',async()=>{
    mockSession={user:{id:'A'}};await render(<NotesSection onEdit={jest.fn()}/>);await fill('Note title','Private A draft');await fill('Your reflection','A unsaved body');await act(async()=>root.unmount());root=undefined as unknown as Root;await render(<NotesSection onEdit={jest.fn()}/>);expect(nodes(n=>n.props.accessibilityLabel==='Your reflection')[0].props.value).toBe('A unsaved body');mockSession={user:{id:'B'}};await render(<NotesSection onEdit={jest.fn()}/>);expect(nodes(n=>n.props.accessibilityLabel==='Your reflection')[0].props.value).toBe('');expect(mockDrafts.get('A').body).toBe('A unsaved body');
  });
  it('edits an existing note without duplication', async () => {
    mockState.learnNotes.push({ id: 'fixture-note', title: 'Original', body: 'Original body', date: '2026-10-20', createdAt: '2026-10-20T10:00:00Z' });
    await render(<NotesSection onEdit={jest.fn()} />); await press('Edit Original');
    await fill('Note title', 'Edited reflection'); await fill('Your reflection', 'Edited body'); await press('Save changes');
    expect(mockState.learnNotes).toHaveLength(1); expect(mockState.learnNotes[0]).toMatchObject({ id: 'fixture-note', title: 'Edited reflection', body: 'Edited body' });
  });
  it('deletes a synthetic note only after confirmation', async () => {
    mockState.learnNotes.push({ id: 'fixture-note', title: 'Fixture', body: 'Fixture body', date: '2026-10-20', createdAt: '2026-10-20T10:00:00Z' });
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await render(<NotesSection onEdit={jest.fn()} />); await press('Delete Fixture');
    expect(mockState.learnNotes).toHaveLength(1);
    await act(async () => alert.mock.calls[0][2]!.find(button => button.text === 'Delete')!.onPress!());
    expect(mockState.learnNotes).toHaveLength(0);
  });
  it('editing a note preserves original day and all linked metadata',async()=>{
    mockState.learnNotes.push({id:'original',title:'Original',body:'Old',date:'2026-01-01',tags:['x'],quran:{verse:'2:127'},future:{keep:true}});
    await render(<NotesSection onEdit={jest.fn()}/>);await press('Edit Original');await fill('Your reflection','Updated');await press('Save changes');
    expect(mockState.learnNotes[0]).toMatchObject({id:'original',date:'2026-01-01',body:'Updated',tags:['x'],quran:{verse:'2:127'},future:{keep:true}});
  });
  it('duplicate-ID notes cannot be edited or deleted through mounted controls',async()=>{
    mockState.learnNotes.push({id:'same',title:'First',body:'One',date:'2026-01-01'},{id:'same',title:'Second',body:'Two',date:'2026-01-01'});
    const before=JSON.stringify(mockState.learnNotes);const alert=jest.spyOn(Alert,'alert').mockImplementation(()=>{});
    await render(<NotesSection onEdit={jest.fn()}/>);await press('Edit First');await press('Delete Second');
    expect(alert).toHaveBeenCalled();expect(mockUpdate).not.toHaveBeenCalled();expect(JSON.stringify(mockState.learnNotes)).toBe(before);
  });
  it('saves and removes a Dua using the stable entry identity', async () => {
    const entry = duaLibrary.entries[0]; await render(<DuaDetail entry={entry} />); await press('Save supplication');
    expect(mockState.savedDuaIds).toContain(`${entry.id}-0`);
    await render(<DuaDetail entry={entry} />); await press('Remove saved supplication');
    expect(mockState.savedDuaIds).not.toContain(`${entry.id}-0`);
  });
});






