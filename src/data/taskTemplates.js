import catalog from './taskTemplates.json' with { type: 'json' }
import taiwanCatalog from './taskTemplates.zh-TW.json' with { type: 'json' }

// Content is data-only and portable; search and import behavior stays here.
export const taskTemplates = catalog

const templatesByLanguage = new Map()

// Translate free text only. IDs, input names and repeat expressions are part
// of the portable import format and must retain their original meaning.
export function getTaskTemplates(language = 'en') {
  if (language !== 'zh-TW') return catalog
  if (templatesByLanguage.has(language))
    return templatesByLanguage.get(language)
  const localized = catalog.map(template => {
    const text = taiwanCatalog[template.id]
    if (!text) return template
    return {
      ...template,
      name: text.name,
      description: text.description,
      keywords: text.keywords ?? template.keywords,
      capabilities: template.capabilities?.map(capability => ({
        ...capability,
        ...(text.capabilities?.[capability.id] ?? {}),
      })),
      document: {
        ...template.document,
        title: text.name,
        inputs: (template.document.inputs ?? []).map((input, index) => ({
          ...input,
          ...(text.inputs?.[index] ?? {}),
        })),
        tasks: template.document.tasks.map((task, index) => ({
          ...task,
          ...(text.tasks?.[index] ?? {}),
        })),
      },
    }
  })
  templatesByLanguage.set(language, localized)
  return localized
}

// The filter vocabulary, in display order. Lives here rather than in the picker
// because the `/templates` route validates its `category` query parameter
// against it before handing anything to the UI.
export const templateCategories = [
  'all',
  'daily',
  'cleaning',
  'kitchen',
  'homeAppliances',
  'homeSystems',
  'vehicles',
  'technology',
  'outdoors',
  'personal',
]

// The short list the library opens with, featured one first. Curated by hand to
// lead with what people do rather than what they own.
const STARTER_TEMPLATE_IDS = [
  'morning-routine',
  'bedtime-routine',
  'school-days',
  'home-reset',
  'pet-care',
]

export function getStarterTemplates(language = 'en') {
  const localized = getTaskTemplates(language)
  return STARTER_TEMPLATE_IDS.map(id =>
    localized.find(template => template.id === id),
  ).filter(Boolean)
}

export const starterTemplates = getStarterTemplates('en')

export const isTemplateCategory = value => templateCategories.includes(value)

// The surfaces that can open the library. Passed through as the `entry_point`
// analytics property, so adding one means extending
// TEMPLATE_ENTRY_POINT_SCHEMA in src/analytics/eventSchemas.js or the events
// will be dropped.
export const TEMPLATE_ENTRY_POINT = {
  EMPTY_STATE: 'empty_state',
  PROJECT_EMPTY_STATE: 'project_empty_state',
  HOME_EMPTY_STATE: 'home_empty_state',
  ONBOARDING: 'onboarding',
  ADD_TASK: 'add_task',
  SETTINGS: 'settings',
  NAVIGATION: 'navigation',
  DIRECT_LINK: 'direct_link',
  DEVELOPER: 'developer',
}

const HAS_CJK = /[\u3400-\u9fff]/

const toWords = text =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)

const searchIndexByLanguage = new Map()

function getSearchIndex(language) {
  if (searchIndexByLanguage.has(language))
    return searchIndexByLanguage.get(language)
  const templates = getTaskTemplates(language)
  const index = new Map(
    templates.map(template => {
      const bodyText = [
        template.description,
        ...template.document.tasks.map(task => task.title),
      ].join(' ')
      const keywordsText = (template.keywords ?? []).join(' ')
      return [
        template,
        {
          name: toWords(template.name),
          keywords: toWords(keywordsText),
          body: toWords(bodyText),
          rawName: template.name.toLowerCase(),
          rawKeywords: keywordsText.toLowerCase(),
          rawBody: bodyText.toLowerCase(),
        },
      ]
    }),
  )
  searchIndexByLanguage.set(language, index)
  return index
}

// Short prefixes match far too much prose ("cat" starts "catch"), so in task
// and description text they only count as whole words.
const MIN_BODY_PREFIX = 4

function scoreTerm(
  { body, keywords, name, rawBody, rawKeywords, rawName },
  term,
) {
  if (HAS_CJK.test(term)) {
    if (rawName.includes(term)) return 5
    if (rawKeywords.includes(term)) return 3
    if (rawBody.includes(term)) return 1
    return 0
  }
  // "dogs" should find "dog"; the stem is still matched as a prefix.
  const stem = term.length > 3 ? term.replace(/s$/, '') : term
  const startsWithStem = word => word.startsWith(stem)
  if (name.includes(term)) return 5
  if (name.some(startsWithStem)) return 4
  if (keywords.includes(term)) return 3
  if (keywords.some(startsWithStem)) return 2
  const inBody =
    stem.length >= MIN_BODY_PREFIX
      ? body.some(startsWithStem)
      : body.includes(term)
  return inBody ? 1 : 0
}

// Every term has to match the start of a word somewhere. Results are ranked by
// where: the name first, then keywords, then task and description text. Ties
// keep catalog order, as does an empty query.
export function filterTaskTemplates(query, category = 'all', language = 'en') {
  const terms = toWords(query)
  // Punctuation alone is a query that matches nothing, not an empty one.
  if (!terms.length && query.trim()) return []
  const templates = getTaskTemplates(language)
  const index = getSearchIndex(language)
  return templates
    .filter(template => category === 'all' || template.category === category)
    .map(template => {
      const scores = terms.map(term => scoreTerm(index.get(template), term))
      return {
        template,
        matches: scores.every(Boolean),
        score: scores.reduce((total, score) => total + score, 0),
      }
    })
    .filter(({ matches }) => matches)
    .sort((a, b) => b.score - a.score)
    .map(({ template }) => template)
}

// A capability is a named group of optional tasks ("this vacuum has a mop").
// The tag is authoring metadata only: it is stripped before the document
// reaches the importer, so what ships stays an ordinary version 2 document with
// no conditional grammar for other consumers to implement.
export function templateCapabilities(template) {
  return template.capabilities ?? []
}

// Indexes of the tasks a template offers once `enabled` capabilities are on.
// Untagged tasks are always included; tagged tasks only when their group is on.
export function visibleTaskIndexes(template, enabled = []) {
  return template.document.tasks
    .map((task, index) =>
      !task.capability || enabled.includes(task.capability) ? index : -1,
    )
    .filter(index => index !== -1)
}

export function capabilityTaskIndexes(template, capability) {
  return template.document.tasks
    .map((task, index) => (task.capability === capability ? index : -1))
    .filter(index => index !== -1)
}

export const templateTaskTitle = task => task.title.replace(' — {{ item }}', '')

export function templateImportText(template, selectedTasks, extraTasks = []) {
  return JSON.stringify(
    {
      ...template.document,
      tasks: [
        ...template.document.tasks
          .filter((_, index) => selectedTasks.includes(index))
          .map(({ capability, ...task }) => task),
        ...extraTasks,
      ],
    },
    null,
    2,
  )
}
