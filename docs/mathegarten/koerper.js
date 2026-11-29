const BodySheets = (() => {
  const bodies=[
    {name:'Würfel',example:'Spielwürfel',faces:6,form:'Quadrate'},
    {name:'Quader',example:'Schachtel',faces:6,form:'Rechtecke'},
    {name:'Kugel',example:'Ball',faces:0,form:'Keine ebenen Flächen'},
    {name:'Zylinder',example:'Dose',faces:2,form:'Kreise'}
  ];
  function closed(p,points,fill){
    p.path(points.map(([x,y],i)=>(i?'L ':'M ')+x+' '+y).join(' ')+' Z','#345e48',1.3,fill);
  }
  function figure(p,index,cx,cy){
    if(index<2){
      const w=index===0?58:94,h=index===0?58:45,d=22,x=cx-w/2-d/2,y=cy-h/2+d/2;
      closed(p,[[x,y],[x+d,y-d],[x+w+d,y-d],[x+w,y]],'#edf3e7');
      closed(p,[[x+w,y],[x+w+d,y-d],[x+w+d,y+h-d],[x+w,y+h]],'#d6e3ce');
      closed(p,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],'#f7faf4');
    }else if(index===2){
      p.path('M '+(cx-42)+' '+cy+' a 42 42 0 1 0 84 0 a 42 42 0 1 0 -84 0','#345e48',1.3,'#f4f8ef');
      p.path('M '+cx+' '+(cy-42)+' C '+(cx-23)+' '+(cy-17)+' '+(cx-23)+' '+(cy+17)+' '+cx+' '+(cy+42),'#92a084',.9);
      p.path('M '+(cx-42)+' '+cy+' Q '+cx+' '+(cy+25)+' '+(cx+42)+' '+cy,'#92a084',.9);
    }else{
      const r=38,top=cy-34,bottom=cy+34;
      p.path('M '+(cx-r)+' '+top+' L '+(cx-r)+' '+bottom+' C '+(cx-r)+' '+(bottom+18)+' '+(cx+r)+' '+(bottom+18)+' '+(cx+r)+' '+bottom+' L '+(cx+r)+' '+top,'#345e48',1.3,'#eff5e9');
      p.path('M '+(cx-r)+' '+top+' a '+r+' 13 0 1 0 '+(2*r)+' 0 a '+r+' 13 0 1 0 '+(-2*r)+' 0','#345e48',1.3,'#dce9d2');
    }
  }
  function pages(size=14,answers=false,level=2){
    if(![14,17,20].includes(size)||![1,2,3].includes(level))throw Error('Bitte eine angebotene Lernstufe und Schriftgröße wählen.');
    const output=[],subtitle=['Mit viel Hilfe','Mit wenig Hilfe','Selbstständig'][level-1]+' · Würfel, Quader, Kugel und Zylinder';
    for(const solution of answers?[false,true]:[false]){
      let p=MathA4.page('Körper-Werkstatt',subtitle,{solution});
      p.text(40,157,'1. Körper und Alltagsgegenstände',size+1,true);
      p.para(40,186,level===1?'Wörterhilfe: Würfel · Quader · Kugel · Zylinder':'Benenne die Körper und finde zu jedem einen Gegenstand.',515,Math.min(size,17));
      bodies.forEach((body,i)=>{
        const x=40+(i%2)*265,y=230+Math.floor(i/2)*245;
        p.rect(x,y,250,220,'white','#a5b69e',7);
        p.text(x+14,y+25,String(i+1)+'.',size,true);
        figure(p,i,x+125,y+83);
        p.text(x+14,y+151,solution?body.name:'________________',size,true);
        p.text(x+14,y+181,'Beispiel:',Math.min(size,17));
        p.text(x+14,y+207,solution?body.example:'________________',size);
      });
      p.para(40,741,'Alltagsgegenstände ähneln den Körpern. Zum Beispiel kann eine Schachtel abgerundete Ecken haben.',515,12);
      output.push(p.finish());

      p=MathA4.page('Körper-Werkstatt',subtitle,{solution});
      p.text(40,157,'2. Rollen, kippen, stapeln',size+1,true);
      let y=p.para(40,192,'Nimm einen Würfel, eine Schachtel, einen Ball und eine Dose. Untersuche jeden Gegenstand.',515,size,false,1.25);
      y=p.para(40,y+8,'Stapeln: Stelle zwei gleiche Körper direkt übereinander. Hält der Turm ohne Festhalten?',515,Math.min(size,17),false,1.25);
      const top=318,first=145,col=(515-first)/3,heads=['Rollen','Kippen','Stapeln'];
      p.rect(40,top,515,40,'#edf3e7');
      p.text(49,top+27,'Körper',Math.min(size,17),true);
      heads.forEach((label,i)=>p.text(40+first+i*col+8,top+27,label,Math.min(size,17),true));
      const results=[['Nein','Ja','Ja'],['Nein','Ja','Ja'],['Ja','Nein','Nein'],['Ja*','Ja','Ja*']];
      bodies.forEach((body,i)=>{
        const yy=top+40+i*61;
        p.rect(40,yy,515,61);
        p.text(49,yy+36,body.name,Math.min(size,17),true);
        for(let j=0;j<3;j++){
          p.line(40+first+j*col,yy,40+first+j*col,yy+61);
          p.text(40+first+j*col+18,yy+36,solution||(level===1&&i===0)?results[i][j]:'____',size);
        }
      });
      p.para(40,643,solution?'* Die Dose rollt auf der runden Mantelfläche. Auf den ebenen Kreisflächen kann sie stehen und gestapelt werden.':'Probiere die Dose stehend und liegend. Was ändert sich?',515,Math.min(size,17),false,1.25);
      p.para(40,728,solution?'Die Ergebnisse beziehen sich auf gleichmäßige Körpermodelle.':'Sprich darüber: Welche Fläche berührt beim Rollen den Tisch?',515,12);
      output.push(p.finish());

      p=MathA4.page('Körper-Werkstatt',subtitle,{solution});
      p.text(40,157,'3. Ebene Flächen entdecken',size+1,true);
      const tasks=level===1?[
        ['Wie viele ebene Flächen hat ein Würfel? Wähle: 0 · 2 · 6','6 ebene Flächen.'],
        ['Welche Form hat eine Würfelfläche? Quadrat oder Kreis?','Ein Quadrat.'],
        ['Zeige die zwei ebenen Flächen einer Dose. Welche Form haben sie?','Die beiden ebenen Flächen sind Kreise.'],
        ['Hat eine Kugel eine ebene Fläche? Ja oder nein?','Nein. Die Kugeloberfläche ist überall gekrümmt.']
      ]:level===2?[
        ['Zähle die ebenen Flächen eines Würfels und eines Quaders.','Beide haben 6 ebene Flächen.'],
        ['Welche Formen erkennst du auf den Flächen eines Quaders?','Rechtecke. Manche können Quadrate sein.'],
        ['Welche Flächen eines Zylinders sind eben? Welche Form haben sie?','Oben und unten je eine Kreisfläche.'],
        ['Warum rollt die Kugel in verschiedene Richtungen?','Ihre Oberfläche ist überall gekrümmt.']
      ]:[
        ['Was haben Würfel und Quader gemeinsam? Was ist am Würfel besonders?','Beide haben 6 ebene Flächen. Beim Würfel sind alle Flächen gleich große Quadrate.'],
        ['Stelle eine Dose auf Papier. Fahre den Rand ihrer Grundfläche nach. Was entsteht?','Ein Kreis.'],
        ['Warum kann eine Dose sowohl rollen als auch aufrecht stehen?','Sie hat eine gekrümmte Mantelfläche und zwei ebene Kreisflächen.'],
        ['Eine Kugel ist rund. Ist sie deshalb ein Kreis? Erkläre.','Die Kugel ist ein räumlicher Körper. Der Kreis ist eine ebene Form.']
      ];
      tasks.forEach(([question,answer],i)=>{
        const yy=207+i*136;
        const end=p.para(40,yy,(i+1)+'. '+question,515,size,false,1.25);
        if(solution)p.para(40,end+14,answer,515,Math.min(size,17),false,1.25);
        else{p.line(40,yy+79,555,yy+79);p.line(40,yy+105,555,yy+105)}
      });
      output.push(p.finish());
    }
    return output;
  }
  return{pages};
})();
const bodyGet=id=>document.getElementById(id);
let bodyPages=[];
function renderBodies(){
  try{
    bodyPages=BodySheets.pages(Number(bodyGet('size').value),bodyGet('answers').checked,Number(bodyGet('level').value));
    bodyGet('preview').innerHTML=bodyPages.map(svg=>'<article class="sheet">'+svg+'</article>').join('');
    bodyGet('status').textContent=bodyPages.length+' A4-Seite(n).';
  }catch(error){bodyGet('status').textContent=error.message}
}
for(const id of ['size','level','answers'])bodyGet(id).addEventListener('change',renderBodies);
bodyGet('print').addEventListener('click',()=>window.print());
bodyGet('pdf').addEventListener('click',async()=>{
  bodyGet('pdf').disabled=true;
  bodyGet('status').textContent='A4-PDF wird erstellt …';
  try{
    const bytes=await LerngartenFont.pdf(bodyPages);
    const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
    const link=document.createElement('a');
    link.href=url;link.download='Koerper-Werkstatt-Stufe-'+bodyGet('level').value+'.pdf';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    bodyGet('status').textContent=bodyPages.length+' A4-Seite(n) als PDF erstellt.';
  }catch(error){bodyGet('status').textContent=error.message}
  finally{bodyGet('pdf').disabled=false}
});
window.addEventListener('lerngarten-font-change',renderBodies);
renderBodies();
