import { test, expect } from './fixtures/crm.fixture.js'
import { deactivate, openValeria, follow, allTasks, task, nextDate } from './helpers.js'

test('Expediente, conversación y colaboración independientes del seguimiento', async ({page}) => {
  await openValeria(page)
  await page.getByRole('button',{name:'Registrar interacción'}).click()
  await page.getByLabel(/^Nota/).fill('Solicita una muestra A15')
  await page.getByRole('button',{name:'Guardar interacción'}).click()
  await expect(page.getByText('Solicita una muestra A15',{exact:true})).toBeVisible()
  await page.getByRole('button',{name:'Compartir o reasignar'}).click()
  await expect(page.getByLabel('Nuevo responsable')).toBeVisible()
})

for (const [count, owner] of [[0,'Carlos R.'], [1,'Ana P.'], [1,'Sofía G.'], [3,null]]) {
  test('Seguimiento de ficha con '+count+' bajas → '+(owner ?? 'bloqueado'), async ({page}) => {
    if (count) await deactivate(page,count)
    await openValeria(page)
    const action = 'Validar equipo A15'
    await follow(page,action)
    const field = page.getByRole('combobox',{name:/^Asesor/})
    const save = page.getByRole('button',{name:'Guardar seguimiento'})
    if(count) {
      await expect(field).toHaveValue('')
      await expect(field.getByRole('option',{name:'Carlos R.'})).toHaveCount(0)
      await save.click()
      await expect(page.getByLabel(/^Acción/)).toHaveValue(action)
      await expect(page.getByText('Seguimiento programado.')).toHaveCount(0)
    }
    if(owner) {
      if(count) await field.selectOption({label:owner})
      await expect(field).toHaveValue(owner)
      await save.click()
      await expect(page.getByText('Seguimiento programado.')).toBeVisible()
    } else {
      await expect(page.getByRole('alert')).toHaveCount(1)
      await page.getByRole('button',{name:'Cancelar',exact:true}).click()
      await page.getByRole('button',{name:/^Descartar/}).click()
    }
    await page.getByRole('button',{name:'Cerrar expediente'}).click()
    await expect(page.getByRole('button',{name:/Valeria Ríos,.*responsable Carlos/})).toBeVisible()
    await allTasks(page)
    await expect(task(page,action)).toHaveCount(owner ? 1 : 0)
    if(owner) {
      await expect(task(page,action)).toContainText(owner)
      await page.getByRole('combobox',{name:'Cartera'}).selectOption({label:owner})
      await expect(task(page,action)).toContainText('Valeria Ríos')
    }
  })
}

test('Agenda sin asesores muestra una sola instrucción aplicable', async ({page}) => {
  await deactivate(page,3)
  await allTasks(page)
  await page.getByRole('button',{name:/\+ Agendar/}).click()
  const d=page.getByRole('dialog')
  await d.getByRole('combobox',{name:'Contacto',exact:true}).selectOption({label:'Valeria Ríos · +52 442 700 1000'})
  await d.getByRole('combobox',{name:'Vincular a oportunidad'}).selectOption({label:'Corte láser de fibra · $348,000'})
  await d.getByLabel('Acción').fill('No guardar')
  await d.getByLabel('Fecha').fill(nextDate())
  for(let i=0;i<2;i++) await d.getByRole('button',{name:'Guardar'}).click()
  await expect(d.getByRole('alert')).toHaveCount(1)
  await expect(d.getByRole('alert')).toContainText('No hay asesores activos')
  await expect(d.getByText(/Selecciona quién/)).toHaveCount(0)
})

test('Contacto sin titular requiere elección y mantiene su custodia vacía',async({page})=>{
  await page.getByRole('button',{name:/^Mario Guzmán,/}).click()
  await follow(page,'Prueba Mario A15')
  const save = page.getByRole('button',{name:'Guardar seguimiento'})
  const field = page.getByRole('combobox',{name:/^Asesor/})
  await expect(field).toHaveValue('')
  await save.click()
  await expect(page.getByText('Selecciona un asesor activo para continuar.')).toBeVisible()
  await field.selectOption({label:'Ana P.'})
  await save.click()
  await page.getByRole('button',{name:'Cerrar expediente'}).click()
  await expect(page.getByRole('button',{name:/Mario Guzmán,.*responsable sin asignar/})).toBeVisible()
  await allTasks(page)
  await expect(task(page,'Prueba Mario A15')).toContainText('Ana P.')
})
