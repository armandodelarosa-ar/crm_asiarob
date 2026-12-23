import { expect } from '@playwright/test'

export function nextDate() {
  const d=new Date()
  d.setDate(d.getDate()+2)
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')
}
export async function deactivate(page,count=1) {
  await page.getByRole('button',{name:'Configuración de sistemas'}).click()
  for(const name of ['Carlos R.','Ana P.','Sofía G.'].slice(0,count)) {
    const user=page.getByText(name,{exact:true}).locator('..')
    await user.locator('..').getByRole('button',{name:'Administrar'}).click()
    const d=page.getByRole('dialog')
    await d.getByLabel('Estado').selectOption({label:'Baja'})
    await d.getByRole('button',{name:'Guardar'}).click()
    await expect(user).toContainText('Baja')
  }
  await page.getByRole('button',{name:'Contactos',exact:true}).click()
}
export async function openValeria(page) {
  await page.getByRole('button',{name:/^Valeria Ríos,/}).click()
  await expect(page.getByRole('button',{name:'Programar seguimiento'})).toBeVisible()
}
export async function follow(page,action) {
  await page.getByRole('button',{name:'Programar seguimiento'}).click()
  await page.getByLabel(/^Acción/).fill(action)
  await page.getByLabel('Calendario (opcional)').fill(nextDate())
  await page.getByLabel('Hora (0–23)').fill('15')
  await page.getByLabel('Minutos').fill('45')
}
export async function allTasks(page) {
  await page.getByRole('button',{name:'Actividades',exact:true}).click()
  await page.getByLabel('Vista de agenda').selectOption({label:'Todas'})
}
export const task=(page,text)=>page.getByRole('article').filter({hasText:text})
