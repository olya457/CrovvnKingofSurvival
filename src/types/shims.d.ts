declare module 'react-native-torch' {
  const Torch: { switchState(on: boolean): Promise<void> };
  export default Torch;
}

declare module 'react-native-sound' {
  export default class Sound {
    static MAIN_BUNDLE: any;
    constructor(
      filename: any,
      basePath?: any,
      onLoad?: (error?: any) => void
    );
    setNumberOfLoops(value: number): void;
    setCurrentTime(sec: number): void;
    play(onEnd?: (success: boolean) => void): void;
    stop(cb?: () => void): void;
    release(): void;
  }
}

declare module 'react-native-system-setting' {
  const SystemSetting: {
    isWriteSettingGranted(): Promise<boolean>;
    grantWriteSetting(): Promise<void>;
    getBrightness(): Promise<number>;
    setBrightness(value: number): Promise<void>;
  };
  export default SystemSetting;
}
