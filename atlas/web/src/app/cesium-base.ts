// Must run before any Cesium asset is requested: tells Cesium where its static files (workers, textures) live.
declare const CESIUM_BASE_URL: string;
(window as any).CESIUM_BASE_URL = CESIUM_BASE_URL;
export {};
