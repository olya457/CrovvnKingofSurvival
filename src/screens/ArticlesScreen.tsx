import React, { useMemo, useRef } from 'react';
import {
  Animated,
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
  Share,
  Platform,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useProfile } from '../context/ProfileContext';
import { ARTICLES } from '../data/articles';

const BG = require('../assets/loader_bg.png');
const ICON_MENU = require('../assets/menu.png');
const ICON_PROFILE = require('../assets/profile.png');
const ICON_SHARE = require('../assets/share.png');
const YELLOW = '#C98900';

export default function ArticlesScreen() {
  const nav = useNavigation<any>();
  const { profile } = useProfile();
  const { width, height } = useWindowDimensions();

  const k = useMemo(
    () => Math.min(1, Math.max(0.86, Math.min(width / 390, height / 844))),
    [width, height]
  );

  const avatarSrc = profile.photoUri ? { uri: profile.photoUri } : ICON_PROFILE;

  const rowOpac = useRef(ARTICLES.map(() => new Animated.Value(0))).current;
  const rowSlide = useRef(ARTICLES.map(() => new Animated.Value(18))).current;

  useFocusEffect(
    React.useCallback(() => {
      rowOpac.forEach(v => v.setValue(0));
      rowSlide.forEach(v => v.setValue(18));

      const seq = ARTICLES.map((_, i) =>
        Animated.parallel([
          Animated.timing(rowOpac[i], { toValue: 1, duration: 280, useNativeDriver: true }),
          Animated.timing(rowSlide[i], { toValue: 0, duration: 280, useNativeDriver: true }),
        ])
      );
      Animated.stagger(80, seq).start();

      return () => {};
    }, [rowOpac, rowSlide])
  );

  return (
    <SafeAreaView style={s.fill}>
      <StatusBar barStyle="light-content" />
      <ImageBackground source={BG} style={s.bg} imageStyle={s.bgImg}>
        <View style={[s.wrap, Platform.OS === 'android' && { paddingTop: 30 }]}>
          <View style={[s.topRow, { paddingHorizontal: 16 * k, paddingTop: 8 * k }]}>
            <Pressable onPress={() => nav.navigate('Menu')} style={({ pressed }) => [s.iconBtn, pressed && s.pressed]}>
              <Image source={ICON_MENU} style={s.iconImg} />
            </Pressable>
            <Pressable onPress={() => nav.navigate('Exercises')} style={({ pressed }) => [s.avatarBtn, pressed && s.pressed]}>
              <Image source={avatarSrc} style={s.avatarImg} />
            </Pressable>
          </View>

          <FlatList
            contentContainerStyle={{ padding: 16 * k, paddingBottom: 28 * k }}
            data={ARTICLES}
            keyExtractor={it => it.id}
            renderItem={({ item, index }) => (
              <Animated.View style={{ opacity: rowOpac[index], transform: [{ translateY: rowSlide[index] }] }}>
                <View style={[s.card, { padding: 12 * k, borderRadius: 14 * k, marginBottom: 12 * k }]}>
                  <Image source={item.image} style={{ width: 96 * k, height: 72 * k, borderRadius: 10 * k }} />
                  <View style={{ flex: 1, marginLeft: 12 * k }}>
                    <Text style={[s.title, { fontSize: 16 * k }]} numberOfLines={2}>{item.title}</Text>

                    <View style={{ flexDirection: 'row', marginTop: 10 * k, alignItems: 'center' }}>
                      <Pressable
                        onPress={() => nav.navigate('Article', { id: item.id })}
                        style={({ pressed }) => [
                          s.btn,
                          { backgroundColor: pressed ? '#C98900' : YELLOW, height: 36 * k, paddingHorizontal: 18 * k },
                        ]}
                      >
                        <Text style={[s.btnText, { color: '#1B1B1B', fontSize: 14 * k }]}>OPEN</Text>
                      </Pressable>

                      <Pressable
                        onPress={() => Share.share({ message: item.title })}
                        style={({ pressed }) => [
                          { width: 50, height: 50, alignItems: 'center', justifyContent: 'center', marginLeft: 10 * k },
                          pressed && { opacity: 0.8 },
                        ]}
                        hitSlop={10}
                      >
                        <Image source={ICON_SHARE} style={{ width: 50, height: 50, resizeMode: 'contain' }} />
                      </Pressable>
                    </View>
                  </View>
                </View>
              </Animated.View>
            )}
          />
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  bg: { flex: 1 },
  bgImg: { resizeMode: 'cover' },
  wrap: { flex: 1 },

  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },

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

  card: { flexDirection: 'row', backgroundColor: 'rgba(36,37,42,0.96)' },
  title: { color: '#fff', fontWeight: '900' },

  btn: { borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontWeight: '900' },
});
