import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  StatusBar,
  StyleSheet,
  View,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const FIRE_HTML = `<!doctype html>
<html><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<style>
  html, body { height:100%; margin:0; overflow:hidden; background:transparent; }
  @keyframes scaleUpDown { 0%,100% {transform:scaleY(1) scaleX(1);} 50%,90% {transform:scaleY(1.1);} 75% {transform:scaleY(0.95);} 80% {transform:scaleX(0.95);} }
  @keyframes shake { 0%,100% {transform:skewX(0) scale(1);} 50% {transform:skewX(5deg) scale(0.9);} }
  @keyframes particleUp { 0% {opacity:0;} 20% {opacity:1;} 80% {opacity:1;} 100% {opacity:0; top:-100%; transform:scale(0.5);} }
  @keyframes glow { 0%,100% {background-color:#ef5a00;} 50% {background-color:#ff7800;} }
  .stage { position:relative; width:100%; height:100%; background:transparent; }
  .fire {
    position:absolute; top:50%; left:50%;
    width:76%; height:76%;
    transform:translate(-50%,-50%);
    background:transparent;
  }
  .fire-center,.fire-left,.fire-right,.fire-bottom { position:absolute; height:100%; width:100%; }
  .fire-center { animation:scaleUpDown 3s ease-out infinite both; }
  .fire-center .main-fire{ position:absolute; width:100%; height:100%; background-image:radial-gradient(farthest-corner at 10px 0,#d43300 0%,#ef5a00 95%); transform:scaleX(0.8) rotate(45deg); border-radius:0 40% 60% 40%; filter:drop-shadow(0 0 10px #d43322); }
  .fire-center .particle-fire{ position:absolute; top:60%; left:45%; width:10%; height:10%; background:#ef5a00; border-radius:50%; filter:drop-shadow(0 0 10px #d43322); animation:particleUp 2s ease-out infinite both; }
  .fire-right{ animation:shake 2s ease-out infinite both; }
  .fire-right .main-fire{ position:absolute; top:15%; right:-10%; width:80%; height:80%; background:#ef5a00; transform:scaleX(0.8) rotate(45deg); border-radius:0 40% 60% 40%; filter:drop-shadow(0 0 10px #d43322); }
  .fire-right .particle-fire{ position:absolute; top:45%; left:50%; width:15%; height:15%; background:#ef5a00; transform:scaleX(0.8) rotate(45deg); border-radius:50%; filter:drop-shadow(0 0 10px #d43322); animation:particleUp 2s ease-out infinite both; }
  .fire-left{ animation:shake 3s ease-out infinite both; }
  .fire-left .main-fire{ position:absolute; top:15%; left:-10%; width:80%; height:80%; background:#ef5a00; transform:scaleX(0.8) rotate(45deg); border-radius:0 40% 60% 40%; filter:drop-shadow(0 0 10px #d43322); }
  .fire-left .particle-fire{ position:absolute; top:10%; left:20%; width:10%; height:10%; background:#ef5a00; border-radius:50%; filter:drop-shadow(0 0 10px #d43322); animation:particleUp 3s ease-out infinite both; }
  .fire-bottom .main-fire{ position:absolute; top:30%; left:20%; width:75%; height:75%; background:#ff7800; transform:scaleX(0.8) rotate(45deg); border-radius:0 40% 100% 40%; filter:blur(10px); animation:glow 2s ease-out infinite both; }
</style></head>
<body>
  <div class="stage">
    <div class="fire">
      <div class="fire-center"><div class="main-fire"></div><div class="particle-fire"></div></div>
      <div class="fire-left"><div class="main-fire"></div><div class="particle-fire"></div></div>
      <div class="fire-right"><div class="main-fire"></div><div class="particle-fire"></div></div>
      <div class="fire-bottom"><div class="main-fire"></div></div>
    </div>
  </div>
</body></html>`;

export default function LoaderScreen() {
  const { width, height } = useWindowDimensions();
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const k = Math.min(1, Math.max(0.7, Math.min(width / 390, height / 844)));

  const scale = useRef(new Animated.Value(0.88)).current;
  const translateY = useRef(new Animated.Value(24)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, { toValue: 0, duration: 720, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.035, duration: 620, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1.0, duration: 300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    ]).start();
  }, [opacity, scale, translateY]);

  useEffect(() => {
    const t = setTimeout(() => {
      nav.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
    }, 5000);
    return () => clearTimeout(t);
  }, [nav]);

  const crownSize = 512 * k;
  const webW = 180 * k;
  const webH = 230 * k; 
  const topPad = insets.top + 30;
  const bottomPad = insets.bottom + 20;

  return (
    <View style={s.root}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <ImageBackground source={require('../assets/loader_bg.png')} style={s.bg} imageStyle={s.bgImage} />

      <View style={[s.overlay, { paddingTop: topPad, paddingBottom: bottomPad }]}>
        <Animated.View style={{ transform: [{ perspective: 800 }, { translateY }, { scale }], opacity }}>
          <Image source={require('../assets/crown.png')} style={{ width: crownSize, height: crownSize, resizeMode: 'contain' }} />
        </Animated.View>

        <View
          style={[
            s.webBox,
            {
              width: webW,
              height: webH,
              overflow: Platform.OS === 'ios' ? 'visible' : 'hidden',
              marginTop: Platform.OS === 'ios' ? 4 : 0,
            },
          ]}
        >
          <WebView
            originWhitelist={['*']}
            source={{ html: FIRE_HTML }}
            style={s.web}
            containerStyle={s.webContainer}
            automaticallyAdjustContentInsets={false}
            contentInset={{ top: 0, left: 0, bottom: 0, right: 0 }}
            contentInsetAdjustmentBehavior="never"
            scrollEnabled={false}
            bounces={false}
            contentMode={Platform.OS === 'ios' ? 'mobile' : undefined}
          />
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  bg: { ...StyleSheet.absoluteFillObject },
  bgImage: { resizeMode: 'cover' },
  overlay: { flex: 1, justifyContent: 'space-between', alignItems: 'center' },
  webBox: { borderRadius: 12, backgroundColor: 'transparent' },
  webContainer: { backgroundColor: 'transparent' },
  web: { width: '100%', height: '100%', backgroundColor: 'transparent' },
});
