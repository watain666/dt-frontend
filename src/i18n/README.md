# Internationalization (i18n) Setup

This directory contains the internationalization configuration for Donetick.

## Structure

```
src/i18n/
├── config.js           # i18next configuration
└── README.md          # This file

public/locales/
├── en/                # English (default)
│   ├── common.json
│   ├── settings.json
│   └── chores.json
├── es/                # Spanish
├── ar/                # Arabic (RTL)
├── zh-TW/             # Traditional Chinese (Taiwan)
└── ...
```

## Usage in Components

### Using translations

```jsx
import { useTranslation } from 'react-i18next'

function MyComponent() {
  const { t } = useTranslation('settings') // or 'common', 'chores'

  return <h1>{t('title')}</h1>
}
```

### Using date formatting

```jsx
import { useLocalization } from '@/contexts/LocalizationContext'

function MyComponent() {
  const { formatDate, formatDateTime, formatRelative } = useLocalization()

  const date = new Date()

  return (
    <div>
      <p>Date: {formatDate(date)}</p>
      <p>DateTime: {formatDateTime(date)}</p>
      <p>Relative: {formatRelative(date)}</p>
    </div>
  )
}
```

### Using language/format settings

```jsx
import { useLocalization } from '@/contexts/LocalizationContext'

function MyComponent() {
  const { language, setLanguage, dateFormat, setDateFormat, isRTL } =
    useLocalization()

  return <div dir={isRTL ? 'rtl' : 'ltr'}>Current language: {language}</div>
}
```

## Available Namespaces

- **common**: General UI elements (buttons, messages, etc.)
- **settings**: Settings page translations
- **chores**: Chores-related translations

## Adding New Translations

1. Add the text to the appropriate JSON file in `public/locales/en/`
2. Use the translation in your component with `t('key')`
3. Upload to translation platform for community translation

## Traditional Chinese (Taiwan)

Use `zh-TW` for Taiwan Traditional Chinese. Browser language tags such as
`zh-Hant` and `zh-Hant-TW` resolve to `zh-TW`. Existing language choices are
preserved; new visitors use their browser language. Users can choose a language
on the sign-in page or in Settings → Language and region.

The `common`, `settings`, and `chores` files must contain the same keys and
interpolation placeholders as English. Missing translations fall back to English.
Do not use Simplified Chinese as a fallback or generate this translation by
converting Simplified Chinese characters. Write natural Taiwan wording from the
English source and the UI context. Keep user-entered names and task content intact.

| English                          | Taiwan wording         |
| -------------------------------- | ---------------------- |
| Account / Settings / Save / Add  | 帳號／設定／儲存／新增 |
| Calendar / Notification / Filter | 行事曆／通知／篩選     |
| Data / Information / Network     | 資料／資訊／網路       |
| Circle / Points / Archive        | 群組／點數／封存       |
| Token / Default / Customize      | 權杖／預設／自訂       |

This first pass covers existing translation namespaces, sign-in and MFA,
navigation and account menus, settings overview and regional settings, task
details and actions, task list filters and grouping, due dates and recurrence
summaries, and calendar labels. Other screens still contain hardcoded English;
move those strings into the appropriate namespace as they are localized.

## RTL Support

Languages in the `RTL_LANGUAGES` array automatically get:

- `dir="rtl"` on the document
- RTL-specific CSS styles
- Proper text alignment

Currently supported RTL languages: Arabic (ar), Hebrew (he), Persian (fa), Urdu (ur)

## Date Format Preferences

Users can choose from:

- MM/DD/YYYY (US)
- DD/MM/YYYY (Europe)
- YYYY-MM-DD (ISO)
- Long format (January 1, 2024)
- Short format (Jan 1, 2024)

## Time Format Preferences

- 12-hour (with AM/PM)
- 24-hour

## First Day of Week

Users can choose:

- Sunday
- Monday
