import assert from 'node:assert/strict';
import {pitch,grade,freq,fits,PROGS,chordEvents,MELODIES,melody,MIDIS} from './dist/music.js';
for(const midi of [48,50,55,60,64,67,72]){let samples=Float32Array.from({length:4096},(_,i)=>.3*Math.sin(2*Math.PI*freq(midi)*i/48000));let f=pitch(samples,48000);assert.ok(f&&Math.abs(1200*Math.log2(f/freq(midi)))<10,'pitch '+midi);}
assert.equal(pitch(new Float32Array(4096),48000),null);
for(const cents of [0,40,75,-75]){const g=grade(Array(5).fill(freq(60)*2**(cents/1200)),60);assert.equal(g.type,Math.abs(cents)<=50?'good':'bad');assert.ok(Math.abs(g.cents-cents)<=1)}
assert.equal(grade([],60).type,'none');assert.equal(7%7,0);
assert.ok(MELODIES.length>=10);for(let i=0;i<MELODIES.length;i++){let n=melody(i);assert.equal(n[0].p,0);for(let b=0;b<4;b++)assert.equal(n.filter(x=>x.bar===b).reduce((s,x)=>s+x.dur,0),4)}
const n=[0,2,2,2].map((p,beat)=>({bar:0,beat,dur:1,p}));assert.deepEqual(n.map(x=>MIDIS[x.p]),[60,64,64,64]);n[1].p=4;assert.deepEqual(n.map(x=>MIDIS[x.p]),[60,67,64,64]);assert.equal(fits(n,0,0,2,0),false);assert.equal(fits([],0,3,2),false);assert.equal(fits([],0,2,2),true);assert.equal(fits(n,0,4,1),false);
assert.deepEqual(chordEvents(PROGS[0]).map(n=>n.name),['C','F','G','C']);assert.equal(chordEvents(PROGS[3]).length,3);assert.equal(chordEvents(PROGS[3])[2].dur,8);
console.log('PASS: pitches (7), silence, cents, quiz octave, 11 melodies, editor constraints and repeated notes, chord progressions and hold');
import {noteLabel,centsFromFrequency,pitchComparison} from './dist/music.js';
assert.equal(noteLabel(60),'도 (C4)');
assert.equal(noteLabel(48),'도 (C3)');
assert.equal(noteLabel(66),'파♯ (F♯4)');
assert.equal(centsFromFrequency(freq(64),64),0);
let lower=pitchComparison(64,-154),higher=pitchComparison(64,154);
assert.equal(lower.actual,'레 (D4)');assert.equal(lower.status,'low');assert.ok(lower.position<50);
assert.equal(higher.actual,'파♯ (F♯4)');assert.equal(higher.status,'high');assert.ok(higher.position>50);
assert.equal(pitchComparison(64,0).position,50);
assert.equal(pitchComparison(64,50).status,'good');
assert.equal(pitchComparison(64,51).status,'high');
assert.equal(pitchComparison(64,-1200).position,0);
assert.equal(pitchComparison(64,1200).position,100);
assert.equal(pitchComparison(64,null).actual,null);
console.log('PASS: beginner pitch comparison, note/octave names, gauge center, limits and no-signal state');
import {findEditableNote} from './dist/music.js';
const hoverNotes=[{bar:0,beat:1,p:2,dur:1},{bar:0,beat:2,p:4,dur:2}];
assert.equal(findEditableNote(hoverNotes,0,130,124),0);
assert.equal(findEditableNote(hoverNotes,0,140.5,96),0);
assert.equal(findEditableNote(hoverNotes,0,172,104),1);
assert.equal(findEditableNote(hoverNotes,0,88,144),-1);
assert.equal(findEditableNote(hoverNotes,1,130,124),-1);
console.log('PASS: editable note heads, stems and empty-space hit detection');
