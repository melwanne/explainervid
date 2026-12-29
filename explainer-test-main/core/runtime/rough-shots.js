/* How the "rough brush" style frames a story scene: its own places (rough-places.js), its own people (rough-cast.js), and
 * nothing from the other styles. Everyone is seen from the side. Drawings change ten times a second, like the rest of this
 * style, and the camera moves with them. */
import {INK,clamp,redrawn} from './rough-brush.js';
import {GROUND} from './rough-places.js';
import {ROUGH_LANDS as ROUGH_PLACES} from './rough-lands.js';
import {ROUGH_LAYOUTS,drawRoughPanels,drawRoughCard} from './rough-panels.js';
import {ROUGH_FOLK as ROUGH_CAST} from '../characters/rough-folk.js';

/** Hold, snap, hold. They wait, draw back a little, then the move itself is over in two or three drawings: it goes too far,
 * settles, and stays. Heavy moves take longer. While they hold, only cloth, hair and the trembling line keep going. */
const HEAVY=['kneels','bows head','leans in'];
const gesture=(t,length,action)=>{const a=Math.min(.6,length*.2),d=HEAVY.includes(action)?.6:.24;if(t<a-.2) return 0;if(t<a) return -.09;const u=clamp((t-a)/d);return u<1?u*u*(3-2*u)*1.07:1+.07*Math.exp(-8*(t-a-d));};
/** Where each shot puts people: size (for a hobbit, and for Gandalf), the eyes' place in the frame, and how much nearer the
 * place is. Tall frames first, then wide ones. Sizes keep people clear of the captions. */
const FRAMES={
  wide:{tall:{hobbit:1.2,wizard:.82,zoom:1},wide:{hobbit:1.02,wizard:.62,zoom:1}},
  medium:{tall:{hobbit:2.35,wizard:1.42,eye:[.47,.4],zoom:1.3},wide:{hobbit:1.62,wizard:1,eye:[.44,.3],zoom:1.22}},
  'close-up':{tall:{hobbit:5.4,wizard:2.75,eye:[.56,.43],zoom:1.9},wide:{hobbit:3.9,wizard:1.95,eye:[.5,.4],zoom:1.7}},
  'two people':{tall:{hobbit:1.7,wizard:1.7,mixed:1.1,at:[.25,.76],apart:[.2,.84],zoom:1.12},wide:{hobbit:1.4,wizard:1.4,mixed:.78,at:[.3,.7],apart:[.34,.7],zoom:1.12}},
};
/** Each place's landmark on its sheet, for the panels that show it up close. */
const LANDMARKS={fortress:[770,700],harbor:[800,1060],'dark tower':[770,620],'black gate':[600,960],'stone of erech':[800,1130],'haunted mountain':[770,1110],'dark forest':[250,900],village:[1000,1115],'rocky hills':[775,800],'dead marshes':[515,1150],'mount doom':[814,760]};
/** Returns t => draw one frame. */
export function createRoughScene({scene,stage,index=0}) {
  const {shot,character:name,action,object,length,background}=scene,mood=scene.mood??'serious',one=ROUGH_CAST[name],other=scene.with?ROUGH_CAST[scene.with]:null,place=ROUGH_PLACES[background],left=scene.view==='side left',walk=action==='walks',layout=ROUGH_LAYOUTS[scene.layout??'full page'];
  return time=>{
    const t=Math.floor(time*10+.001)/10,{ctx:c,W,H,isPortrait:tall}=stage,{main,panels,card}=layout[tall?'tall':'wide'],pair=shot==='two people',solo=pair&&main.solo,f=FRAMES[solo?'close-up':shot][tall?'tall':'wide'],k=tall?W/1080:H/1000,beside=(who,n)=>who.size?f.hobbit*who.size[n==='two people'||solo?'close-up':n][tall?0:1]:who===ROUGH_CAST.Gandalf?f.wizard:f.hobbit,size=beside(one,shot)*(shot==='wide'?1:main.size??1),push=1+.012*Math.min(6,t)+(tall?0:.004*t);
    // The part of the 1080 by 1920 sheet that shows: all of it, or a wide band round the ground
    const w=W/k,h=H/k,V0={x0:540-w/2,y0:(tall?0:660)+(main.up??0)*h},z=f.zoom*push,cx=540,cy=shot==='wide'?GROUND-140:GROUND-90,V={x0:cx-(cx-V0.x0)/z,x1:cx+(V0.x0+w-cx)/z,y0:cy-(cy-V0.y0)/z,y1:cy+(V0.y0+h-cy)/z},box={x0:V0.x0-20,x1:V0.x0+w+20,y0:V0.y0-20,y1:V0.y0+h+20};
    const go=(walk?one.speed*size/z*t:0)+index*331,v=action==='stays still'?0:gesture(t,length,action);
    const nib=s=>Math.min(1.15,1.12/Math.pow(s,.62)),stand=(who,x,y,s,o)=>{c.save();c.translate(x,y);c.scale(o.facing*s,s);redrawn(Math.floor(t*10/3+.01)%3,()=>who.draw(c,{t,mood,nib:nib(s),...o}));c.restore();};
    const sheet=()=>{c.scale(k,k);c.translate(-V0.x0,-V0.y0);},ground=()=>{c.save();sheet();c.translate(cx,cy);c.scale(z,z);c.translate(-cx,-cy);place.back(c,t,{x0:Math.min(box.x0,V.x0-10),x1:Math.max(box.x1,V.x1+10),y0:Math.min(box.y0,V.y0-10),y1:box.y1},go);c.restore();};
    c.save();c.beginPath();c.rect(0,0,W,H);c.clip();c.fillStyle=INK;c.fillRect(0,0,W,H);c.imageSmoothingQuality='high';
    // Left to right is home; "side left" turns the whole picture round
    if(left){c.translate(W,0);c.scale(-1,1);}
    if(card) drawRoughCard(c,{W,H,shape:card,seed:index,scene:ground});else ground();
    c.save();sheet();
    if(pair&&!solo){
      const wizard=one.big||other.big,base=V0.y0+h*(tall?.7:wizard?.95:.97),room=(base-V0.y0-h*.03)/Math.max(one.tall,other.tall)/push,s=Math.min(wizard?f.mixed:f.hobbit,room)*(main.size??1)*push,at=wizard?one.tall>=other.tall?[1-f.apart[1],1-f.apart[0]]:f.apart:f.at,late=Math.max(0,t-.35);
      stand(other,V0.x0+w*at[1],base-14*s,s,{facing:-1,action:'stays still',v:0,t:late,mood:'serious'});stand(one,V0.x0+w*at[0],base,s,{facing:1,action,object,v});
    }else if(shot==='wide'){
      stand(one,V0.x0+w*(tall?.45:.4),cy+(GROUND+18-cy)*z,size*push,{facing:1,action,object,v});
    }else{
      const s=size*push,[ex,ey]=one.face,eye=main.eye??f.eye;stand(one,V0.x0+w*eye[0]-ex*s,V0.y0+h*eye[1]-ey*s,s,{facing:1,action,object,v});
    }
    if(!card&&(shot==='wide'||pair&&!solo)) place.front(c,t,{...box,y1:V0.y0+h},go);
    c.restore();
    drawRoughPanels(c,{W,H,panels,t,seed:index,place:background,scale:[one.panel??1,other?.panel??1],person:(by,x,y,s)=>{const who=by?other:one,[fx,fy]=who.face,[lx,ly]=who.look??[23,-7],ex=fx+lx,ey=fy+ly,d=by?-1:1;stand(who,x-d*ex*s,y-ey*s,s,{facing:d,action:'stays still',v:0,mood:by?'serious':mood});},
      view:b=>{const m=2.1*W/1080*(tall?1:.55),[x,y]=LANDMARKS[background],X=b.x+b.w/2,Y=b.y+b.h/2;c.save();c.translate(X,Y);c.scale(m,m);c.translate(-x,-y);place.back(c,t,{x0:Math.min(-60,x-(X+40)/m),x1:Math.max(1140,x+(W-X+40)/m),y0:0,y1:1920},0);c.restore();}});
    c.restore();
  };
}
