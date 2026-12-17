import { test, expect } from './fixtures/crm.fixture.js'

const VIEWPORTS = [
  { width: 1920, height: 1080 },
  { width: 1366, height: 768 },
  { width: 1280, height: 720 },
  { width: 1280, height: 600 },
  { width: 1024, height: 576 },
  { width: 390, height: 844 },
  { width: 390, height: 667 },
]

test.describe('Matriz responsiva y teclado', () => {
  for (const vp of VIEWPORTS) {
    test(`sin desbordamiento horizontal en ${vp.width}x${vp.height}`, async ({ page }) => {
      await page.setViewportSize(vp)
      await page.getByRole('button',{name:/^Valeria Ríos,/}).click()
      await page.getByRole('button',{name:'Programar seguimiento'}).click()
      const save=page.getByRole('button',{name:'Guardar seguimiento'})
      await save.scrollIntoViewIfNeeded()
      await expect(save).toBeInViewport()
      const owner=page.getByRole('combobox',{name:/^Asesor/})
      await expect(owner).toHaveValue('Carlos R.')
      for(const control of [owner,save]) {
        expect(await control.evaluate(el=>{
          const r=el.getBoundingClientRect()
          return r.left>=0 && r.right<=innerWidth && el.scrollWidth<=el.clientWidth+1
        })).toBe(true)
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
      expect(overflow).toBe(false)
    })
  }

  test('navegación por teclado abre y cierra editor con Escape', async ({ page }) => {
    await page.getByRole('button', { name: 'Actividades' }).click()
    await page.getByRole('button', { name: /\+ Agendar/i }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })
})
