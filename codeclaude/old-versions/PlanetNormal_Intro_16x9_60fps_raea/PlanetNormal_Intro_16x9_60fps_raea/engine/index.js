// flowreel: everything a film file needs, from one import.
export * from './core.js';
export * from './draw.js';
export { setCanvasFactory, setRenderScale, renderScale, scratch, setPicture, picture } from './env.js';
export * from './optics.js';
export { footage, setFootage, setFrameTime, frameTime } from './footage.js';
export { plate, setPlate } from './plate.js';
export { plane, onPlane } from './plane.js';
export * as type from './type.js';
