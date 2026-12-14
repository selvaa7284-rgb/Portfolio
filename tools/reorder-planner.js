const el=id=>document.getElementById(id);
const dollars=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const integer=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
const days=n=>Number.isFinite(n)?n.toFixed(1)+' days':'—';
function calcAcos({price,fees,cogs,other,returns}){
  const contrib=Math.round((price-fees-cogs-other-returns)*100)/100;
  return {contrib,acos:contrib/price*100,ceiling:Math.max(0,contrib)};
}
function calcStock({stock,incoming,rate,lead,buffer,coverage}){
  const supply=stock+incoming, minDays=lead+buffer;
  const up=n=>Math.ceil(n-1e-9);
  return {point:up(rate*minDays),order:Math.max(0,up(rate*coverage)-supply),onHand:stock/rate,total:supply/rate,wait:Math.max(0,(supply-up(rate*minDays))/rate),alert:stock/rate<lead&&incoming>0};
}
function showReport(target,rows,note){
  target.replaceChildren();
  if(rows.length){const dl=document.createElement('dl');dl.className='report';for(const [k,v] of rows){const wrap=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;wrap.append(dt,dd);dl.append(wrap)}target.append(dl)}
  if(note){const p=document.createElement('p');p.className='callout';p.textContent=note;target.append(p)}
}
function calculator(prefix,example,compute){
 const form=el(prefix+'-form'), output=el(prefix+'-result'), label=el(prefix+'-status');
 const inputs=Array.from(form.querySelectorAll('input'));const get=()=>Object.fromEntries(inputs.map(i=>[i.name,i.valueAsNumber]));
 function run(){
   if(!form.reportValidity())return;
   const data=get();
   if(Object.values(data).some(x=>!Number.isFinite(x)||x>100000000)){label.textContent='Enter reasonable positive values and try again.';output.replaceChildren();label.focus();return}
   const {title,rows,note}=compute(data);label.textContent=title;showReport(output,rows,note);label.focus();
 }
 form.addEventListener('submit',e=>{e.preventDefault();run()});
 form.addEventListener('input',()=>{if(output.childElementCount){output.replaceChildren();label.textContent='Numbers changed. Recalculate to update.'}});
 el(prefix+'-example').addEventListener('click',()=>{for(const i of inputs)i.value=example[i.name];run()});
 form.addEventListener('reset',()=>{label.textContent='Waiting for your numbers';output.replaceChildren()});
}
calculator('stock',{stock:120,incoming:30,rate:6,lead:21,buffer:7,coverage:45},data=>{
 if(data.coverage<data.lead+data.buffer)return {title:'Increase your target coverage days',rows:[],note:'Target coverage must be at least lead time plus the safety buffer.'};
 const x=calcStock(data);return {title:x.wait<=0?'Reorder point reached':'Review your next order in about '+days(x.wait),rows:[['Reorder point',integer.format(x.point)+' units'],['Suggested units to purchase',integer.format(x.order)+' units'],['Sellable stock covers',days(x.onHand)],['Coverage including eligible arrivals',days(x.total)]],note:x.alert?'On-hand stock alone may run out before replenishment. Confirm the arrival date of incoming units before relying on them.':''};
});

