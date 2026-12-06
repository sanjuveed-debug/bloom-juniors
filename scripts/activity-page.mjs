// Follow the visible page controls instead of assuming every activity is on one screen.
export async function activityButton(page, name) {
  const scope=page.locator('.activity-library')
  await scope.waitFor({state:'visible'})
  const previous=scope.getByRole('button',{name:'Previous pictures',exact:true})
  while(await previous.count()&&await previous.isEnabled())await previous.click()
  for(let index=0;index<12;index++){
    const button=scope.getByRole('button',{name,exact:true})
    if(await button.count())return button
    const more=scope.getByRole('button',{name:'More pictures',exact:true})
    if(!await more.count()||!await more.isEnabled())break
    await more.click()
  }
  throw Error(`Activity button unavailable: ${name}`)
}
