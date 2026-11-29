const ShapeSheets = (() => {
  const forms = [
    {name:'Kreis',corners:0,sides:0},
    {name:'Dreieck',corners:3,sides:3},
    {name:'Quadrat',corners:4,sides:4},
    {name:'Rechteck',corners:4,sides:4}
  ];

  function polygon(p, points, color='#345e48', dash=false) {
    const d=points.map(([x,y],i)=>(i?'L ':'M ')+x+' '+y).join(' ')+' Z';
    p.path(d,color,dash?.65:1.5,'none');
  }

  function shape(p,index,cx,cy,rotated=false,color='#345e48') {
    if(index===0){
      p.path('M '+(cx-40)+' '+cy+' a 40 40 0 1 0 80 0 a 40 40 0 1 0 -80 0',color,1.5);
      return;
    }
    const points=index===1?[[-42,30],[9,-40],[42,30]]:
      index===2?[[-34,-34],[34,-34],[34,34],[-34,34]]:
      [[-55,-27],[55,-27],[55,27],[-55,27]];
    const angle=rotated?Math.PI/6:0;
    polygon(p,points.map(([x,y])=>[cx+x*Math.cos(angle)-y*Math.sin(angle),cy+x*Math.sin(angle)+y*Math.cos(angle)]),color);
  }

  function pages(size=14,answers=false,level=2){
    if(![14,17,20].includes(size)||![1,2,3].includes(level))throw Error('Bitte eine angebotene Schriftgröße und Lernstufe wählen.');
    const output=[];
    const subtitle=['Mit viel Hilfe','Mit wenig Hilfe','Selbstständig'][level-1]+' · Kreis, Dreieck, Quadrat und Rechteck';
    for(const solution of answers?[false,true]:[false]){
      let p=MathA4.page('Formen-Werkstatt',subtitle,{solution});
      p.text(40,157,'1. Formen erkennen',size+2,true);
      p.para(40,184,level===1?'Wörterhilfe: Kreis · Dreieck · Quadrat · Rechteck':'Benenne die Formen möglichst genau. Auch gedrehte Formen behalten ihren Namen.',515,Math.min(size,17));
      forms.forEach((form,i)=>{
        const x=40+(i%2)*265,y=227+Math.floor(i/2)*245;
        p.rect(x,y,250,222,'white','#a5b69e',7);
        p.text(x+14,y+25,String(i+1)+'.',size,true);
        shape(p,i,x+125,y+84,level===3);
        p.text(x+14,y+151,solution?form.name:'________________',size,true);
        p.text(x+14,y+180,'Ecken: '+(solution?form.corners:'___'),size);
        p.text(x+14,y+207,'Gerade Seiten: '+(solution?form.sides:'___'),size);
      });
      p.para(40,741,'Ein Kreis hat keine geraden Seiten. Ein Quadrat ist ein besonderes Rechteck: Seine vier Seiten sind gleich lang.',515,12);
      output.push(p.finish());

      p=MathA4.page('Formen-Werkstatt',subtitle,{solution});
      p.text(40,157,'2. Ecken und Seiten untersuchen',size+1,true);
      const prompts=level===1?[
        ['Wie viele Ecken hat ein Dreieck? Kreise ein: 0 · 3 · 4','3 Ecken.'],
        ['Welche Form hat keine Ecken? Kreis oder Dreieck?','Der Kreis hat keine Ecken.'],
        ['Nenne die beiden Formen mit vier Ecken.','Quadrat und Rechteck.'],
        ['Fahre die vier gleich langen Seiten eines Quadrats mit dem Finger nach.','Die vier Seiten des Quadrats sind gleich lang.']
      ]:level===2?[
        ['Welche Form hat drei Ecken und drei gerade Seiten?','Das Dreieck.'],
        ['Welche beiden Formen haben vier Ecken?','Quadrat und Rechteck.'],
        ['Was ist beim Quadrat an den vier Seiten besonders?','Alle vier Seiten sind gleich lang.'],
        ['Nenne etwas aus dem Alltag, dessen Umriss wie ein Kreis aussieht.','Zum Beispiel der Rand eines runden Tellers. Andere passende Beispiele gelten auch.']
      ]:[
        ['Lina dreht ein Quadrat. Ist es danach noch ein Quadrat? Begründe.','Ja. Ecken und Seiten bleiben beim Drehen gleich.'],
        ['Was haben Quadrat und Rechteck gemeinsam?','Beide haben vier gerade Seiten und vier rechte Ecken, wie die Ecke eines Blattes.'],
        ['Ist jedes Rechteck auch ein Quadrat? Begründe.','Nein. Bei einem Rechteck können zwei Seiten länger als die anderen beiden sein.'],
        ['Ist jedes Quadrat auch ein Rechteck? Begründe.','Ja. Ein Quadrat hat vier rechte Ecken und ist deshalb auch ein Rechteck.']
      ];
      prompts.forEach(([question,answer],i)=>{
        const y=207+i*137;
        let end=p.para(40,y,(i+1)+'. '+question,515,size,false,1.25);
        if(solution)p.para(40,end+16,answer,515,Math.min(size,17),false,1.25);
        else{p.line(40,y+79,555,y+79);p.line(40,y+105,555,y+105)}
      });
      output.push(p.finish());

      p=MathA4.page('Formen-Werkstatt',subtitle,{solution});
      p.text(40,157,'3. Zeichnen am Punkteraster',size+1,true);
      const labels=['Dreieck','Quadrat','Rechteck'];
      labels.forEach((name,i)=>{
        const y=197+i*177,step=18,left=335,top=y+55;
        const instruction=level===1?'Fahre das '+name+' nach. Zeichne es daneben noch einmal.':
          level===2?'Zeichne das '+name+' vom linken Raster rechts nach.':
          i===0?'Zeichne ein Dreieck mit drei Ecken auf Rasterpunkten.':
          i===1?'Zeichne ein Quadrat. Jede Seite ist drei Punktabstände lang.':
          'Zeichne ein Rechteck: vier Punktabstände lang, zwei breit.';
        p.para(40,y,(i+1)+'. '+instruction,515,Math.min(size,17),false,1.25);
        const grids=level===3?[left]:[65,left];
        for(const origin of grids)for(let row=0;row<5;row++)for(let col=0;col<7;col++)p.circle(origin+col*step,top+row*step,1.7,'#8e9d86');
        const coords=i===0?[[0,3],[2,0],[4,3]]:i===1?[[0,0],[3,0],[3,3],[0,3]]:[[0,0],[4,0],[4,2],[0,2]];
        if(level<3)polygon(p,coords.map(([x,yy])=>[65+x*step,top+yy*step]),level===1?'#aebba4':'#345e48',level===1);
        if(solution)polygon(p,coords.map(([x,yy])=>[left+x*step,top+yy*step]));
      });
      p.para(40,754,solution?'Dreiecke und die Lage der Formen können anders aussehen. Prüfe die geforderten Ecken und Seiten.':'Zusatz: Erfinde im Heft ein Muster aus zwei verschiedenen Formen.',515,11.5);
      output.push(p.finish());
    }
    return output;
  }

  return {pages};
})();

const shapeGet=id=>document.getElementById(id);
let shapePages=[];
function renderShapes(){
  try{
    shapePages=ShapeSheets.pages(Number(shapeGet('size').value),shapeGet('answers').checked,Number(shapeGet('level').value));
    shapeGet('preview').innerHTML=shapePages.map(svg=>'<article class="sheet">'+svg+'</article>').join('');
    shapeGet('status').textContent=shapePages.length+' A4-Seite(n).';
  }catch(error){shapeGet('status').textContent=error.message}
}
for(const id of ['size','level','answers'])shapeGet(id).addEventListener('change',renderShapes);
shapeGet('print').addEventListener('click',()=>window.print());
shapeGet('pdf').addEventListener('click',async()=>{
  shapeGet('pdf').disabled=true;
  shapeGet('status').textContent='A4-PDF wird erstellt …';
  try{
    const bytes=await LerngartenFont.pdf(shapePages);
    const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
    const link=document.createElement('a');
    link.href=url;link.download='Formen-Werkstatt-Stufe-'+shapeGet('level').value+'.pdf';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    shapeGet('status').textContent=shapePages.length+' A4-Seite(n) als PDF erstellt.';
  }catch(error){shapeGet('status').textContent=error.message}
  finally{shapeGet('pdf').disabled=false}
});
window.addEventListener('lerngarten-font-change',renderShapes);
renderShapes();
