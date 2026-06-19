const IS_DEV = process.env.APP_VARIANT === 'development';

module.exports = {
  expo: {
    name: IS_DEV ? 'FocusFarm Dev' : 'FocusFarm',
    slug: 'focusfarm',
    version: '1.0.0',
    orientation: 'default',
    icon: './assets/images/icon.png',
    scheme: IS_DEV ? 'focusfarmdev' : 'focusfarm',
    userInterfaceStyle: 'dark',
    ios: {
      supportsTablet: false,
      bundleIdentifier: IS_DEV ? 'com.focusfarm.app.dev' : 'com.focusfarm.app',
      infoPlist: { ITSAppUsesNonExemptEncryption: false },
    },
    android: {
      package: IS_DEV ? 'com.focusfarm.app.dev' : 'com.focusfarm.app',
      adaptiveIcon: {
        foregroundImage: './assets/images/android-icon-foreground.png',
        backgroundColor: '#0a1c08',
      },
      predictiveBackGestureEnabled: false,
    },
    web: {
      bundler: 'metro',
      output: 'static',
      favicon: './assets/images/favicon.png',
    },
    plugins: [
      'expo-router',
      [
        'expo-splash-screen',
        {
          image: './assets/images/splash-icon.png',
          resizeMode: 'contain',
          backgroundColor: '#0a1c08',
        },
      ],
    ],
    experiments: { typedRoutes: true },
    extra: {
      isDev: IS_DEV,
      router: {},
      eas: { projectId: 'd9b2d557-84c8-4154-bedf-6a3e930a5b8e' },
    },
    owner: 'cokee',
  },
};
