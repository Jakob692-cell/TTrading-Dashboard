// Pure-JS SGP4 parts of satellite.js. The package entry also pulls in an Emscripten/WASM build (with top-level await)
// that we neither need nor want in the worker bundle, so the plain modules are imported directly.
export { json2satrec } from '../../../node_modules/satellite.js/dist/io.js';
export { propagate, gstime } from '../../../node_modules/satellite.js/dist/propagation.js';
export { eciToEcf, eciToGeodetic } from '../../../node_modules/satellite.js/dist/transforms.js';
