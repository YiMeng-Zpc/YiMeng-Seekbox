const { chromium } = require('../../app/auth/node_modules/playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
(async () => {
 const browser = await chromium.launch({ executablePath: path.resolve(__dirname, '../../app/auth/chromium/chrome-headless-shell'), headless: true, args: ['--no-sandbox'] });
 try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = []; page.on('pageerror', e => { errors.push(e.message); console.error('PAGEERROR',e.message); });
  const now = Date.now(), requests = [];
  const accounts = [{ id:'a0',provider:'quark',name:'夸克主账号',status:'ready',last_error:'' },{ id:'a1',provider:'baidu',name:'百度主账号',status:'expired',last_error:'登录已失效' }];
  const providers = [{id:'quark',name:'夸克网盘',root_id:'0',qr_login:true,credential_fields:[]},{id:'baidu',name:'百度网盘',root_id:'/',qr_login:true,credential_fields:[]}];
  const req = { account_id:'a0',title:'待核对分享',share_url:'https://pan.quark.cn/s/test',password:'',destination_id:'old',destination_name:'/原目录',request_id:'old',filter_ads:true };
  const subs = [{...req,id:'p0',provider:'quark',interval_minutes:60,enabled:true,status:'error',last_error:'转存结果未确认',transferred:1,created_at:now,last_checked_at:now,next_check_at:now+60000},{...req,id:'p1',account_id:'a1',provider:'baidu',title:'账号过期计划',interval_minutes:60,enabled:true,status:'error',last_error:'网盘登录已失效',transferred:0,created_at:now,last_checked_at:now,next_check_at:now+60000}];
  const jobs = [{id:'j0',account_id:'a0',provider:'quark',subscription_id:'',title:'一次转存',status:'failed',saved:0,skipped:0,total:1,error:'结果未确认，请到网盘核对',destination_name:'/原目录',created_at:now,finished_at:now}];
  await page.route('**/api/**', async route => {
   const r=route.request(), u=new URL(r.url()), pathname=u.pathname.replace(/^\/app\/fn-seekbox(?=\/api\/)/, ''); if (!pathname.startsWith('/api/')) return route.continue(); requests.push({pathname,method:r.method(),body:r.postData()}); let data={};
   if(pathname.endsWith('/cloud/accounts')) data={accounts};
   else if(pathname.endsWith('/cloud/providers')) data={providers};
   else if(pathname.endsWith('/cloud/jobs/j0/recovery')) data={request:req};
   else if(pathname.endsWith('/cloud/jobs')) data={jobs};
   else if(pathname.endsWith('/cloud/subscriptions')) data={subscriptions:subs};
   else if(pathname.includes('/folders')) data={folders:u.searchParams.get('parent')==='new'?[]:[{id:'new',name:'新目录'}]};
   else if(pathname.endsWith('/subscriptions/p0/destination')) { Object.assign(subs[0],r.postDataJSON(),{enabled:false,status:'paused',last_error:'',transferred:0});data={subscription:subs[0]}; }
   else if(pathname.endsWith('/cloud/transfers')) data={job:{...jobs[0],id:'j1',status:'queued'}};
   else if(pathname.endsWith('/cloud/center/sites')) data={sites:[]};
   else if(pathname.endsWith('/cloud/center')) data={config:{daily_enabled:false,reporting_enabled:false},sites:[]};
   else if(pathname.endsWith('/cloud/function-checks')) data={checks:[]};
   else if(pathname.endsWith('/cloud/qr')) data={session:{id:'qr',status:'starting',provider:'baidu',message:'正在获取'}};
   else if(pathname.endsWith('/health')) data={status:'ok',plugins:[]};
   await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
  });
  await page.goto(process.env.SEEKBOX_PREVIEW_URL || 'http://127.0.0.1:5178/');
  const nav=page.locator('.workspace-navigation');await nav.getByRole('button',{name:'我的追更',exact:true}).click();
  const plan=page.locator('.plan').filter({hasText:'待核对分享'});await plan.waitFor();
  assert.match(await plan.innerText(),/累计保存：1 个/);assert.match(await plan.innerText(),/下次检查/);assert.match(await plan.innerText(),/转存结果未确认/);
  await plan.locator('.plan-toggle').click();await plan.getByRole('button',{name:'重新选择目录'}).click();
  let dialog=page.getByRole('dialog',{name:'重新选择保存目录'});await dialog.waitFor();assert.match(await dialog.innerText(),/可能再次保存相同文件/);
  await dialog.locator('.cloud-folder').filter({hasText:'新目录'}).click();const submit=dialog.getByRole('button',{name:'保存新目录并暂停'});assert(await submit.isDisabled());await dialog.getByLabel('我已核对原目录，了解新目录可能再次保存相同文件').check();await submit.click();await page.getByText('目录已更改，追更已暂停。核对旧目录后，可手动恢复追更。').waitFor();
  assert.equal(subs[0].destination_id,'new');assert.equal(subs[0].enabled,false);
  await nav.getByRole('button',{name:'转存记录',exact:true}).click();const record=page.locator('.records-list');await record.getByRole('button',{name:'日志'}).click();assert.match(await record.innerText(),/夸克主账号 的 \/原目录/);await record.getByRole('button',{name:'重新选择目录'}).click();dialog=page.getByRole('dialog',{name:'重新选择保存目录'});await dialog.waitFor();await dialog.locator('.cloud-folder').filter({hasText:'新目录'}).click();await dialog.getByLabel('我已核对原目录，了解新目录可能再次保存相同文件').check();await dialog.getByRole('button',{name:'向新目录转存'}).click();await page.getByText('已提交新的转存任务，请在转存记录查看结果。').waitFor();
  const transfer=requests.find(r=>r.pathname.endsWith('/cloud/transfers'));assert.equal(JSON.parse(transfer.body).destination_id,'new');assert.notEqual(JSON.parse(transfer.body).request_id,'old');
  await nav.getByRole('button',{name:'我的追更',exact:true}).click();const expired=page.locator('.plan').filter({hasText:'账号过期计划'});await expired.locator('.plan-toggle').click();await expired.getByRole('button',{name:'重新连接 百度主账号'}).click();await page.getByRole('heading',{name:'重新连接账号'}).waitFor();await page.waitForTimeout(200);const qr=requests.find(r=>r.pathname.endsWith('/cloud/qr')&&r.method==='POST');assert.equal(JSON.parse(qr.body).account_id,'a1');
  await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);console.log('recovery, pause, destination confirmation, owner reconnect and mobile passed');
 } finally { await browser.close(); }
})().catch(e=>{ console.error(e);process.exitCode=1; });
