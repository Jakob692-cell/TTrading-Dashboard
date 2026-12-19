import { CesiumWidget, TileMapServiceImageryProvider, ImageryLayer, buildModuleUrl, Ion } from 'cesium';

declare const CESIUM_BASE_URL: string;
(window as any).CESIUM_BASE_URL = CESIUM_BASE_URL;
Ion.defaultAccessToken = '';

const el = document.getElementById('root')!;
el.style.cssText = 'position:fixed;inset:0;background:#000';
const widget = new CesiumWidget(el, {
  baseLayer: ImageryLayer.fromProviderAsync(
    TileMapServiceImageryProvider.fromUrl(buildModuleUrl('Assets/Textures/NaturalEarthII')),
    {},
  ),
  creditContainer: document.createElement('div'),
});
widget.scene.globe.enableLighting = true;
(window as any).__atlas = { widget };
