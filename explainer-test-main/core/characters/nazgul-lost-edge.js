import {createLostPen,LOST} from '../runtime/taisho-lost-edge.js';
import {scatter as rnd} from '../runtime/taisho-print.js';

/* The hooded Nazgul in the lost-edge look, reaching for the Ring. His face stays black and empty.
 * The pale, haggard hand is what Frodo sees on Weathertop with the Ring on; everyone else sees only the cloak.
 * Drawn in a box 1080 wide and 1350 tall. */
const HOOD='M150 905C196 820 262 768 300 690C322 520 336 330 420 214C452 170 500 138 556 128C640 170 706 262 734 392C756 500 752 604 786 676C842 740 930 772 1004 846';
const OPENING='M548 262C508 300 470 330 452 392L436 380C426 452 410 500 414 566L404 560C408 640 436 712 520 780C598 742 664 676 676 584L662 590C668 520 654 470 640 418L626 430C612 360 584 300 548 262Z';
const SLEEVE='M846 742C930 780 1010 880 1040 1010C1048 1070 1010 1110 950 1112C880 1108 800 1080 716 1046L704 1066 690 1020 700 990 684 962 712 930 706 902C770 900 820 905 862 912';

/** Bare trees leaning over the road, cut in white line. */
export function drawCarvedWood(ctx,{t=0}={}) {
  const K=createLostPen(ctx),s=3*Math.sin(t*1.1);
  // Trunks first and branches last, so each joins the one behind it
  K.carved(`M96 330C${170+s} 300 ${190+s} 250 ${270+s*2} 236S${340+s*2} 170 ${372+s*3} 100`,24,{seed:14});
  K.carved(`M150 40C${220+s} -20 ${250+s} -120 ${360+s*2} -190S${420+s*2} -330 ${520+s*3} -390`,34,{seed:15});
  K.carved(`M-230 1500C-250 1150 -190 760 -90 640C60 470 ${70+s} 330 ${130+s} 250S${190+s} 90 ${140+s*2} -60S${20+s*2} -340 ${90+s*3} -760`,66,{seed:12,taper:.75});
  K.carved(`M960 400C${900+s} 380 ${870+s} 320 ${800+s*2} 316S${716+s*2} 250 ${690+s*3} 170`,32,{seed:5});
  K.carved(`M890 300C${930+s} 230 ${1010+s} 210 ${1160+s*2} 90`,38,{seed:8});
  K.carved(`M850 60C${770+s} 10 ${740+s} -90 ${640+s*2} -130S${560+s*2} -260 ${590+s*3} -360`,36,{seed:9});
  K.carved(`M880 -160C${960+s} -230 ${980+s} -330 ${1100+s*2} -400`,34,{seed:18});
  K.carved(`M1390 1500C1400 1230 1330 1010 1210 860C1040 640 ${1000+s} 420 ${900+s} 330S${800+s} 180 ${840+s*2} -40S${930+s*2} -330 ${860+s*3} -760`,92,{seed:3,taper:.75});
}

// Base x and y, angle, then the length of each bone. Fingers point along +x and the thumb side is +y.
const BONES=[[2,9,.56,[112,62,40],.86],[142,37,.4,[98,70,46],1],[156,12,.21,[110,78,50],1.04],[150,-15,.03,[102,72,48],.98],[132,-38,-.17,[78,54,38],.84]];
/** A haggard hand: skin drawn tight over long bones, swollen at the joints. (x,y) is the wrist.
 * curl 0-1 draws the fingers in. */
function drawHaggardHand(K,{x,y,angle,scale=1,curl=0}) {
  const {c,fill,line,inside,soft,glow,pen}=K,EDGE='#1a0f18',FINE='#4a2c3e',[deep,mid]=LOST.plum;
  const fingers=BONES.map(([bx,by,a0,lens,fat],i)=>{
    let a=a0;const joints=[[bx,by]];
    lens.forEach((l,j)=>{a-=j?(i?.2:.16)+curl*(.34+.12*j):curl*(i?.1:.2);const [X,Y]=joints[j];joints.push([X+l*Math.cos(a),Y+l*Math.sin(a)]);});
    // Bones narrow between the joints and swell at each one
    const knobs=[15.4,13.2,11,6.6].map(r=>r*fat),spine=[];
    for(let j=0;j<3;j++) for(let k=0;k<(j<2?16:17);k++){
      const u=k/16,p=joints[Math.max(0,j-1)],q=joints[j],r=joints[j+1],e=joints[Math.min(3,j+2)],m=.16;
      const h=n=>{const A=q[n],B=r[n],ta=(r[n]-p[n])*m*(j?1:2),tb=(e[n]-q[n])*m*(j<2?1:2);return (2*u**3-3*u*u+1)*A+(u**3-2*u*u+u)*ta+(3*u*u-2*u**3)*B+(u**3-u*u)*tb;};
      const swell=Math.abs(2*u-1)**2.2,thin=(knobs[j]+knobs[j+1])/2*.69;
      spine.push([h(0),h(1),thin+((u<.5?knobs[j]:knobs[j+1])-thin)*swell]);
    }
    const at=spine.map(([X,Y,r],k)=>{const p=spine[Math.max(0,k-1)],n=spine[Math.min(spine.length-1,k+1)],l=Math.hypot(n[0]-p[0],n[1]-p[1])||1;return {X,Y,r,u:(n[0]-p[0])/l,v:(n[1]-p[1])/l};});
    const side=k=>at.map(({X,Y,r,u,v})=>`${X-v*r*k} ${Y+u*r*k}`),tip=at.at(-1);
    return {i,at,fat,tip,path:`M${side(1).join('L')}Q${tip.X+tip.u*tip.r*1.5} ${tip.Y+tip.v*tip.r*1.5} ${side(-1).reverse().join('L')}Z`};
  });
  const back='M-80 27C-48 25 -26 22 -8 25C14 36 46 49 82 50C112 51 134 54 148 46C164 34 170 14 164 -2C162 -20 154 -40 138 -50C104 -50 60 -42 30 -33C10 -27 -8 -31 -22 -30C-42 -26 -60 -28 -80 -28Z';
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
  // Nails first, so they grow from under the skin
  for(const {tip:{X,Y,r,u,v},i} of fingers){
    const l=(i?34:27),P=(p,q)=>`${X+u*p-v*q} ${Y+v*p+u*q}`,nail=`M${P(-3,r*.86)}C${P(l*.4,r*.95)} ${P(l*.8,r*.1)} ${P(l,-r*.9)}C${P(l*.6,-r*.75)} ${P(l*.3,-r*.95)} ${P(-3,-r*.8)}Z`;
    line(nail,3,EDGE);fill(nail,'#4b3340');inside(nail,()=>{fill(`M${P(0,r)}C${P(l*.4,r)} ${P(l*.8,r*.2)} ${P(l,-r*.9)}C${P(l*.7,-r*.1)} ${P(l*.4,r*.25)} ${P(0,r*.3)}Z`,'#a78c97');});
  }
  // One outline round the whole hand, heavier underneath
  c.save();c.translate(0,-1.6);for(const {path} of fingers) line(path,3.6,EDGE);line(back,3.6,EDGE);c.restore();
  fill(back,LOST.bone);for(const {path} of fingers) fill(path,LOST.bone);
  // Back of the hand: hollows between the tendons, then the tendons themselves
  inside(back,()=>{
    soft('M-80 -40H150V-36C104 -30 60 -24 20 -16C-10 -12 -40 -14 -80 -12Z',mid,9,.85);
    for(const [p,q] of [[1,2],[2,3],[3,4]]){const A=BONES[p],B=BONES[q],X=(A[0]+B[0])/2-10,Y=(A[1]+B[1])/2;
      soft(`M${X} ${Y+5}C${X-34} ${Y*.86+9} ${X-74} ${Y*.6+5} ${X-112} ${Y*.4}C${X-74} ${Y*.6-5} ${X-34} ${Y*.86-9} ${X} ${Y-5}Z`,mid,4,.85);
      for(let k=0;k<22;k++){const v=rnd(k+p*31),u=(k+v)/22,px=X-2-u*96,py=Y*(1-u*.55)+(v-.5)*3,l=(3+9*Math.sin(Math.PI*Math.min(1,u+.12)))*(.5+.8*rnd(k*5+p));pen([px+2,py+l*.6,px,py+l*.2,px-3,py-l*.2,px-7,py-l*.55],.7+.8*rnd(k+p*3),FINE,.3,.03);}}
    for(const [i,k] of [[1,1],[2,1],[3,1],[4,.9]]){const [bx,by]=BONES[i];pen([bx-13,by-3,bx-50,by*.86-3,bx-96,by*.62-2,8,by*.3-1],2.2*k,deep,.1,.02);pen([bx-13,by+2,bx-50,by*.86+2,bx-96,by*.62+2,14,by*.3+2],2.2,'#ffffff',.1,.02);}
    // A vein, the wrist bone and creases where the wrist folds
    pen([104,27,84,18,72,30,42,17],1.5,'#8d7f97',.2,.05);pen([72,26,62,34,50,33,36,38],1.2,'#8d7f97',.2,.05);
    soft('M-34 -30C-32 -14 -12 -12 -2 -24L-6 -34H-34Z','#ffffff',4,.8);pen([-34,-16,-26,-8,-10,-8,-2,-20],1.6,deep,.1,.05);
    for(let k=0;k<3;k++) pen([-6-k*9,24-k,-10-k*9,12,-11-k*9,2,-8-k*9,-8],1.2,FINE,.1,.05);
    for(let k=0;k<34;k++){const px=134-k*6+4*rnd(k+3),py=-52+Math.max(0,60-px)*.2,l=.5+rnd(k);pen([px,py,px-3,py+6*l,px-7,py+11*l,px-12,py+17*l],.7+.8*rnd(k+40),FINE,.5,.03);}
  });
  for(const {at,path,i,fat} of fingers) inside(path,()=>{
    const P=(k,q)=>{const {X,Y,r,u,v}=at[Math.max(0,Math.min(at.length-1,Math.round(k)))];return [X-v*r*q,Y+u*r*q];};
    // Shadow along the underside, deepest in the hollows between joints
    const low=[],high=[];for(let k=i?5:3;k<at.length;k+=2){low.push(P(k,-1.4).join(' '));high.unshift(P(k,-.28-.2*Math.cos(k/16*Math.PI*2)).join(' '));}
    soft(`M${low.join('L')}L${high.join('L')}Z`,mid,2.6,.95);
    for(let k=6;k<at.length-1;k+=1){if(rnd(k*3+i*17)<.2) continue;const h=.4+.8*Math.sin(Math.PI*((k%16)/16)),q=-1.05+h*(.35+rnd(k+i*40));pen([...P(k,-1.05),...P(k,-1.05+(q+1.05)*.35),...P(k+1,-1.05+(q+1.05)*.7),...P(k+1,q)],(.7+.7*rnd(k+i*11)),FINE,.5,.03);}
    // Each joint: a tight highlight, ringed by short creases
    for(const [j,k] of [[0,2],[1,16],[2,32]]){
      const {X,Y,r}=at[k];if(j||i) glow(X-r*.05,Y+r*.25,r*.95,r*.7,'#ffffff',.95);
      for(const [d,b,w] of j?[[-3,1.5,1],[-1,1.8,1.6],[1,1.6,1.2],[3,1.3,.8]]:[[4,1.8,1.2]]){const top=.78-.5*rnd(i*9+j*5+d+9),low=top-.5-.75*rnd(i*7+j*3+d+20);pen([...P(k+d,top),...P(k+d+b,top+(low-top)*.33),...P(k+d+b,top+(low-top)*.66),...P(k+d,low)],w*fat,j?deep:FINE,.12,.04);};
    }
    // The long tendon catches the light between joints
    for(const [a,b] of [[5,13],[20,29],[35,44]]) pen([...P(a,.42),...P(a+(b-a)/3,.36),...P(a+(b-a)*2/3,.36),...P(b,.42)],1.7,'#ffffff',.05,.03);
  });
  c.restore();
}

/** reach 0-1 stretches the arm and opens the fingers; wind stirs the cloth; ring shows the Ring. */
export function drawNazgulLostEdge(ctx,{x=0,y=0,scale=1,t=0,reach=1,wind=1,ring=true}={}) {
  const K=createLostPen(ctx),{c,fill,inside,chalk,fold,flames,glow,pen}=K,sway=wind*Math.sin(t*1.7),breath=wind*Math.sin(t*1.15);
  c.save();c.translate(x,y);c.scale(scale,scale);
  // The cloak is the colour of the page: it only shows where it covers the trees.
  fill(HOOD+'L1120 1400H-40L150 905Z',LOST.dark);
  chalk('M150 905C196 820 262 768 300 690C322 520 336 330 420 214C452 170 500 138 556 128C640 170 706 262 734 392C756 500 752 604 786 676C804 700 824 720 846 740',{w:8,seed:4,lost:.2});
  // Hood: the light comes from the right, so its left side is a line and nothing more.
  inside(HOOD+'L1120 1400H-40L150 905Z',()=>{
    flames('M556 128C640 170 706 262 734 392C756 500 752 604 786 676',{n:10,depth:124,lean:104,side:1,seed:21,heat:.82});
    for(const [q,w,h] of [[[684,330,706,480,690,620,612,744],24,.7],[[726,520,740,640,690,730,590,800],34,1],[[430,216,390,300,366,420,362,560],9,.4],[[330,610,352,690,410,752,482,800],14,.4]]) fold(q,w,{heat:h,side:-1,seed:w});
    // Mantle, wrapped across the chest
    flames('M786 676C804 700 824 720 846 740',{n:2,depth:120,lean:-20,side:1,seed:33,heat:.9});
    for(const [q,w,h] of [[[768,690,700,780,610,840,490,866],34,1],[[806,742,720,850,600,936,440,964],30,.75],[[826,800,770,920,660,1020,520,1090],22,.5],[[300,700,330,790,390,850,470,880],13,.4],[[262,764,300,880,360,960,440,1010],10,.3]]) fold(q,w,{heat:h,side:-1,seed:w+3});
  });
  // The empty face, blacker than the page, with a frayed and lit rim
  fill(OPENING,LOST.void);
  chalk('M548 262C584 300 612 360 626 430L640 418C654 470 668 520 662 590L676 584C664 676 598 742 520 780',{w:9,seed:7,lost:.06,col:LOST.acid[4],under:LOST.acid[2]});
  chalk('M548 262C508 300 470 330 452 392L436 380C426 452 410 500 414 566L404 560C408 640 436 712 520 780',{w:4.5,seed:9,lost:.3});
  inside(OPENING,()=>{for(let i=0;i<20;i++){const u=i/19,X=640+34*Math.sin(u*3),Y=430+u*270;pen([X,Y,X-14,Y+5,X-26-22*rnd(i),Y+12,X-40-44*rnd(i+4),Y+26],2,LOST.acid[1],.6,.02);}});
  // The cloak falls away into the dark
  for(const [i,q] of [[150,905,120,1010,96,1130,70,1330],[470,1120,466,1200,452,1270,440,1350],[610,1130,622,1210,616,1290,630,1360]].entries()) chalk(`M${q[0]} ${q[1]}C${q[2]} ${q[3]} ${q[4]+sway*5} ${q[5]} ${q[6]+sway*9} ${q[7]}`,{w:6-i,seed:30+i,lost:.34+i*.05});
  for(const [i,q] of [[930,1112,900,1180,850,1260,770,1360],[850,1100,800,1180,730,1250,640,1340],[1010,1090,1020,1180,1000,1260,950,1370]].entries()) fold(q.map((v,k)=>k>3&&k%2===0?v+sway*(k-2):v),20-i*4,{heat:.62-i*.18,side:-1,seed:i+90});
  // The reaching arm
  c.save();c.translate(880,860);c.rotate((1-reach)*.16+breath*.008);c.translate(-880,-860);
  const arm=[702,984];
  fill(SLEEVE+'Z',LOST.dark);
  inside('M700 880H730V1080H680V880Z',()=>fill('M716 916Q676 980 712 1052L744 1050V916Z',LOST.void));
  drawHaggardHand(K,{x:arm[0]-4,y:arm[1]+2,angle:Math.PI+.1,scale:1.02,curl:.12+.42*(1-reach)+.05*breath});
  // Plum shadow under the hand and where it leaves the sleeve
  c.save();c.globalCompositeOperation='multiply';glow(650,1070,250,60,LOST.plum[0],.85);glow(700,985,90,130,LOST.plum[0],.9);c.restore();
  // The cuff hangs over the wrist
  const cuff='M716 900C704 932 696 962 712 990C700 1016 704 1042 690 1068L716 1058 724 1104 744 1062C800 1080 860 1100 900 1106L880 912Z';
  fill(cuff,LOST.dark);
  inside(SLEEVE+'Z',()=>{
    flames('M880 760C970 810 1022 910 1040 1010C1046 1050 1026 1084 990 1102',{n:9,depth:215,lean:40,side:1,seed:52,heat:.84,gap:.22});
    flames('M990 1102C920 1112 830 1092 744 1062',{n:6,depth:74,lean:-60,side:1,seed:61,heat:.75});
  });
  inside(cuff,()=>flames('M690 1068C704 1042 700 1016 712 990C696 962 704 932 716 900',{n:4,depth:56,lean:20,side:1,seed:66,heat:.6}));
  chalk('M862 912C820 905 770 900 716 900C704 932 696 962 712 990C700 1016 704 1042 690 1068L716 1058 724 1104 744 1062',{w:5,seed:41,lost:.12});
  chalk('M846 742C930 780 1010 880 1040 1010C1048 1070 1010 1110 950 1112C880 1108 800 1080 744 1062',{w:7,seed:44,lost:.16});
  c.restore();
  if(ring){
    const X=236,Y=1000+6*breath,p=.85+.15*Math.sin(t*3);
    glow(X,Y,120*p,120*p,'#e8a020',.42);K.line(`M${X-27} ${Y}a27 31 0 1 0 54 0a27 31 0 1 0 -54 0`,13,LOST.void);K.line(`M${X-27} ${Y}a27 31 0 1 0 54 0a27 31 0 1 0 -54 0`,9,'#c98414');
    pen([X+8,Y-30,X+26,Y-24,X+32,Y-4,X+24,Y+18],5,'#fff0b0',.2,.1);pen([X-22,Y+16,X-14,Y+28,X-2,Y+32,X+8,Y+30],3,'#ffd860',.2,.1);
  }
  c.restore();
}
