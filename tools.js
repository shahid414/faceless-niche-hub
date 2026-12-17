
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function scoreNiche(i){
  var red=[],missing=[],score=0;
  var demand=0;
  if(i.similar>=3)demand+=10;else if(i.similar===2)demand+=6;else if(i.similar===1)demand+=3;else{missing.push('No proof of at least 3 similar channels yet.');}
  if(i.views==='regular')demand+=10;else if(i.views==='some')demand+=5;else{red.push('Regular-views proof is weak — do not decide based on one viral video.');}
  score+=demand;
  var fresh=i.fresh>=3?15:i.fresh===2?10:i.fresh===1?5:0;
  if(i.fresh<1)missing.push('No fresh small channel found (2-3 months old, under 20k subscribers).');
  score+=fresh;
  var comp=0;
  if(i.competitors<10)comp+=12;else if(i.competitors<20)comp+=7;else if(i.competitors<40)comp+=3;else red.push('There are too many competitors in this exact angle.');
  if(i.totalVideos<500)comp+=8;else if(i.totalVideos<=1000)comp+=5;else if(i.totalVideos<=3000)comp+=2;else red.push('There are too many total videos in this angle — saturation risk.');
  score+=comp;
  var bud=i.budget>=15000?15:i.budget>=5000?11:i.budget>=1000?7:3;
  if(i.budget<5000)red.push('Budget is low — plan a 3-month runway and do not buy paid tools yet.');
  score+=bud;
  var skillMap={beginner:8,canva:11,capcut:13,advanced:15};
  var skill=skillMap[i.skill]||8;
  if(i.device==='mobile'&&i.skill==='beginner')skill=Math.min(skill,9);
  score+=skill;
  var pol=i.policy==='low'?10:i.policy==='medium'?5:0;
  if(i.policy==='high')red.push('Policy / reused-content risk is HIGH — this angle is dangerous for monetization.');
  if(i.policy==='medium')red.push('Policy risk is medium — add original narration, visuals and structure.');
  score+=pol;
  var mon=i.audience==='usa'?5:i.audience==='global'?4:2;
  score+=mon;
  score=Math.round(clamp(score,0,100));
  var verdict=score>=70?'Launch':score>=45?'Refine':'Reject';
  if(i.policy==='high')verdict='Reject';
  if(i.similar<1&&i.fresh<1)verdict='Reject';
  var plan=[];
  for(var n=1;n<=30;n++){
    var phase=n<=10?'Test batch: 10 different topics in the angle, keep one format.':n<=20?'Make variations of the topics that earned clicks.':'Repeat the style of your best 3 videos and drop weak topics.';
    plan.push('Video '+n+': '+phase);
  }
  return {score:score,verdict:verdict,red:red,missing:missing,plan:plan,
    parts:{demand:demand,fresh:fresh,competition:comp,budget:bud,skill:skill,policy:pol,monetization:mon}};
}
var RPM_PRESETS={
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
    list:['{n} {angle} Facts Most People Get Wrong','{angle}: {n} Things Every Beginner Should Know'],
    levels:['{angle} Levels Explained — From Level 1 to Level 10','How Dangerous Can {angle} Get? Every Level Explained'],
    story:['The {angle} Story Few People Know','How {angle} Changed Everything in One Night'],
    comparison:['{angle} vs the Normal Way — What Is the Real Difference?','2 Ways to Do {angle}: Which Is Better?'],
    explainer:['{angle} Explained in Simple Words','How Does {angle} Work? Step by Step'],
    quiz:['{angle} Quiz — How Many Can You Get Right?','Test Your Knowledge of {angle}']
  };
  var hooks=['Put the most surprising point in the first 5 seconds.','Start with a question whose answer comes at the end.','Start with a common myth, then show the real fact.'];
  var thumbs=['WHAT HAPPENED?','LEVEL 10?','WRONG IDEA!','THE REAL TRUTH','SHOCKING!','STOP!'];
  var topics=['the beginning and history','the biggest misconception','level-by-level differences','a real example','common mistakes people make','the expert approach','the low-budget approach','how to do it on mobile','the angle for a USA audience','the policy-safe original approach',
  'the first step','the second step','tools you need','how long it takes','how to check results','common questions answered','myth vs fact','a short case study','a beginner checklist','advanced tips',
  'mistake number one','mistake number two','the right order','a quality check','the title difference','the thumbnail difference','a retention trick','series part one','series part two','the final summary'];
  var tmpl=formats[i.format]||formats.explainer;
  var out=[];
  for(var n=0;n<i.count;n++){
    var title=tmpl[n%tmpl.length].replace('{angle}',angle).replace('{n}',String(5+(n%6)));
    out.push({topic:angle+' — '+topics[n%topics.length],title:title,hook:hooks[n%hooks.length],thumb:thumbs[n%thumbs.length],
      note:'Add your own original narration, visuals and structure. Do not copy a competitor title or script.'});
  }
  return out;
}
if(typeof module!=='undefined'&&module.exports){module.exports={scoreNiche:scoreNiche,calcRPM:calcRPM,generateIdeas:generateIdeas};}
