import { test, expect } from './fixtures/crm.fixture.js'
import { allTasks, task, deactivate, nextDate } from './helpers.js'

const sofia = 'Sofía G.'
const valeria = 'Valeria Ríos · +52 442 700 1000'
const diego = 'Diego Navarro · +52 442 700 1001'
const fiber = 'Corte láser de fibra · $348,000'
const combo = (p,name) => p.getByRole('combobox',{name,exact:true})
const pick = (p,name,label) => combo(p,name).selectOption({label})
const owner = p => combo(p,'Asesor')
const open = async p => {
  await allTasks(p)
  await p.getByRole('button',{name:'+ Agendar',exact:true}).click()
}
const action = 'Preparar visita A15'
async function prepare(p) {
  await p.getByRole('textbox',{name:'Acción',exact:true}).fill(action)
  await p.getByRole('textbox',{name:'Fecha',exact:true}).fill(nextDate())
}
const save = p => p.getByRole('dialog').getByRole('button',{name:'Guardar',exact:true}).click()
async function verify(p,contact,advisor) {
  await expect(p.getByRole('dialog')).toHaveCount(0)
  await allTasks(p)
  await pick(p,'Cartera','Toda la fuerza comercial')
  const created = task(p,action)
  await expect(created).toHaveCount(1)
  await expect(created).toContainText(contact)
  await expect(created).toContainText(advisor)
  await pick(p,'Cartera',advisor)
  await expect(created).toHaveCount(1)
  await created.getByRole('button',{name:/Gestionar/}).click()
  await expect(owner(p)).toHaveValue(advisor)
}

test('A14-003 selector con teclado y cambios consecutivos sin excepciones', async ({page:p})=>{
  await open(p)
  await owner(p).press('End')
  await expect(owner(p)).toHaveValue(sofia)
  for(const label of ['Ana P.','Seleccionar asesor']) {
    await pick(p,'Asesor',label)
    await expect(owner(p)).toHaveValue(label==='Ana P.' ? label : '')
  }
})

for(const change of ['contacto','oportunidad']) {
  test('A14-002 selección eliminada sobrevive al cambio de '+change,async({page:p})=>{
    await open(p)
    await pick(p,'Contacto',valeria)
    await prepare(p)
    await expect(owner(p)).toHaveValue('Carlos R.')
    await pick(p,'Asesor','Seleccionar asesor')
    if(change==='contacto') await pick(p,'Contacto',diego)
    else for(const label of [fiber,'Solo contacto',fiber]) {
      await pick(p,'Vincular a oportunidad',label)
      await expect(owner(p)).toHaveValue('')
    }
    await expect(owner(p)).toHaveValue('')
    await save(p)
    await expect(p.getByRole('alert')).toHaveText('Selecciona un asesor activo para continuar.')
    await expect(p.getByRole('textbox',{name:'Acción',exact:true})).toHaveValue(action)
    await pick(p,'Asesor',sofia)
    await expect(p.getByRole('alert')).toHaveCount(0)
    await save(p)
    await verify(p,change==='contacto'?'Diego Navarro':'Valeria Ríos',sofia)
  })
}

for(const order of ['antes','después']) {
  test('A13-001 elección '+order+' del contacto y limpieza del trato anterior',async({page:p})=>{
    await open(p)
    if(order==='antes') await pick(p,'Asesor',sofia)
    await pick(p,'Contacto',valeria)
    if(order==='después') await pick(p,'Asesor',sofia)
    await expect(owner(p)).toHaveValue(sofia)
    await pick(p,'Vincular a oportunidad',fiber)
    await prepare(p)
    await pick(p,'Contacto',diego)
    await expect(combo(p,'Vincular a oportunidad')).toHaveValue('')
    await save(p)
    await verify(p,'Diego Navarro',sofia)
  })
}

for(const route of ['Actividades','Oportunidades']) {
  test('A13-002 trato de inactivo desde '+route,async({page:p})=>{
    await deactivate(p)
    await pick(p,'Simular perfil','Asesor · Ana P.')
    if(route==='Actividades'){
      await open(p)
      await pick(p,'Contacto',valeria)
      await pick(p,'Vincular a oportunidad',fiber)
    } else {
      await p.getByRole('button',{name:'Oportunidades',exact:true}).click()
      await pick(p,'Cartera','Carlos R.')
      await p.getByRole('button',{name:'Agendar Corte láser de fibra'}).click()
    }
    await prepare(p)
    await expect(owner(p)).toHaveValue('')
    await save(p)
    await expect(p.getByRole('alert')).toContainText('Selecciona un asesor activo')
    await pick(p,'Asesor',sofia)
    await save(p)
    await verify(p,'Valeria Ríos',sofia)
    await expect(combo(p,'Vincular a oportunidad').locator('option:checked')).toHaveText(fiber)
  })
}

for(const [contact,expected] of [['Mario Guzmán',''],['Valeria Ríos','Carlos R.']]){
  test('Historial sin cambio de encargado para '+contact,async({page:p})=>{
    await deactivate(p)
    await allTasks(p)
    await task(p,contact).getByRole('button',{name:/Gestionar/}).click()
    await expect(owner(p)).toHaveValue(expected)
    await p.getByRole('textbox',{name:'Acción',exact:true}).fill(action)
    await save(p)
    const expired = p.getByRole('button',{name:'Guardar como vencida'})
    if(await expired.isVisible()) await expired.click()
    await expect(task(p,action)).toContainText(expected || 'Sin asignar')
    await task(p,action).getByRole('button',{name:/Gestionar/}).click()
    await expect(owner(p)).toHaveValue(expected)
  })
}
