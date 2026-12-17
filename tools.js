
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function scoreNiche(i){
  var red=[],missing=[],score=0;
  // Demand 20
  var demand=0;
  if(i.similar>=3)demand+=10;else if(i.similar===2)demand+=6;else if(i.similar===1)demand+=3;else{missing.push('Kam az kam 3 similar channels ka proof nahi hai.');}
  if(i.views==='regular')demand+=10;else if(i.views==='some')demand+=5;else{red.push('Regular views ka proof kamzor hai — sirf ek viral video par faisla mat karo.');}
  score+=demand;
  // Fresh 15
  var fresh=i.fresh>=3?15:i.fresh===2?10:i.fresh===1?5:0;
  if(i.fresh<1)missing.push('Fresh small channel (2-3 months, 20k subs se kam) nahi mila.');
  score+=fresh;
  // Competition 20
  var comp=0;
  if(i.competitors<10)comp+=12;else if(i.competitors<20)comp+=7;else if(i.competitors<40)comp+=3;else red.push('Exact angle mein competitors bohat zyada hain.');
  if(i.totalVideos<500)comp+=8;else if(i.totalVideos<=1000)comp+=5;else if(i.totalVideos<=3000)comp+=2;else red.push('Angle mein total videos bohat zyada hain — saturation risk hai.');
  score+=comp;
  // Budget 15
  var bud=i.budget>=15000?15:i.budget>=5000?11:i.budget>=1000?7:3;
  if(i.budget<5000)red.push('Budget kam hai — 3 months ka runway plan lazmi banao, paid tools abhi mat lo.');
  score+=bud;
  // Skill/device 15
  var skillMap={beginner:8,canva:11,capcut:13,advanced:15};
  var skill=skillMap[i.skill]||8;
  if(i.device==='mobile'&&i.skill==='beginner')skill=Math.min(skill,9);
  score+=skill;
  // Policy 10
  var pol=i.policy==='low'?10:i.policy==='medium'?5:0;
  if(i.policy==='high')red.push('Policy / reused-content risk HIGH hai — ye angle monetization ke liye khatarnak hai.');
  if(i.policy==='medium')red.push('Policy risk medium hai — original narration, visuals aur structure lazmi add karo.');
  score+=pol;
  // Monetization 5
  var mon=i.audience==='usa'?5:i.audience==='global'?4:2;
  score+=mon;
  score=Math.round(clamp(score,0,100));
  var verdict=score>=70?'Launch':score>=45?'Refine':'Reject';
  if(i.policy==='high')verdict='Reject';
  if(i.similar<1&&i.fresh<1)verdict='Reject';
  var plan=[];
  for(var n=1;n<=30;n++){
    var phase=n<=10?'Test batch: angle ke 10 mukhtalif topics, ek hi format rakho.':n<=20?'Jo topics par clicks aaye, unhi ki variations banao.':'Best 3 videos ka style repeat karo, kamzor topics drop karo.';
    plan.push('Video '+n+': '+phase);
  }
  return {score:score,verdict:verdict,red:red,missing:missing,plan:plan,
    parts:{demand:demand,fresh:fresh,competition:comp,budget:bud,skill:skill,policy:pol,monetization:mon}};
}
var RPM_PRESETS={ // USD per 1000 views, educational estimate ranges only
  education:[4,9,18],finance:[10,22,45],technology:[5,12,25],entertainment:[1,3,7],
  stories:[1.5,4,9],science:[3,7,15],psychology:[2,5,11],gaming:[1,2.5,6],general:[1.5,4,9]
};
function calcRPM(i){
  var base=RPM_PRESETS[i.category]||RPM_PRESETS.general;
  var countryMult=i.country==='usa'?1:i.country==='mixed'?0.55:i.country==='pakistan'?0.18:0.4;
  var formatMult=i.format==='shorts'?0.08:1;
  var lenMult=i.format==='shorts'?1:(i.length>=8?1.15:i.length>=4?1:0.8);
  var rpm=base.map(function(v){return v*countryMult*formatMult*lenMult;});
  var revenue=rpm.map(function(v){return v*i.views/1000;});
  var rate=i.rate>0?i.rate:280;
  function conv(usd){return i.currency==='PKR'?usd*rate:usd;}
  var revConv=revenue.map(conv);
  var costConv=i.cost||0;
  var net=revConv.map(function(v){return v-costConv;});
  var goalUSD=i.currency==='PKR'?(i.goal||0)/rate:(i.goal||0);
  var viewsForGoal=rpm[1]>0?Math.ceil(goalUSD/rpm[1]*1000):0;
  var costUSD=i.currency==='PKR'?costConv/rate:costConv;
  var breakEven=rpm[1]>0?Math.ceil(costUSD/rpm[1]*1000):0;
  return {rpm:rpm,revenue:revConv,net:net,viewsForGoal:viewsForGoal,breakEven:breakEven,currency:i.currency};
}
function generateIdeas(i){
  var angle=(i.angle||i.category||'faceless topic').trim();
  var formats={
    list:['{n} {angle} Facts Jo Log Ghalat Samajhte Hain','{angle}: {n} Cheezein Jo Har Beginner Ko Pata Honi Chahiyein'],
    levels:['{angle} Levels Explained — Level 1 se Level 10 Tak','{angle} Kitna Dangerous Ho Sakta Hai? Har Level Samjho'],
    story:['{angle} Ki Woh Kahani Jo Kam Log Jante Hain','Ek Raat Mein {angle} Ne Sab Badal Diya'],
    comparison:['{angle} vs Aam Tareeqa — Asal Farq Kya Hai?','{angle} Ke 2 Tareeqay: Kaunsa Behtar Hai?'],
    explainer:['{angle} Asaan Alfaaz Mein Samjho','{angle} Kaam Kaise Karta Hai? Step by Step'],
    quiz:['{angle} Quiz — Kitne Jawab Sahi De Sakte Ho?','{angle} Par Apna Knowledge Test Karo']
  };
  var hooks=['Pehle 5 seconds mein sab se hairan karne wali baat rakho.','Ek sawal se shuru karo jiska jawab akhir mein mile.','Galat fehmi se shuru karo, phir asal haqeeqat dikhao.'];
  var thumbs=['YEH KYA HUA?','LEVEL 10?','GALAT SAMJHA!','ASAL SACH','HAIRAN KUN!','STOP!'];
  var topics=['shuruaat aur tareekh','sab se bari galat fehmi','level by level farq','real example','aam logon ki ghaltiyan','expert tareeqa','kam budget wala tareeqa','mobile par kaise karein','USA audience ke liye angle','policy-safe original tareeqa',
  'pehla step','dusra step','tools jo chahiyein','waqt kitna lagta hai','result kaise check karein','common sawal jawab','myth vs fact','chhota case study','beginner checklist','advanced tips',
  'galti number ek','galti number do','sahi order','quality check','title ka farq','thumbnail ka farq','retention trick','series part one','series part two','final summary'];
  var tmpl=formats[i.format]||formats.explainer;
  var out=[];
  for(var n=0;n<i.count;n++){
    var title=tmpl[n%tmpl.length].replace('{angle}',angle).replace('{n}',String(5+(n%6)));
    out.push({topic:angle+' — '+topics[n%topics.length],title:title,hook:hooks[n%hooks.length],thumb:thumbs[n%thumbs.length],
      note:'Apni original narration, apne visuals aur apna structure add karo. Kisi competitor ka title ya script copy mat karo.'});
  }
  return out;
}
if(typeof module!=='undefined'&&module.exports){module.exports={scoreNiche:scoreNiche,calcRPM:calcRPM,generateIdeas:generateIdeas};}
