import {createCast} from '../runtime/taisho-cast.js';
import {inkTools} from '../runtime/taisho-ink-tools.js';

const ink='#050509', cloth='#18191e', edge='#555961';
export function createNazgulCast(purposes={}) {
  return createCast({ringwraith:{role:'Hooded Ringwraith',
    purpose:purposes.ringwraith ?? 'Black Rider hunting the Ring',
    tunic:cloth,skin:ink,hair:ink,hairStyle:'hidden',draw:drawNazgul}});
}

// Ground anchor. Angles in radians, positive arm angles lower the sleeves.
export function drawNazgul(c,{x=0,y=0,scale=1,tPose=false,tilt=0,wind=0,
  leftArm=1.18,rightArm=1.18,rim='#838895'}={}) {
  const {at,p}=inkTools(c);
  const panel=(d,fill=cloth)=>p(d,fill,ink,2.3);
  const seam=(d,col=edge,width=1.2)=>p(d,null,col,width);
  const silver=c.createLinearGradient(0,-12,0,12);
  silver.addColorStop(0,'#66717e');silver.addColorStop(.37,'#303943');silver.addColorStop(1,'#090b12');
  function gauntlet(){
    panel('M-12 -12L25 -11 46 -5 44 9 18 15 -12 10Z',silver);
    for(let j=0;j<4;j++)at(29,8-j*5,1,.86-j*.18,()=>{
      const n=[22,31,35,30][j];
      panel(`M0 -4L${n*.65} -4 ${n} 3 ${n*.64} 4 0 4Z`,silver);
      seam(`M${n*.39} -4l-2 8M${n*.68} -3l-3 7`,ink);
    });
    panel('M9 6L22 10 40 31 22 26 6 15Z',silver);
    seam('M15 21L23 12M23 27L30 20M-3 -10L1 11M5 -11L9 9',ink,2);
  }
  function side(s,fn){c.save();c.scale(s,1);fn();c.restore()}
  at(x,y,scale,0,()=>{
    // The back mantle moves independently of the planted greaves.
    at(0,-544,1,tPose?0:wind,()=>{
      panel('M-110 0L-141 211 -129 199 -156 359 -122 322 -94 469 -62 422 -19 454 -13 437 0 475 21 440 42 456 76 404 94 470 113 318 154 358 134 207 142 214 108 0Z','#0c0d12');
      for(const s of [-1,1])side(s,()=>{
        panel('M97 11L125 185 110 159 140 321 117 300 88 364Z','#1c1e25');
        seam('M101 64L117 173 110 162 118 248','#34383f');
      });
    });
    for(const s of [-1,1])side(s,()=>{
      at(50,0,1,0,()=>{
        panel('M-18 -71L13 -64 39 -13 30 0 -14 -18Z','#222832');
        for(let j=0;j<3;j++)at(8*j,12*j-48,1,0,()=>panel('M-17 0L4 -10 13 0 18 17 0 5 -15 13Z','#343d46'));
        panel('M-29 -233L23 -237 15 -102 22 -43 1 -56 -22 -45 -15 -104Z','#20262f');
        panel('M-18 -199L-2 -186 0 -62 -14 -54 -9 -116Z','#0e1219');
        for(let j=0;j<3;j++)at(0,-208+j*24,1,0,()=>panel('M-26 -17L0 2 23 -19 21 7 0 24 -24 7Z','#2b323c'));
        seam('M18 -178L11 -110 15 -61 3 -67M-21 -190L0 -173 17 -188',rim);
      });
      at(94,-533,1,tPose?0:(s<0?leftArm:rightArm),()=>{
        at(138,0,1,0,gauntlet);
        panel('M-19 -8L53 -22 66 -15 120 -20 135 -17 124 21 130 77 116 66 119 130 83 87 76 92 54 67 39 69 -8 33Z');
        p('M8 2Q73 87 124 -17Q96 55 115 111L86 58 78 73 58 48 43 56 7 33Z','#0c0d12',null);
        seam('M8 -4L49 -18 56 -12 114 -16Q75 23 45 24M66 -10Q47 14 28 9M116 -10L107 64',edge);
        for(let j=0;j<8;j++)seam(`M${88+j*3} 35l-9 17`,'#08090e');
      });
    });
    panel('M-85 -562L-58 -422 -96 -217 -85 -229 -129 -77 -90 -122 -77 -93 -45 -263 -36 -235 -12 -303 0 -135 26 -251 41 -224 47 -270 79 -93 92 -130 130 -77 86 -256 98 -221 59 -428 85 -562Z');
    for(const s of [-1,1])side(s,()=>{
      p('M12 -432L58 -386 83 -273 62 -309 62 -277 35 -331 62 -164 38 -251 21 -289 5 -174Z','#0b0c10',null);
      seam('M44 -371L85 -239 69 -258M28 -350L45 -284M49 -246L80 -127','#3a3c45');
      panel('M7 -392L63 -426 78 -413 8 -377Z','#302923');
    });
    panel('M-69 -432Q4 -401 66 -430L64 -408Q5 -390 -65 -415Z','#282320');
    for(const s of [-1,1])side(s,()=>panel('M-74 -371Q6 -393 64 -427L68 -408Q-26 -369 -78 -358Z','#302b28'));
    seam('M-69 -367Q-7 -379 59 -417','#6e6055');
    for(const s of [-1,1])side(s,()=>{
      panel('M0 -547L62 -596 86 -584 91 -577 104 -576 119 -562 145 -555 123 -544 128 -536 101 -530 79 -538 64 -454 56 -469 21 -423 0 -432Z');
      for(let i=0;i<3;i++)at(19*i,14*i,1,0,()=>{
        panel('M33 -568L66 -595 79 -587 91 -585 43 -533 20 -532Z','#292a32');
        seam('M40 -563L66 -591 81 -584',edge);
      });
      p('M12 -522L59 -543 41 -489 36 -508 6 -450Z','#0c0d12',null);
    });
    panel('M-76 -581Q-22 -550 76 -581L54 -504 47 -518 10 -464 6 -474 -9 -454 -39 -510 -44 -497Z','#202128');
    for(let i=0;i<3;i++)at(0,-570+i*18,1-i*.15,0,()=>{
      panel('M-65 -17Q0 29 65 -17Q25 34 -7 43Q-51 17 -65 -17Z','#131419');
      seam('M-56 -5Q-7 58 53 -3','#45464f');
    });
    at(0,-568,1,tPose?0:tilt,()=>{
      panel('M-55 -36Q-43 -56 -34 -111Q-16 -127 0 -131Q29 -118 36 -93L44 -58 54 -39Q37 -3 0 8Q-36 0 -55 -36Z','#23242a');
      p('M0 -128L-17 -101 -41 -53 -50 -36 -31 -9 -11 1 -35 -50 -22 -88 0 -95 19 -77 33 -55 24 -97Z','#131419',null);
      panel('M-39 -34L-31 -61 -29 -53 -20 -89 -15 -82 1 -98 13 -86 15 -93 25 -71 30 -70 33 -47 39 -30 27 -11 0 3 -25 -9Z','#010103');
      seam('M-39 -31L-31 -61 -29 -53 -20 -89 -15 -82 1 -98 13 -86 15 -93 25 -71',rim,1.6);
      seam('M-49 -40L-30 -109 -2 -127M4 -123L27 -109 37 -73M29 -82L41 -34',edge);
      for(let j=0;j<9;j++)seam(`M${-29+j*3} ${-99-j*2}l-4 10`,'#0b0b1077');
    });
  });
}