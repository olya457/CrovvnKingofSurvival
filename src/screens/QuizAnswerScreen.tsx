import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  Animated,
  Easing,
  Image,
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
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useProfile } from '../context/ProfileContext';

const BG = require('../assets/background.png');
const ICON_MENU = require('../assets/menu.png');
const ICON_PROFILE = require('../assets/profile.png');
const GIRL = require('../assets/girl_quiz.png');

const IMG = {
  fire_wet: require('../assets/fire_wet.png'),
  water_safe: require('../assets/water_safe.png'),
  fast_shelter: require('../assets/fast_shelter.png'),
  nav_no_compass: require('../assets/nav_no_compass.png'),
  signaling: require('../assets/signaling.png'),
  first_aid: require('../assets/first_aid.png'),
  clothing_heat: require('../assets/clothing_heat.png'),
  food_smart: require('../assets/food_smart.png'),
};

const CROWNS = {
  courtier: require('../assets/crown_courtier.png'),
  noble: require('../assets/crown_noble.png'),
  prince: require('../assets/crown_prince.png'),
  king: require('../assets/crown_king.png'),
};

const YELLOW = '#EDAB1F';
const GREEN = '#2ECC71';
const RED = '#E74C3C';
const CARD_BG = 'rgba(36,37,42,0.96)';

type Option = { key: 'A' | 'B' | 'C'; text: string; correct?: boolean };
type Q = { id: string; title: string; image: any; question: string; options: Option[] };

const QUESTIONS: Q[] = [
  {
    id: 'fire_wet',
    title: 'Fire in Wet Conditions',
    image: IMG.fire_wet,
    question: "Where’s the most reliable dry tinder in rain?",
    options: [
      { key: 'A', text: 'Outer bark from ground twigs' },
      { key: 'B', text: 'Split damp sticks to expose the dry core', correct: true },
      { key: 'C', text: 'Leaf litter under trees' },
    ],
  },
  {
    id: 'water_safe',
    title: 'Water: Finding & Making It Safe',
    image: IMG.water_safe,
    question: 'Safest default treatment in the field?',
    options: [
      { key: 'A', text: 'Bring to a rolling boil (≥1 min)', correct: true },
      { key: 'B', text: 'Drink if the water looks clear' },
      { key: 'C', text: 'Add a handful of salt' },
    ],
  },
  {
    id: 'fast_shelter',
    title: 'Fast Shelter: Field or Forest',
    image: IMG.fast_shelter,
    question: 'Best site choice for a quick shelter?',
    options: [
      { key: 'A', text: 'Under dead overhanging branches' },
      { key: 'B', text: 'Above flood lines with wind cover', correct: true },
      { key: 'C', text: 'In a dry riverbed' },
    ],
  },
  {
    id: 'nav_no_compass',
    title: 'Navigation Without a Compass',
    image: IMG.nav_no_compass,
    question: 'In the Northern Hemisphere, the sun arcs mainly through the…',
    options: [
      { key: 'A', text: 'South', correct: true },
      { key: 'B', text: 'North' },
      { key: 'C', text: 'East' },
    ],
  },
  {
    id: 'signaling',
    title: 'Signaling for Rescue',
    image: IMG.signaling,
    question: 'Universal distress pattern is…',
    options: [
      { key: 'A', text: 'Two of anything' },
      { key: 'B', text: 'Three of anything', correct: true },
      { key: 'C', text: 'Five of anything' },
    ],
  },
  {
    id: 'first_aid',
    title: 'First Aid Basics: Bleeding & Burns',
    image: IMG.first_aid,
    question: 'First action for a bleeding wound?',
    options: [
      { key: 'A', text: 'Apply firm direct pressure', correct: true },
      { key: 'B', text: 'Pack with ice/snow' },
      { key: 'C', text: 'Remove embedded objects' },
    ],
  },
  {
    id: 'clothing_heat',
    title: 'Clothing & Heat Management',
    image: IMG.clothing_heat,
    question: 'Best next-to-skin base layer?',
    options: [
      { key: 'A', text: 'Cotton T-shirt' },
      { key: 'B', text: 'Wicking synthetic or wool', correct: true },
      { key: 'C', text: 'Heavy down jacket' },
    ],
  },
  {
    id: 'food_smart',
    title: 'Food: Caution First, Energy Smart',
    image: IMG.food_smart,
    question: 'Faced with unknown wild plants…',
    options: [
      { key: 'A', text: 'Nibble a little to “test” safety' },
      { key: 'B', text: 'Avoid eating unknowns', correct: true },
      { key: 'C', text: 'Rub on skin first to check' },
    ],
  },
];

const RESULT_TEXT: Record<'Courtier' | 'Noble' | 'Prince' | 'King', string> = {
  Courtier:
    "You’ve started your training. Revisit the essentials—Fire, Water, Shelter, Signal—and try again soon. Calm beats guesswork; practice makes progress.",
  Noble:
    'Solid base. Patch the gaps (water treatment, signaling, navigation) and retake with focus. Prince is one clean run away.',
  Prince:
    'Strong command. Review the few weak spots, then go for a flawless round. Your crown is within reach.',
  King:
    'Flawless performance. Crown secured. Keep skills sharp: refresh an article, drill a guide, and lead by example.',
};

export default function QuizAnswerScreen() {
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { profile } = useProfile();
  const { width, height } = useWindowDimensions();

  const k = useMemo(() => Math.min(1, Math.max(0.8, Math.min(width / 390, height / 844))), [width, height]);
  const isShort = height < 720;

  const pad = 16 * k;
  const topShift = insets.top + (Platform.OS === 'android' ? 22 : 8);
  const cardW = Math.min(350 * k, width - pad * 2);
  const introCardH = Math.min(459 * k, height * 0.64);
  const resultCardH = Math.min(450 * k, height * 0.62);
  const contentShift = Platform.OS === 'android' ? 20 * k : 0;

  const [stage, setStage] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<'A' | 'B' | 'C' | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const appear = useRef(new Animated.Value(0)).current;
  const runAppear = useCallback(() => {
    appear.stopAnimation();
    appear.setValue(0);
    Animated.timing(appear, {
      toValue: 1,
      duration: 360,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [appear]);

  useEffect(runAppear, [stage, idx, runAppear]);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    []
  );

  const current = QUESTIONS[idx];
  const avatarSource = profile.photoUri ? { uri: profile.photoUri } : ICON_PROFILE;

  const onStart = () => {
    setStage('quiz');
    setIdx(0);
    setScore(0);
    setPicked(null);
  };

  const onPick = (key: 'A' | 'B' | 'C') => {
    if (picked) return;
    setPicked(key);
    const correct = current.options.find(o => o.correct)?.key;
    if (key === correct) setScore(s => s + 1);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (idx + 1 < QUESTIONS.length) {
        setIdx(i => i + 1);
        setPicked(null);
      } else {
        setStage('result');
      }
    }, 2000);
  };

  const exitOrConfirm = () => {
    if (stage === 'quiz') setConfirmExit(true);
    else nav.navigate('Menu');
  };

  const restart = () => {
    setStage('intro');
    setIdx(0);
    setScore(0);
    setPicked(null);
  };

  const rank: 'Courtier' | 'Noble' | 'Prince' | 'King' =
    score === 8 ? 'King' : score >= 6 ? 'Prince' : score >= 4 ? 'Noble' : 'Courtier';

  const crownImg =
    score === 8 ? CROWNS.king : score >= 6 ? CROWNS.prince : score >= 4 ? CROWNS.noble : CROWNS.courtier;

  const slideX = appear.interpolate({ inputRange: [0, 1], outputRange: [40, 0] });
  const fade = appear;

  const renderTopBar = () => (
    <View style={[s.topRow, { paddingHorizontal: pad, paddingTop: topShift, transform: [{ translateY: Platform.OS === 'android' ? 6 : 0 }] }]}>
      <Pressable onPress={exitOrConfirm} style={({ pressed }) => [s.iconBtn, pressed && s.pressed]}>
        <Image source={ICON_MENU} style={s.iconImg} />
      </Pressable>
      <Pressable onPress={() => nav.navigate('Exercises')} style={({ pressed }) => [s.avatarBtn, pressed && s.pressed]}>
        <Image source={avatarSource} style={s.avatarImg} />
      </Pressable>
    </View>
  );

  const renderIntro = () => (
    <Animated.View style={[s.centerWrap, { paddingHorizontal: pad, paddingTop: (Platform.OS === 'android' ? 14 : 8) * k + contentShift, opacity: fade, transform: [{ translateX: slideX }] }]}>
      <View style={[s.card, { width: cardW, height: introCardH, borderRadius: 16 * k, padding: 16 * k, alignItems: 'center' }]}>
        <Text style={[s.introTitle, { fontSize: 20 * k, textAlign: 'center' }]}>Ready to Survive?</Text>
        <Text style={[s.introText, { textAlign: 'center', marginTop: 10 * k, lineHeight: 20 * k }]}>
          Check your readiness to survive in the wild.{'\n'}
          8 questions, 3 choices — only one is correct.{'\n'}
          Tap an answer to instantly confirm.{'\n\n'}
          After a brief pause, you automatically move to the next question.{'\n\n'}
          +1 point per correct answer; your score ranks your status:{'\n'}
          Courtier (0–3), Noble (4–5), Prince (6–7), King (8).{'\n\n'}
          Training only; not a substitute for professional instruction.
        </Text>

        <Pressable onPress={onStart} style={({ pressed }) => [s.primaryBtn, pressed && { opacity: 0.92 }, { marginTop: 16 * k, height: 44 * k, paddingHorizontal: 28 * k }]}>
          <Text style={s.primaryBtnText}>START</Text>
        </Pressable>
      </View>

      <Image
        source={GIRL}
        style={{
          width: 240 * k,
          height: 320 * k,
          resizeMode: 'contain',
          marginTop: 10 * k,
          marginLeft: 20,
          transform: [{ scale: 1.1 }],
        }}
      />
    </Animated.View>
  );

  const renderQuestion = () => {
    const correctKey = current.options.find(o => o.correct)?.key;
    return (
      <Animated.View style={[s.centerWrap, { paddingHorizontal: pad, paddingTop: (Platform.OS === 'android' ? 20 : 12) * k + contentShift, opacity: fade, transform: [{ translateX: slideX }] }]}>
        <View style={[s.card, { width: cardW, borderRadius: 16 * k, padding: 16 * k, alignItems: 'center' }]}>
          <Image source={current.image} style={{ width: 160 * k, height: 160 * k, borderRadius: 12 * k, resizeMode: 'cover', marginBottom: 12 * k }} />
          <Text style={[s.qTitle, { fontSize: 22 * k, textAlign: 'center' }]}>{current.question}</Text>

          <View style={{ marginTop: 12 * k, width: '100%', alignItems: 'center', gap: 12 * k }}>
            {current.options.map(o => {
              let bg = YELLOW;
              let txt = '#1B1B1B';
              if (picked) {
                if (o.key === correctKey) { bg = GREEN; txt = '#0E1A0E'; }
                if (o.key === picked && picked !== correctKey) { bg = RED; txt = '#1B0E0E'; }
                if (o.key !== picked && o.key !== correctKey) { bg = '#4A4A4A'; txt = '#EDEDED'; }
              }
              return (
                <Pressable
                  key={o.key}
                  onPress={() => onPick(o.key)}
                  disabled={!!picked}
                  style={({ pressed }) => [
                    s.option,
                    { width: 211 * k, height: 82 * k, backgroundColor: bg },
                    pressed && !picked && { opacity: 0.92 },
                  ]}
                >
                  <Text style={s.optionKey}>{o.key}</Text>
                  <Text style={[s.optionText, { color: txt }]} numberOfLines={3}>
                    {o.text}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[s.progress, { marginTop: 12 * k }]}>{idx + 1}/{QUESTIONS.length}</Text>
        </View>
      </Animated.View>
    );
  };

  const renderResult = () => (
    <Animated.View style={[s.centerWrap, { paddingHorizontal: pad, paddingTop: isShort ? 6 * k : 10 * k + contentShift, opacity: fade, transform: [{ translateX: slideX }] }]}>
      <View style={[s.card, { width: cardW, height: resultCardH, borderRadius: 16 * k, padding: 16 * k, alignItems: 'center' }]}>
        <Text style={[s.resultHeader, { textAlign: 'center' }]}>Congrats on completing the{'\n'}quiz!</Text>
        <Text style={[s.resultText, { textAlign: 'center', marginTop: 10 * k, lineHeight: 20 * k }]}>{RESULT_TEXT[rank]}</Text>

        <Image source={crownImg} style={{ width: 150 * k, height: 150 * k, resizeMode: 'contain', marginTop: 10 * k }} />
        <Text style={[s.rankLabel, { marginTop: 6 * k }]}>{rank}</Text>

        <Pressable onPress={restart} style={({ pressed }) => [s.primaryBtn, pressed && { opacity: 0.92 }, { marginTop: 12 * k, height: 44 * k, paddingHorizontal: 28 * k }]}>
          <Text style={s.primaryBtnText}>RESTART</Text>
        </Pressable>
      </View>
      <Image
        source={GIRL}
        style={{
          position: 'absolute',
          bottom: 0,
          alignSelf: 'center',
          width: 240 * k,
          height: 320 * k,
          resizeMode: 'contain',
          right: (-50 * k) + 50,
        }}
      />
    </Animated.View>
  );

  return (
    <View style={s.root}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <ImageBackground source={BG} style={s.bg} imageStyle={s.bgImg} />

      <SafeAreaView style={s.overlay} pointerEvents="box-none">
        {renderTopBar()}
        {stage === 'intro' && renderIntro()}
        {stage === 'quiz' && renderQuestion()}
        {stage === 'result' && renderResult()}
      </SafeAreaView>

      <Modal transparent visible={confirmExit} onRequestClose={() => setConfirmExit(false)} animationType="fade">
        <View style={s.modalWrap}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Are you really want to interrupt the quiz?</Text>
            <Text style={s.modalSub}>You’ll lose your progress.</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }}>
              <Pressable onPress={() => { setConfirmExit(false); nav.navigate('Menu'); }} style={[s.modalBtn, { backgroundColor: '#BFBFBF' }]}>
                <Text style={[s.modalBtnText, { color: '#262626' }]}>YES</Text>
              </Pressable>
              <Pressable onPress={() => setConfirmExit(false)} style={[s.modalBtn, { backgroundColor: YELLOW }]}>
                <Text style={s.modalBtnText}>NO</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },

  bg: { ...StyleSheet.absoluteFillObject },
  bgImg: { resizeMode: 'cover' },

  overlay: { flex: 1, backgroundColor: 'transparent' },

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

  centerWrap: { flex: 1, alignItems: 'center' },

  card: { backgroundColor: CARD_BG },

  introTitle: { color: '#fff', fontWeight: '900' },
  introText: { color: '#EAEAEA' },

  qTitle: { color: '#fff', fontWeight: '900' },

  option: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionKey: { fontWeight: '900', color: '#1B1B1B', marginBottom: 6 },
  optionText: { fontWeight: '900', textAlign: 'center' },

  progress: { color: '#CFCFCF', fontWeight: '700', textAlign: 'center' },

  primaryBtn: { borderRadius: 12, backgroundColor: YELLOW, alignItems: 'center', justifyContent: 'center' },
  primaryBtnText: { color: '#1B1B1B', fontWeight: '900' },

  resultHeader: { color: YELLOW, fontWeight: '900', fontSize: 18 },
  resultText: { color: '#EAEAEA' },
  rankLabel: { color: '#fff', fontWeight: '900', fontSize: 18 },

  modalWrap: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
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
  modalTitle: { color: '#fff', fontWeight: '900', fontSize: 16 },
  modalSub: { color: '#E4E4E4', marginTop: 6 },
  modalBtn: {
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    minWidth: 120,
  },
  modalBtnText: { color: '#000', fontWeight: '900' },
});
