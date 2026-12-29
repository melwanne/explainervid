// Every new or changed character in this short, drawn on its own before any scene. Then: npm run story -- cast <name>
// Each pose draws with the ground at y 0. Use the furthest poses the script needs: that is where bodies break.
// Close-ups: at is the middle of the picture and r half its width, in the same units as the pose.
import {warrior} from '/core/runtime/rough-scene.js';

const poses={
  'at ease':{near:{x:120,y:-560,a:.3},far:{x:-90,y:-560,a:.3},feet:[[-70,0,0],[80,0,0]]},
  'furthest reach':{chest:[70,-800],near:{x:420,y:-900,a:-.4},far:{x:-300,y:-620,a:.6},feet:[[-190,0,0],[210,0,0]]},
  'hardest moment':{hip:[-30,-470],chest:[-60,-770],near:{x:-250,y:-1020,a:-1.8,bend:-1},far:{x:260,y:-700,a:-.3},feet:[[-200,0,0],[170,0,0]],head:{open:.8,a:-.1}},
};
export const cast=[{
  name:'Húrin',counts:'four fingers and a thumb on each hand',
  poses:Object.entries(poses).map(([name,pose])=>({name,draw:c=>warrior(c,'hurin',pose,{t:1,seed:2})})),
  closeups:[
    {part:'face',pose:'at ease',at:[-15,-895],r:125},
    {part:'shoulder',pose:'furthest reach',at:[90,-760],r:190},
    {part:'hand',pose:'furthest reach',at:[353,-820],r:62},
    {part:'foot',pose:'furthest reach',at:[213,-72],r:115},
  ],
}];
