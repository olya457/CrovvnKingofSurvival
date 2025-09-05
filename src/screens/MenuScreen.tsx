
import React, { useMemo, useRef } from 'react';
import {
  Animated,
  BackHandler,
  ImageBackground,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

const BG = require('../assets/background.png');

const CARD_BG = 'rgba(36,37,42,0.96)';
const ROW_BG_ACTIVE = 'rgba(255,255,255,0.08)';
const YELLOW = '#EDAB1F';

type MenuItem = { label: string; route?: string };

const ITEMS: MenuItem[] = [
  { label: 'HOME SCREEN', route: 'Home' },
  { label: 'ARTICLES', route: 'Articles' },
  { label: 'HINTS', route: 'Hints' },
  { label: 'QUIZ', route: 'QuizAnswer' },
  { label: 'CLOSE APP' },
];

export default function MenuScreen() {
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const k = useMemo(
    () => Math.min(1, Math.max(0.82, Math.min(width / 390, height / 844))),
    [width, height],
  );

  const [showExit, setShowExit] = React.useState(false);

  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(-10)).current;

  const rowOpac = useRef(ITEMS.map(() => new Animated.Value(0))).current;
  const rowSlide = useRef(ITEMS.map(() => new Animated.Value(-20))).current;

  useFocusEffect(
    React.useCallback(() => {
      fade.setValue(0);
      slide.setValue(-10);
      rowOpac.forEach(v => v.setValue(0));
      rowSlide.forEach(v => v.setValue(-20));

      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 240, useNativeDriver: true }),
        Animated.timing(slide, { toValue: 0, duration: 240, useNativeDriver: true }),
      ]).start();

      const seq = ITEMS.map((_, i) =>
        Animated.parallel([
          Animated.timing(rowOpac[i], { toValue: 1, duration: 320, useNativeDriver: true }),
          Animated.timing(rowSlide[i], { toValue: 0, duration: 320, useNativeDriver: true }),
        ])
      );

      Animated.stagger(70, seq).start();

      return () => {};
    }, [fade, slide, rowOpac, rowSlide])
  );

  const padH = 20 * k;
  const topPadIOS = insets.top + 20 + 20;

  const cardW = Math.min(width - padH * 2, 392 * k);
  const rowH = 96 * k;
  const rowFont = 24 * k;
  const cardPadV = 16 * k;
  const cardRadius = 18;

  const onPressItem = (item: MenuItem) => {
    if (item.route) {
      nav.reset({ index: 0, routes: [{ name: item.route }] });
    } else {
      setShowExit(true);
    }
  };

  const confirmExitYes = () => {
    setShowExit(false);
    if (Platform.OS === 'android') BackHandler.exitApp();
    else nav.reset({ index: 0, routes: [{ name: 'Home' }] });
  };

  return (
    <SafeAreaView style={s.fill}>
      <StatusBar barStyle="light-content" />
      <ImageBackground source={BG} style={s.bg} imageStyle={s.bgImg}>
        <Animated.View
          style={[
            s.centerBase,
            {
              justifyContent: Platform.OS === 'android' ? 'center' : 'flex-start',
              paddingTop: Platform.OS === 'android' ? 0 : topPadIOS,
              opacity: fade,
              transform: [{ translateY: slide }],
            },
          ]}
        >
          <View style={[s.card, { width: cardW, borderRadius: cardRadius, paddingVertical: cardPadV }]}>
            {ITEMS.map((it, i) => (
              <Animated.View
                key={it.label}
                style={{
                  opacity: rowOpac[i],
                  transform: [{ translateY: rowSlide[i] }],
                }}
              >
                <Pressable
                  onPress={() => onPressItem(it)}
                  style={({ pressed }) => [
                    s.row,
                    {
                      height: rowH,
                      backgroundColor: pressed ? ROW_BG_ACTIVE : 'transparent',
                    },
                  ]}
                >
                  <Text style={[s.rowText, { fontSize: rowFont }]}>{it.label}</Text>
                </Pressable>
              </Animated.View>
            ))}
          </View>
        </Animated.View>

        <Modal transparent visible={showExit} onRequestClose={() => setShowExit(false)} animationType="fade">
          <View style={s.modalWrap}>
            <View style={s.modalCard}>
              <Text style={s.modalTitle}>Ready to fold and exit, Survivor?</Text>
              <View style={s.modalBtns}>
                <Pressable onPress={confirmExitYes} style={[s.modalBtn, { backgroundColor: '#BFBFBF' }]}>
                  <Text style={[s.modalBtnText, { color: '#262626' }]}>YES</Text>
                </Pressable>
                <Pressable onPress={() => setShowExit(false)} style={[s.modalBtn, { backgroundColor: YELLOW }]}>
                  <Text style={s.modalBtnText}>NO</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </ImageBackground>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  bg: { flex: 1 },
  bgImg: { resizeMode: 'cover' },

  centerBase: {
    flex: 1,
    alignItems: 'center',
  },

  card: {
    backgroundColor: CARD_BG,
    overflow: 'hidden',
    width: '92%',
  },

  row: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowText: {
    color: '#FFFFFF',
    fontWeight: '900',
    letterSpacing: 0.6,
  },

  modalWrap: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#3D3D44',
    borderRadius: 14,
    padding: 16,
  },
  modalTitle: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 12,
  },
  modalBtns: { flexDirection: 'row', justifyContent: 'space-between' },
  modalBtn: {
    height: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    minWidth: 124,
  },
  modalBtnText: { fontWeight: '900', color: '#000' },
});
