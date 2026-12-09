# Configuration in the `init` tag

The `Amplitude - init` tag has **two** fields for passing SDK configuration. They look
similar but behave very differently. This doc explains the difference.

![init configuration fields](images/init-configuration.png)

| Field | `data` key | Role |
|---|---|---|
| 🔴 **Configuration** | `data.initOptions` | The **base** config object the tag starts from. |
| 🔵 **New configuration options** | `data.initOptionsMore` | A config object **merged on top, last**. |

## How the config is built

In `generateConfiguration(data)` (`template.tpl`) the order is:

1. **Base** — start from the 🔴 Configuration field (`template.tpl:1515`).
   This is either the manual key/value table, the GTM variable you picked, or `{}`.
2. **UI settings layered on top** (`template.tpl:1518`–`1735`) — the tag mutates the base
   object with the checkboxes/fields: `autocapture`, `sessionReplay`, `guidesSurveys`,
   `trackingOptions`, etc. **These overwrite matching keys in the base.**
3. **Merge the 🔵 field last** (`template.tpl:1737`):
   ```js
   const mergedOptions = mergeObject(initOptions, data.initOptionsMore);
   ```
   `mergeObject` (`template.tpl:1431`) is a **shallow, top-level** overwrite — the 🔵 field
   wins on any conflicting top-level key.

Key takeaways:

- 🔴 is the **starting point**, then the UI overwrites parts of it.
- 🔵 is applied **last** and **wins** for any overlapping **top-level** key.
- The merge is **shallow** — a top-level key like `autocapture` is **replaced wholesale**,
  not deep-merged.

## Example

Assume **Autocapture events is checked** in the UI (so the tag builds its own
`autocapture` object), and you pass this same variable to each field:

```js
{
  deviceId: 'my-device-id',
  autocapture: {
    attribution: {
      trackingMethod: ['userProperty', 'eventProperty']
    },
    newAutocaptureOption: value
  }
}
```

### Assigned to 🔴 Configuration (`data.initOptions`)

The variable becomes the **base**. The UI's autocapture block then runs and
**overwrites** the whole `autocapture` key — so both `attribution.trackingMethod` and
`newAutocaptureOption` are **lost**. The top-level `deviceId` is untouched and survives.

```js
{
  deviceId: 'my-device-id',              // ✅ kept (UI never touches it)
  autocapture: { /* UI autocapture */ }, // ❌ entire object overwritten —
                                         //    attribution + newAutocaptureOption lost
  sessionReplay: false,
  guidesSurveys: false
}
```

> If Autocapture is **unchecked**, the tag sets `autocapture: false`, still wiping your value.

### Assigned to 🔵 New configuration options (`data.initOptionsMore`)

The variable is **merged last**. `deviceId` is added, and because the merge is shallow,
your `autocapture` **replaces** the UI's autocapture object entirely.

```js
{
  // ...everything the UI built...
  sessionReplay: false,
  guidesSurveys: false,
  deviceId: 'my-device-id',              // ✅ added
  autocapture: {                         // ✅ your value wins, but it REPLACES
    attribution: {                       //    the UI autocapture (shallow merge)
      trackingMethod: ['userProperty', 'eventProperty']
    },
    newAutocaptureOption: value
  }
}
```

### Side-by-side

| Your value | 🔴 Configuration | 🔵 New configuration options |
|---|---|---|
| top-level `deviceId` | ✅ kept | ✅ kept |
| nested `autocapture.*` (`attribution`, `newAutocaptureOption`) | ❌ overwritten by UI autocapture | ✅ kept, but **replaces** the entire UI `autocapture` |

**Rule of thumb:** use 🔵 **New configuration options** when you want your value to win.
Just remember it overwrites a whole top-level key (no deep merge), so include the full
object for keys like `autocapture`.

> Tip: set `logLevel: 4` and the tag logs both the pre-merge and merged config
> (`template.tpl:1739`–`1741`).

## Existing tags with Custom Enrichment

The Custom Enrichment checkbox has been removed. Existing saved tags can still contain
`data.customEnrichment`; the template ignores it and initializes normally. The template
loads Browser SDK 2.52.0, which no longer installs the plugin. Explicit
`customEnrichment` values in either configuration field remain compatible with the SDK
as a deprecated no-op.

## Engaged time tracking

The tag loads Browser SDK **2.52.0**. Engaged time is opt-in and uses the existing
**New configuration options** field; there is no additional checkbox or change to
the companion configuration variable template.

Create a **Custom JavaScript** variable in GTM and assign it to **New configuration
options** on the init tag:

```js
function() {
  return {
    autocapture: {
      engagedTimeTracking: true,
      pageViews: { trackHistoryChanges: 'all' },
      attribution: true,
      sessions: true,
      fileDownloads: true,
      formInteractions: true,
      elementInteractions: false,
      frustrationInteractions: false,
      networkTracking: false,
      webVitals: false,
      pageUrlEnrichment: true
    }
  };
}
```

This example enables standard page views and engaged time. Adjust **every**
autocapture option to match your intended tracking, including any allowlists and
attribution settings. The object replaces all Autocapture UI settings, even when
the Autocapture checkbox is unchecked. Omit `engagedTimeTracking` or set it to
`false` to leave engaged time disabled. Use a boolean, not the string `"true"`.

For advanced settings, replace `engagedTimeTracking: true` with an options object:

```js
engagedTimeTracking: {
  heartbeatIntervalMillis: 15000,
  inactivityTimeoutMillis: 180000
}
```

Engaged time starts on a matching page-view event. The default event name is
`[Amplitude] Page Viewed`. With legacy `Page View` events or another custom event
name, set `pageViewEventType` in the options object to the emitted name. Engaged
page views use delayed ingestion and include `[Amplitude] Engaged Time`; they do
not necessarily appear in charts immediately.
