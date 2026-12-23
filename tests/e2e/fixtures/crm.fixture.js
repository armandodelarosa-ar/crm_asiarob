import { test as base, expect } from '@playwright/test'

export const test = base.extend({
  page: async ({ page }, use, testInfo) => {
    const runtimeErrors = []

    page.on('pageerror', (error) => {
      runtimeErrors.push(`pageerror: ${error.stack || error.message}`)
    })
    page.on('console', (message) => {
      if (message.type() === 'error') {
        runtimeErrors.push(`console.error: ${message.text()} @ ${message.location().url}`)
      }
    })

    page.on('response', response => {
      if (response.status() >= 400 && ['script','stylesheet','document'].includes(response.request().resourceType())) {
        runtimeErrors.push(response.status() + ' ' + response.url())
      }
    })
    await page.goto('/?demo=1')
    await use(page)

    expect(
      runtimeErrors,
      `Errores de ejecución en "${testInfo.title}":\n${runtimeErrors.join('\n')}`,
    ).toEqual([])
  },
})

export { expect }
