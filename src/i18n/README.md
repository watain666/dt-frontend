# Internationalization

The frontend's shared text, screens, dialogs, validation, local notifications,
charts, and editor controls use i18next. English and Taiwan Traditional Chinese
have matching catalogs. Other existing locales retain their original translations
and use English for the new `app` namespace.

## Resources and helpers

- `public/locales/{en,zh-TW}/{common,settings,chores,app}.json`: source catalogs.
  `common`, `settings`, and `chores` retain their existing keys; `app` contains
  the remaining global UI messages and shared formatting/control labels.
- `config.js`: resource loading, English fallback, language detection.
- `languages.js`: supported language choices and normalization. `zh-Hant` and
  `zh-Hant-TW` map to `zh-TW`; the saved language overrides the browser preference.
- `translate.js`: current-language messages for shared helpers and async handlers.
- `useLocale.js`: subscribe React components and memoized display data to changes.
- `formatters.js`: display-only weekdays, months, units, durations, ordinals,
  roles, connection states, and Taiwan date patterns.
- `editor.js`: translate generated Quill controls without replacing editor content.
- `LocalizationContext`: language, date/time format and first-weekday preferences.
  New Taiwan users default to YYYY-MM-DD; existing preferences are preserved.

English and Taiwan catalogs are precached by the PWA for offline use.
Vite resolves bare `moment` imports to `moment/moment.js` so the application
and locale modules share a single registry. Keep this alias when changing builds.

## Adding UI text

Add a meaningful key to both English and Taiwan catalogs. Prefer complete
sentences with named interpolation parameters over concatenating translated
fragments. Use `_one` / `_other` and a numeric `count` for plural messages;
ordinal messages use `_ordinal_one`, `_ordinal_two`, `_ordinal_few`, and
`_ordinal_other`. Taiwan plural variants normally contain the same wording.

```jsx
import { useTranslation } from 'react-i18next'
import { translate } from '@/i18n/translate'

function MyComponent() {
  useTranslation('app') // subscribe and wait for resources
  return <h1>{translate('controls.loading')}</h1>
}
```

Existing namespaced components can continue to use
`const { t } = useTranslation('settings')`. Shared modules and event handlers use
`translate()` at access time. Module-level option labels use getters, so they
follow the active language. Never evaluate a translation once at module import.
Include `useLocale()` in memo/effect dependencies when caching localized labels.

```jsx
const locale = useLocale()
const options = useMemo(() => buildLocalizedOptions(), [data, locale])

const { fmt } = useLocalization()
fmt.date(date)
fmt.dateTime(date)
fmt.time(date)
fmt.relative(date)
fmt.calendar(date)
```

Translate labels only. Keep route paths, API values, storage keys, filter IDs,
user-entered content, and scheduling metadata stable. English weekday/month
codes remain in the data; the UI formats them for display. Calendar day tiles
must keep numeric labels (`formatDay={(_, date) => String(date.getDate())}`).

The quick-entry parser still accepts its original English syntax. Its help and
result labels are localized, while examples such as `every Tuesday`, `tomorrow`,
and `!p1` remain literal parser input. Server-supplied messages and OS-managed
prompts follow the backend/operating system's language.

## Taiwan wording

Write natural Taiwan wording from the English source and UI context. Do not
convert the Simplified Chinese catalog or use it as a Taiwan fallback.

| English                          | Taiwan wording         |
| -------------------------------- | ---------------------- |
| Account / Settings / Save / Add  | 帳號／設定／儲存／新增 |
| Calendar / Notification / Filter | 行事曆／通知／篩選     |
| Data / Information / Network     | 資料／資訊／網路       |
| Circle / Points / Archive        | 群組／點數／封存       |
| Token / Default / Customize      | 權杖／預設／自訂       |
| Queue / Key / Subaccount         | 佇列／金鑰／子帳號     |

## Verification

Run `npm run test:i18n` and `npm run build -- --mode selfhosted`.
The checks cover catalog/placeholder parity, Taiwan terminology, untranslated
JSX text/attributes, missing literal message keys, language aliases/fallback,
plural/ordinal formatting, parser data invariance, live memoized labels,
preserved form input/preferences, and numeric calendar day tiles. A production
bundle test also checks task group weekdays and relative due times; source-only
tests cannot detect duplicate Moment instances introduced by bundler resolution.

The source check permits brand names, priority/version codes, and documented
English parser examples. Add exceptions narrowly; avoid excluding entire files.
