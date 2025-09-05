import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  Modal,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { launchImageLibrary, ImageLibraryOptions, Asset } from 'react-native-image-picker';
import { useNavigation } from '@react-navigation/native';
import SystemSetting from 'react-native-system-setting';
import { useProfile } from '../context/ProfileContext';

const BG = require('../assets/background.png');
const ICON_USER_SMALL = require('../assets/profile.png');

const CROWNS = {
  courtier: require('../assets/crown_courtier.png'),
  noble: require('../assets/crown_noble.png'),
  prince: require('../assets/crown_prince.png'),
  king: require('../assets/crown_king.png'),
};

const YELLOW = '#EDAB1F';
const CARD_BG = 'rgba(36,37,42,0.96)';

const K_VIBRO = '@ckos/settings/vibration';
const K_MUSIC = '@ckos/settings/music';
const K_PUSH  = '@ckos/settings/notifications';

export default function ExercisesScreen() {
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { profile, ready, saveProfile } = useProfile();

  const k = useMemo(
    () => Math.min(1, Math.max(0.82, Math.min(width / 390, height / 844))),
    [width, height],
  );
  const isShort = height < 720;
  const fontMul = isShort ? 0.94 : 1;
  const padMul  = isShort ? 0.94 : 1;

  const [name, setName] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const [vibration, setVibration] = useState(true);
  const [music, setMusic] = useState(false);
  const [notifications, setNotifications] = useState(true);

  const [confirmClose, setConfirmClose] = useState(false);
  const initialRef = useRef({ name: '', photoUri: null as string | null, vibration: true, music: false, notifications: true });

  const [justSaved, setJustSaved] = useState(false);
  const toastY = useRef(new Animated.Value(24)).current;
  const toastOp = useRef(new Animated.Value(0)).current;

  const appear = useRef(new Animated.Value(0)).current;
  const prevVolumeRef = useRef<number | null>(null);

  const SS: any = SystemSetting;

  const getSystemVolume = async (): Promise<number> => {
    try { if (SS?.getVolume) return await SS.getVolume(); } catch {}
    return 1;
  };

  const setSystemVolume = async (v: number) => {
    try { if (SS?.setVolume) await SS.setVolume(v); } catch {}
  };

  useEffect(() => {
    Animated.timing(appear, {
      toValue: 1,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [appear]);
  const slideX = appear.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });
  const fade   = appear;

  useEffect(() => {
    if (!ready) return;
    (async () => {
      const [v, m, n] = await AsyncStorage.multiGet([K_VIBRO, K_MUSIC, K_PUSH]);
      const vib = v?.[1] === null ? true  : v?.[1] === '1';
      const mus = m?.[1] === null ? false : m?.[1] === '1';
      const not = n?.[1] === null ? true  : n?.[1] === '1';

      const start = {
        name: profile.name ?? '',
        photoUri: profile.photoUri ?? null,
        vibration: vib,
        music: mus,
        notifications: not,
      };
      initialRef.current = start;

      setName(start.name);
      setPhotoUri(start.photoUri);
      setVibration(start.vibration);
      setMusic(start.music);
      setNotifications(start.notifications);

      const curVol = await getSystemVolume();
      prevVolumeRef.current = curVol;

      if (mus) {
        if (curVol === 0) {
          const target = prevVolumeRef.current && prevVolumeRef.current > 0 ? prevVolumeRef.current : 0.8;
          await setSystemVolume(target);
        }
      } else {
        await setSystemVolume(0);
      }
    })();
  }, [ready, profile]);

  const applyMusicToggle = async (enabled: boolean) => {
    if (enabled) {
      const back = prevVolumeRef.current;
      const target = back != null && back > 0 ? back : 0.8;
      await setSystemVolume(Math.max(0, Math.min(1, target)));
    } else {
      const cur = await getSystemVolume();
      if (prevVolumeRef.current == null || cur > 0) prevVolumeRef.current = cur;
      await setSystemVolume(0);
    }
  };

  const onToggleMusic = async (val: boolean) => {
    setMusic(val);
    await applyMusicToggle(val);
  };

  const dirty =
    name !== initialRef.current.name ||
    photoUri !== initialRef.current.photoUri ||
    vibration !== initialRef.current.vibration ||
    music !== initialRef.current.music ||
    notifications !== initialRef.current.notifications;

  const disabledSave = false;

  const pickPhoto = async () => {
    const options: ImageLibraryOptions = { mediaType: 'photo', selectionLimit: 1, quality: 0.9 };
    const res = await launchImageLibrary(options);
    if (res.didCancel || res.errorCode) return;
    const asset: Asset | undefined = res.assets?.[0];
    if (asset?.uri) setPhotoUri(asset.uri);
  };

  const showSavedToast = () => {
    setJustSaved(true);
    toastY.setValue(24);
    toastOp.setValue(0);
    Animated.parallel([
      Animated.timing(toastOp, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.timing(toastY,  { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start(() => {
      setTimeout(() => {
        Animated.parallel([
          Animated.timing(toastOp, { toValue: 0, duration: 200, useNativeDriver: true }),
          Animated.timing(toastY,  { toValue: 24, duration: 200, useNativeDriver: true }),
        ]).start(() => setJustSaved(false));
      }, 900);
    });
  };

  const onSave = async () => {
    const trimmed = name.trim();
    const finalName = trimmed.length ? trimmed : (initialRef.current.name || profile.name || '');
    try {
      await saveProfile({ name: finalName, photoUri });
      await AsyncStorage.multiSet([
        [K_VIBRO, vibration ? '1' : '0'],
        [K_MUSIC, music ? '1' : '0'],
        [K_PUSH , notifications ? '1' : '0'],
      ]);
      initialRef.current = { name: finalName, photoUri, vibration, music, notifications };
      showSavedToast();
    } catch (e) {
      console.warn('Save failed:', e);
    }
  };

  const onClose = () => {
    if (dirty) setConfirmClose(true);
    else nav.goBack();
  };
  const confirmYes = () => {
    setConfirmClose(false);
    nav.goBack();
  };
  const confirmNo = () => setConfirmClose(false);

  const rankTitle = name.trim() ? 'Noble' : 'Courtier';
  const crownImg  = name.trim() ? CROWNS.noble : CROWNS.courtier;

  const padH = 20 * k * padMul;
  const topPad = (Platform.OS === 'android' ? insets.top + 40 : insets.top + 20);
  const cardW = Math.min(width - padH * 2, 360 * k);
  const avatarSize = 112 * k;
  const inputH = 48 * k;
  const btnH = 46 * k;

  return (
    <SafeAreaView style={s.fill}>
      <StatusBar barStyle="light-content" />
      <ImageBackground source={BG} style={s.bg} imageStyle={s.bgImg}>
        <Animated.View style={{ flex: 1, paddingTop: topPad, alignItems: 'center', opacity: fade, transform: [{ translateX: slideX }] }}>
          <View style={[s.card, { width: cardW, padding: 18 * k }]}>
            <View style={{ alignItems: 'center' }}>
              <Image source={crownImg} style={{ width: 56 * k, height: 42 * k, resizeMode: 'contain' }} />
              <Text style={[s.rank, { fontSize: 20 * k * fontMul }]}>{rankTitle}</Text>

              <Pressable onPress={pickPhoto} style={[s.avatarWrap, { width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2 }]}>
                {photoUri ? (
                  <Image source={{ uri: photoUri }} style={{ width: '100%', height: '100%', borderRadius: avatarSize / 2 }} />
                ) : (
                  <View style={s.avatarEmpty}>
                    <Text style={{ color: YELLOW, fontWeight: '900' }}>Add photo</Text>
                  </View>
                )}
              </Pressable>
            </View>

            <View style={[s.inputWrap, { height: inputH }]}>
              <Image source={ICON_USER_SMALL} style={{ width: 18, height: 18, tintColor: '#BDAA7A', marginRight: 8 }} />
              <TextInput
                placeholder="Name"
                placeholderTextColor="#E9D9A699"
                value={name}
                onChangeText={setName}
                style={[s.input, { fontSize: 16 * k * fontMul }]}
              />
            </View>

            <View style={s.rowLine}>
              <Text style={[s.rowLabel, { fontSize: 18 * k * fontMul }]}>Vibration</Text>
              <Switch
                value={vibration}
                onValueChange={setVibration}
                thumbColor={vibration ? YELLOW : '#DDD'}
                trackColor={{ true: '#F2C159', false: '#777' }}
              />
            </View>
            <View style={s.rowLine}>
              <Text style={[s.rowLabel, { fontSize: 18 * k * fontMul }]}>Music</Text>
              <Switch
                value={music}
                onValueChange={onToggleMusic}
                thumbColor={music ? YELLOW : '#DDD'}
                trackColor={{ true: '#F2C159', false: '#777' }}
              />
            </View>
            <View style={[s.rowLine, { marginBottom: 14 * k }]}>
              <Text style={[s.rowLabel, { fontSize: 18 * k * fontMul }]}>Notifications</Text>
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                thumbColor={notifications ? YELLOW : '#DDD'}
                trackColor={{ true: '#F2C159', false: '#777' }}
              />
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Pressable
                disabled={disabledSave}
                onPress={onSave}
                style={({ pressed }) => [
                  s.btn,
                  {
                    width: (cardW - 18 * k * 3) / 2,
                    height: btnH,
                    backgroundColor: pressed ? '#d69b0f' : YELLOW,
                  },
                ]}
              >
                <Text style={s.btnText}>SAVE</Text>
              </Pressable>
              <Pressable
                onPress={onClose}
                style={({ pressed }) => [
                  s.btn,
                  {
                    width: (cardW - 18 * k * 3) / 2,
                    height: btnH,
                    backgroundColor: pressed ? '#B8B8B8' : '#d69b0f',
                  },
                ]}
              >
                <Text style={[s.btnText, { color: '#262626' }]}>CLOSE</Text>
              </Pressable>
            </View>
          </View>
        </Animated.View>

        {justSaved && (
          <Animated.View
            pointerEvents="none"
            style={[
              s.toast,
              {
                opacity: toastOp,
                transform: [{ translateY: toastY }],
              },
            ]}
          >
            <Text style={s.toastText}>Saved</Text>
          </Animated.View>
        )}

        <Modal transparent visible={confirmClose} onRequestClose={confirmNo} animationType="fade">
          <View style={s.modalWrap}>
            <View style={s.modalCard}>
              <Text style={s.modalTitle}>Close without saving?</Text>
              <Text style={s.modalSub}>You’ll lose your latest changes.</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }}>
                <Pressable onPress={confirmYes} style={[s.modalBtn, { backgroundColor: '#BFBFBF' }]}>
                  <Text style={[s.btnText, { color: '#262626' }]}>YES</Text>
                </Pressable>
                <Pressable onPress={confirmNo} style={[s.modalBtn, { backgroundColor: YELLOW }]}>
                  <Text style={s.btnText}>NO</Text>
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

  card: {
    backgroundColor: CARD_BG,
    borderRadius: 18,
    width: '90%',
  },

  rank: { color: '#fff', fontWeight: '900', marginTop: 4 },

  avatarWrap: {
    marginTop: 10,
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: '#2B2B2B',
    borderWidth: 2,
    borderColor: '#555',
  },
  avatarEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2E2E2E',
    borderRadius: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#F6E1A033',
    marginTop: 14,
  },
  input: { flex: 1, color: '#fff' },

  rowLine: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: { color: '#fff', fontWeight: '900' },

  btn: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { fontWeight: '900', color: '#000' },

  toast: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 40,
    alignItems: 'center',
  },
  toastText: {
    backgroundColor: '#1F1F1F',
    color: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    fontWeight: '900',
  },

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
  modalTitle: { color: '#fff', fontWeight: '900', fontSize: 17 },
  modalSub: { color: '#E4E4E4', marginTop: 6 },
  modalBtn: {
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    minWidth: 120,
  },
});
