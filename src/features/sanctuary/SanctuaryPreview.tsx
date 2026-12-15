import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, BackHandler, findNodeHandle, Keyboard, Pressable, ScrollView,
  StatusBar, Text, useWindowDimensions, View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { SanctuarySurface } from './SanctuarySurface';
import { EditorialExpandSheet } from './EditorialExpandSheet';
import { HairlineCradle } from './HairlineCradle';
import { InlineSearch } from './InlineSearch';
import { SilkBookmarkRibbon, SilkBookmarkTick } from './SilkBookmarkRibbon';
import { UnifiedBookDock } from './UnifiedBookDock';
import { PreviewAppearance, sanctuaryStroke, typography, useSanctuaryTheme } from './material';
import { sanctuaryHaptic } from './haptics';
import { adhkar } from '@/features/learn/adhkarLibrary';

const tabs = [
  { id: 'home', icon: 'home', label: 'Home' },
  { id: 'quran', icon: 'quran', label: 'Quran' },
  { id: 'listen', icon: 'listen', label: 'Listen' },
  { id: 'dhikr', icon: 'dhikr', label: 'Dhikr' },
  { id: 'more', icon: 'more', label: 'More' },
] as const;

const passages = [
  { entry: adhkar[0]!, title: 'Opening praise' },
  { entry: adhkar[1]!, title: 'Ayat al-Kursi' },
];

type Panel = 'context' | 'source';
type Paper = 'light' | 'dark';

function focusOn(view: React.ComponentRef<typeof View> | null) {
  requestAnimationFrame(() => {
    const handle = findNodeHandle(view);
    if (typeof handle === 'number') AccessibilityInfo.setAccessibilityFocus(handle);
  });
}

function Commentary({ children }: { children: string }) {
  const theme = useSanctuaryTheme();
  // Keep the honorific with the preceding word in the rendered line. The fixture source is immutable.
  const displayText = children.replace(/(\S) +(?=ﷺ)/gu, '$1\u00a0');
  return <Text accessible accessibilityLabel={children} style={[typography.editorial, {
    fontSize: 19, lineHeight: 32, color: theme.ink,
  }]}>{displayText}</Text>;
}

function PreviewAction({ children, onPress, buttonRef }: {
  children: string; onPress: () => void; buttonRef?: React.Ref<React.ComponentRef<typeof View>>;
}) {
  const theme = useSanctuaryTheme();
  return <Pressable ref={buttonRef} accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({
    alignSelf: 'flex-start', justifyContent: 'center', minHeight: 48, minWidth: 48,
    backgroundColor: pressed ? theme.elevated : 'transparent',
  })}>
    <Text style={[typography.ui, { color: theme.action, fontSize: 16, lineHeight: 24 }]}>{children}</Text>
  </Pressable>;
}

function Evidence({ paper, start, changePaper, onExit }: {
  paper: Paper; start?: string; changePaper?: () => void; onExit?: () => void;
}) {
  const [selectedTab, setSelectedTab] = useState<string>('dhikr');
  const [passageIndex, setPassageIndex] = useState<number | null>(
    start === 'reader' || start === 'sheet' ? 0 : null,
  );
  const [panel, setPanel] = useState<Panel | null>(start === 'sheet' ? 'context' : null);
  const [panelOpen, setPanelOpen] = useState(start === 'sheet');
  const [saved, setSaved] = useState<ReadonlySet<number>>(() => new Set());
  const [failNextSave, setFailNextSave] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [query, setQuery] = useState('');
  const [readerHeight, setReaderHeight] = useState(0);
  const [passageHeight, setPassageHeight] = useState(0);
  const indexHeading = useRef<React.ComponentRef<typeof Text>>(null);
  const contextButton = useRef<React.ComponentRef<typeof View>>(null);
  const sourceButton = useRef<React.ComponentRef<typeof View>>(null);
  const theme = useSanctuaryTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const passage = passageIndex === null ? undefined : passages[passageIndex];
  const filtered = passages.filter(({ title, entry }) => (
    `${title} ${entry.translation} ${entry.content}`.toLowerCase().includes(query.trim().toLowerCase())
  ));
  const freeHeight = readerHeight - passageHeight;
  const topGap = passageHeight > 0 && freeHeight >= 32 ? Math.max(16, freeHeight * 0.45) : 16;

  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!passage) return false;
      setPassageIndex(null);
      setSaveError(false);
      focusOn(indexHeading.current);
      return true;
    });
    return () => listener.remove();
  }, [passage]);

  const closePanel = useCallback(() => setPanelOpen(false), []);
  const panelClosed = useCallback(() => {
    focusOn(panel === 'source' ? sourceButton.current : contextButton.current);
  }, [panel]);

  function toggleSave() {
    if (!passage) return;
    if (failNextSave) {
      setFailNextSave(false);
      setSaveError(true);
      return;
    }
    setSaved(current => {
      const next = new Set(current);
      if (next.has(passage.entry.order)) next.delete(passage.entry.order);
      else next.add(passage.entry.order);
      return next;
    });
    setSaveError(false);
    sanctuaryHaptic('selection');
  }

  function openPanel(next: Panel) {
    setPanel(next);
    setPanelOpen(true);
  }

  const isSaved = !!passage && saved.has(passage.entry.order);

  return <SanctuarySurface>
    <StatusBar barStyle={paper === 'light' ? 'dark-content' : 'light-content'} />
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
      <View style={{ flex: 1, display: passage ? 'none' : 'flex' }} importantForAccessibility={passage ? 'no-hide-descendants' : 'auto'}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{
          width: '100%', maxWidth: 640, alignSelf: 'center',
          paddingHorizontal: width < 360 ? 16 : 24, paddingTop: 12, paddingBottom: 16,
        }}>
          {onExit && <PreviewAction onPress={onExit}>← More</PreviewAction>}
          <Text ref={indexHeading} accessible accessibilityRole="header" style={[typography.editorial, {
            color: theme.ink, fontSize: 30, lineHeight: 36,
          }]}>{refsTitle(selectedTab)}</Text>
          <InlineSearch label="Search passages" placeholder="Search passages" value={query} onChangeText={setQuery} />
          <View accessibilityLiveRegion="polite">
            {filtered.length === 0 && <Text style={[typography.ui, {
              color: theme.secondary, fontSize: 14, lineHeight: 20, marginTop: 16,
            }]}>No matching passages</Text>}
          </View>
          {filtered.map((item) => <Pressable key={item.entry.order} accessibilityRole="button"
            accessibilityLabel={item.title} accessibilityState={{ selected: saved.has(item.entry.order) }}
            onPress={() => {
              Keyboard.dismiss();
              setPassageHeight(0);
              setPassageIndex(passages.indexOf(item));
            }} style={({ pressed }) => ({
              minHeight: 64, alignItems: 'center', flexDirection: 'row', gap: 8,
              borderBottomColor: theme.hairline, borderBottomWidth: sanctuaryStroke,
              backgroundColor: pressed ? theme.elevated : 'transparent',
            })}>
            <Text style={[typography.editorial, { color: theme.ink, fontSize: 23, lineHeight: 30, flex: 1 }]}>{item.title}</Text>
            {saved.has(item.entry.order) && <View accessible={false} importantForAccessibility="no-hide-descendants"><SilkBookmarkTick /></View>}
          </Pressable>)}
          {changePaper && <View style={{ marginTop: 16 }}>
            <PreviewAction onPress={changePaper}>{paper === 'light' ? 'Use dark theme' : 'Use light theme'}</PreviewAction>
            <PreviewAction onPress={() => setFailNextSave(value => !value)}>
              {failNextSave ? 'Cancel save failure simulation' : 'Simulate next save failure'}
            </PreviewAction>
          </View>}
        </ScrollView>
        <HairlineCradle refined insets={insets} selected={selectedTab} tabs={tabs.map(tab => ({ ...tab, press: () => {
          if (selectedTab !== tab.id) sanctuaryHaptic('selection');
          setSelectedTab(tab.id);
        } }))} />
      </View>
      {passage && <View style={{ flex: 1 }} importantForAccessibility={panelOpen ? 'no-hide-descendants' : 'auto'}>
        <SilkBookmarkRibbon saved={isSaved} onToggle={toggleSave} />
        <View style={{ paddingLeft: 24, paddingRight: 80, minHeight: 72, justifyContent: 'center' }}>
          <PreviewAction onPress={() => {
            setPassageIndex(null);
            setSaveError(false);
            focusOn(indexHeading.current);
          }}>← Back</PreviewAction>
        </View>
        <ScrollView style={{ flex: 1 }} onLayout={event => setReaderHeight(event.nativeEvent.layout.height)}
          contentContainerStyle={{
            paddingTop: topGap, paddingBottom: 24, width: '100%', maxWidth: 624, alignSelf: 'center',
            paddingHorizontal: width < 400 ? 24 : 32,
          }}>
          <View onLayout={event => setPassageHeight(event.nativeEvent.layout.height)} style={{ gap: 8 }}>
            <Text style={[typography.arabic, { fontSize: 28, lineHeight: 62, color: theme.ink }]}>{passage.entry.content}</Text>
            <Text style={[typography.editorial, { fontSize: 19, lineHeight: 32, color: theme.ink }]}>{passage.entry.translation}</Text>
            <PreviewAction buttonRef={contextButton} onPress={() => openPanel('context')}>Virtue &amp; Context ↗</PreviewAction>
          </View>
        </ScrollView>
        {saveError && <View style={{ marginHorizontal: 24 }}>
          <Text accessibilityLiveRegion="polite" style={[typography.ui, {
            color: theme.error, fontSize: 14, lineHeight: 20,
          }]}>Could not update bookmark.</Text>
          <PreviewAction onPress={toggleSave}>Retry</PreviewAction>
        </View>}
        <UnifiedBookDock controls={[
          { id: 'contents', label: 'Contents', onPress: () => {
            setPassageIndex(null);
            setSaveError(false);
            focusOn(indexHeading.current);
          } },
          { id: 'source', label: 'Source', buttonRef: sourceButton, onPress: () => openPanel('source') },
          { id: 'save', label: isSaved ? 'Saved ✓' : 'Save', actionLabel: isSaved ? 'Remove saved passage' : 'Save passage',
            selected: isSaved, onPress: toggleSave },
        ]} />
        <EditorialExpandSheet open={panelOpen} onClose={closePanel} onClosed={panelClosed}
          title={panel === 'source' ? 'Source attribution' : 'Virtue & Context'}>
          <View style={{ gap: 16 }}>
            <Text accessibilityRole="header" style={[typography.editorial, {
              fontSize: 23, lineHeight: 30, color: theme.ink,
            }]}>{passage.title}</Text>
            {panel === 'context' && <Commentary>{passage.entry.fadl?.trim() || 'Virtue and context are unavailable for this passage.'}</Commentary>}
            <Text accessibilityRole="header" style={[typography.ui, {
              color: theme.action, fontSize: 14, lineHeight: 20,
            }]}>Source</Text>
            <Commentary>{passage.entry.source?.trim() || 'Source attribution is unavailable for this passage.'}</Commentary>
          </View>
        </EditorialExpandSheet>
      </View>}
    </SafeAreaView>
  </SanctuarySurface>;
}

function refsTitle(id: string) {
  return tabs.find(tab => tab.id === id)?.label ?? 'Dhikr';
}

export function SanctuaryPreview({ initialPaper, start, showControls, onExit }: {
  initialPaper: Paper; start?: string; showControls?: boolean; onExit?: () => void;
}) {
  const [paper, setPaper] = useState(initialPaper);
  return <PreviewAppearance.Provider value={paper}>
    <Evidence paper={paper} start={start} onExit={onExit}
      changePaper={showControls ? () => setPaper(value => value === 'light' ? 'dark' : 'light') : undefined} />
  </PreviewAppearance.Provider>;
}
