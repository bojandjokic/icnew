/* Living Kingdom: meaningful occupations and one shared experience model.
   Use the existing 0–999 XP scale, including old saves and relief workers. */
(function(){
"use strict";
const baseDuty=duty98,basePut=put,baseUI=ui;
const workStates=['husbandry','pastureRest','maintenance','cultivate','mill','smith','craft','stock','retail','teach','study','healWork'];
for(const [i,sr,en] of [
 [0,'Uzgoj stoke','Tending livestock'],[1,'Odmor pašnjaka','Resting pasture'],
 [2,'Održavanje','Maintenance'],[3,'Obrada zemlje','Cultivating'],
 [4,'Mlevenje','Milling'],[5,'Kovanje','Forging'],[6,'Izrada robe','Crafting'],
 [7,'Skladištenje','Handling stock'],[8,'Trgovina','Trading'],
 [9,'Podučavanje','Teaching'],[10,'Istraživanje','Studying'],[11,'Lečenje drugih','Treating patients']
])names98[workStates[i]]=[sr,en];
duty98=function(b){
 const state=baseDuty(b);
 if(state!=='work')return state;
 const k=b[2],y=b[5]||{};
 if(k===11)return y.lkRest?'pastureRest':y.mode?'husbandry':'cultivate';
 if(k===86)return 'maintenance';
 if(k===3)return 'cultivate';
 if(k===4)return 'mill';
 if(k===15||k===16)return 'smith';
 if(k===34)return 'stock';
 if(k===6||k===80)return 'retail';
 if(k===71)return 'teach';
 if(k===35||k===72)return 'study';
 if(k===70)return 'healWork';
 if(k>=23&&recipes[k-23])return 'craft';
 return state;
};
function skill(p,k){
 if(!p)return 0;
 const x=p.skills120??={};
 // Migrate existing career from earlier releases without moving XP between jobs.
 if(x[k]==null&&p.lkCareer?.skills?.[String(k)])x[k]=Math.min(999,Math.round(p.lkCareer.skills[String(k)]*3));
 if(x[k]==null&&Object.keys(x).length===0&&p.job?.[2]===k&&Number.isFinite(p.xp))x[k]=Math.max(0,Math.min(999,p.xp));
 return Number.isFinite(x[k])?x[k]:0;
}
xp120=function(p,b,y){
 if(!p||p.mind98?.away||b[4]||yard(b).lkRest&&b[2]===11&&yard(b).mode)return;
 const k=b[2],xp=skill(p,k),a=p.skills120;
 const mentor=xp<150&&s.world.people.some(other=>other!==p&&(other.job?.[2]===k||other.cover99?.kind===k)&&other.skills120?.[k]>=300);
 p.xp=a[k]=Math.min(999,xp+(mentor?2:1));y.skill=p.xp;
};
put=function(b,amount){
 // A relief worker's own knowledge applies to the output completed during their shift.
 const p=staff98.get(b);
 if(p&&!p.mind98?.away)yard(b).skill=skill(p,b[2]);
 return basePut(b,amount);
};
ui=function(){
 baseUI();
 if(!$('menu').hidden||tab!==7)return;
 const b=s.build[selected];if(!b||b[3])return;
 const p=staff98.get(b)||s.world.people?.find(p=>p.id===b[5]?.resident);
 if(!p)return;
 const xp=skill(p,b[2]),el=document.createElement('section');el.className='lk-pasture';
 const title=document.createElement('strong');title.textContent=L('Zanat i iskustvo','Occupation & experience');el.append(title);
 for(const line of [
 p.name+' · '+rank120(xp)+' · '+xp+' XP',
 L('Stanje: ','State: ')+name98(mind98(p).state),
 L('Bonus proizvodnje: ','Output bonus: ')+(capacity[b[2]]?L('ograničeno nalazištem','limited by deposit'):'+'+[0,10,20,35][grade120(xp)]+'%')
 ]){const small=document.createElement('small');small.textContent=line;el.append(small);}
 const meter=document.createElement('progress');meter.max=300;meter.value=Math.min(300,xp);el.append(meter);
 $('panel').append(el);
};
window.LivingCareers=Object.freeze({skill});
})();
