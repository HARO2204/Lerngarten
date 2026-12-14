const MathMix=(()=>{
const types={add:'Plusaufgaben',sub:'Minusaufgaben',mul:'Malaufgaben',stem:'Stammaufgaben · 1×, 2×, 5×, 10×',branch:'Astaufgaben aus Stammaufgaben',branchDots:'Einmaleins verstehen · Punktefelder',div:'Geteiltaufgaben',shareDots:'Teilen verstehen · Verteilen',groupDots:'Teilen verstehen · Gruppen bilden',mulGap:'Malaufgaben mit Lücke',divGap:'Geteiltaufgaben mit Lücke',dots:'Punktebilder · Malrechnen',family:'Aufgabenfamilien · Mal und Geteilt',jumps:'Malrechnen am Zahlenstrahl',missing:'Ergänzungsaufgaben',neighbors:'Nachbarzahlen',sequence:'Zahlenfolgen',snake:'Kopfrechenschlangen',house:'Mathehäuser',pyramid:'Zahlenpyramiden',lovers:'Verliebte Zahlen · zur 10',story:'Sachaufgaben · Plus und Minus',mulStory:'Malgeschichten',shareStory:'Geteiltgeschichten · Verteilen',groupStory:'Geteiltgeschichten · Gruppen bilden'};
const defaults=()=>({version:1,max:100,level:2,seed:1,shuffle:false,answerSnake:false,fontScale:1,gapPosition:'mixed',gapDots:false,tables:[2,4,5],counts:{add:4,sub:4,mul:2,div:2,stem:0,branch:0,branchDots:0,shareDots:0,groupDots:0,mulGap:0,divGap:0,dots:0,family:0,jumps:0,missing:2,neighbors:0,sequence:0,snake:1,house:1,pyramid:1,lovers:0,story:0,mulStory:0,shareStory:0,groupStory:0}});
function normalize(s){
if(!s||typeof s!=='object'||!s.counts||typeof s.counts!=='object')return s;
return {...s,gapPosition:s.gapPosition===undefined?'mixed':s.gapPosition,gapDots:s.gapDots===undefined?false:s.gapDots,fontScale:s.fontScale===undefined?1:s.fontScale,answerSnake:s.answerSnake===undefined?false:s.answerSnake,tables:s.tables===undefined?[2,4,5]:s.tables,counts:{mul:0,div:0,stem:0,branch:0,branchDots:0,shareDots:0,groupDots:0,mulGap:0,divGap:0,dots:0,family:0,jumps:0,mulStory:0,shareStory:0,groupStory:0,...s.counts}};
}
function valid(s){s=normalize(s);return !!s&&s.version===1&&[10,20,50,100,1000].includes(s.max)&&[1,2,3].includes(s.level)&&Number.isInteger(s.seed)&&typeof s.shuffle==='boolean'&&typeof s.answerSnake==='boolean'&&typeof s.gapDots==='boolean'&&['a','b','result','mixed'].includes(s.gapPosition)&&[1,1.2,1.4].includes(s.fontScale)&&Array.isArray(s.tables)&&s.tables.length>0&&s.tables.every(n=>Number.isInteger(n)&&n>=1&&n<=10)&&new Set(s.tables).size===s.tables.length&&s.counts&&Object.keys(s.counts).every(k=>Object.hasOwn(types,k))&&Object.keys(types).every(k=>Number.isInteger(s.counts[k])&&s.counts[k]>=0&&s.counts[k]<=20)&&Object.values(s.counts).reduce((a,n)=>a+n,0)>=1&&Object.values(s.counts).reduce((a,n)=>a+n,0)<=60}
function build(s){s=normalize(s);if(s&&Array.isArray(s.tables)&&s.tables.length===0)throw Error('Wähle mindestens eine Einmaleinsreihe.');if(!valid(s))throw Error('Wähle insgesamt 1 bis 60 Aufgaben, je Aufgabenart höchstens 20.');let seed=s.seed;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},int=(a,b)=>a+Math.floor(random()*(b-a+1)),pick=a=>a[int(0,a.length-1)],tasks=[];
const facts=[];
for(const table of s.tables)for(let factor=1;factor<=10;factor++){
if(table*factor<=s.max)facts.push({table,factor});
}
if((s.counts.mul||s.counts.div||s.counts.mulGap||s.counts.divGap||s.counts.dots||s.counts.family||s.counts.jumps||s.counts.mulStory||s.counts.shareStory||s.counts.groupStory||s.counts.shareDots||s.counts.groupDots)&&!facts.length)throw Error('Für diese Reihen ist der Zahlenraum zu klein. Wähle einen größeren Zahlenraum oder eine kleinere Reihe.');
const stemFactors=[1,2,5,10];
const branchPlans={
3:{left:1,right:2,operation:'+'},
4:{left:5,right:1,operation:'−'},
6:{left:5,right:1,operation:'+'},
7:{left:5,right:2,operation:'+'},
8:{left:10,right:2,operation:'−'},
9:{left:10,right:1,operation:'−'}
};
const stemFacts=facts.filter(f=>stemFactors.includes(f.factor));
const branchFacts=facts.filter(f=>{
const plan=branchPlans[f.factor];
return plan&&plan.left*f.table<=s.max&&plan.right*f.table<=s.max;
});
if(s.counts.stem&&!stemFacts.length)throw Error('Für diese Stammaufgaben ist der Zahlenraum zu klein. Wähle einen größeren Zahlenraum oder eine kleinere Malreihe.');
if((s.counts.branch||s.counts.branchDots)&&!branchFacts.length)throw Error('Für diese Astaufgaben samt Stammaufgaben ist der Zahlenraum zu klein. Wähle einen größeren Zahlenraum oder eine kleinere Malreihe.');
function equation(op){for(let i=0;i<100;i++){const a=int(0,s.max),limit=op==='+'?s.max-a:a;if(limit<1)continue;const b=int(1,s.level===1?Math.min(9,limit):limit),result=op==='+'?a+b:a-b,easy=op==='+'?a%10+b%10<10:a%10>=b%10;if(s.level===1&&!easy)continue;return{a,b,result,op}}return{a:1,b:1,result:op==='+'?2:0,op}}
for(const [type,count]of Object.entries(s.counts))for(let j=0;j<count;j++){let t={type};
if(type==='stem'||type==='branch'||type==='branchDots'){
const pool=type==='stem'?stemFacts:branchFacts;
const fact=pick(pool);
Object.assign(t,{a:fact.factor,b:fact.table,result:fact.factor*fact.table,op:'·',slot:'result'});
if(type!=='stem')t.plan={...branchPlans[fact.factor]};
if(type==='branchDots'){
const other={3:{left:1,right:1,operation:'+'},4:{left:5,right:2,operation:'−'},6:{left:2,right:2,operation:'+'},7:{left:5,right:1,operation:'+'},8:{left:10,right:1,operation:'−'},9:{left:10,right:2,operation:'−'}}[fact.factor];
t.options=[{...t.plan},{...other}];
t.correctOption=0;
if(int(0,1)){t.options.reverse();t.correctOption=1;}
}

}

if(type==='shareDots'||type==='groupDots'){
const {factor,table}=pick(facts),total=factor*table,share=type==='shareDots';
Object.assign(t,{a:total,b:table,result:factor,op:':',slot:'result',pictureGroups:share?table:factor,pictureItems:share?factor:table});
t.question=share?'Verteile '+total+(total===1?' Punkt':' Punkte')+' gleichmäßig auf '+table+' Teller. Wie viele Punkte kommen auf jeden Teller?':'Du hast '+total+(total===1?' Punkt.':' Punkte.')+' Lege je '+table+(table===1?' Punkt':' Punkte')+' auf einen Teller. Wie viele Teller brauchst du?';
t.response=share?'Auf jedem Teller '+(factor===1?'liegt 1 Punkt.':'liegen '+factor+' Punkte.'):'Ich brauche '+factor+' Teller.';
}

if(type==='family'){
const choices=facts.filter(f=>f.factor!==f.table);
const {table,factor}=pick(choices.length?choices:facts);
Object.assign(t,{a:factor,b:table,result:factor*table});
t.numbers=[t.a,t.b,t.result];
for(let i=2;i>0;i--){const k=int(0,i);[t.numbers[i],t.numbers[k]]=[t.numbers[k],t.numbers[i]]}
}
if(['mul','div','dots','jumps','mulGap','divGap'].includes(type)){
const {table,factor}=pick(facts);
const division=type==='div'||type==='divGap';
Object.assign(t,!division?{a:factor,b:table,result:factor*table,op:'·'}:{a:factor*table,b:table,result:factor,op:':'});
t.slot=['mulGap','divGap'].includes(type)?(s.gapPosition==='mixed'?pick(['a','b']):s.gapPosition):'result';
if(['mulGap','divGap'].includes(type)){t.pictureRows=factor;t.pictureColumns=table;}
}
if(['mulStory','shareStory','groupStory'].includes(type)){
const {factor,table}=pick(facts),total=factor*table;
const context=pick([
{one:'Beutel',many:'Beutel',each:'jedem Beutel',into:'jeden Beutel',a:'Ein Beutel',itemOne:'Murmel',itemMany:'Murmeln'},
{one:'Tüte',many:'Tüten',each:'jeder Tüte',into:'jede Tüte',a:'Eine Tüte',itemOne:'Keks',itemMany:'Kekse'},
{one:'Becher',many:'Becher',each:'jedem Becher',into:'jeden Becher',a:'Ein Becher',itemOne:'Stift',itemMany:'Stifte'}
]);
const things=n=>n+' '+(n===1?context.itemOne:context.itemMany);
const groups=n=>n+' '+(n===1?context.one:context.many);
if(type==='mulStory'){
Object.assign(t,{a:factor,b:table,result:total,op:'·',pictureGroups:factor,pictureItems:table});
t.question='Es gibt '+groups(factor)+'. In '+context.each+' '+(table===1?'ist ':'sind ')+things(table)+'. Wie viele '+context.itemMany+' sind es insgesamt?';
t.response='Es '+(total===1?'ist ':'sind ')+things(total)+' insgesamt.';
}else if(type==='shareStory'){
Object.assign(t,{a:total,b:table,result:factor,op:':',pictureGroups:table,pictureItems:factor});
t.question='Verteile '+things(total)+' gleichmäßig auf '+groups(table)+'. Wie viele '+context.itemMany+' kommen in '+context.into+'?';
t.response=context.a+' enthält '+things(factor)+'.';
}else{
Object.assign(t,{a:total,b:table,result:factor,op:':',pictureGroups:factor,pictureItems:table});
t.question='Du hast '+things(total)+'. In '+context.into+' '+(table===1?'kommt ':'kommen ')+things(table)+'. Wie viele '+context.many+' kannst du füllen?';
t.response='Du kannst '+groups(factor)+' füllen.';
}
t.pictureCaption='Die Rahmen zeigen die '+context.many+', die Punkte die '+context.itemMany+'.';
t.slot='result';
}
if(['add','sub','missing','story'].includes(type)){Object.assign(t,equation(type==='add'?'+':type==='sub'?'-':pick(['+','-'])));t.slot=type==='missing'?pick(['a','b']):'result';if(type==='story')t.question=t.op==='+'?'Für eine Themenwand liegen '+t.a+' Bildkarten bereit. Es kommen '+t.b+' dazu. Wie viele sind es jetzt?':'In einer Box liegen '+t.a+' Stifte. '+t.b+' werden herausgenommen. Wie viele bleiben?'}
if(type==='neighbors')t.value=int(1,s.max-1);
if(type==='sequence'){t.step=pick([1,2,5,10,100].filter(n=>4*n<=s.max));t.start=int(0,s.max-4*t.step);t.values=Array.from({length:5},(_,i)=>t.start+i*t.step)}
if(type==='snake'){t.values=[int(0,s.max)];t.ops=[];for(let n=0;n<4;n++){const a=t.values[n],op=a===0?'+':a===s.max?'-':pick(['+','-']),limit=op==='+'?s.max-a:a,b=int(1,Math.min(limit,s.level===1?5:Math.max(2,Math.floor(s.max/4))));t.ops.push({op,b});t.values.push(op==='+'?a+b:a-b)}}
if(type==='house'){t.total=int(2,s.max);t.rows=Array.from({length:4},()=>{const a=int(0,t.total);return[a,t.total-a]})}
if(type==='pyramid'){const lim=Math.max(1,Math.floor(s.max/4));t.base=[int(0,lim),int(0,lim),int(0,lim)];if(t.base.every(v=>v===0))t.base[1]=1;t.mid=[t.base[0]+t.base[1],t.base[1]+t.base[2]];t.top=t.mid[0]+t.mid[1]}
if(type==='lovers'){t.left=int(0,10);t.right=10-t.left}
tasks.push(t)}
if(s.shuffle)for(let i=tasks.length-1;i>0;i--){const j=int(0,i);[tasks[i],tasks[j]]=[tasks[j],tasks[i]]}tasks.forEach((t,i)=>t.index=i+1);return{s:{...s,counts:{...s.counts}},tasks}}
function solutionSnake(p,values,seed){
if(!values.length)return;
const numbers=[...values];
for(let i=numbers.length-1;i>0;i--){
seed=(Math.imul(seed,1664525)+1013904223)>>>0;
const j=seed%(i+1);
[numbers[i],numbers[j]]=[numbers[j],numbers[i]];
}
p.text(40,661,'Lösungsschlange · Finde die passenden Zahlen.',11,true);
const positions=numbers.map((value,index)=>{
const row=Math.floor(index/8),column=index%8;
return {value,x:79+(row%2?7-column:column)*62,y:688+row*38};
});
for(let i=1;i<positions.length;i++){
const previous=positions[i-1],current=positions[i];
if(previous.y===current.y)p.line(previous.x,previous.y,current.x,current.y,'#8ba774',16);
else p.path('M '+previous.x+' '+previous.y+' Q '+(previous.x+30)+' '+((previous.y+current.y)/2)+' '+current.x+' '+current.y,'#8ba774',16);
}
p.circle(48,688,15,'#8ba774');
p.circle(44,682,2,'#203d36');
p.line(33,693,28,695,'#567348',1);
for(const position of positions){
p.circle(position.x,position.y,17,'#edf3e5');
p.text(position.x,position.y+5,position.value,13,true,'#203d36','middle');
}
}
function pages(model,solutions=false,title='Mein Mathe-Mix'){if(title==='Mein Mathe-Mix'&&model.tasks.every(t=>['shareDots','groupDots'].includes(t.type)))title='Teilen verstehen · Punktebilder';const hasStem=model.tasks.some(t=>t.type==='stem'||t.type==='branch'||t.type==='branchDots'),hasDotTasks=model.tasks.some(t=>t.type==='branchDots'),hasStemTasks=model.tasks.some(t=>t.type==='stem');const all=[],s=model.s,scale=s.fontScale||1,subtitle='Zahlenraum 0 bis '+s.max+' · '+['Mit viel Hilfe','Mit wenig Hilfe','Selbstständig'][s.level-1];for(const answer of solutions?[false,true]:[false]){let p=MathA4.page(title,subtitle,{solution:answer}),y=151,pending=0,col=0,pageNumber=1,pageValues=[];const contentBottom=s.answerSnake?640:750;function explainStem(){if(hasStem){
if(hasDotTasks){
p.text(40,151,'Einmaleins verstehen · Punktefelder',12,true);
p.para(40,174,'Stammaufgaben: 1×, 2×, 5×, 10×. Astaufgaben: 3×, 4×, 6×, 7×, 8×, 9×.',515,11);
const instruction=s.level===1?'Verbinde jedes Punktefeld mit dem passenden Rechenweg. Ergänze das Ergebnis.':s.level===2?'Ergänze die Ergebnisse der Stammaufgaben und rechne die Astaufgabe aus.':'Zeichne das Punktefeld, zerlege es mit Stammaufgaben und notiere deinen Rechenweg.';
y=p.para(40,197,instruction,515,10.5,false,1.3)+15;
}else{if(hasStemTasks)p.text(40,151,'Rechne die Stammaufgaben.',12,true);p.para(40,hasStemTasks?174:151,'Stammaufgaben: 1×, 2×, 5×, 10×. Astaufgaben: 3×, 4×, 6×, 7×, 8×, 9×.',515,11);y=hasStemTasks?209:186}
}}explainStem();function flush(){if(col){y+=pending+14;col=0;pending=0}}function finish(){flush();if(s.answerSnake)solutionSnake(p,pageValues,s.seed+pageNumber);p.text(40,774,answer?'Lösungen zum selben Aufgabenblatt.':'___ Ich habe meine Ergebnisse überprüft.',9);all.push(p.finish())}function newPage(){finish();pageNumber++;p=MathA4.page(title,subtitle,{solution:answer,continuation:true});y=151;pending=0;col=0;pageValues=[];explainStem()}
for(const t of model.tasks){const full=scale>1||['snake','sequence','story','family','jumps','mulStory','shareStory','groupStory','branch','branchDots','shareDots','groupDots'].includes(t.type),baseHeight=['shareDots','groupDots'].includes(t.type)?MathA4.wrap(t.question,515/scale,12).length*16.8+246:t.type==='branchDots'?250:t.type==='branch'?204:['mulStory','shareStory','groupStory'].includes(t.type)?MathA4.wrap(t.question,515/scale,13).length*18.2+224:['mulGap','divGap'].includes(t.type)&&s.gapDots?244:t.type==='jumps'?228:t.type==='family'?246:t.type==='dots'?244:t.type==='snake'?100:t.type==='sequence'?66:t.type==='house'?191:t.type==='pyramid'?160:t.type==='lovers'?131:t.type==='story'?MathA4.wrap(t.index+'. '+t.question,515/scale,12.5).length*17.5+82:64,height=baseHeight*scale;if(full)flush();if(y+height>contentBottom)newPage();if(['add','sub','mul','div','mulGap','divGap','dots','missing','stem','branch','branchDots','shareDots','groupDots'].includes(t.type))pageValues.push(t.slot==='a'?t.a:t.slot==='b'?t.b:t.result);const x=40+(full?0:col*265),w=(full?515:250)/scale;p.beginGroup(x,y,scale);const titles={add:'Rechne plus.',sub:'Rechne minus.',mul:'Rechne mal.',stem:'',branchDots:'',shareDots:'Verteilen',groupDots:'Gruppen bilden',branch:'Baue die Astaufgabe aus Stammaufgaben.',div:'Rechne geteilt.',mulGap:'Ergänze die Malaufgabe.',divGap:'Ergänze die Geteiltaufgabe.',dots:'Zähle die Reihen und rechne mal.',family:'Finde die Aufgabenfamilie.',jumps:'Rechne mit gleich großen Sprüngen.',missing:'Ergänze.',neighbors:'Vorher und nachher.',sequence:'Setze die Folge fort.',snake:'Rechne im Kopf weiter.',house:'Jede Etage ergibt die Dachzahl.',pyramid:'Oben steht die Summe der zwei Steine darunter.',lovers:'Zusammen sind wir 10.',story:'Lies und rechne.',mulStory:'Lies die Malgeschichte.',shareStory:'Verteile gleichmäßig.',groupStory:'Bilde gleich große Gruppen.'};p.para(x,y,t.index+'.'+(titles[t.type]?' '+titles[t.type]:''),w,t.type==='pyramid'?10.5:11.5,true,1.25);
if(['add','sub','mul','div','mulGap','divGap','missing','stem'].includes(t.type)){const text=(t.slot==='a'&&!answer?'____':t.a)+' '+t.op+' '+(t.slot==='b'&&!answer?'____':t.b)+' = '+(t.slot==='result'&&!answer?'____':t.result);p.text(x,y+(['mulGap','divGap'].includes(t.type)&&s.gapDots?231:39),text,Math.min(19,w/Math.max(1,MathA4.width(text,1))),false)}
if(t.type==='branch'){
const {left,right,operation}=t.plan;
const leftResult=left*t.b,rightResult=right*t.b;
p.text(x+15,y+34,'Astaufgabe: '+t.a+' · '+t.b+' = '+(answer?t.result:'___'),17,true);
p.text(x+15,y+59,'Diese Stammaufgaben helfen:',11);
const cardWidth=(w-15)/2;
for(const [i,factor] of [left,right].entries()){
const xx=x+i*(cardWidth+15);
p.rect(xx,y+71,cardWidth,35,'#edf3e5','#92a084',5);
const value=answer||s.level===1?factor*t.b:'___';
p.text(xx+12,y+94,(answer||s.level<3?factor:'___')+' · '+t.b+' = '+value,17,true);
}
const first=answer||s.level<3?left:'___',second=answer||s.level<3?right:'___';
p.text(x+15,y+138,t.a+' · '+t.b+' = '+first+' · '+t.b+' '+operation+' '+second+' · '+t.b,16);
p.text(x+15,y+166,'= '+(answer?leftResult:'___')+' '+operation+' '+(answer?rightResult:'___')+' = '+(answer?t.result:'___'),17,true);
if(answer&&s.level===3)p.para(x+15,y+192,'Auch andere passende Zerlegungen mit Stammaufgaben gelten.',w-30,10);
}

if(t.type==='shareDots'||t.type==='groupDots'){
const share=t.type==='shareDots',picY=p.para(x,y+25,t.question,w,12)+8;
const shown=answer||s.level===1,emptyPlates=!answer&&s.level===2&&share;
const plateColumns=5,cellWidth=w/plateColumns;
if(shown||emptyPlates){
for(let group=0;group<t.pictureGroups;group++){
const cx=x+(group%plateColumns+.5)*cellWidth,cy=picY+27+Math.floor(group/plateColumns)*56;
p.circle(cx,cy,23,'#edf3e5');
p.path('M '+(cx-23)+' '+cy+' a 23 23 0 1 0 46 0 a 23 23 0 1 0 -46 0','#728c65',.8);
if(shown)for(let item=0;item<t.pictureItems;item++){
const row=Math.floor(item/5),rowCount=Math.min(5,t.pictureItems-row*5),col=item%5;
p.circle(cx+(col-(rowCount-1)/2)*7.5,cy+(row-(Math.ceil(t.pictureItems/5)-1)/2)*10,2.4,'#345e48');
}
}
}else if(s.level===2){
const columns=Math.min(t.a,t.b*Math.floor(10/t.b)),left=x+w/2-(columns-1)*11/2;
for(let item=0;item<t.a;item++)p.circle(left+(item%columns)*11,picY+10+Math.floor(item/columns)*11,2.8,'#345e48');
}else{
const left=x+6,gridWidth=w-12,gridHeight=112;
p.rect(left,picY,gridWidth,gridHeight,'white','#b7c3b0');
for(let xx=left+14;xx<left+gridWidth;xx+=14)p.line(xx,picY,xx,picY+gridHeight,'#e1e6dc',.5);
for(let yy=picY+14;yy<picY+gridHeight;yy+=14)p.line(left,yy,left+gridWidth,yy,'#e1e6dc',.5);
}
let caption=share?'Die Kreise zeigen die Teller.':'Jeder Teller bildet eine Gruppe.';
if(!answer&&s.level===2)caption=share?'Zeichne die Punkte gleichmäßig auf die Teller.':'Kreise immer '+t.b+(t.b===1?' Punkt ein.':' Punkte ein.');
if(!answer&&s.level===3)caption=share?'Zeichne die Teller und verteile die Punkte gleichmäßig.':'Zeichne die Punkte und fasse sie zu gleichen Gruppen zusammen.';
p.para(x,picY+123,caption,w,10.5);
const division=t.a+' : '+t.b+' = '+(answer?t.result:'___');
const multiplication=share?t.b+' · '+(answer?t.result:'___')+' = '+t.a:(answer?t.result:'___')+' · '+t.b+' = '+t.a;
const fit=(yy,label)=>p.text(x,yy,label,Math.min(16,w/Math.max(1,MathA4.width(label,1))),true);
fit(picY+151,'Geteilt: '+division);
fit(picY+179,'Malprobe: '+multiplication);
p.para(x,picY+209,answer?t.response:share?'Auf jedem Teller liegen ___ Punkte.':'Ich brauche ___ Teller.',w,12);
}

if(t.type==='branchDots'){
const {left,right,operation}=t.plan,minus=operation==='−',draw=answer||s.level<3;
const rx=x+180,rw=w-180,step=13,fieldRows=minus?left:t.a,top=y+54+(10-fieldRows)*step/2,fieldLeft=x+13+(10-t.b)*step/2;
const fit=(xx,yy,text,size=15,bold=false)=>p.text(xx,yy,text,Math.min(size,rw/Math.max(1,MathA4.width(text,1,bold))),bold);
p.text(x,y+28,t.a+' · '+t.b+' = '+(answer?t.result:'___'),17,true);
if(draw){
const rows=minus?left:t.a;
for(let row=0;row<rows;row++)for(let column=0;column<t.b;column++){
const xx=fieldLeft+column*step,yy=top+row*step,second=minus?row>=t.a:row>=left;
p.circle(xx,yy,3.4,second?'#d8aa32':'#345e48');
if(minus&&second){p.line(xx-4.5,yy-4.5,xx+4.5,yy+4.5,'#4e431f',1.2);p.line(xx-4.5,yy+4.5,xx+4.5,yy-4.5,'#4e431f',1.2);}
}
if(!minus){const divideY=top+(left-.5)*step;p.line(fieldLeft-6,divideY,fieldLeft+(t.b-1)*step+6,divideY,'#687757',.8,'3 2');}
p.para(x,y+195,minus?left+' Reihen, '+right+(right===1?' Reihe weg':' Reihen weg'):left+(left===1?' Reihe + ':' Reihen + ')+right+(right===1?' Reihe':' Reihen'),162,11);
p.text(x,y+215,minus?'Durchgestrichen = weggenommen':'Gestrichelte Linie = Aufteilung',9.5);
}else{
p.rect(x+6,y+44,130,130,'white','#b7c3b0');
for(let i=1;i<10;i++){p.line(x+6+i*step,y+44,x+6+i*step,y+174,'#e1e6dc',.5);p.line(x+6,y+44+i*step,x+136,y+44+i*step,'#e1e6dc',.5);}
p.para(x,y+195,'Das Raster hilft beim Zeichnen und Aufteilen.',162,10.5);
}
if(s.level===1){
const anchorX=x+151,anchorY=y+112.5;
p.circle(anchorX,anchorY,3,'#345e48');
t.options.forEach((option,i)=>{
const optionY=y+77+i*70;
p.circle(rx-10,optionY-4,4,'#c7d2be');
fit(rx,optionY,option.left+' · '+t.b+' '+option.operation+' '+option.right+' · '+t.b,15);
fit(rx,optionY+25,'= '+(answer&&i===t.correctOption?t.result:'___'),15);
if(answer&&i===t.correctOption)p.line(anchorX,anchorY,rx-10,optionY-4,'#345e48',1.5);
});
}else{
fit(rx,y+51,answer||s.level===2?'Diese Stammaufgaben helfen:':'Meine Stammaufgaben:',11,true);
fit(rx,y+78,(answer||s.level===2?left:'___')+' · '+t.b+' = '+(answer?left*t.b:'___'));
fit(rx,y+105,(answer||s.level===2?right:'___')+' · '+t.b+' = '+(answer?right*t.b:'___'));
fit(rx,y+140,'Mein Rechenweg:',11,true);
if(answer||s.level===2){
fit(rx,y+168,left+' · '+t.b+' '+operation+' '+right+' · '+t.b);
fit(rx,y+196,'= '+(answer?left*t.b:'___')+' '+operation+' '+(answer?right*t.b:'___')+' = '+(answer?t.result:'___'),15,true);
}else{
p.line(rx,y+170,x+w,y+170);p.line(rx,y+200,x+w,y+200);
}
}
if(answer&&s.level===3)p.para(x,y+234,'Beispiel-Lösung. Andere richtige Zerlegungen mit Stammaufgaben gelten auch.',w,9);
}

if(['mulGap','divGap'].includes(t.type)&&s.gapDots){
for(let row=0;row<t.pictureRows;row++)for(let column=0;column<t.pictureColumns;column++)p.circle(x+24+column*15,y+37+row*15,3,'#345e48');
p.text(x,y+202,'Nutze das Punktebild zum Prüfen.',11);
}
if(t.type==='jumps'){
const left=x+18,right=x+w-20,lineY=y+115,unit=(right-left)/t.result;
const step=t.b,factor=t.a,showJumps=answer||s.level!==2;
p.text(x+18,y+39,s.level===2?'Zeichne '+factor+' Sprünge mit je '+step+' Schritten.':s.level===3?'Finde eine Malaufgabe und die passende Geteiltaufgabe.':'Lies die Sprünge und ergänze die Malaufgabe.',12);
p.line(left,lineY,right+5,lineY);
p.path('M '+(right+5)+' '+lineY+' l -5 -3 l 0 6 Z','#64785b',.5,'#64785b');
for(let value=0;value<=t.result;value++){
const xx=left+value*unit,major=value%step===0;
p.line(xx,lineY-(major?5:2),xx,lineY+(major?5:2));
if(major)p.text(xx,lineY+21,value===t.result&&!answer&&s.level<3?'?':value,10,false,'#243e35','middle');
}
if(showJumps)for(let i=0;i<factor;i++)p.arc(left+i*step*unit,left+(i+1)*step*unit,lineY,43,'+'+step);
if(s.level<3){
p.text(x+18,y+175,(answer||s.level===2?factor:'___')+' · '+(answer||s.level===2?step:'___')+' = '+(answer?t.result:'___'),18);
}else{
p.text(x+18,y+172,answer?factor+' · '+step+' = '+t.result:'___ · ___ = ___',18);
p.text(x+18,y+207,answer?t.result+' : '+step+' = '+factor:'___ : ___ = ___',18);
}
}
if(t.type==='family'){
const rows=[[t.a,'·',t.b,t.result],[t.b,'·',t.a,t.result],[t.result,':',t.a,t.b],[t.result,':',t.b,t.a]];
if(s.level===1){
for(let row=0;row<t.a;row++)for(let column=0;column<t.b;column++)p.circle(x+18+column*13,y+58+row*13,2.7,'#345e48');
p.text(x+18,y+213,t.a+(t.a===1?' Reihe':' Reihen')+' mit je '+t.b+' Punkten',11);
}else{
p.text(x+18,y+43,(s.level===3?'Deine Zahlen: ':'Diese Zahlen gehören zusammen: ')+t.numbers.join(' · '),13,true);
}
rows.forEach((row,index)=>{
const values=[...row];
if(!answer){
if(s.level===1)values[3]='___';
else if(s.level===2)values[[0,2,2,3][index]]='___';
else{values[0]='___';values[2]='___';values[3]='___'}
}
const left=s.level===1?x+175:x+18,top=s.level===1?y+64:y+80;
p.text(left,top+index*37,values[0]+' '+values[1]+' '+values[2]+' = '+values[3],16);
});
}
if(t.type==='dots'){
const step=15,left=x+24,top=y+37;
for(let row=0;row<t.a;row++)for(let column=0;column<t.b;column++)p.circle(left+column*step,top+row*step,3,'#345e48');
p.text(x,y+204,(answer||s.level===1?t.a:'___')+(t.a===1&&(answer||s.level===1)?' Reihe mit je ':' Reihen mit je ')+(answer||s.level===1?t.b:'___')+' Punkten',12);
p.text(x,y+231,(answer||s.level===1?t.a:'___')+' · '+(answer||s.level===1?t.b:'___')+' = '+(answer?t.result:'___'),18);
}
if(t.type==='neighbors')p.text(x,y+39,(answer?t.value-1:'____')+' | '+t.value+' | '+(answer?t.value+1:'____'),18);
if(t.type==='sequence')p.text(x,y+42,t.values.map((n,i)=>answer||i<3?n:'____').join(' · '),18);
if(t.type==='snake'){const box=Math.min(61,(w-4*28)/5),gap=(w-5*box)/4,top=y+37;for(let i=0;i<5;i++){const xx=x+i*(box+gap);p.rect(xx,top,box,32,'#f4f6ec','#92a084',7);p.text(xx+box/2,top+22,answer||i===0||(s.level===1&&i===1)?t.values[i]:'___',16,false,'#243e35','middle');if(i<4){p.line(xx+box+3,top+16,xx+box+gap-4,top+16);p.path(`M ${xx+box+gap-4} ${top+16} l -5 -3 l 0 6 Z`,'#64785b',.5,'#64785b');p.text(xx+box+gap/2,top+7,t.ops[i].op+t.ops[i].b,11,true,'#243e35','middle')}}}
if(t.type==='house'){const left=x+25,ww=200,top=y+54;p.path(`M ${left} ${top} L ${left+ww/2} ${top-30} L ${left+ww} ${top} Z`,'#839679',1,'#edf2e5');p.text(left+ww/2,top-8,t.total,16,true,'#243e35','middle');for(let r=0;r<4;r++)for(let c=0;c<2;c++){p.rect(left+c*ww/2,top+r*28,ww/2,28);const given=c===r%2||(s.level===1&&r===0);p.text(left+(c+.5)*ww/2,top+r*28+20,answer||given?t.rows[r][c]:'___',15,false,'#243e35','middle')}}
if(t.type==='pyramid'){const bw=68,bh=31,top=y+41,left=x+17;const rows=[[t.top],t.mid,t.base];for(let r=0;r<3;r++)for(let c=0;c<rows[r].length;c++){const xx=left+(2-r)*bw/2+c*bw,yy=top+r*bh;p.rect(xx,yy,bw,bh,'#f4f6ec');const shown=answer||(s.level<3?r===2||(s.level===1&&r===1&&c===0):r===0||(r===2&&c!==1));p.text(xx+bw/2,yy+22,shown?rows[r][c]:'___',15,false,'#243e35','middle')}}
if(t.type==='lovers'){const cx=x+125,top=y+32;p.path(`M ${cx} ${top+73} C ${cx-105} ${top+20} ${cx-55} ${top-24} ${cx} ${top+9} C ${cx+55} ${top-24} ${cx+105} ${top+20} ${cx} ${top+73} Z`,'#a06d78',1,'#f7e6e9');p.line(cx,top+12,cx,top+58,'#b88991',.6,'2 2');p.text(cx-29,top+38,t.left,19,true,'#6a3e48','middle');p.text(cx+29,top+38,answer?t.right:'___',19,true,'#6a3e48','middle')}
if(['mulStory','shareStory','groupStory'].includes(t.type)){
let yy=p.para(x,y+27,t.question,w,13)+10;
if(answer||s.level===1){
const columns=5,cellWidth=Math.min(94,(w-16)/columns),rows=Math.ceil(t.pictureGroups/columns);
for(let group=0;group<t.pictureGroups;group++){
const xx=x+4+(group%columns)*cellWidth,top=yy+Math.floor(group/columns)*46;
p.rect(xx,top,cellWidth-7,39,'#f4f6ec','#92a084',4);
for(let item=0;item<t.pictureItems;item++)p.circle(xx+10+(item%5)*8,top+12+Math.floor(item/5)*10,2.3);
}
yy+=rows*46+10;
yy=p.para(x,yy,t.pictureCaption,w,10.5)+10;
}else{
p.text(x,yy,s.level===2?'Zeichne eine Skizze mit gleichen Gruppen.':'Platz für deinen Rechenweg:',11);
yy+=88;
}
const shown=answer?t.a+' '+t.op+' '+t.b+' = '+t.result:s.level===1?t.a+' '+t.op+' '+t.b+' = ____':'';
p.text(x,yy,'Rechnung: '+shown,14);
p.line(x,yy+9,x+w,yy+9);
p.para(x,yy+36,answer?'Antwort: '+t.response:'Antwort: ___________________________________',w,12.5);
}
if(t.type==='story'){let yy=p.para(x,y+26,t.question,w,12.5)+8;p.text(x,yy,'Rechnung: '+(answer?t.a+' '+t.op+' '+t.b+' = '+t.result:''),12.5);p.line(x,yy+9,x+w,yy+9);p.text(x,yy+36,answer?'Antwort: Es '+(t.result===1?'ist ':'sind ')+t.result+(t.op==='+'?(t.result===1?' Bildkarte.':' Bildkarten.'):(t.result===1?' Stift.':' Stifte.')):'Antwort:',12.5);p.line(x,yy+46,x+w,yy+46)}
p.endGroup();if(full)y+=height+15;else{pending=Math.max(pending,height);col++;if(col===2)flush()}}
finish()}return all}
return{types,defaults,normalize,valid,build,pages};
})();









