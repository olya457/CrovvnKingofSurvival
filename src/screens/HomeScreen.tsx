import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  ImageBackground,
  PermissionsAndroid,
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
import { useNavigation } from '@react-navigation/native';
import Torch from 'react-native-torch';
import Sound from 'react-native-sound';
import SystemSetting from 'react-native-system-setting';
import { useProfile } from '../context/ProfileContext';

const BG = require('../assets/background.png');
const ICON_MENU = require('../assets/menu.png');
const ICON_PROFILE = require('../assets/profile.png');
const GIRL_HOME = require('../assets/home_girl.png');

const TOOL_ICONS = {
  flashlight: {
    idle: require('../assets/flashlight_idle.png'),
    active: require('../assets/flashlight_active.png'),
  },
  sos: {
    idle: require('../assets/sos_idle.png'),
    active: require('../assets/sos_active.png'),
  },
  siren: {
    idle: require('../assets/siren_idle.png'),
    active: require('../assets/siren_active.png'),
  },
  bright: {
    idle: require('../assets/bright_idle.png'),
    active: require('../assets/bright_active.png'),
  },
} as const;

type ToolKey = keyof typeof TOOL_ICONS;
const YELLOW = '#EDAB1F';
const SIREN_FILE = 'siren.mp3';

const QUOTES = [
  'Calm is your first weapon.',
  'Move slow, think fast.',
  'Water → shelter → fire → signal.',
  'Less panic, more chances.',
  'Build shelter before dark.',
  'Dry and warm is half the battle.',
  'Save energy; plan your moves.',
  'Make your signal loud—and repeat it.',
  'Check your gear—check yourself.',
  'Mark your path—keep your bearing.',
  'Drink smart, eat cautiously.',
  'Watch. Listen. Notice details.',
  'One right step now saves a thousand later.',
  'You’re more ready than you think.',
] as const;

const DOT = 200;
const DASH = DOT * 3;
const GAP_SYM = DOT;
const GAP_LET = DOT * 3;
const SOS_PATTERN: Array<{ on: boolean; ms: number }> = [
  { on: true, ms: DOT }, { on: false, ms: GAP_SYM },
  { on: true, ms: DOT }, { on: false, ms: GAP_SYM },
  { on: true, ms: DOT }, { on: false, ms: GAP_LET },
  { on: true, ms: DASH }, { on: false, ms: GAP_SYM },
  { on: true, ms: DASH }, { on: false, ms: GAP_SYM },
  { on: true, ms: DASH }, { on: false, ms: GAP_LET },
  { on: true, ms: DOT }, { on: false, ms: GAP_SYM },
  { on: true, ms: DOT }, { on: false, ms: GAP_SYM },
  { on: true, ms: DOT }, { on: false, ms: DOT * 7 },
];

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { profile } = useProfile();
  const avatarSource = profile.photoUri ? { uri: profile.photoUri } : ICON_PROFILE;

  const k = useMemo(
    () => Math.min(1, Math.max(0.82, Math.min(width / 390, height / 844))),
    [width, height],
  );

  const quote = useMemo(() => {
    const d = new Date();
    const seed = Number(`${d.getFullYear()}${d.getMonth() + 1}${d.getDate()}`);
    return QUOTES[seed % QUOTES.length];
  }, []);

  const [torchOn, setTorchOn] = useState(false);
  const [softLampOn, setSoftLampOn] = useState(false);
  const [sosOn, setSosOn] = useState(false);
  const [sirenOn, setSirenOn] = useState(false);
  const [brightOn, setBrightOn] = useState(false);

  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideX = useRef(new Animated.Value(40)).current;
  useEffect(() => {
    (Sound as any).setCategory?.('Playback');
    Animated.parallel([
      Animated.timing(fadeIn, { toValue: 1, duration: 360, useNativeDriver: true }),
      Animated.timing(slideX, { toValue: 0, duration: 360, useNativeDriver: true }),
    ]).start();
  }, [fadeIn, slideX]);

  const sosOpacity = useRef(new Animated.Value(0)).current;
  const softLampOpacity = useRef(new Animated.Value(0)).current;
  const brightOverlayOpacity = useRef(new Animated.Value(0)).current;

  const overlayValueRef = useRef(0);
  useEffect(() => {
    const id = brightOverlayOpacity.addListener(({ value }) => {
      overlayValueRef.current = value;
    });
    return () => {
      brightOverlayOpacity.removeListener(id);
    };
  }, [brightOverlayOpacity]);

  const sosTimers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const sirenStopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sirenRef = useRef<Sound | null>(null);

  const prevBrightness = useRef<number | null>(null);
  const prevAndroidMode = useRef<number | null>(null); 
  const brightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const padH = 20 * k;
  const androidShift = Platform.OS === 'android' ? 40 : 0;
  const padTop = insets.top + 10 * k + androidShift;
  const bubbleTargetW = 368 * k;
  const bubbleW = Math.min(bubbleTargetW, width - padH * 2);
  const bubbleH = 139 * (bubbleW / (368 * k));
  const charW = bubbleH * 0.62;
  const gridCardW = Math.min(width - padH * 2, 368 * k);
  const tileGap = 16 * k;
  const tileSize = (gridCardW - tileGap) / 2;

  const ensureCameraPerm = async () => {
    if (Platform.OS !== 'android') return true;
    const res = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
    return res === PermissionsAndroid.RESULTS.GRANTED;
  };

  const toggleFlashlight = async () => {
    try {
      if (!torchOn) {
        const ok = await ensureCameraPerm();
        if (!ok) return;
      }
      await Torch.switchState(!torchOn);
      setTorchOn(!torchOn);
      if (softLampOn) setSoftLampOn(false);
    } catch (e) {
      setTorchOn(false);
      setSoftLampOn(v => !v);
      console.warn('Torch not available, fallback to soft lamp:', e);
    }
  };

  useEffect(() => {
    Animated.timing(softLampOpacity, {
      toValue: softLampOn ? 0.9 : 0,
      duration: 120,
      useNativeDriver: true,
    }).start();
  }, [softLampOn, softLampOpacity]);

  const clearSos = () => {
    sosTimers.current.forEach(id => clearTimeout(id));
    sosTimers.current = [];
    Animated.timing(sosOpacity, { toValue: 0, duration: 120, useNativeDriver: true }).start();
  };

  const runSosLoop = () => {
    clearSos();
    let t = 0;
    SOS_PATTERN.forEach(step => {
      const id = setTimeout(() => {
        Animated.timing(sosOpacity, {
          toValue: step.on ? 0.9 : 0,
          duration: 80,
          useNativeDriver: true,
        }).start();
      }, t);
      sosTimers.current.push(id);
      t += step.ms;
    });
    const again = setTimeout(() => { if (sosOn) runSosLoop(); }, t);
    sosTimers.current.push(again);
  };

  const toggleSOS = () => {
    if (sosOn) { setSosOn(false); clearSos(); }
    else { setSosOn(true); runSosLoop(); }
  };

  const startSiren = () => {
    if (!sirenRef.current) {
      sirenRef.current = new Sound(SIREN_FILE, Sound.MAIN_BUNDLE, (error: any) => {
        if (error) {
          console.warn('Siren load failed:', error);
          return;
        }
        try {
          sirenRef.current?.setNumberOfLoops(-1);
          sirenRef.current?.play();
          setSirenOn(true);
          if (sirenStopTimer.current) clearTimeout(sirenStopTimer.current);
          sirenStopTimer.current = setTimeout(stopSiren, 60_000);
        } catch (e) {
          console.warn('Siren play error:', e);
        }
      });
    } else {
      try {
        sirenRef.current.setCurrentTime(0);
        sirenRef.current.play();
        setSirenOn(true);
        if (sirenStopTimer.current) clearTimeout(sirenStopTimer.current);
        sirenStopTimer.current = setTimeout(stopSiren, 60_000);
      } catch (e) {
        console.warn('Siren reuse error:', e);
      }
    }
  };

  const stopSiren = () => {
    sirenRef.current?.stop();
    setSirenOn(false);
    if (sirenStopTimer.current) { clearTimeout(sirenStopTimer.current); sirenStopTimer.current = null; }
  };

  const toggleSiren = () => (sirenOn ? stopSiren() : startSiren());

  const ensureWriteSettings = async () => {
    if (Platform.OS === 'android') {
      const granted = await SystemSetting.isWriteSettingGranted();
      if (!granted) {
        await SystemSetting.grantWriteSetting();
        return await SystemSetting.isWriteSettingGranted();
      }
    }
    return true;
  };

  const setManualBrightnessModeAndroid = async () => {
    if (Platform.OS !== 'android') return;
    try {
      const SS: any = SystemSetting as any;
      const getMode = SS?.getBrightnessMode;
      const setMode = SS?.setBrightnessMode;
      const mode = getMode ? await getMode() : 1; 
      prevAndroidMode.current = mode;
      if (setMode && mode !== 0) await setMode(0);
    } catch (e) {
      console.warn('Switch to manual brightness mode failed', e);
    }
  };

  const restoreAndroidModeIfNeeded = async () => {
    if (Platform.OS !== 'android') return;
    try {
      const SS: any = SystemSetting as any;
      const setMode = SS?.setBrightnessMode;
      if (setMode) {
        const modeToSet = prevAndroidMode.current != null ? prevAndroidMode.current : 1;
        await setMode(modeToSet);
      }
    } catch (e) {
      console.warn('Restore brightness mode failed', e);
    } finally {
      prevAndroidMode.current = null;
    }
  };

  const restoreBrightness = async () => {
    setBrightOn(false);

    Animated.timing(brightOverlayOpacity, {
      toValue: 0,
      duration: 120,
      useNativeDriver: true,
    }).start();

    if (brightTimer.current) {
      clearTimeout(brightTimer.current);
      brightTimer.current = null;
    }

    try {
      const target =
        prevBrightness.current != null && prevBrightness.current >= 0 && prevBrightness.current <= 1
          ? prevBrightness.current
          : 0.5;
      await SystemSetting.setBrightness(target);
    } catch (e) {
      console.warn('Restore brightness level failed', e);
    }

    await restoreAndroidModeIfNeeded();

    prevBrightness.current = null;
  };

  const turnOnBrightness = async () => {
    setBrightOn(true);

    Animated.timing(brightOverlayOpacity, {
      toValue: 0.95,
      duration: 120,
      useNativeDriver: true,
    }).start();

    try {
      const cur = await SystemSetting.getBrightness();
      prevBrightness.current =
        cur != null && cur >= 0 && cur <= 1 ? cur : 0.5;
    } catch {
      prevBrightness.current = 0.5;
    }

    const ok = await ensureWriteSettings();
    if (Platform.OS === 'android' && ok) {
      await setManualBrightnessModeAndroid();
    }

    try {
      if (Platform.OS === 'android' && !ok) {
      
      } else {
        await SystemSetting.setBrightness(1);
      }
    } catch (e) {
      console.warn('System brightness change failed, overlay only', e);
    }

    if (brightTimer.current) clearTimeout(brightTimer.current);
    brightTimer.current = setTimeout(restoreBrightness, 120_000);
  };

  const isTogglingRef = useRef(false);
  const toggleBrightness = async () => {
    if (isTogglingRef.current) return;
    isTogglingRef.current = true;
    try {
      if (brightOn) {
        await restoreBrightness();
      } else {
        await turnOnBrightness();
      }
    } finally {
      isTogglingRef.current = false;
    }
  };

  useEffect(() => {
    return () => {
      if (torchOn) Torch.switchState(false).catch(() => {});
      setSoftLampOn(false);
      clearSos();
      sirenRef.current?.stop(); sirenRef.current?.release();

      if (brightOn || overlayValueRef.current > 0.01) {
        restoreBrightness();
      }
    };
  }, []); 

  const renderTile = (key: ToolKey, onPress: () => void, active: boolean) => (
    <Pressable
      key={key}
      onPress={onPress}
      style={({ pressed }) => [
        s.tile,
        {
          width: tileSize,
          height: tileSize,
          backgroundColor: '#000',
          borderColor: active ? YELLOW : '#5A5A5A',
        },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
      accessibilityRole="switch"
      accessibilityState={{ checked: active }}
    >
      <Image
        source={active ? TOOL_ICONS[key].active : TOOL_ICONS[key].idle}
        style={{ width: '70%', height: '70%', resizeMode: 'contain' }}
      />
    </Pressable>
  );

  return (
    <SafeAreaView style={s.fill}>
      <StatusBar barStyle="light-content" />
      <ImageBackground source={BG} style={s.bg} imageStyle={s.bgImg}>
        <Animated.View style={{ flex: 1, opacity: fadeIn, transform: [{ translateX: slideX }] }}>
          <View style={[s.top, { paddingTop: padTop, paddingHorizontal: padH }]}>
            <Pressable
              onPress={() => navigation.navigate('Menu')}
              style={({ pressed }) => [s.iconBtn, pressed && s.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Open menu"
            >
              <Image source={ICON_MENU} style={s.iconImg} />
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('Exercises')}
              style={({ pressed }) => [s.avatarBtn, pressed && s.pressed]}
              accessibilityRole="button"
              accessibilityLabel={profile.name ? `Open profile of ${profile.name}` : 'Open profile'}
            >
              <Image source={avatarSource} style={s.avatarImg} />
            </Pressable>
          </View>
          <View style={{ height: 20 }} />

          <View style={{ paddingHorizontal: padH, alignItems: 'center' }}>
            <View style={[s.bubble, { width: bubbleW, height: bubbleH }]}>
              <View style={[s.charSlot, { width: charW }]}>
                <Image source={GIRL_HOME} style={s.charImg} />
              </View>
              <Text numberOfLines={3} style={[s.quote, { fontSize: 16 * k, marginLeft: 10 * k, flex: 1 }]}>
                {quote}
              </Text>
            </View>
          </View>

          <View style={{ paddingHorizontal: padH, marginTop: 18 * k, alignItems: 'center' }}>
            <View style={[s.gridCard, { width: gridCardW, padding: 16 * k }]}>
              <View style={s.gridRow}>
                {renderTile('flashlight', toggleFlashlight, torchOn || softLampOn)}
                {renderTile('sos', toggleSOS, sosOn)}
              </View>
              <View style={[s.gridRow, { marginTop: 16 * k }]}>
                {renderTile('siren', () => (sirenOn ? stopSiren() : startSiren()), sirenOn)}
                {renderTile('bright', toggleBrightness, brightOn)}
              </View>
            </View>
          </View>
        </Animated.View>

        <Animated.View pointerEvents="none" style={[s.overlay, { opacity: sosOpacity }]} />
        <Animated.View pointerEvents="none" style={[s.overlay, { opacity: softLampOpacity }]} />
        <Animated.View pointerEvents="none" style={[s.overlay, { opacity: brightOverlayOpacity }]} />
      </ImageBackground>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  bg: { flex: 1 },
  bgImg: { resizeMode: 'cover' },

  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },

  iconBtn: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center', justifyContent: 'center',
  },
  iconImg: { width: 39, height: 39, resizeMode: 'contain' },

  avatarBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: 39, height: 39, resizeMode: 'cover', borderRadius: 19.5 },

  pressed: { opacity: 0.85 },

  bubble: {
    backgroundColor: 'rgba(45,48,56,0.95)',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  charSlot: {
    height: '92%',
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
  },
  charImg: { width: '100%', height: '100%', resizeMode: 'contain' },
  quote: { color: '#fff', fontWeight: '800' },

  gridCard: {
    backgroundColor: 'rgba(0,0,0,0.72)',
    borderRadius: 18,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  tile: {
    borderWidth: 1.5,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  overlay: {
    position: 'absolute', left: 0, right: 0, top: 0, bottom: 0,
    backgroundColor: '#FFFFFF',
  },
});