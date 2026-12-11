export class TaskImportError extends Error {
  constructor(code, message, values) {
    super(message)
    this.code = code
    this.values = values
  }
}

export const getTaskImportIssue = (error, fallbackCode = 'importFailed') => ({
  message: error.message,
  code: error instanceof TaskImportError ? error.code : fallbackCode,
  values: error instanceof TaskImportError ? error.values : undefined,
})
