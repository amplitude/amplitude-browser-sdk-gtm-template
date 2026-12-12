import '../src/mock-data/kitchen-sink';
import injectScript from '../src/gtm-polyfills/inject-script';

const wrapperSelector = 'script[src^="https://cdn.amplitude.com/libs/analytics-browser-gtm-wrapper-"]';

describe('injectScript', () => {
  afterEach(() => {
    document.head.querySelectorAll(wrapperSelector).forEach((script) => script.remove());
    jest.restoreAllMocks();
  });

  test('sets integrity and CORS on the wrapper used by the template', () => {
    require('../libs/sandboxed-js.js');

    const script = document.head.querySelector<HTMLScriptElement>(wrapperSelector);
    expect(script?.integrity).toMatch(/^sha384-[A-Za-z0-9+/]{64}$/);
    expect(script?.crossOrigin).toBe('anonymous');
  });

  test('calls onFailure without inserting an unpinned script', () => {
    const appendChild = jest.spyOn(document.head, 'appendChild');
    const onFailure = jest.fn();

    injectScript('https://cdn.amplitude.com/libs/analytics-browser-gtm-wrapper-0.0.0.min.js.br', undefined, onFailure);

    expect(onFailure).toHaveBeenCalledTimes(1);
    expect(appendChild).not.toHaveBeenCalled();
  });
});
