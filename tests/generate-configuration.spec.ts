import '../src/mock-data/kitchen-sink';
import '../libs/sandboxed-js.js';
import { GeneratedGtmParameters } from '../src/generated-types';

const win: any = typeof globalThis !== 'undefined' ? globalThis : window;

const BASE_DATA: GeneratedGtmParameters = {
  apiKey: 'test',
  setSessionId: 'test',
  groupType: 'test',
  groupName: 'test',
  identifyGroupType: 'test',
  identifyGroupName: 'test',
  defaultEventTracking: true,
  setDeviceId: 'test',
  eventType: 'test',
  revenueId: 'test',
  revenuePrice: 'test',
  pageUrlEnrichment: true,
};

describe('generateConfiguration', () => {
  beforeAll(() => {
  });

  test('kitchen sink example', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      autocaptureElementInteractions: true,
      elementInteractionsCssSelectorAllowlist: 'test',
      elementInteractionsActionClickAllowlist: 'test',
      elementInteractionsPageUrlAllowlistString: 'test',
      elementInteractionsPageUrlAllowlistRegex: 'test',
      elementInteractionsDataAttributePrefixString: 'test',
      elementInteractionsDataAttributePrefixRegex: 'test',
      initTrackingOptions: [{ key: 'ipAddress', value: 'test' }],
      initCookieOptions: [{ key: 'domain', value: 'test' }],
      euData: true,
      userAgentEnrichment: true,
      osName: true,
      osVersion: true,
      deviceManufacturer: true,
      deviceModel: true,
      sessionReplay: true,
      guidesSurveys: true,
      detAttribution: true,
      attributionExcludeReferrers: 'test',
      attributionExcludeReferrersRegex: 'test',
      attributionExcludeInternalReferrers: true,
      attributionExcludeInternalReferrersCondition: 'ifEmptyCampaign',
      attributionResetSession: true,
      detPageView: true,
      pageViewLegacy: true,
      pageHistoryTracking: 'path',
      autocaptureNetworkTracking: true,
      networkTrackingIgnoreAmplitudeRequests: true,
      networkTrackingIgnoreHosts: 'test',
      networkTrackingCaptureRules: [{ urls: 'hello.com', methods: 'GET', statusCodeRange: '400-599' }],
    }
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  describe('frustration interactions', () => {
    test('enable autocaptureFrustrationInteractions', () => {
      const data: GeneratedGtmParameters = {
        ...BASE_DATA,
        autocaptureFrustrationInteractions: true,
      }
      const autocapture = win.__EXPORTS__.generateConfiguration(data).autocapture;
      expect(autocapture.frustrationInteractions).toBe(true);
    });

    test('basic autocapture options', () => {
      const data: GeneratedGtmParameters = {
        ...BASE_DATA,
        autocaptureFrustrationInteractions: true,
        rageClicksCssSelectorAllowlist: 'test1,test2',
        deadClicksCssSelectorAllowlist: 'test1,test2',
      }
      const autocapture = win.__EXPORTS__.generateConfiguration(data).autocapture;
      expect(autocapture.frustrationInteractions.rageClicks.cssSelectorAllowlist).toEqual(['test1', 'test2']);
      expect(autocapture.frustrationInteractions.deadClicks.cssSelectorAllowlist).toEqual(['test1', 'test2']);
    });
  });

  test('basic autocapture options', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
    }
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('manual configuration options', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      initOptions: 'manual',
      initManualOptions: [{ key: 'serverUrl', value: 'https://api2.amplitude.com' }],
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('deviceId, userId, partnerId, and appVersion should be converted to numbers', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      initOptions: 'manual',
      initManualOptions: [{
        key: 'deviceId',
        value: '6108573831392975095',
      }, {
        key: 'userId',
        value: '6108573831392975095',
      }, {
        key: 'partnerId',
        value: '6108573831392975095',
      }, {
        key: 'appVersion',
        value: '1.2.3',
      }],
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('eu data disabled', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      euData: false,
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('user agent enrichment disabled', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      userAgentEnrichment: false,
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('session replay and guides surveys explicitly disabled', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      sessionReplay: false,
      guidesSurveys: false,
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('default event tracking disabled', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      defaultEventTracking: false,
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('attribution tracking disabled', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      detAttribution: false,
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('page view tracking disabled', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      detPageView: false,
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('page history tracking all changes', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      detPageView: true,
      pageHistoryTracking: 'all',
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('web vitals tracking disabled', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      autocaptureWebVitals: false,
    };
    expect(win.__EXPORTS__.generateConfiguration(data).autocapture.webVitals).toBe(undefined);
  });

  test('web vitals tracking enabled', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      autocaptureWebVitals: true,
    };
    expect(win.__EXPORTS__.generateConfiguration(data).autocapture.webVitals).toBe(true);
  });

  test('session, file download, and form interaction disabled', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      detSession: false,
      detFileDownload: false,
      detFormInteraction: false,
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('element interactions disabled', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      autocaptureElementInteractions: false,
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('network tracking with string ignore amplitude requests', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      autocaptureNetworkTracking: true,
      networkTrackingIgnoreAmplitudeRequests: true,
      networkTrackingIgnoreHosts: 'localhost,example.com',
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('network tracking disabled', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      autocaptureNetworkTracking: false,
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('page url enrichment is disabled', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      pageUrlEnrichment: false,
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('page url enrichment is enabled', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      pageUrlEnrichment: true,
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('comma-separated strings for attribution exclude referrers', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      detAttribution: true,
      attributionExcludeReferrers: 'google.com,facebook.com',
      attributionExcludeReferrersRegex: '.*\\.ads\\..*,.*\\.marketing\\..*',
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  describe('exclude internal referrers', () => {
    test('exclude internal referrers always', () => {
      const data: GeneratedGtmParameters = {
        ...BASE_DATA,
        detAttribution: true,
        attributionExcludeInternalReferrers: true,
        attributionExcludeInternalReferrersCondition: 'always',
      };
      expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
    });

    test('exclude internal referrers if empty campaign', () => {
      const data: GeneratedGtmParameters = {
        ...BASE_DATA,
        detAttribution: true,
        attributionExcludeInternalReferrers: true,
        attributionExcludeInternalReferrersCondition: 'ifEmptyCampaign',
      };
      expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
    });
  });

  test('comma-separated strings for element interactions', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      autocaptureElementInteractions: true,
      elementInteractionsCssSelectorAllowlist: '.button,.link',
      elementInteractionsActionClickAllowlist: 'click,submit',
      elementInteractionsPageUrlAllowlistString: '/checkout,/product',
      elementInteractionsPageUrlAllowlistRegex: '/product/.*,/category/.*',
      elementInteractionsDataAttributePrefixString: 'data-track,data-event',
      elementInteractionsDataAttributePrefixRegex: 'data-.*-track,data-.*-event',
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('network tracking with complex capture rules', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      autocaptureNetworkTracking: true,
      networkTrackingCaptureRules: [
        { 
          urls: 'api.example.com,api2.example.com', 
          urlsRegex: '.*\\.api\\..*',
          methods: 'GET,POST,PUT', 
          statusCodeRange: '200-299',
        },
        {
          urls: 'error.example.com',
          methods: 'GET',
          statusCodeRange: '400-599'
        },
        {
          responseHeaders: 'Content-Type,Set-Cookie',
          responseBody: 'status,data/info/**',
          requestHeaders: 'Content-Type,Set-Cookie',
          requestBody: 'status,data/info/**',
        }
      ],
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('page view with legacy option disabled', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      detPageView: true,
      pageViewLegacy: false,
      pageViewType: 'Page View Custom',
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('attribution with custom initial empty value', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      detAttribution: true,
      attributionInitialEmptyValue: 'NO_VALUE',
      attributionResetSession: false,
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('partial user agent enrichment options', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      userAgentEnrichment: true,
      osName: true,
      osVersion: false,
      deviceManufacturer: false,
      deviceModel: true,
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('empty and undefined optional fields', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      initTrackingOptions: undefined,
      initCookieOptions: undefined,
      userAgentEnrichment: undefined,
      sessionReplay: undefined,
      guidesSurveys: undefined,
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test.each([true, false, undefined])('ignores legacy saved customEnrichment=%s', (customEnrichment) => {
    // Old saved tags can still supply fields removed from the template schema.
    const data = { ...BASE_DATA, customEnrichment };
    const config = win.__EXPORTS__.generateConfiguration(data);

    expect(config).toEqual(win.__EXPORTS__.generateConfiguration({ ...BASE_DATA }));
    expect(config).not.toHaveProperty('customEnrichment');
  });

  test('network tracking with string networkTrackingIgnoreAmplitudeRequests set to "true"', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      autocaptureNetworkTracking: true,
      networkTrackingIgnoreAmplitudeRequests: 'true',
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });

  test('configuration with logLevel 4 to trigger info logging', () => {
    const data: GeneratedGtmParameters = {
      ...BASE_DATA,
      initOptions: { logLevel: 4 },
    };
    expect(win.__EXPORTS__.generateConfiguration(data)).toMatchSnapshot();
  });
});
describe('engaged time through New configuration options', () => {
  test.each([true, false, { heartbeatIntervalMillis: 15000, inactivityTimeoutMillis: 180000 }])(
    'passes the SDK option through unchanged: %p', (engagedTimeTracking) => {
      const autocapture = { engagedTimeTracking, pageViews: true, sessions: false };
      const result = win.__EXPORTS__.generateConfiguration({
        ...BASE_DATA,
        detSession: true,
        initOptionsMore: { autocapture, flushIntervalMillis: 1000 },
      });
      expect(result.autocapture).toEqual(autocapture);
      expect(result.flushIntervalMillis).toBe(1000);
    },
  );

  test('does not enable engaged time without an explicit override', () => {
    expect(win.__EXPORTS__.generateConfiguration(BASE_DATA).autocapture.engagedTimeTracking).toBeUndefined();
  });

  test('the final object can override the disabled Autocapture checkbox', () => {
    const result = win.__EXPORTS__.generateConfiguration({
      ...BASE_DATA,
      defaultEventTracking: false,
      initOptionsMore: { autocapture: { engagedTimeTracking: true, pageViews: true } },
    });
    expect(result.autocapture).toEqual({ engagedTimeTracking: true, pageViews: true });
  });
});
