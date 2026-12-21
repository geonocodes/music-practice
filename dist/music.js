export const NAMES=['도','레','미','파','솔','라','시','도'];
export const MIDIS=[60,62,64,65,67,69,71,72];
export const freq=m=>440*2**((m-69)/12);
export function pitch(data,sr){let rms=Math.sqrt(data.reduce((s,v)=>s+v*v,0)/data.length);if(rms<.012)return null;const max=Math.min(Math.floor(sr/75),data.length/2|0),min=Math.floor(sr/1100),d=new Float32Array(max+1);let sum=0;for(let t=1;t<=max;t++){let v=0;for(let i=0;i<data.length-max;i++){let z=data[i]-data[i+t];v+=z*z}sum+=v;d[t]=sum?v*t/sum:1}for(let t=min;t<max-1;t++){if(d[t]<.18){while(t<max-1&&d[t+1]<d[t])t++;let a=d[t-1],b=d[t],c=d[t+1],delta=(a-c)/(2*(a-2*b+c));return sr/(t+(Number.isFinite(delta)?delta:0))}}return null}
export function grade(samples,midi){if(samples.length<3)return {type:'none',label:'소리 감지 안 됨'};let a=samples.map(f=>1200*Math.log2(f/freq(midi))).sort((a,b)=>a-b),c=Math.round(a[Math.floor(a.length/2)]);return {type:Math.abs(c)<=50?'good':'bad',label:Math.abs(c)<=50?'정답':c>50?'목표보다 높음':'목표보다 낮음',cents:c}}
export function fits(notes,bar,beat,dur,except=-1){return beat>=0&&beat+dur<=4&&!notes.some((n,i)=>i!==except&&n.bar===bar&&n.beat<beat+dur&&beat<n.beat+n.dur)}
export const PROGS=[{roman:'I–IV–V–I',names:['C','F','G','C']},{roman:'I–V–vi–IV',names:['C','G','Am','F']},{roman:'vi–IV–I–V',names:['Am','F','C','G']},{roman:'ii–V–I',names:['Dm','G','C','C'],hold:true}];
export const CHORDS={C:[0,2,4],F:[3,5,7],G:[4,6,8],Am:[5,7,9],Dm:[1,3,5]};
export const degreeMidi=p=>MIDIS[p%7]+Math.floor(p/7)*12;
export const degreeName=p=>NAMES[p%7];
export function chordEvents(p){return p.names.slice(0,p.hold?3:4).map((name,i)=>({bar:i,beat:0,dur:p.hold&&i===2?8:4,pitches:CHORDS[name],name}))}
export const MELODIES=[
[[0,1,2,1],[0,0,1,2],[3,2,1,1],[0,0]],
[[0,0,1,2],[2,3,4,4],[3,2,1,2],[1,0]],
[[0,1,1,2],[3,3,2,1],[0,1,2,3],[2,0]],
[[0,1,2,2],[3,4,3,2],[2,1,1,0],[1,0]],
[[0,1],[2,2,3,4],[4,3,2,1],[1,0]],
[[0,0,1,1],[2,3],[4,4,3,2],[1,0]],
[[0,1,2,3],[4,3],[2,2,1,1],[0,0]],
[[0,1],[2,1,0,1],[2,3,4,3],[2,0]],
[[0,1,1,0],[1,2,3,3],[4,3],[2,1,0,0]],
[[0,0],[1,2,2,3],[4,3,2,2],[1,0]],
[[0,1,2,1],[2,3,4,4],[3,2],[1,1,0,0]]
];
export function melody(i){return MELODIES[i].flatMap((bar,b)=>bar.map((p,j)=>({bar:b,beat:j*(4/bar.length),dur:4/bar.length,p})))}

// Pitch names use the closest equal-tempered piano key, including the octave.
export function noteLabel(midi){
  const names=['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시'];
  const letters=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
  const n=Math.round(midi), pc=((n%12)+12)%12, octave=Math.floor(n/12)-1;
  return names[pc]+' ('+letters[pc]+octave+')';
}
export function centsFromFrequency(hz,midi){return Math.round(1200*Math.log2(hz/freq(midi)))}
export function pitchComparison(target,cents){
  if(!Number.isFinite(cents))return {target:noteLabel(target),actual:null,position:50,status:'waiting',distance:null,detail:'아직 음이 감지되지 않았어요.'};
  const delta=Math.abs(cents), actual=target+cents/100, position=50+Math.max(-300,Math.min(300,cents))/6;
  const distance=delta===0?'목표 음과 같아요':(delta/100).toFixed(1)+'반음 '+(cents<0?'낮아요':'높아요');
  const status=delta<=50?'good':cents<0?'low':'high';
  return {target:noteLabel(target),actual:noteLabel(actual),position,status,distance,
    detail:delta<=20?'아주 정확해요!':delta<=50?'거의 정확해요!':delta>=200?'목표 음을 다시 듣고 따라 불러보세요.':cents<0?'목소리의 음높이를 올려보세요.':'목소리의 음높이를 내려보세요.'};
}

// Editable note heads and stems share the same hit area for hover and dragging.
export function findEditableNote(notes,bar,x,y){
  return notes.findIndex(n=>{
    if(n.bar!==bar)return false;
    const nx=88+n.beat*42,ny=144-n.p*10;
    const head=Math.abs(x-nx)<=15&&Math.abs(y-ny)<=12;
    const stem=n.dur<4&&Math.abs(x-(nx+10.5))<=5&&y>=ny-37&&y<=ny;
    return head||stem;
  });
}
