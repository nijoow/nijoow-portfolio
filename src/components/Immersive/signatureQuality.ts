export type SignatureQuality = 'high' | 'medium' | 'low' | 'fallback';

const SOFTWARE_RENDERER_PATTERN = /swiftshader|software|llvmpipe/i;

function hasHardwareAcceleratedWebGL() {
  try {
    const canvas = document.createElement('canvas');
    if (!window.WebGLRenderingContext) return false;

    const context = canvas.getContext('webgl2');
    if (!context) return false;

    const rendererInfo = context.getExtension('WEBGL_debug_renderer_info') as {
      UNMASKED_RENDERER_WEBGL: number;
    } | null;
    const renderer = String(
      rendererInfo
        ? context.getParameter(rendererInfo.UNMASKED_RENDERER_WEBGL)
        : context.getParameter(context.RENDERER),
    );
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return !SOFTWARE_RENDERER_PATTERN.test(renderer);
  } catch {
    return false;
  }
}

export function prefersStaticSignature() {
  const isReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  const isSmall = window.innerWidth < 640;
  const hasFewCores = navigator.hardwareConcurrency <= 4;

  const savesData =
    'connection' in navigator &&
    typeof navigator.connection === 'object' &&
    navigator.connection !== null &&
    'saveData' in navigator.connection &&
    navigator.connection.saveData === true;

  return (
    isReduced ||
    isSmall ||
    hasFewCores ||
    savesData ||
    window.matchMedia('(pointer: coarse)').matches
  );
}

export function detectSignatureQuality(): SignatureQuality {
  if (!hasHardwareAcceleratedWebGL()) return 'fallback';
  if (prefersStaticSignature()) return 'low';
  if (navigator.hardwareConcurrency <= 8 || window.devicePixelRatio > 2)
    return 'medium';
  return 'high';
}
