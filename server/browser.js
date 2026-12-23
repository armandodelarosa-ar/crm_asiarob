import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'

export async function browserTest(port,password){
 const vite=await preview({configFile:false,preview:{host:'127.0.0.1',port:0,
   proxy:{'/api':'http://127.0.0.1:'+port}}})
 let browser
 try {
  browser=await chromium.launch({channel:'msedge',headless:true})
  const page=await browser.newPage({viewport:{width:1500,height:950}})
  const issues=[]
  page.on('pageerror',err=>{issues.push(err.message); console.error(err.message)})
  page.setDefaultTimeout(6000)
  const url='http://127.0.0.1:'+vite.httpServer.address().port
  const button=name=>page.getByRole('button',{name,exact:true}).first()
  const login=async()=>{
    await page.goto(url)
    await page.locator('[name=name]').fill('Admin')
    await page.locator('[name=password]').fill(password)
    await button('Entrar').click()
    await button('Salir').waitFor()
  }
  await login()
  await button('Nuevo contacto').click()
  await page.locator('#lead-celular').fill('5512349876')
  await page.locator('#lead-nombres').fill('Persona')
  await page.locator('#lead-apellidos').fill('Persistente')
  await button('Guardar contacto').click()
  await page.getByText('Persona Persistente',{exact:true}).first().waitFor()
  await button('Compartir o reasignar').click()
  for(const name of ['Luis','Elena']) await page.getByRole('checkbox',{name,exact:true}).check()
  const percentage=name=>page.getByRole('spinbutton',{name:'Porcentaje de '+name})
  await percentage('Luis').fill('80')
  await percentage('Elena').fill('25')
  assert.ok(await button('Compartir (2)').isDisabled())
  await percentage('Luis').fill('30.25')
  await button('Compartir (2)').click()
  for(const name of ['Luis','Elena']) await button('Retirar a '+name).waitFor()
  await percentage('Elena').fill('40')
  await button('Guardar porcentajes').click()
  await button('Guardar porcentajes').waitFor({state:'hidden'})
  await login()
  const sharedButton=page.getByRole('row').filter({hasText:'Persona Persistente'}).getByRole('button',{name:'Ver compartidos'})
  await sharedButton.click()
  const dialog=page.getByRole('dialog',{name:'Compartidos'})
  await dialog.waitFor()
  for(const [name,percent] of [['Luis','30.25 %'],['Elena','40 %']])
    assert.equal(await dialog.locator('dl > div').filter({hasText:name}).locator('dd').innerText(),percent)
  await dialog.getByRole('button',{name:'Cerrar'}).click()
  await dialog.waitFor({state:'hidden'})
  await page.getByRole('button',{name:/Persona Persistente/}).first().click()
  await button('Compartir o reasignar').click()
  for(const name of ['Luis','Elena']) await button('Retirar a '+name).waitFor()
  assert.equal(await percentage('Luis').inputValue(),'30.25')
  assert.equal(await percentage('Elena').inputValue(),'40')
  await login()
  await button('Empresas').click()
  await button('Nueva empresa').click()
  await page.getByLabel('Nombre de la empresa').fill('Empresa de prueba')
  await button('Crear empresa').click()
  await page.getByRole('heading',{name:'Empresa de prueba'}).waitFor()
  const picker=page.getByLabel('Contacto para asignar')
  const option=await picker.locator('option').filter({hasText:'Persona Persistente'}).getAttribute('value')
  await picker.selectOption(option)
  await button('Asignar contacto').click()
  await button('Persona Persistente').waitFor()
  await login()
  await button('Empresas').click()
  await page.getByRole('button',{name:/Empresa de prueba/}).click()
  await button('Persona Persistente').waitFor()
  for(const name of ['Oportunidades','Actividades','Empresas','Correos masivos','Dashboard','Contactos']){
    await button(name).click()
    await page.locator('nav [aria-current=page]').getByText(name).or(page.locator('nav [aria-current=page]').filter({hasText:name})).first().waitFor()
  }
  await button('Configuración de sistemas').click()
  await button('Salir').click()
  await button('Entrar').waitFor()
  let calls=0
  page.on('request',r=>{if(r.url().includes('/api/')) calls++})
  await page.goto(url+'/?demo=1')
  await page.locator('select[aria-label="Simular perfil"]').waitFor({state:'attached'})
  assert.equal(await page.getByText('Persona Persistente').count(),0)
  assert.equal(calls,0)
  assert.deepEqual(issues,[])
 } finally {await browser?.close();await vite.close()}
}
