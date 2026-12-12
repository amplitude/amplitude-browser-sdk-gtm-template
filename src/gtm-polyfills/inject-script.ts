// Update this URL and its integrity digest when WRAPPER_VERSION changes in libs/sandboxed-js.js.
const PINNED_WRAPPER_URL = 'https://cdn.amplitude.com/libs/analytics-browser-gtm-wrapper-2.54.0.min.js.br';

function injectScript(
  url: string, 
  onSuccess?: () => void, 
  onFailure?: () => void,
): void {
  if (typeof document !== 'undefined') {
    if (url !== PINNED_WRAPPER_URL) {
      onFailure?.();
      return;
    }

    const script = document.createElement('script');
    script.integrity = 'sha384-T1xUDqWAyFB1GHLY1286Q0m4nkZ7n2DvXJ3NygjXZYhU5ioIADqGap2kCIQerg6A';
    script.crossOrigin = 'anonymous';
    script.src = url;
    script.onload = () => onSuccess && onSuccess();
    script.onerror = () => onFailure && onFailure();
    document.head.appendChild(script);
  } else {
    console.warn('injectScript called outside browser:', url);
    if (onFailure) {onFailure();}
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = injectScript;
}

export default injectScript;
