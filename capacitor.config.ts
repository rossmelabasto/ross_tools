import type { CapacitorConfig } from '@capacitor/cli';
// La app Android empaqueta el sitio ya construido (dist/): corre sin conexión y sin servidor. No es una web "envuelta":
// los archivos están dentro del APK, y se actualiza publicando un APK nuevo.
const config: CapacitorConfig = {
  appId: 'com.rossmel.tools',
  appName: "Rossmel's Tools",
  webDir: 'dist',
  android: { backgroundColor: '#0a0a0a' },
};
export default config;
