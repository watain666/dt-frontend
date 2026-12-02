import { translate } from './translate'

// Update Quill's generated controls without recreating the editor or its content.
export const localizeEditor = (editor, placeholder) => {
  if (!editor) return
  editor.root.setAttribute('data-placeholder', placeholder)
  const container = editor.container.parentElement
  for (const key of ['visit', 'enterLink', 'edit', 'remove', 'save']) {
    container.style.setProperty(
      `--editor-${key}`,
      JSON.stringify(translate(`editor.${key}`)),
    )
  }
  const toolbar = editor.getModule('toolbar')?.container
  if (!toolbar) return
  for (const control of toolbar.querySelectorAll('button')) {
    const name = [...control.classList]
      .find(value => value.startsWith('ql-'))
      ?.slice(3)
    const key = name === 'list' ? `${name}.${control.value}` : name
    const label = translate(`editor.controls.${key}`, { defaultValue: name })
    control.setAttribute('title', label)
    control.setAttribute('aria-label', label)
  }
  for (const item of toolbar.querySelectorAll(
    '.ql-header .ql-picker-item, .ql-header .ql-picker-label',
  )) {
    const level = item.getAttribute('data-value')
    item.setAttribute(
      'data-label',
      level
        ? translate('editor.heading', { level })
        : translate('editor.normal'),
    )
  }
  const tooltip = editor.theme.tooltip?.root
  const input = tooltip?.querySelector('input')
  if (input) input.setAttribute('aria-label', translate('editor.enterLink'))
}
