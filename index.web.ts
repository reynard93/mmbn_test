/**
 * Web entry point - loads Skia before registering the app
 */
import { LoadSkiaWeb } from "@shopify/react-native-skia/lib/module/web";

LoadSkiaWeb().then(async () => {
  // Import and register the app after Skia is loaded
  const { registerRootComponent } = await import("expo");
  const { default: App } = await import("./App");
  registerRootComponent(App);
});
