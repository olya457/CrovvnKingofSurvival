
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
  useWindowDimensions,
  ImageSourcePropType,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { launchImageLibrary, ImageLibraryOptions, Asset } from 'react-native-image-picker';
import { useProfile } from '../context/ProfileContext';

export type OnboardingProps = { onContinue: () => void };
const YELLOW = '#EDAB1F';

type ButtonDef = { label: string; onPress: () => void };
type Slide = {
  key: 'welcome' | 'tools' | 'learn' | 'quiz' | 'nav';
  title: string;
  body: string;
  img: ImageSourcePropType;
  showProfileForm?: boolean;
  buttonLeft?: ButtonDef;
  buttonRight?: ButtonDef;
  buttonCenter?: ButtonDef;
};

function fitContain(boxW: number, boxH: number, imgW: number, imgH: number) {
  const scale = Math.min(boxW / imgW, boxH / imgH);
  return { w: imgW * scale, h: imgH * scale };
}

export default function OnboardingScreen({ onContinue }: OnboardingProps) {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const { profile, ready, saveProfile } = useProfile();

  const k = useMemo(
    () => Math.min(1, Math.max(0.72, Math.min(width / 390, height / 844))),
    [width, height],
  );

  const isShort = height < 720;
  const fontMul = isShort ? 0.92 : 1;
  const padMul  = isShort ? 0.9  : 1;

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    setName(profile.name ?? '');
    setPhotoUri(profile.photoUri ?? null);
  }, [ready, profile]);

  const FIRST_HERO_AREA_H = 420 * k;
  const FIRST_HERO_DOWN   = 90  * k;

  const guide = Image.resolveAssetSource(require('../assets/girl_guide.png'));
  const GUIDE_AR  = (guide?.width ?? 224) / (guide?.height ?? 404);
  const BOX_H_BASE = 404 * k;
  const BOX_W_BASE = BOX_H_BASE * GUIDE_AR;

  const BIG_MULT = 1.25; 
  const SAFE_TOP = Math.max(insets.top, 10) + 6 * k;

  const isFirst = step === 0;
  const isBigLike5 = step === 4 || step === 1 || step === 3;

  let contW = BOX_W_BASE;
  let contH = BOX_H_BASE;
  if (!isFirst && isBigLike5) {
    contW = BOX_W_BASE * BIG_MULT;
    contH = BOX_H_BASE * BIG_MULT;
  }
  const heroAreaH = isFirst ? FIRST_HERO_AREA_H : SAFE_TOP + contH;

  const heroTY = useRef(new Animated.Value(FIRST_HERO_DOWN)).current;
  const appear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    appear.setValue(0);
    Animated.timing(appear, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [step, appear]);

  useEffect(() => {
    const toHero = isFirst ? FIRST_HERO_DOWN : 0;
    Animated.timing(heroTY, {
      toValue: toHero,
      duration: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [isFirst, FIRST_HERO_DOWN, heroTY]);

  const imgOpacity = appear;
  const imgScale   = appear.interpolate({ inputRange: [0, 1], outputRange: [0.985, 1] });
  const contentOpacity = appear;
  const contentTY      = appear.interpolate({ inputRange: [0, 1], outputRange: [12 * k, 0] });

  const cardPad   = 20 * k * padMul;
  const titleSize = 22 * k * fontMul;
  const bodySize  = 15 * k * fontMul;
  const inputH    = 48 * k;
  const avatarSz  = 132 * k;
  const btnH      = 44 * k;
  const gap       = 12 * k;

  const pickPhoto = async () => {
    const options: ImageLibraryOptions = { mediaType: 'photo', selectionLimit: 1, quality: 0.9 };
    const res = await launchImageLibrary(options);
    if (res.didCancel || res.errorCode) return;
    const asset: Asset | undefined = res.assets?.[0];
    if (asset?.uri) setPhotoUri(asset.uri);
  };

  const saveFromWelcome = async () => {
    await saveProfile({ name: name.trim(), photoUri });
    setStep(1);
  };

  const slides: Slide[] = [
    {
      key: 'welcome',
      title: 'Welcome to Crown\nKing of Survival',
      body: 'Set up your profile: add your name and photo.',
      img: require('../assets/girl_welcome.png'),
      showProfileForm: true,
      buttonLeft:  { label: 'SAVE', onPress: saveFromWelcome },   
      buttonRight: { label: 'SKIP', onPress: () => setStep(1) },  
    },
    {
      key: 'tools',
      title: 'Gear Up, One Tap',
      body:
        'Pin up to 6 tools (Flashlight, Compass, SOS, Siren...).\n\n' +
        "Disclaimer: we don’t auto-call emergency services — you stay in control.",
      img: require('../assets/girl_tools.png'),
      buttonCenter: { label: 'GOT IT', onPress: () => setStep(2) },
    },
    {
      key: 'learn',
      title: 'Learn What\nKeeps You Alive',
      body:
        'Fire, water, shelter — short, practical guides to master the basics.\n\n' +
        'Disclaimer: Content is educational and not a substitute for professional training.',
      img: require('../assets/girl_guide.png'),
      buttonCenter: { label: 'GOT IT', onPress: () => setStep(3) },
    },
    {
      key: 'quiz',
      title: 'Prove It Under Pressure',
      body:
        'Quick quizzes that lock in skills. Earn your rank: Courtier • Noble • Prince • King.',
      img: require('../assets/girl_quiz.png'),
      buttonCenter: { label: 'NEXT', onPress: () => setStep(4) },
    },
    {
      key: 'nav',
      title: 'Navigate with Confidence',
      body: 'From map basics to signaling — quick reads that keep you safe.',
      img: require('../assets/girl_map.png'),
      buttonCenter: { label: 'START', onPress: onContinue },
    },
  ];

  const slide = slides[step];

  let imgW = contW, imgH = contH;
  if (!isFirst) {
    const src = Image.resolveAssetSource(slide.img as any);
    const iw = src?.width ?? contW;
    const ih = src?.height ?? contH;
    const fit = fitContain(contW, contH, iw, ih);
    imgW = fit.w;
    imgH = fit.h;
  }

  return (
    <SafeAreaView style={s.fill}>
      <StatusBar barStyle={isDark ? 'light-content' : 'light-content'} />
      <ImageBackground source={require('../assets/background.png')} style={s.bg} imageStyle={s.bgImage}>
        <View style={[s.heroWrap, { height: heroAreaH, paddingTop: isFirst ? 0 : Math.max(insets.top, 10) + 6 * k }]}>
          {isFirst ? (
            <Animated.Image
              source={slide.img}
              style={[{ width: '90%', height: '100%' }, { opacity: imgOpacity, transform: [{ translateY: heroTY }, { scale: imgScale }] }]}
              resizeMode="contain"
            />
          ) : (
            <Animated.View style={{ width: contW, height: contH, alignItems: 'center', justifyContent: 'flex-end', opacity: imgOpacity, transform: [{ scale: imgScale }] }}>
              <Image source={slide.img} style={{ width: imgW, height: imgH }} resizeMode="contain" />
            </Animated.View>
          )}
        </View>

        <Animated.View style={[s.card, { padding: cardPad, opacity: contentOpacity }]}>
          <Animated.Text style={[s.title, { color: YELLOW, fontSize: titleSize, textAlign: 'center', transform: [{ translateY: contentTY }] }]}>
            {slide.title}
          </Animated.Text>

          <Animated.Text style={[s.body, { fontSize: bodySize, textAlign: 'center', transform: [{ translateY: contentTY }] }]}>
            {slide.body}
          </Animated.Text>

          {slide.showProfileForm ? (
            <Animated.View style={{ marginTop: gap, transform: [{ translateY: contentTY }] }}>
              <TextInput
                placeholder="Name"
                placeholderTextColor="#E9D9A6AA"
                value={name}
                onChangeText={setName}
                style={[
                  s.input,
                  {
                    height: inputH,
                    borderRadius: 10 * k,
                    paddingHorizontal: 14 * k,
                    fontSize: 16 * k * fontMul,
                    borderColor: '#F6E1A0',
                    backgroundColor: '#2B1F15',
                    color: '#FFF',
                  },
                ]}
              />
              <View style={{ height: gap }} />
              <Pressable
                onPress={pickPhoto}
                style={[
                  s.avatarBtn,
                  {
                    width: avatarSz,
                    height: avatarSz,
                    borderRadius: avatarSz / 2,
                    backgroundColor: '#2B1F15',
                    borderColor: '#F6E1A0',
                    alignSelf: 'center',
                  },
                ]}
              >
                {photoUri ? (
                  <Image source={{ uri: photoUri }} style={{ width: avatarSz, height: avatarSz, borderRadius: avatarSz / 2 }} resizeMode="cover" />
                ) : (
                  <View style={s.avatarPlaceholder}>
                    <Text style={{ color: '#F6E1A0', fontWeight: '800' }}>＋</Text>
                    <Text style={{ color: '#E9D9A6AA', fontSize: 12 * k * fontMul }}>Add photo</Text>
                  </View>
                )}
              </Pressable>

              <View style={[s.row, { marginTop: 14 * k }]}>
                <Pressable onPress={slides[0].buttonLeft!.onPress} style={({ pressed }) => [s.btn, { height: btnH, backgroundColor: pressed ? '#B1B1B1' : '#C8C8C8', borderRadius: 12 * k, flex: 1 }]}>
                  <Text style={[s.btnText, { color: '#000', fontSize: 15 * k * fontMul }]}>SAVE</Text>
                </Pressable>
                <View style={{ width: 10 * k }} />
                <Pressable onPress={slides[0].buttonRight!.onPress} style={({ pressed }) => [s.btn, { height: btnH, backgroundColor: pressed ? '#d69b0f' : YELLOW, borderRadius: 12 * k, flex: 1 }]}>
                  <Text style={[s.btnText, { color: '#000', fontSize: 15 * k * fontMul }]}>SKIP</Text>
                </Pressable>
              </View>
            </Animated.View>
          ) : null}

          {!slide.showProfileForm && slide.buttonCenter ? (
            <Animated.View style={{ transform: [{ translateY: contentTY }] }}>
              <Pressable
                onPress={slide.buttonCenter.onPress}
                style={({ pressed }) => [s.btn, { height: btnH, backgroundColor: pressed ? '#d69b0f' : YELLOW, borderRadius: 12 * k, alignSelf: 'center', paddingHorizontal: 36 * k, marginTop: 18 * k }]}
              >
                <Text style={[s.btnText, { color: '#000', fontSize: 15 * k * fontMul }]}>{slide.buttonCenter.label}</Text>
              </Pressable>
            </Animated.View>
          ) : null}

          <Animated.View style={[s.progress, { marginTop: 14 * k, transform: [{ translateY: contentTY }] }]}>
            {['welcome','tools','learn','quiz','nav'].map((key, i) => (
              <View key={key} style={[s.dot, { width: i === step ? 28 * k : 8 * k, backgroundColor: i === step ? YELLOW : '#FFFFFF33' }]} />
            ))}
          </Animated.View>
        </Animated.View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  bg: { flex: 1, justifyContent: 'flex-end' },
  bgImage: { resizeMode: 'cover' },
  heroWrap: { width: '100%', alignItems: 'center', justifyContent: 'flex-end' },

  card: {
    width: '100%',
    backgroundColor: 'rgba(18, 10, 4, 0.92)',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },

  title: { fontWeight: '800', lineHeight: 28, textAlign: 'center' },
  body: { color: '#FFFFFFE6', marginTop: 8, textAlign: 'center' },

  input: { borderWidth: 1.2 },
  avatarBtn: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.2 },
  avatarPlaceholder: { alignItems: 'center', justifyContent: 'center' },

  row: { flexDirection: 'row', alignItems: 'center' },
  btn: { alignItems: 'center', justifyContent: 'center' },
  btnText: { fontWeight: '800' },

  progress: { width: '100%', height: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  dot: { height: 6, borderRadius: 4, marginHorizontal: 3 },
});
