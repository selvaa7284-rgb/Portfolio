
(function(){
const dim=/\b\d+(?:\.\d+)?\s*(?:x|×|by)\s*\d+(?:\.\d+)?(?:\s*(?:x|×|by)\s*\d+(?:\.\d+)?)?\s*(?:inches|in\b|cm\b|mm\b|")/i;
function review(title,bullets){const t=(title+'\n'+bullets).replace(/[“”″]/g,'"'), count=bullets.trim().split(/\n+/).filter(Boolean).length;
return [
["Product title",title.trim().length>=12,"The title gives you enough text to review. Confirm that it identifies the item.","Add a descriptive title that makes the item and important variation clear."],
["Key measurements",dim.test(t),"At least one dimension pair has units. Check which part of the product it measures.","Give the measurements and units explicitly, for example 8 × 5 in."],
["Usable area vs. overall size",!/\b(?:usable|working|overall|inner|outer dimensions)\b/i.test(t)||/\b(?:usable|working|inner)\b/i.test(t)&&/\b(?:overall|outer)\b/i.test(t),"No obvious size-label gap from this text. Confirm against the product and photos.","If usable size and overall size differ, label both clearly."],
["What’s in the box",/\b(?:includes?|included|in the box|package contents|box contents|comes with|you get)\b/i.test(t),"The copy mentions package contents. Confirm every item against the packed unit.","Add one line that lists everything a buyer actually receives."],
["Accessory expectations",!/\b(?:compatible with|works with|made for|fits)\b/i.test(t)||/\b(?:not included|sold separately|only)\b/i.test(t),"No obvious accessory wording gap from the text. Compare the listing photos too.","Name any compatible accessory that is shown or mentioned but sold separately."],
["Bullet coverage",count>=3,"There are at least three separate points. Confirm each adds a useful detail.","Use separate bullets for the main benefit, specifications, and box contents."]
];}
if(typeof module!=="undefined") module.exports={review};else window.reviewListing=review;
})();
const el=id=>document.getElementById(id);
const form=el('checker'), title=el('title'), bullets=el('bullets'), status=el('status');
const results=el('results'), findings=el('findings'), error=el('error'), empty=el('empty');
function run(focus){
 if(!title.value.trim()&&!bullets.value.trim()){resetResults();error.hidden=false;title.focus();return}
 error.hidden=true;
 const rows=window.reviewListing(title.value,bullets.value);
 findings.replaceChildren();
 for(const [name,ok,good,fix] of rows){
  const li=document.createElement('li');li.className=ok?'row ok':'row';
  const icon=document.createElement('span');icon.className='icon';icon.textContent=ok?'✓':'!';icon.setAttribute('aria-hidden','true');
  const detail=document.createElement('div'), heading=document.createElement('strong'), more=document.createElement('p');
  heading.textContent=(ok?'Looks covered: ':'Review: ')+name;more.textContent=ok?good:fix;
  detail.append(heading,more);li.append(icon,detail);findings.append(li);
 }
 const passes=rows.filter(row=>row[1]).length;
 status.textContent=passes+' of '+rows.length+' checks look covered';
 results.hidden=false;empty.hidden=true;el('fill').style.width=(100*passes/rows.length)+'%';
 if(focus)status.focus();
}
function resetResults(){status.textContent='Ready when you are';results.hidden=true;empty.hidden=false;findings.replaceChildren();el('fill').style.width='0%';error.hidden=true}
form.addEventListener('submit',e=>{e.preventDefault();run(true)});
form.addEventListener('reset',resetResults);
el('sample').addEventListener('click',()=>{
 title.value='Reusable bento lunch box with divider';
 bullets.value='Overall size: 8 × 5 in.\nFits most insulated lunch bags.\nWorks with small cutlery sets.';
 run(true);
});

