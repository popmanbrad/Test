import { beforeAll, afterAll } from 'vitest';

// Global test setup
beforeAll(() => {
  // Mock canvas for Node.js environment
  global.HTMLCanvasElement = class MockCanvas {
    width = 0;
    height = 0;
    getContext = () => ({
      fillRect: () => {},
      clearRect: () => {},
      getImageData: () => ({ data: new Array(4) }),
      putImageData: () => {},
      createImageData: () => ({ data: new Array(4) }),
      setTransform: () => {},
      drawImage: () => {},
      save: () => {},
      fillText: () => {},
      restore: () => {},
      beginPath: () => {},
      moveTo: () => {},
      lineTo: () => {},
      closePath: () => {},
      stroke: () => {},
      translate: () => {},
      scale: () => {},
      rotate: () => {},
      arc: () => {},
      fill: () => {},
      measureText: () => ({ width: 0 }),
      transform: () => {},
      rect: () => {},
      clip: () => {},
    }) as CanvasRenderingContext2D;
  };

  // Mock Image
  global.Image = class MockImage {
    src = '';
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    width = 0;
    height = 0;
    complete = true;
  } as any;

  // Mock Audio
  global.Audio = class MockAudio {
    src = '';
    play: () => Promise<void> = () => Promise.resolve();
    pause: () => void = () => {};
    load: () => void = () => {};
  } as any;

  // Mock requestAnimationFrame
  global.requestAnimationFrame = (callback: FrameRequestCallback) => {
    return setTimeout(callback, 16);
  };

  // Mock cancelAnimationFrame
  global.cancelAnimationFrame = (id: number) => {
    clearTimeout(id);
  };
});

afterAll(() => {
  // Cleanup if needed
});