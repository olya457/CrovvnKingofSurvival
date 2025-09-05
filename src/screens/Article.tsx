import React, { useMemo, useRef, useState, useCallback, useEffect } from 'react';
import {
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Image,
  useWindowDimensions,
} from 'react-native';
import { RouteProp, useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Video from 'react-native-video';
import Sound from 'react-native-sound';
import { getArticleById } from '../data/articles';

const ICON_SHARE = require('../assets/share.png');

type ParamList = { Article: { id: string } };

const YELLOW = '#C98900';
const CARD_BG = 'rgba(36,37,42,0.96)';
const BGM_FILE = 'xxss.mp3';

const VIDEO_SOURCES: Record<string, any> = {
  fire_wet: require('../assets/videos/fire_wet.mp4'),
  water_safe: require('../assets/videos/water_safe.mp4'),
  fast_shelter: require('../assets/videos/fast_shelter.mp4'),
  nav_no_compass: require('../assets/videos/nav_no_compass.mp4'),
  signaling: require('../assets/videos/signaling.mp4'),
  first_aid: require('../assets/videos/first_aid.mp4'),
  clothing_heat: require('../assets/videos/clothing_heat.mp4'),
  food_smart: require('../assets/videos/food_smart.mp4'),
};

export default function ArticleScreen() {
  const nav = useNavigation<any>();
  const route = useRoute<RouteProp<ParamList, 'Article'>>();
  const art = getArticleById(route.params?.id);
  const { width, height } = useWindowDimensions();

  const k = useMemo(
    () => Math.min(1, Math.max(0.86, Math.min(width / 390, height / 844))),
    [width, height]
  );

  const pad = 16 * k;
  const innerPad = 14 * k;
  const contentW = width - pad * 2 - innerPad * 2;
  const videoH = Math.max(420 * k, (contentW * 9) / 16);

  const [showControls, setShowControls] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const videoRef = useRef<any>(null);

  const bgmRef = useRef<Sound | null>(null);
  const playingRef = useRef(true);

  const [rating, setRating] = useState<number>(0);
  const ratingKey = `@ckos/articles/rate/${art?.id ?? 'unknown'}`;

  useEffect(() => {
    if (!art) return;
    (async () => {
      const raw = await AsyncStorage.getItem(ratingKey);
      const n = raw ? Number(raw) : 0;
      if (!Number.isNaN(n)) setRating(Math.max(0, Math.min(3, n)));
    })();
  }, [art?.id]);

  const saveRating = async (n: number) => {
    setRating(n);
    try { await AsyncStorage.setItem(ratingKey, String(n)); } catch {}
  };

  const startBgm = useCallback(() => {
    if (!bgmRef.current) {
      (Sound as any).setCategory?.('Playback');
      bgmRef.current = new Sound(BGM_FILE, Sound.MAIN_BUNDLE, (err: any) => {
        if (err) return;
        try {
          bgmRef.current?.setNumberOfLoops?.(-1);
          (bgmRef.current as any)?.setVolume?.(0.9);
          bgmRef.current?.play();
        } catch {}
      });
    } else {
      try {
        bgmRef.current.stop(() => {
          (bgmRef.current as any)?.setVolume?.(0.9);
          bgmRef.current?.play();
        });
      } catch {}
    }
  }, []);

  const stopBgm = useCallback(() => {
    try { bgmRef.current?.stop(); } catch {}
  }, []);

  useFocusEffect(
    useCallback(() => {
      playingRef.current = true;
      startBgm();
      const t = setTimeout(() => {
        videoRef.current?.seek?.(0);
      }, 0);
      return () => {
        clearTimeout(t);
        playingRef.current = false;
        stopBgm();
        if (hideTimer.current) clearTimeout(hideTimer.current);
      };
    }, [startBgm, stopBgm])
  );

  if (!art) {
    return (
      <SafeAreaView style={s.fill}>
        <StatusBar barStyle="light-content" />
        <View style={{ padding: 20 }}>
          <Text style={{ color: '#fff' }}>Article not found.</Text>
          <Pressable onPress={() => nav.goBack()} style={[s.pillBtn, { backgroundColor: YELLOW, marginTop: 12 }]}>
            <Text style={[s.pillText, { color: '#1B1B1B' }]}>Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const videoSrc = VIDEO_SOURCES[art.id];

  const onTapVideo = () => {
    setShowControls(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setShowControls(false), 3000);
  };

  const onPlaybackRateChange = (e: any) => {
    const rate = typeof e?.playbackRate === 'number' ? e.playbackRate : 1;
    if (rate > 0 && !playingRef.current) { playingRef.current = true; startBgm(); }
    else if (rate === 0 && playingRef.current) { playingRef.current = false; stopBgm(); }
  };

  const onLoad = () => {
    videoRef.current?.seek?.(0);
  };

  const doShare = async () => {
    try { await Share.share({ message: `${art.title}` }); } catch {}
  };

  return (
    <SafeAreaView style={s.fill}>
      <StatusBar barStyle="light-content" />

      <ScrollView contentContainerStyle={{ paddingHorizontal: pad, paddingBottom: 28 * k }}>
        <View style={[s.controlsRow, { marginTop: 12 * k }]}>
          <Pressable onPress={() => nav.goBack()} style={[s.pillBtn, { backgroundColor: YELLOW }]}>
            <Text style={[s.pillText, { color: '#1B1B1B' }]}>← Back</Text>
          </Pressable>

          <View style={s.starsWrap}>
            {[1, 2, 3].map(n => (
              <Pressable key={n} onPress={() => saveRating(n)} style={s.starBtn}>
                <Text style={[s.star, { color: n <= rating ? YELLOW : '#777' }]}>★</Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            onPress={doShare}
            style={({ pressed }) => [
              { width: 50, height: 50, alignItems: 'center', justifyContent: 'center' },
              pressed && { opacity: 0.8 },
            ]}
            hitSlop={10}
          >
            <Image
              source={ICON_SHARE}
              style={{ width: 50, height: 50, resizeMode: 'contain' }}
            />
          </Pressable>
        </View>

        <View style={[s.card, { padding: innerPad, borderRadius: 16 * k, marginTop: 12 * k }]}>
          <View style={{ width: '100%', borderRadius: 12 * k, overflow: 'hidden', backgroundColor: '#000' }}>
            <Video
              key={art.id}                   
              ref={videoRef}
              source={videoSrc}
              style={{ width: '100%', height: videoH }}
              resizeMode="cover"
              paused={false}                 
              repeat                          
              rate={1.0}
              volume={1.0}
              controls={showControls}         
              ignoreSilentSwitch="ignore"
              onLoad={onLoad}                
              onPlaybackRateChange={onPlaybackRateChange}
              {...(Platform.OS === 'android'
                ? {
                    bufferConfig: {
                      minBufferMs: 15000,
                      maxBufferMs: 50000,
                      bufferForPlaybackMs: 0,
                      bufferForPlaybackAfterRebufferMs: 0,
                    },
                    progressUpdateInterval: 200,
                    useTextureView: false,   
                  }
                : {})}
            />
            {!showControls && (
              <Pressable
                onPress={onTapVideo}
                style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
              />
            )}
          </View>

          <Text style={[s.body, { marginTop: 12 * k, fontSize: 14.5 * k, lineHeight: 21 * k }]}>{art.body}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#0F1116' },

  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pillBtn: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 88,
  },
  pillText: { fontWeight: '900' },

  starsWrap: { flexDirection: 'row', alignItems: 'center' },
  starBtn: { paddingHorizontal: 8, paddingVertical: 4 },
  star: { fontSize: 22, fontWeight: '900' },

  card: { backgroundColor: CARD_BG },

  body: { color: '#F4F4F4' },
});
