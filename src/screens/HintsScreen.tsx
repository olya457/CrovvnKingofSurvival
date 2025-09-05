import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  FlatList,
  Image,
  ImageBackground,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useProfile } from '../context/ProfileContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BG = require('../assets/background.png');
const ICON_MENU = require('../assets/menu.png');
const ICON_PROFILE = require('../assets/profile.png');
const ICON_KEEP = require('../assets/keep.png');

const YELLOW = '#EDAB1F';
const CARD_BG = 'rgba(36,37,42,0.96)';
const FAV_KEY = '@ckos/hints/favs/v1';

type Hint = { id: string; text: string; idx: number };

const RAW_HINTS: string[] = [
  'STOP: Sit, Think, Observe, Plan — calm first, then move.',
  'Water beats food: find flows, collect rain/dew, then treat.',
  'Fire on a platform: dry split-wood core + wind protection.',
  'Three whistles/flashes = universal distress.',
  'Build shelter before dark, not after.',
  'Layering: synthetic/wool next to skin; avoid cotton.',
  'Save battery: airplane mode, brief screen checks.',
  'Keep batteries warm — cold kills charge.',
  'Mark your route clearly and often — easier to return.',
  'Use “handrails”: follow rivers, ridgelines, roads.',
  'Sip regularly; don’t eat unknowns.',
  'Lost? Backtrack to your last known point.',
  'When you stop, add a layer — wind steals heat fast.',
  'Dry fuel near the fire, not in the flames.',
  'Navigate by sun/stars and distant landmarks, not close details.',
  'Keep gear layout consistent — saves time and nerves.',
  'SOS message: coordinates + condition + next move.',
  'Bleeding: direct pressure with clean cloth; don’t remove embedded objects.',
  'Work/rest cadence: short breaks every ~50 min reduce errors.',
  'App tools: flashlight = inspect; SOS strobe = attract search; siren = attention; brightness boost = map/signal.',
];

const BASE: Hint[] = RAW_HINTS.map((t, i) => ({ id: `h${i + 1}`, text: t, idx: i }));

export default function HintsScreen() {
  const nav = useNavigation<any>();
  const { profile } = useProfile();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const k = useMemo(() => Math.min(1, Math.max(0.8, Math.min(width / 390, height / 844))), [width, height]);
  const pad = 16 * k;

  const [favs, setFavs] = useState<Set<string>>(new Set());
  const [viewportH, setViewportH] = useState(1);
  const [contentH, setContentH] = useState(1);
  const [scrollY, setScrollY] = useState(0);

  const avatarSrc = profile.photoUri ? { uri: profile.photoUri } : ICON_PROFILE;

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(FAV_KEY);
        if (raw) setFavs(new Set(JSON.parse(raw)));
      } catch {}
    })();
  }, []);

  const saveFavs = useCallback(async (next: Set<string>) => {
    try {
      await AsyncStorage.setItem(FAV_KEY, JSON.stringify(Array.from(next)));
    } catch {}
  }, []);

  const toggleFav = useCallback(
    (id: string) => {
      setFavs(prev => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        saveFavs(next);
        return next;
      });
    },
    [saveFavs]
  );

  const data = useMemo(() => {
    const favArr: Hint[] = [];
    const restArr: Hint[] = [];
    for (const h of BASE) (favs.has(h.id) ? favArr : restArr).push(h);
    favArr.sort((a, b) => a.idx - b.idx);
    restArr.sort((a, b) => a.idx - b.idx);
    return [...favArr, ...restArr];
  }, [favs]);

  const appear = useRef(new Animated.Value(0)).current;
  const itemAnims = useRef(Object.fromEntries(BASE.map(h => [h.id, new Animated.Value(0)]))).current;

  useEffect(() => {
    appear.setValue(0);
    Animated.timing(appear, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
    for (const h of BASE) itemAnims[h.id].setValue(0);
    const list = data.slice(0, 16).map((h, i) =>
      Animated.timing(itemAnims[h.id], {
        toValue: 1,
        duration: 380,
        delay: i * 28,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      })
    );
    Animated.stagger(20, list).start();
  }, [data, appear, itemAnims]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setScrollY(e.nativeEvent.contentOffset.y);
  };

  const thumbH = Math.max(32, (viewportH * viewportH) / Math.max(viewportH + 1, contentH));
  const maxScroll = Math.max(1, contentH - viewportH);
  const thumbTop = ((viewportH - thumbH) * Math.min(maxScroll, Math.max(0, scrollY))) / maxScroll;

  const topBarStyle = {
    opacity: appear,
    transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] }) }],
  };
  const listStyle = {
    opacity: appear,
    transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
  };

  return (
    <SafeAreaView style={s.root}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <ImageBackground source={BG} style={s.bg} imageStyle={s.bgImg}>
        <View style={{ flex: 1, paddingTop: Platform.OS === 'android' ? 70 : 0 }}>
          <Animated.View style={[s.topRow, { paddingHorizontal: pad, paddingTop: 8 * k }, topBarStyle]}>
            <Pressable onPress={() => nav.navigate('Menu')} style={({ pressed }) => [s.iconBtn, pressed && s.pressed]}>
              <Image source={ICON_MENU} style={s.iconImg} />
            </Pressable>
            <Pressable onPress={() => nav.navigate('Exercises')} style={({ pressed }) => [s.avatarBtn, pressed && s.pressed]}>
              <Image source={avatarSrc} style={s.avatarImg} />
            </Pressable>
          </Animated.View>

          <Animated.View
            style={[s.listWrap, { paddingHorizontal: pad, paddingTop: 12 * k }, listStyle]}
            onLayout={e => setViewportH(e.nativeEvent.layout.height)}
          >
            <FlatList
              data={data}
              keyExtractor={it => it.id}
              showsVerticalScrollIndicator={false}
              onScroll={onScroll}
              scrollEventThrottle={16}
              onContentSizeChange={(_, h) => setContentH(h)}
              ItemSeparatorComponent={() => <View style={{ height: 10 * k }} />}
              contentInsetAdjustmentBehavior="never"
              automaticallyAdjustContentInsets={false}
              bounces={false}
              alwaysBounceVertical={false}
              overScrollMode="never"
              style={{ flex: 1 }}
              contentContainerStyle={{ paddingTop: 0, paddingBottom: 0 }}
              contentInset={{ top: 0, bottom: Platform.OS === 'ios' ? -insets.bottom : 0, left: 0, right: 0 }}
              scrollIndicatorInsets={{ top: 0, bottom: 0, left: 0, right: 0 }}
              ListFooterComponent={<View style={{ height: 0 }} />}
              renderItem={({ item }) => {
                const isFav = favs.has(item.id);
                const v = itemAnims[item.id] || appear;
                const rowStyle = {
                  opacity: v,
                  transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
                };
                return (
                  <Animated.View
                    style={[
                      s.card,
                      rowStyle,
                      {
                        borderRadius: 16 * k,
                        paddingVertical: 12 * k,
                        paddingLeft: 16 * k,
                        paddingRight: 10 * k,
                      },
                    ]}
                  >
                    <Text style={[s.hintText, { fontSize: 14.5 * k }]}>{item.text}</Text>
                    <Pressable
                      onPress={() => toggleFav(item.id)}
                      hitSlop={10}
                      style={({ pressed }) => [
                        { width: Math.max(34 * k, 34), height: Math.max(34 * k, 34), alignItems: 'center', justifyContent: 'center' },
                        pressed && { opacity: 0.85 },
                      ]}
                    >
                      <Image
                        source={ICON_KEEP}
                        style={{
                          width: Math.max(18 * k, 16),
                          height: Math.max(22 * k, 20),
                          resizeMode: 'contain',
                          tintColor: isFav ? YELLOW : '#BDBDBD',
                        }}
                      />
                    </Pressable>
                  </Animated.View>
                );
              }}
            />

            <View pointerEvents="none" style={[s.scrollTrack, { right: 6, height: viewportH }]}>
              <View style={[s.scrollRail, { borderRadius: 999 }]} />
              <View style={[s.scrollThumb, { height: thumbH, top: thumbTop, borderRadius: 999 }]} />
            </View>
          </Animated.View>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  bg: { flex: 1 },
  bgImg: { resizeMode: 'cover' },

  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconImg: { width: 39, height: 39, resizeMode: 'contain' },
  avatarBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: 39, height: 39, resizeMode: 'cover', borderRadius: 19.5 },
  pressed: { opacity: 0.85 },

  listWrap: { flex: 1, position: 'relative' },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: CARD_BG },
  hintText: { flex: 1, color: '#FFFFFF', fontWeight: '700' },

  scrollTrack: { position: 'absolute', top: 0, width: 8, alignItems: 'center', justifyContent: 'flex-start' },
  scrollRail: { position: 'absolute', left: 3, right: 3, top: 4, bottom: 4, backgroundColor: 'rgba(255,255,255,0.18)' },
  scrollThumb: { position: 'absolute', left: 2, right: 2, backgroundColor: YELLOW },
});
