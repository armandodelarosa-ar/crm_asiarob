import { test, expect } from './fixtures/crm.fixture.js'

const RATE = '**/api.frankfurter.dev/v2/rate/USD/MXN**'

test('USD convierte los montos sin alterar los pesos guardados', async ({ page }) => {
  await page.route(RATE, route => route.fulfill({ json: { date: '2026-12-24', base: 'USD', quote: 'MXN', rate: 20 } }))
  await page.getByRole('button', { name: 'Oportunidades', exact: true }).click()
  const deal = page.getByRole('article').filter({ hasText: '$348,000' })
  await expect(deal).toHaveCount(1)

  await page.getByRole('button', { name: 'USD', exact: true }).click()
  await expect(page.getByText('1 USD = $20.0000 MXN')).toBeVisible()
  const converted = page.getByRole('article').filter({ hasText: 'USD 17,400' })
  await converted.getByRole('button', { name: 'Gestionar trato' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByLabel('Importe en MXN')).toHaveValue('348000')
  await dialog.getByLabel('Importe en MXN').fill('100000')
  await expect(dialog).toContainText('Equivale a USD 5,000')
  await dialog.getByRole('button', { name: 'Cerrar' }).click()
  await dialog.getByRole('button', { name: 'Descartar' }).click()

  await page.getByRole('button', { name: 'MXN', exact: true }).click()
  await expect(deal).toHaveCount(1)
})

test('sin tipo de cambio los montos se quedan en pesos y se puede reintentar', async ({ page }) => {
  let available = false
  // Respuesta 200 inválida: simula la falla sin generar errores de red en consola.
  await page.route(RATE, route => route.fulfill({ json: available ? { date: '2026-12-24', rate: 20 } : {} }))
  await page.getByRole('button', { name: 'Oportunidades', exact: true }).click()
  await page.getByRole('button', { name: 'USD', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('Tipo de cambio no disponible')
  await expect(page.getByRole('article').filter({ hasText: '$348,000' })).toHaveCount(1)

  available = true
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.getByRole('article').filter({ hasText: 'USD 17,400' })).toHaveCount(1)
})
