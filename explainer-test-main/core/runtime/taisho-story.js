import {ExplainerStage} from './stage.js';
import {smoothstep,lerp} from './motion.js';
import {PRINT_PAGES,drawPanels,drawPageCard,drawPageTurn} from './taisho-panels.js';
import {drawActor,drawMangaLayout} from './taisho-rig.js';
import {drawBackdrop} from './taisho-backdrops.js';
import {createAccent,createSubjectPop} from './taisho-pop.js';
import {drawCoatArmBack,drawCoatArmFront} from './taisho-arm.js';
import {drawLantern} from './taisho-props.js';
import {drawMangaSubtitles} from './taisho-subtitles.js';
import {planStory,impactAt,BODY_SHOTS,SURGE_ACTIONS} from './story-file.js';
import {createActing,holdDrawing,impactStep,drawImpactFrame} from './taisho-acting.js';
import {PRINT_MOODS,moveTorso,drawPrintPerson,drawPrintArm,drawPrintForeground,drawPrintGrain} from './taisho-print.js';
import {INK_PLACES,drawInkPlace} from './taisho-ink-places.js';
import {drawInkGround,drawInkBank,drawDreadSky,drawFromBelow,drawPlaceFromBelow,drawInkNear,inCamera,CAMERAS} from './taisho-ink-shots.js';
import {createSurgePage} from './taisho-surge.js';
import {inWoodblock,keepColours,heldTime} from './taisho-woodblock.js';
import {createRoughScene} from './rough-shots.js';
import {inkFlash,FLASH} from './rough-brush.js';
import {dressInkBody,feetOf,INK_BODIES} from '../characters/lotr-ink-bodies.js';
import {PRINT_OBJECTS} from '../characters/lotr-print.js';
import {INK_CAST} from '../characters/lotr-ink.js';
import {createLotrCast,drawSamWardrobe,drawFrodoWardrobe,drawGandalfSignature,drawAragornSignature,
  drawGaladrielSignature,drawGollumManga,drawSauronArmored,drawOneRing,drawPhialOfGaladriel} from '../characters/lotr.js';

// Each table answers one line of the story file. Its keys must match STORY_CHOICES.
export const STYLES={
  'dark ink':{
    faceShade:{depth:.7,seed:4},hairShade:{shadow:'#160A0E',depth:.7},
    skinShadow:'rgba(84,36,34,.42)',light:{strength:.5,shadow:'#6a4038',rim:'#b87a5c'},
    cloth:{depth:.7},rim:{color:'#ffc777',width:6},separation:.42,
  },
  // Painted book-cover look with its own cast and backgrounds (lotr-ink.js, taisho-ink-places.js).
  'retro print':{print:true},
  // The same cast and places in aged inks, with curling fire and clouds (taisho-woodblock.js).
  'woodblock print':{print:true,woodblock:true},
  // Drawn from scratch with a worn brush: its own people, places and shots (rough-shots.js).
  'rough brush':{rough:true},
};
// The print style has them all; 'dark ink' has the first five (taisho-backdrops.js).
export const BACKGROUNDS=INK_PLACES;
export const LIGHTS={right:-.55,left:Math.PI+.55};
export const MOODS={
  serious:{expression:'serious'},
  gentle:{expression:'tender',brow:.15},
  shocked:{expression:'shocked',brow:.95,squint:0,mouth:{open:.75,round:.75}},
  pained:{expression:'agonized'},
};

/** Bust space: head at (480,760), scale 4.3, coat to the bottom of a 1080x1920 frame.
 * People are always drawn here, then moved, so every shot shares one drawing.
 * wear(k,joints,pose) adds the outfit; own(k,pose) replaces the whole drawing. */
const HEAD={x:480,y:760,s:4.3};
const signature=(draw,extra={})=>(k,joints,p)=>
  draw(k,joints,HEAD.s,1,p.turn,p.t,{headTilt:p.headTilt,gazeX:p.gazeX,wind:.2,halo:false,paintedEyes:false,...extra});
export const CHARACTERS={
  Sam:{id:'sam',hair:{shine:'#C98A45'},wear:(k,j,p)=>drawSamWardrobe(k,j,HEAD.s,1,{cloth:p.cloth})},
  Frodo:{id:'frodo',hair:{shine:'#8A5A3A'},sleeve:'#304434',wear:(k,j,p)=>drawFrodoWardrobe(k,j,HEAD.s,1,{cloth:p.cloth})},
  Gandalf:{id:'gandalf',fit:.88,sleeve:'#47505A',cuff:'#7d8288',wear:signature(drawGandalfSignature,{hat:true,hatLift:11,intense:.55,beardFlow:.92}),
    body:{cloak:'#47505A',sign:drawGandalfSignature}},
  Aragorn:{id:'aragorn',sleeve:'#242B22',cuff:'#5a3a24',wear:signature(drawAragornSignature,{intense:.5}),
    body:{sign:drawAragornSignature}},
  Galadriel:{id:'galadriel',sleeve:'#EAEAE6',cuff:'#c9d3dc',wear:signature(drawGaladrielSignature,{intense:.35}),
    body:{sign:drawGaladrielSignature}},
  Gollum:{own:(k,p)=>drawGollumManga(k,HEAD.x,HEAD.y-40,HEAD.s*1.05,p.t,{gaze:p.gazeX,breath:Math.sin(p.t*2.2)})},
  Sauron:{own:(k,p)=>drawSauronArmored(k,HEAD.x,HEAD.y+500,2.55,p.t,{showMace:false,sideTilt:p.headTilt*.4,eyePulse:.9+.1*Math.sin(p.t*3)})},
  'King of the Dead':{},Treebeard:{}, // only in the print style
};

// Moves are written for a six-second scene and tighten to fit shorter ones.
const pace=length=>Math.min(1,length/6);
/** The print style moves faster: an action lands within about a second, however long the scene. */
const quick=length=>Math.min(.4,length/6);
const smooth=(from,to)=>(length,k=pace(length))=>t=>({value:smoothstep(from*k,to*k,t),impact:0});
const ARM={
  // The palm stops beside the jaw, clear of the face.
  refuse:(value,head)=>({shoulder:{x:775,y:1205-14*head},elbow:{x:lerp(868,862,value),y:lerp(1590,1560,value)},
    wrist:{x:lerp(800,862,value),y:lerp(1360,1095,value)},width:80,
    hand:{scale:lerp(11,12.5,value),angle:lerp(-1.95,-1.5,value),curl:lerp(.75,.04,Math.min(1,value))}}),
  offer:value=>({shoulder:{x:775,y:1205},elbow:{x:lerp(880,890,value),y:lerp(1640,1570,value)},
    wrist:{x:lerp(810,836,value),y:lerp(1430,1170,value)},width:80,
    hand:{scale:12.5,angle:lerp(-1.9,-1.55,value),curl:lerp(.8,.26,value)}}),
};
/* Whole-arm poses for the print style, in print space: v runs 0-1 from hanging at the side to
 * the pose. Angles run 1.57 down, 3.14 left, 4.71 up. side -1 mirrors about the middle. */
const HANG={shoulder:{x:925,y:1235},elbow:{x:1005,y:1610},wrist:{x:930,y:2010}};
const reach=(v,{elbow,wrist,angle,side=1,...hand})=>{
  const mix=(a,b)=>({x:lerp(a.x,b.x,v),y:lerp(a.y,b.y,v)});
  return {side,shoulder:HANG.shoulder,elbow:mix(HANG.elbow,elbow),wrist:mix(HANG.wrist,wrist),hand:{scale:12.5,...hand,angle:lerp(1.57,angle,v)}};
};
const POSES={
  crossed:v=>[reach(v,{side:-1,elbow:{x:965,y:1540},wrist:{x:380,y:1475},angle:3.2,none:true}),
    reach(v,{elbow:{x:965,y:1550},wrist:{x:505,y:1412},angle:3.36,pose:'rest',back:true})],
  heart:v=>[reach(v,{elbow:{x:985,y:1590},wrist:{x:770,y:1420},angle:3.72,pose:'rest',back:true})],
  thinks:(v,view,who)=>[reach(v,{side:view||1,elbow:{x:940,y:1590},wrist:{x:view?838:724,y:view?1165:1222+(who.stance?.chin??0)},angle:view?4.42:4.46,pose:'chin'})],
  points:(v,view)=>[reach(v,{side:view||1,elbow:{x:view<0?930:1000,y:1520},wrist:{x:view<0?800:890,y:1240},angle:-1.06,pose:'point'})],
  clasps:v=>[-1,1].map(side=>reach(v,{side,elbow:{x:955,y:1600},wrist:{x:716,y:side<0?1420:1396},angle:3.86,pose:'clasp',back:true})),
  hides:v=>[-1,1].map(side=>reach(v,{side,elbow:{x:880,y:1500},wrist:{x:side<0?664:650,y:side<0?1010:1000},angle:side<0?4.6:4.56,pose:'cover',back:true,scale:14.4})),
};
/** gesture(length) gives {value,impact} over time. pose(head) says what the head does:
 * look -1..1, tilt, gazeX, gazeY, brow, squint, x/y shift and grow around the chest. */
const watch=head=>({look:lerp(-.5,.3,head),tilt:lerp(.07,-.05,head),gazeX:lerp(-.7,.45,head),
  brow:lerp(.1,.7,head),squint:.2*Math.max(0,head),y:-14*head});
export const ACTIONS={
  'stays still':{torso:()=>({turn:.12}),gesture:()=>()=>({value:0,impact:0}),pose:()=>({look:.1,tilt:.02,gazeX:.08,brow:.2,squint:.05}),body:{}},
  'raises hand to refuse':{torso:h=>({turn:lerp(.3,-.5,h),roll:-.05*h,lean:-.03*h,shrug:12*h}),hit:2,gesture:(length,k=pace(length))=>createAccent({hit:2*k,release:length-1.7*k,releaseFor:.8*k}),
    pose:watch,arm:ARM.refuse,body:{hand:v=>({x:lerp(68,106,v),y:lerp(-172,-330,v)})}},
  'looks away':{torso:h=>({turn:lerp(.2,-.95,h),roll:.05*h,lean:-.02*h}),gesture:smooth(1.5,2.5),
    pose:h=>({look:lerp(.15,-1,h),tilt:lerp(-.02,.11,h),gazeX:lerp(.1,-1.3,h),gazeY:.35*h,brow:.2,squint:.1*h})},
  'bows head':{torso:h=>({turn:.12*(1-h),roll:.03*h,shrug:-16*h,lean:.015*h}),gesture:smooth(1.4,2.8),
    pose:h=>({look:lerp(.1,-.12,h),tilt:lerp(0,.12,h),gazeX:0,gazeY:.95*h,brow:lerp(.2,-.1,h),squint:.55*h,y:46*h})},
  'steps back':{torso:h=>({turn:lerp(.25,-.55,h),roll:-.05*h,lean:-.045*h,shrug:26*h}),hit:1.8,gesture:(length,k=pace(length))=>createAccent({hit:1.8*k,pull:.08,overshoot:.1}),
    pose:h=>({look:lerp(-.1,.38,h),tilt:lerp(.02,-.09,h),gazeX:lerp(0,.6,h),brow:lerp(.2,.8,h),x:-46*h,y:-10*h,grow:-.13*h}),
    body:{shift:v=>-60*v,lean:v=>-.1*v}},
  'leans in':{torso:h=>({turn:lerp(-.2,.4,h),roll:.04*h,lean:.035*h,shrug:18*h}),gesture:smooth(1.2,3),
    pose:h=>({look:lerp(.05,.2,h),tilt:lerp(0,-.04,h),gazeX:.15,brow:lerp(.2,-.3,h),squint:.3*h,y:14*h,grow:.14*h})},
  'holds out an object':{torso:h=>({turn:lerp(-.25,.5,h),roll:.05*h,lean:.02*h}),gesture:smooth(1.1,2.1),
    pose:h=>({look:lerp(-.1,.32,h),tilt:lerp(0,.05,h),gazeX:lerp(0,.7,h),gazeY:.6*h,brow:.25,squint:.1*h}),
    arm:ARM.offer,body:{hand:v=>({x:lerp(68,116,v),y:lerp(-172,-268,v)})}},
  'crosses arms':{torso:h=>({turn:lerp(-.3,.25,h),roll:-.03*h,lean:-.02*h,shrug:16*Math.sin(Math.PI*Math.min(1,h))}),gesture:smooth(.5,1.7),arms:POSES.crossed,
    pose:h=>({look:lerp(-.1,.2,h),tilt:lerp(.03,-.03,h),gazeX:lerp(-.2,.3,h),brow:lerp(.2,-.2,h),squint:.3*h,y:-8*h}),body:{}},
  'puts hand on heart':{torso:h=>({turn:lerp(.25,-.4,h),roll:.04*h,lean:.02*h}),gesture:smooth(.9,2.1),arms:POSES.heart,
    pose:h=>({look:lerp(.1,-.1,h),tilt:lerp(0,.05,h),gazeX:lerp(.1,0,h),gazeY:.2*h,brow:lerp(.2,.4,h),squint:.15*h,y:12*h}),body:{}},
  points:{torso:h=>({turn:lerp(-.35,.8,h),roll:.07*h,lean:.04*h}),hit:1.7,gesture:(length,k=pace(length))=>createAccent({hit:1.7*k,pull:.06,overshoot:.08}),arms:POSES.points,
    pose:h=>({look:lerp(-.2,.35,h),tilt:lerp(.04,-.05,h),gazeX:lerp(-.3,.9,h),gazeY:-.3*h,brow:lerp(.2,.7,h),y:-10*h}),body:{}},
  thinks:{torso:h=>({turn:lerp(.25,-.45,h),roll:-.045*h,lean:-.015*h,shrug:10*h}),gesture:smooth(.8,2),arms:POSES.thinks,
    pose:h=>({look:lerp(.1,-.25,h),tilt:lerp(0,.06,h),gazeX:lerp(.1,-.7,h),gazeY:.35*h,brow:lerp(.2,-.1,h),squint:.25*h,y:10*h}),body:{}},
  'clasps hands':{torso:h=>({turn:.2*(1-h),roll:.02*h,lean:.03*h,shrug:24*h}),gesture:smooth(.8,2),arms:POSES.clasps,
    pose:h=>({look:lerp(-.1,.15,h),tilt:lerp(0,.07,h),gazeX:lerp(0,.4,h),gazeY:-.25*h,brow:lerp(.2,.9,h),y:10*h}),body:{}},
  'hides face':{torso:(h,t)=>({turn:.15*(1-h),roll:.02*h,lean:.03*h,shrug:h*(34+7*Math.sin(t*6.3))}),gesture:smooth(1,2.4),arms:POSES.hides,
    pose:h=>({look:lerp(.1,0,h),tilt:lerp(0,.03,h),gazeX:0,gazeY:.9*h,brow:lerp(.2,-.1,h),squint:2*h,y:62*h}),body:{}},
  // Draws breath, then lets it out all at once
  shouts:{torso:(h,t)=>({turn:lerp(-.15,.2,h),roll:.03*h+.006*h*Math.sin(t*49),lean:.03*h,shrug:-24*(1-Math.min(1,h))+44*h}),hit:1.3,gesture:(length,k=pace(length))=>createAccent({hit:1.3*k,pull:.14,overshoot:.12,release:Math.max(1.3*k+.9,length-.7),releaseFor:.4}),
    pose:h=>({look:lerp(-.1,.08,h),tilt:lerp(.07,-.05,h),gazeX:.05,gazeY:lerp(.4,-.1,h),brow:lerp(.1,-1.5,h),squint:.35*Math.max(0,h),y:lerp(30,-14,h),shout:h}),body:{}},
  // Only in shots that show the whole body
  kneels:{torso:h=>({turn:.08,roll:.02*h,shrug:-22*h}),gesture:smooth(.4,1.8),pose:h=>({look:.05,tilt:lerp(.02,.12,h),gazeX:0,gazeY:.95*h,brow:lerp(.2,-.1,h),squint:.4*h,y:112*h}),body:{}},
  'holds sword':{torso:h=>({turn:lerp(-.2,.15,h),roll:-.02*h,shrug:14*h}),gesture:smooth(.7,1.9),pose:h=>({look:lerp(-.15,.08,h),tilt:lerp(.08,-.02,h),gazeX:.05,gazeY:lerp(.8,.25,h),brow:lerp(.1,-.4,h),squint:.15*h,y:lerp(52,4,h)}),body:{}},
  // Two scenes that draw themselves, see taisho-surge.js
  'surges up':{gesture:()=>()=>({value:0,impact:0}),pose:watch,body:{}},
  'raises sword':{gesture:()=>()=>({value:0,impact:0}),pose:watch,body:{}},
  'raises staff':{gesture:()=>()=>({value:0,impact:0}),pose:watch,body:{}},
  walks:{walk:true,gesture:()=>()=>({value:0,impact:0}),pose:watch,body:{}},
};

/** draw(k,{x,y},size,t): size 1 suits a palm drawn at hand scale 12.5. */
export const OBJECTS={
  'One Ring':(k,p,size,t)=>drawOneRing(k,p.x,p.y,50*size,t,{glow:.9}),
  'light of Galadriel':(k,p,size,t)=>drawPhialOfGaladriel(k,{x:p.x,y:p.y+30*size},2.6*size,.06,t,.9),
  lantern:(k,p,size)=>drawLantern(k,{x:p.x,y:p.y-14*size},3.1*size),
};

/** One person performing one action. facing 1 looks to screen right, -1 to the left. */
function createPerson({name,action,mood='serious',object=null,style,length,pop,toward=0}) {
  const who=CHARACTERS[name],act=ACTIONS[action],gesture=act.gesture(length),face=MOODS[mood],k0=pace(length);
  const actorData=who.id&&createLotrCast()[who.id];
  // The head follows the hand by three frames.
  const at=t=>({...gesture(t),head:gesture(t-.1).value});
  function draw(c,t,{x=HEAD.x,y=HEAD.y,size=1,facing=1,angle,separation=0,pool=null}) {
    const {value,head}=at(t),p=act.pose(head);
    const own=facing<0?Math.PI-angle:angle, light={angle,...style.rim}, grow=1+(p.grow??0);
    // In company people keep their eyes on each other unless the action turns them away.
    const engage=action==='looks away'?0:toward, look=lerp(p.look,.42,engage), gazeX=lerp(p.gazeX,.6,engage);
    c.save();
    if(x!==HEAD.x||y!==HEAD.y||size!==1||facing!==1){c.translate(x,y);c.scale(size*facing,size);c.translate(-HEAD.x,-HEAD.y);}
    // Tall hats and crowns shrink around the chest to stay in frame.
    if(who.fit){c.translate(HEAD.x,1920);c.scale(who.fit,who.fit);c.translate(-HEAD.x,-1920);}
    const actor=k=>{
      const pose={t,turn:look*.5,headTilt:p.tilt,gazeX,cloth:{...style.cloth,angle:own}};
      k.save();
      if(p.x||p.grow){k.translate(HEAD.x+(p.x??0),1400);k.scale(grow,grow);k.translate(-HEAD.x,-1400);}
      if(who.own){k.translate(0,p.y??0);who.own(k,pose);}
      else{
        const joints=drawActor(k,actorData,{shot:'portrait',x:HEAD.x,y:HEAD.y+(p.y??0),scale:HEAD.s,t,bodyH:650,
          turn:pose.turn,headTilt:pose.headTilt,gazeX,gazeY:p.gazeY,
          expression:face.expression,acting:{blinks:[.9*k0,length-.8*k0],brow:face.brow??p.brow,squint:face.squint??p.squint},
          speech:face.mouth?()=>face.mouth:undefined,
          dynamics:{wind:.6,gusts:act.hit?[act.hit*k0]:[]},faceShade:style.faceShade,
          hairLocks:who.hair?{...style.hairShade,...who.hair}:undefined,
          skinShadow:style.skinShadow,light:{angle:own,...style.light}});
        who.wear(k,joints,pose);
      }
      k.restore();
    };
    pop(c,actor,{separation,light,pool});
    if(act.arm) drawArm(c,t,value,head,own,light);
    c.restore();
  }
  function drawArm(c,t,value,head,own,light) {
    const arm={...act.arm(value,head),light:own,blend:true,...(who.sleeve&&{sleeve:who.sleeve}),...(who.cuff&&{cuff:who.cuff})};
    if(object==='lantern') arm.hand.curl=.9;
    if(actorData.skin&&who.id!=='sam') arm.hand.skin=actorData.skin;
    drawCoatArmBack(c,arm);
    // Same light, no second wash: the rim alone lifts the hand off the coat.
    pop(c,k=>drawCoatArmFront(k,arm),{separation:0,light});
    if(object){
      const {wrist,hand}=arm;
      OBJECTS[object](c,{x:wrist.x+Math.cos(hand.angle)*hand.scale*9,y:wrist.y+Math.sin(hand.angle)*hand.scale*9},hand.scale/12.5,t);
    }
  }
  return {draw,at};
}

/** The same person and actions in the retro print look. Takes the same calls as createPerson. */
export function createPrintPerson({name,action,mood='serious',object=null,length,toward=0,view=0,alive=false,hit:blow=null,late=0,move=null,held=null}) {
  const who=INK_CAST[name],act=ACTIONS[action],k0=quick(length),gesture=act.gesture(length,k0),face=PRINT_MOODS[mood];
  // Cut on the move: the scene before ends with the action well under way, and this one takes it up a touch earlier,
  // because the eye needs a moment to find the person again
  const reaches=v=>{for(let i=0;i<length*60;i++) if(gesture(i/60).value>=v) return i/60;return 0;},shift=move==='finish'?reaches(.35):move==='start'?reaches(.8)-length:0;
  const busy=Boolean(act.arms||act.arm),acting=createActing({gesture:t=>gesture(Math.max(0,t)),length,mood,busy,hit:blow===null?null:blow+shift,late});
  // A held pose: the action lands in one fast move, then the person keeps quite still
  const landed=held===null?0:(reaches(.97)||.6)+.25,own=t=>held===null?t:heldTime(t,held,landed),strike=t=>held===null||t<held?0:1.2*Math.exp(-7*(t-held)),stern=held!==null&&mood==='serious'?1:0;
  const at=t=>{const g=gesture(Math.max(0,own(t)+shift));return {...g,impact:Math.max(held===null?g.impact:0,acting.jolt(t+shift),strike(t))};},blinks=held!==null?[]:length>4?[length*.4,length*.85]:[length*.4]; // never at the opening

  // Print space to bust space, so ACTIONS and OBJECTS keep their positions.
  const DX=-60,DY=75;
  /** Everything the face, shoulders and cloth do at one moment. */
  const live=smooth=>{
    // People change drawing every third frame; the camera and the place stay smooth.
    const t=held!==null?own(smooth):(move==='start'&&smooth>length-.4)||(move==='finish'&&smooth<.3)?Math.floor(smooth*30+.01)/30:holdDrawing(smooth,blow),m=acting.at(t+shift),{head}=m,value=act.hit?gesture(Math.max(0,t+shift)).value:m.arm,p=act.pose(head),lead=act.pose(m.eyes),grow=1+(p.grow??0),engage=action==='looks away'?0:toward;
    // The eyes lead the head, and a bowed head stops above the captions.
    Object.assign(p,{gazeX:lead.gazeX,gazeY:(lead.gazeY??0)*(1-.8*m.resist),squint:(lead.squint??0)*(1-.85*m.resist),tilt:p.tilt+m.tilt,x:(p.x??0)+m.x,y:Math.min(p.y??0,Math.max(0,act.pose(1).y??0))});
    const firm=held===null?0:smoothstep(held-.1,held,smooth);const shut=Math.max(...blinks.map(b=>1-Math.min(1,Math.abs(t-b)/.11)),0),hit=act.hit?act.hit*k0-shift:Infinity;
    // Shoulders follow the head; weight shifts slowly all the while.
    const stance=who.stance??{},b=act.torso?.(m.chest,t)??{},beat=name.length*1.3,sway=Math.sin(t*1.15+beat);
    const torso={turn:(b.turn??0)+.09*sway,roll:(b.roll??0)+.012*Math.sin(t*1.15+beat-.8),shrug:(b.shrug??0)+7*m.breath+m.shrug},lean=(stance.lean??0)+(b.lean??0)*1.35+.009*sway;
    const looks={...face,open:Math.max(0,(face.open??0)+m.face.open+.06*m.gasp*m.breath),shout:Math.max(0,Math.min(1.1,p.shout??0)),smile:Math.max(-1.1,(face.smile??0)+m.face.smile),worry:(face.worry??0)+m.face.worry,...torso,t,alive,look:lerp(p.look,.42,engage),view,tilt:p.tilt+(stance.tilt??0),y:(p.y??0)+(stance.y??0),gazeX:lerp(p.gazeX,.6,engage),gazeY:p.gazeY??0,
      brow:(face.brow??0)+(p.brow-.2)*.5+m.face.brow-.5*stern*firm,lid:Math.max(0,(face.lid??1)+m.face.lid+.14*stern*firm)*(1-.5*(p.squint??0))*(1-shut),
      wind:.75,gust:(t<hit?0:Math.exp(-3.2*(t-hit))*Math.sin(Math.min(1,(t-hit)*9)*Math.PI/2))+m.gust};
    return {t,m,head,value,p,grow,torso,lean,looks};
  };
  return {at,
  /** Head to foot: the middle of the feet at x,y. w is the ink width, in the person's own units. */
  stand(c,smooth,{x,y,size,w=9,wind=.6,facing=1}) {
    const {t,m,value,p,grow,torso,lean,looks}=live(smooth),pose={...torso,roll:torso.roll*.6},far=size*lerp(1,grow,.6)*(act.walk?.9+.06*Math.min(t,5):1); // someone walking comes towards us
    c.save();c.translate(x+(p.x??0)*size*.8,y);c.scale(far*facing,far);
    const feetless=dressInkBody(name,who,{action,value,t,object,drag:m.drag,breath:m.breath,wind,w}).feet;c.translate(-545,-feetless);
    // The legs stay planted while everything above them moves
    const feetAt=c.getTransform();if(act.walk){const s=Math.sin(Math.PI*2.4*t);c.translate(-34*s,16*Math.abs(s)-16);pose.roll-=.035*s;} // the weight goes over the foot that stays down
    c.translate(545,feetless);c.rotate(lean*.5);c.translate(-545,-feetless);
    const body=dressInkBody(name,who,{action,value,t,object,drag:m.drag,breath:m.breath,wind,w,feetAt});
    drawPrintPerson(c,{...who,wear:body.wear},{...looks,...pose});
    c.save();moveTorso(c,pose);body.reach(c);c.restore();c.restore();
  },draw(c,smooth,{x=HEAD.x,y=HEAD.y,size=1,facing=1}) {
    const {t,m,head,value,p,grow,torso,lean,looks}=live(smooth);
    c.save();c.translate(x,y);c.scale(size*facing,size);c.translate(-HEAD.x,-HEAD.y);
    c.translate(HEAD.x,1900);c.rotate(lean);c.translate(-HEAD.x,-1900);
    c.save();
    if(p.x||p.grow){c.translate(HEAD.x+(p.x??0),1400);c.scale(grow,grow);c.translate(-HEAD.x,-1400);}
    c.translate(DX,DY);
    // The coat drags behind the chest and swells with each breath.
    const worn=who.wear&&{...who,wear:(K,q)=>{K.c.save();K.c.translate(540,1130);K.c.transform(1,.02*m.drag,.11*m.drag+.006*m.breath,1+.006*m.breath,0,0);K.c.translate(-540,-1130);who.wear(K,q);K.c.restore();}};
    drawPrintPerson(c,worn||who,looks);
    for(const {side,hand,...arm} of act.arms?.(value,view,who)??[]){
      c.save();moveTorso(c,torso);if(side<0){c.translate(1080,0);c.scale(-1,1);}
      drawPrintArm(c,{...arm,draw:who.arm,ghost:who.ghost&&!alive,hand:{...hand,build:who.build},sleeve:who.sleeve,cuff:who.cuff,skin:who.skin,width:who.sleeve?.bare?58:86});c.restore();
    }
    c.restore();
    // Everyone gestures their own way: pose, height and slant come from the cast entry.
    const kind=act.arm===ARM.refuse?'refuse':act.arm?'offer':action==='leans in'?'reach':null,own=who.gestures?.[kind];
    if(act.arm||own) for(const side of own?.both?[-1,1]:[1]){
      const arm=(act.arm??ARM.refuse)(value,head),{elbow,hand}=arm,u=Math.max(0,Math.min(1.15,value));
      const wrist={x:arm.wrist.x+(own?.x??0)*u,y:arm.wrist.y+(own?.y??0)*u+(side<0?46:0)},away=v=>({x:lerp(wrist.x,elbow.x,v),y:lerp(wrist.y,elbow.y,v)});
      // Someone who only reaches when leaning in starts with the hand out of sight.
      const low=kind==='reach'?620*(1-smoothstep(0,1,value)):0;
      Object.assign(hand,{pose:own?.pose,build:who.build,angle:hand.angle+(own?.angle??0)*u,scale:hand.scale*(own?.size??1),fist:object==='lantern'});
      c.save();moveTorso(c,torso,540+DX,1100+DY);if(side<0){c.translate(HEAD.x*2,0);c.scale(-1,1);}c.translate(0,low);
      // The sleeve runs on past the frame, so it never ends in mid-air.
      drawPrintArm(c,{draw:who.arm,ghost:who.ghost&&!alive,wrist,elbow:away(3.2),hand,sleeve:who.sleeve,cuff:who.cuff,skin:who.skin,width:own?.width??84});
      if(object) PRINT_OBJECTS[object](c,{x:wrist.x+Math.cos(hand.angle)*hand.scale*9,y:wrist.y+Math.sin(hand.angle)*hand.scale*9},hand.scale/12.5,t,who.skin);
      c.restore();
    }
    c.restore();
  }};
}

/** Full figure on the ground, for the wide shot. */
function createFigure({name,action,mood,object,style,length,pop}) {
  const who=CHARACTERS[name],act=ACTIONS[action],gesture=act.gesture(length),face=MOODS[mood],id=createLotrCast()[who.id];
  return {at:gesture,draw(c,t,{x,y,size,angle,separation}) {
    const {value}=gesture(t),body=act.body,hobbit=['sam','frodo'].includes(who.id)?.84:1,s=size*hobbit;
    let gx=x+(body.shift?.(value)??0)*s,targets;
    if(act.walk){
      const phase=t*1.05,step=u=>{u-=Math.floor(u);return u<.6?{x:lerp(46,-46,u/.6),y:0}:{x:lerp(-46,46,smoothstep(.6,1,u)),y:-26*Math.sin((u-.6)/.4*Math.PI)};};
      const a=step(phase),b=step(phase+.5),swing=Math.sin(phase*2*Math.PI);
      gx+=lerp(-150,150,t/length)*s;
      targets={leftFoot:{x:gx+a.x*s,y:y+a.y*s},rightFoot:{x:gx+b.x*s,y:y+b.y*s},
        leftHand:{x:gx+(-22-34*swing)*s,y:y-186*s},rightHand:{x:gx+(26+34*swing)*s,y:y-186*s}};
    }else{
      const right=body.hand?.(value)??{x:68,y:-172+2*Math.sin(t*1.6)};
      targets={leftHand:{x:gx-68*s,y:y+(-172+2*Math.sin(t*1.6+1))*s},rightHand:{x:gx+right.x*s,y:y+right.y*s},
        leftFoot:{x:gx-28*s,y},rightFoot:{x:gx+28*s,y}};
    }
    // Elbows point out at rest and down under a raised hand.
    targets.leftHand.bend=1;targets.rightHand.bend=act.arm?1:-1;
    let joints;
    pop(c,k=>{
      joints=drawActor(k,id,{shot:'body',t,x:gx,y,scale:s,facing:1,turn:.22,expression:face.expression,
        acting:{blinks:[.9*pace(length),length-.8*pace(length)],brow:face.brow??.2},cloak:id.outfitCol,grips:{left:.35,right:act.arm?.08:.35},targets,
        dynamics:{wind:act.walk?.8:.5,gusts:[2]},faceShade:style.faceShade,light:{angle,...style.light}});
      who.body?.sign(k,joints,s,1,.22,t,{isBody:true,halo:false,paintedEyes:false,wind:.25});
    },{separation,light:{angle,...style.rim,width:4}});
    if(object){const {x:hx,y:hy}=joints.rightHand;OBJECTS[object](c,{x:hx+6*s,y:hy-6*s},.32*s,t);}
  }};
}

/** A calm portrait for a drawing's own panels: eyes at x,y in pixels, as drawPanels asks for. */
export function drawPrintFace(ctx,name,{x,y,zoom,eye,mouth,t,length=3,mood,facing=1,alive=false}) {
  ctx.save();ctx.translate(x,y);ctx.scale(zoom,zoom);
  createPrintPerson({name,action:'stays still',mood,length,toward:1,alive}).draw(ctx,t,{x:eye?68:0,y:mouth?-150:62,facing});ctx.restore();
}

export const VIEWS={front:0,'side right':1,'side left':-1};
// With company a side view faces the other person, or turns its back on them to look away.
const turned=s=>s.view==='front'?0:s.action==='looks away'?-1:1;
/** Each shot gets a kit and returns t => draw one frame. Units are bust space:
 * 1080 wide in portrait; landscape shows 3200 of them, centred on 540. */
export const SHOTS={
  'close-up':({scene,person,frame,backdrop,angle})=>{
    const one=person({name:scene.character,action:scene.action,mood:scene.mood,object:scene.object,view:VIEWS[scene.view]});
    return t=>frame(t,one.at(t).impact,c=>backdrop(c,t),c=>
      one.draw(c,t,{angle,separation:.42,pool:{x:500,y:690,r:760}}));
  },
  'two people':({scene,person,frame,backdrop,angle,stage,style})=>{
    const one=person({name:scene.character,action:scene.action,mood:scene.mood,object:scene.object,toward:1,view:turned(scene)});
    const two=person({name:scene.with,action:'stays still',toward:1});
    return t=>frame(t,one.at(t).impact*.6,c=>backdrop(c,t),c=>{
      const [gap,size,y]=stage.isPortrait?[268,.64,880]:[610,.92,780];
      two.draw(c,t,{x:540+gap,y,size,facing:-1,angle,separation:.42});
      one.draw(c,t,{x:540-gap,y,size,angle});
    });
  },
  object:({scene,person,frame,backdrop,angle,stage})=>{
    const one=person({name:scene.character,action:scene.action,mood:scene.mood,object:scene.object});
    return t=>frame(t,0,c=>backdrop(c,t),c=>{
      // Settles from the face toward the thing being held.
      const k=pace(scene.length),u=smoothstep(.4*k,3.4*k,t),size=lerp(1,1.2,u),fx=lerp(540,650,u),fy=lerp(860,930,u);
      const y=stage.isPortrait?900:970;
      one.draw(c,t,{x:540+(HEAD.x-fx)*size,y:y+(HEAD.y-fy)*size,size,angle,separation:.46});
    });
  },
  wide:({scene,figure,frame,backdrop,angle})=>{
    const one=figure({name:scene.character,action:scene.action,mood:scene.mood,object:scene.object});
    return t=>frame(t,one.at(t).impact*.4,c=>backdrop(c,t,.7),c=>one.draw(c,t,{x:540,y:1318,size:2.05,angle,separation:.16}));
  },
  // Head to foot in the retro print style, see createBodyPage
  medium:kit=>createBodyPage(kit),
  'low angle':kit=>createBodyPage(kit),
  'split panel':({scene,person,backdrop,angle,stage,style})=>{
    const people=[person({name:scene.character,action:scene.action,mood:scene.mood,object:scene.object,toward:.7,view:turned(scene)}),
      person({name:scene.with,action:'stays still',toward:.7,view:scene.view==='front'?0:1})];
    return t=>{
      const {ctx:c,W,H,isPortrait}=stage;
      c.fillStyle='#0d0910';c.fillRect(0,0,W,H);
      drawMangaLayout(c,W,H,isPortrait?'diagonal_duel':'vertical_diptych',people.map((one,i)=>box=>{
        c.save();backdrop(c,t);c.restore();
        // The second panel arrives with the reply.
        const size=(isPortrait?(i?.56:.62):.68)*(1+.03*t/scene.length),facing=i?-1:1;
        one.draw(c,t,{x:box.cx+(isPortrait?-60*facing:0),y:box.y+box.h*(isPortrait?(i?.3:.46):.4),size,facing,angle,separation:.42});
      }),{borderCol:'#0d0910',bottom:isPortrait?H-28:H-30});
    };
  },
};

/** Each place's landmark, as fractions of the frame, for the panels that show it up close. */
const LANDMARKS={fortress:[.2,.3],harbor:[.5,.6],village:[.5,.68],'dark tower':[.86,.15],'black gate':[.5,.4],'rocky hills':[.224,.14],'dead marshes':[.5,.6],'mount doom':[.5,.55],'stone of erech':[.72,.62],'haunted mountain':[.5,.6],'dark forest':[.55,.5]};
/** A print scene on its manga page: one big picture, with panels sliding in over it. */
function createPrintPage({scene,person,backdrop,frame,stage,index}) {
  const {shot,length}=scene,pair=!!scene.with,page=PRINT_PAGES[scene.layout??'full page'],{character:name,mood,object,action}=scene;
  const both=shot==='two people'&&scene.layout==='full page';
  const one=person({name,action,mood,object,toward:pair?1:0}),other=pair?person({name:scene.with,action:'stays still',toward:1,late:impactAt(scene)===null?.35:0}):null;
  // Close-ups hold still, so hands never cross them.
  const calm=[person({name,action:'stays still',mood,toward:pair?1:0}),other];
  return t=>{
    const {ctx,W,H,isPortrait:tall}=stage,{main,panels,card,both:two=both}=page[tall?'tall':'wide'];
    frame(t,one.at(t).impact*(pair?.6:1),c=>{
      if(card) drawPageCard(c,{W,H,shape:card,seed:index,scene:()=>backdrop(c,t)});
      else backdrop(c,t);
    },c=>{
      if(two){
        // Collage: the second person looms behind, far larger than the first.
        const low=main.y??0;
        other.draw(c,t,{x:(tall?700:1010)-6*t,y:(tall?700:760)+low,size:(tall?.98:1.12)*(1+.012*t),facing:-1});
        one.draw(c,t,{x:(tall?285:-60)+5*t,y:(tall?1080:860)+low*(tall?.1:.55),size:tall?.68:.86});
        return;
      }
      const {x=HEAD.x,y=HEAD.y,size=1}=main,u=shot==='object'?smoothstep(.4,1.5,t):0,k=lerp(1,1.14,u);
      // A held object draws the picture in toward it.
      one.draw(c,t,{x:x-60*u*size,y:y-40*u*size,size:size*k});
    });
    drawPanels(ctx,{W,H,panels,t,seed:index,person:(by,{x,y,zoom,eye,mouth})=>{
      ctx.save();ctx.translate(x,y);ctx.scale(zoom,zoom);calm[by].draw(ctx,t,{x:eye?68:0,y:mouth?-150:62,facing:by?-1:1});ctx.restore();
    },view:({x,y,w,h})=>{
      // The place fills the box with its landmark in the middle, as far as its edges allow.
      const [u,v]=LANDMARKS[scene.background],z=Math.max(1.15,w/W/1.1,h/H/1.1)*(1+.012*t),fit=(from,size,full,at)=>Math.min(from+.1*full*z,Math.max(from+size-1.1*full*z,from+size/2-at*full*z));
      ctx.save();ctx.translate(fit(x,w,W,u),fit(y,h,H,v));ctx.scale(z,z);backdrop(ctx,t+5);ctx.restore();
    }});
  };
}

/** A print scene that shows the body: wide (small in the place), medium (head to thigh) or low angle (the camera
 * on the ground). Panels go where the person isn't. */
const spares=[];
function createBodyPage({scene,person,backdrop,stage,index}) {
  const {shot,length,background,character:name,mood,object,action}=scene,soles=feetOf(name),own=INK_BODIES[name].frame??{},one=person({name,action,mood,object}),calm=person({name,action:'stays still',mood});
  const loom=scene.with?person({name:scene.with,action:'stays still',mood:'serious'}):null,spare=i=>spares[i]??=document.createElement('canvas');
  const camera=CAMERAS[scene.camera??'creeps in'],travels=(scene.camera??'creeps in')!=='creeps in';
  return t=>{
    const {ctx,W,H,isPortrait:tall}=stage,u=tall?W/1080:H/1080,page=PRINT_PAGES[scene.layout??'full page'][tall?'tall':'wide'],strip=scene.layout==='middle strip',hit=one.at(t).impact;
    // Nearer than the place, so the camera creeps in without a jump that would cut off the head
    stage.useCamera({zoom:1.01+.012*Math.min(t,5)+.03*Math.exp(-8*t)+.03*hit,shake:14*hit,t},c=>{
      if(shot==='wide'){
        const floor=H*(tall?(strip?.535:.665):.7),x=W*(tall?.5:strip?.36:.5),k=(tall?.158:.13)*u*(own.wide??1);
        const cam=camera(t,length,{face:Math.max(-.25,(floor-(feetOf(name,action==='kneels')-740)*k-H/2)/H)}),layer=(d,fn)=>inCamera(c,{W,H},cam,d,fn);
        const sky=()=>{const s=(tall?.95:.6)*u;drawDreadSky(c,{x:W*.5,y:H*.22,r:W+H,t});c.save();c.translate(x-540*s,floor-(tall?1330:950)*u);c.scale(s,s);loom.draw(c,t,{});c.restore();};
        // Someone else in a wide shot looms over the whole place
        const place=own=>{c.save();c.translate(-W*.1,-H*.1);drawInkPlace(c,background,{W:W*1.2,H:H*1.2,t,ground:floor+H*.12,...own});c.restore();};
        layer(.5,()=>{if(!loom) place();
        else if(background==='fortress') place({behind:()=>{c.save();c.translate(W*.1,H*.1);sky();c.restore();}});
        else{sky();drawInkBank(c,{W,y:floor-250*u,bottom:H,r:150*u,col:'#8f3a36',t,seed:3});drawInkBank(c,{W,y:floor-70*u,bottom:H,r:130*u,col:'#b9574a',t,seed:21});}});
        layer(1,()=>{drawInkGround(c,background,{W,H,y:floor,u,t});one.stand(c,t,{x,y:floor+14*u,size:k,w:17,wind:.95});});
        if(travels) layer(1.7,()=>drawInkNear(c,background,{x:-W*.4,y:H*(tall?.94:.97),w:W*1.8,bottom:H*1.6,u}));
      }else if(shot==='medium'){
        const s=(tall?.47:.4)*u*(own.medium??1),cam=camera(t,length,{face:-.24});inCamera(c,{W,H},cam,.5,()=>backdrop(c,t));
        inCamera(c,{W,H},cam,1,()=>one.stand(c,t,{x:W*(tall&&/^(points|holds out)/.test(action)?.38:.5),y:(tall?230:90)*u+(soles-(own.top??220))*s,size:s,w:8.5,wind:-.1}));
      }else{
        const base=H*(tall?.965:.97),v=H/1920,cam=camera(t,length,{face:-.25});inCamera(c,{W,H},cam,.5,()=>drawPlaceFromBelow(c,spare(0),background,{W,H,t}));
        inCamera(c,{W,H},cam,1,()=>{c.save();drawInkGround(c,background,{W,H,y:base-70*u,u:1.5*u,t});c.restore();
        drawFromBelow(c,spare(1),{x:W*(tall?.5:.46),foot:H*1.03,w:3100,h:4790,near:.84*v,far:.2*v,res:.6*v,draw:o=>one.stand(o,t,{x:1545,y:4750,size:4600/soles,w:9,wind:.75})});});
      }
    });
    drawPanels(ctx,{W,H,panels:page.panels,t,seed:index,person:(by,{x,y,zoom,eye,mouth})=>{ctx.save();ctx.translate(x,y);ctx.scale(zoom,zoom);calm.draw(ctx,t,{x:eye?68:0,y:mouth?-150:62});ctx.restore();},view:()=>{}});
  };
}

/** Returns t => draw one frame of a scene, with t starting at 0. */
function createScene(stage,scene,style,pop,drawings,index,{before,next}={}) {
  const {length}=scene;
  if(scene.drawing){
    const draw=drawings[scene.drawing];
    if(typeof draw!=='function') throw new TypeError(`${scene.drawing} must export a function called draw`);
    return t=>{const {ctx,W,H}=stage;ctx.save();draw(ctx,{t,length,W,H,stage});ctx.restore();};
  }
  if(style.rough) return createRoughScene({scene,stage,index});
  const angle=LIGHTS[scene.light], shared={style,length,pop};
  // Backdrops are lit from the right, so light from the left mirrors them.
  const backdrop=(c,t,ground=.86)=>{
    const {W,H}=stage;
    c.save();
    if(scene.light==='left'){c.translate(W,0);c.scale(-1,1);}
    c.translate(-W*.1,-H*.1);
    (style.print?drawInkPlace:drawBackdrop)(c,scene.background,{W:W*1.2,H:H*1.2,t,ground:ground===.86?H*.86:H*(ground+.1)});c.restore();
  };
  const frame=(t,impact,back,front)=>{
    const {W,isPortrait}=stage,s=isPortrait?1:.6;
    // Print scenes open with a quick snap toward the person and keep closing in. Longer ones
    // jump closer partway, so the picture always changes within about two seconds.
    const jump=length>2.2&&t>=length*.56?t-length*.56:-1;
    const zoom=style.print?1.035+.022*Math.min(t,4)+.05*Math.exp(-8*t)+(jump<0?0:.075+.04*Math.exp(-10*jump)):1.05+.02*t/length;
    stage.useCamera({zoom:zoom+.05*impact,shake:16*impact,t},c=>{
      back(c);
      c.save();c.translate(W/2-540*s,isPortrait?0:-30);c.scale(s,s);front(c);c.restore();
    });
  };
  if(SURGE_ACTIONS.includes(scene.action)) return createSurgePage({scene,stage,loomed:Boolean(before?.action==='surges up'&&before.with)});
  const move=scene.cut?'finish':next?.cut?'start':null;
  return (style.print?BODY_SHOTS.includes(scene.shot)?createBodyPage:createPrintPage:SHOTS[scene.shot])({stage,scene,style,angle,backdrop,frame,index,
    person:o=>(style.print?createPrintPerson:createPerson)({...shared,hit:impactAt(scene),move:o.name===scene.character&&o.action===scene.action?move:null,held:scene.held&&o.name===scene.character&&o.action===scene.action?scene.held*length:null,...o}),figure:o=>createFigure({...shared,...o})});
}

/** Draws a story from readStory(). voice is the parsed out/captions.json, if there is one;
 * drawings maps custom file names to their draw functions. Returns the stage. */
export function playStory(story,{voice=null,drawings={}}={}) {
  const plan=planStory(story,voice),{scenes}=plan,style=STYLES[story.style];
  // Everyone keeps the face they have in the retro print
  if(style.woodblock) for(const who of Object.values(INK_CAST)) keepColours(who.skin,who.shade,who.face,who.hair,who.side,who.nape);
  const stage=new ExplainerStage({id:'story',title:story.title,duration:plan.duration,fps:30,stableCanvas:true});
  const pop=createSubjectPop({economy:stage.economy});
  const draws=scenes.map((scene,i)=>createScene(stage,scene,style,pop,drawings,i,{before:scenes[i-1],next:scenes[i+1]}));
  // The last words of a longer story turn gold, the series' payoff.
  const payoff=scenes.length>1?scenes.at(-1).phrases.at(-1)?.[0]??Infinity:Infinity;
  stage.story=plan;
  stage.start(t=>{
    const i=Math.max(0,scenes.findLastIndex(s=>s.start<=t+1e-6)),{start,phrases}=scenes[i],local=Math.max(0,t-start);
    const picture=(k,at)=>{
      const paint=()=>{draws[k](at);if(style.print) drawPrintForeground(stage.ctx,scenes[k].background,{W:stage.W,H:stage.H,t:at});};
      if(style.woodblock) inWoodblock(paint);else paint();
      const hit=impactAt(scenes[k]);if(style.rough){if(hit!==null&&at>=hit-1e-6&&at<hit+FLASH) inkFlash(stage.ctx,at-hit);return;}
      const step=impactStep(at,hit);if(step!==null) drawImpactFrame(stage,step);
    };
    picture(i,local);
    // The last frame is the first picture again, for a loop without a seam.
    if((style.print||style.rough)&&scenes.length>1) drawPageTurn(stage.ctx,{W:stage.W,H:stage.H,u:1-(plan.duration-1/30-t)/.3,opening:()=>picture(0,0)});
    if(style.print||style.rough) drawPrintGrain(stage.ctx,{W:stage.W,H:stage.H,strength:style.woodblock?.95:.7});
    if(phrases.length&&impactStep(local,impactAt(scenes[i]))===null) shadeCaptions(stage); // pure ink has no soft shade
    drawMangaSubtitles(stage,local,phrases,i===scenes.length-1?payoff:Infinity,{bold:Boolean(style.print||style.rough)});
  });
  return stage;
}

/** A soft dark pool behind the words, so belts and buckles never fight the letters. */
function shadeCaptions({ctx:c,W,H,isPortrait}) {
  c.save();c.translate(W/2-(isPortrait?36:0),H*(isPortrait?.734:.784)+16);c.scale(isPortrait?3.5:4.4,1);
  const r=isPortrait?165:150,g=c.createRadialGradient(0,0,0,0,0,r);
  for(const [at,a] of [[0,.62],[.35,.54],[.7,.2],[1,0]]) g.addColorStop(at,`rgba(9,6,14,${a})`);
  c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
}
