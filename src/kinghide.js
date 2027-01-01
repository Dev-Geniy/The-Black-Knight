// ===== the skins of the kings: what the picture of the body cannot show, because it changes in the fight. Goes into the shader of foes.js before the roughness.
// vKi: x the wounds he has (0..1), y how much he gathers for a blow (0..1), z the blow he has just felt (0..1). vRest is the place on the body at rest, n3 a soft noise
const HEAD='vec3 kE_=vec3(0.);float kR_=0.;{vec3 c_=diffuseColor.rgb;float mx_=max(c_.r,max(c_.g,c_.b)),mn_=min(c_.r,min(c_.g,c_.b)),sa_=(mx_-mn_)/max(mx_,.02);';
export const HIDE={
 // the stone of the troll: lichen and rain on it by day, and with every crack in the crown the fire under the hill comes nearer to the skin
 troll:HEAD+`float a_=n3(vRest*vec3(9.,5.,9.)),b_=n3(vRest*31.),st_=1.-smoothstep(.16,.34,sa_);diffuseColor.rgb*=.78+.3*a_+.18*b_;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.24,.07)*(.6+b_),smoothstep(.62,.8,a_)*smoothstep(.4,1.5,vRest.y)*.55);diffuseColor.rgb*=mix(.55,1.,smoothstep(.02,.3,vRest.y+.1*b_));
  float w_=abs(n3(vRest*5.+3.)-.5)+.28*abs(n3(vRest*14.)-.5),o_=clamp(vKi.x*1.15+vKi.y*.25,0.,1.3),k_=smoothstep(.02+.045*o_,.0,w_)*o_;kE_=vec3(2.6,.62,.09)*k_*(.65+.35*sin(uTime*2.1+vRest.y*7.))+vec3(.5,.12,.02)*smoothstep(.16*o_,.0,w_)*o_*.5;diffuseColor.rgb*=1.-.6*min(1.,k_);kR_=st_*.08-.06;}`,
 // the drowned one is always wet; the green water runs in her veins from the heart to the fingers, fuller when she gathers
 queen:HEAD+`float a_=n3(vRest*7.),sk_=(1.-smoothstep(.3,.5,sa_))*smoothstep(.12,.3,mx_)*smoothstep(.78,.92,vRest.y);diffuseColor.rgb*=.8+.35*a_;float dr_=smoothstep(.55,.8,n3(vRest*vec3(26.,4.,26.)-vec3(0.,uTime*.12,0.)));kR_=-.34*max(sk_,.35)-.2*dr_;
  float d_=length(vRest-vec3(0.,1.25,0.)),v_=smoothstep(.055,.0,abs(n3(vRest*vec3(8.,8.,8.)+1.7)-.5)),p_=.5+.5*sin(d_*11.-uTime*(2.4+3.*vKi.y));kE_=vec3(.22,1.15,.16)*v_*sk_*(.10+.55*p_*p_)*(.45+.8*vKi.y+.5*vKi.x);
  float th_=smoothstep(.11,.02,length((vRest-vec3(0.,1.47,.05))*vec3(1.,.7,1.)));kE_+=vec3(.35,1.5,.2)*th_*vKi.y;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.95,.8),sk_*.5);}`,
 // linen, dry skin and gold: sand never stops running down him; the wounds shine through as the sun through a torn tent
 sandk:HEAD+`float a_=n3(vRest*8.),g_=smoothstep(.42,.6,sa_)*smoothstep(.2,.4,mx_),f_=smoothstep(.50,.78,n3(vec3(vRest.x*30.,vRest.y*5.+uTime*.55,vRest.z*30.)))*(1.-g_);diffuseColor.rgb*=.82+.3*a_;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.44,.22),f_*(.22+.30*vKi.x));kR_=-.16*g_+.1*f_;
  float w_=abs(n3(vRest*6.+9.)-.5)+.3*abs(n3(vRest*17.)-.5),o_=clamp(vKi.x*1.1+vKi.y*.22,0.,1.2),k_=smoothstep(.02+.04*o_,.0,w_)*o_*(1.-g_);kE_=vec3(2.3,1.15,.22)*k_*(.7+.3*sin(uTime*1.7-vRest.y*5.))+vec3(.5,.24,.04)*g_*(.10+.5*vKi.y)*(.5+.5*sin(vRest.y*9.-uTime*4.));diffuseColor.rgb*=1.-.5*min(1.,k_);}`,
 // she shines by herself, as deep things do: rows of small lights, and with her song a wave of them runs from the breast to the hands
 siren:HEAD+`float a_=n3(vRest*7.);diffuseColor.rgb*=.84+.28*a_;kR_=-.12*a_;vec3 q_=vRest*vec3(26.,26.,26.),i_=floor(q_),e_=fract(q_)-.5;float h_=fract(sin(dot(i_,vec3(12.9,78.2,37.7)))*43758.5),d_=length(vRest-vec3(0.,1.3,0.)),p_=pow(.5+.5*sin(d_*9.-uTime*(1.5+3.5*vKi.y)),3.);
  float s_=smoothstep(.34,.05,length(e_))*step(.80-.10*vKi.x,h_)*(1.-smoothstep(.45,.7,sa_));kE_=mix(vec3(.05,.75,.85),vec3(.45,.35,1.3),fract(h_*7.))*s_*(.25+1.5*p_)*(.35+1.5*vKi.y);
  float v_=smoothstep(.045,.0,abs(n3(vRest*6.5+4.)-.5))*vKi.x;kE_+=vec3(.05,.55,.62)*v_*(.25+.7*p_);}`,
 // bark that grew over a man: moss on the side of the rain, the grain stands out in ridges, and the red sap goes up him with every beat, from the feet to the crown. Wounds do not close, they run with it
 rootk:HEAD+`float a_=n3(vRest*vec3(38.,4.5,38.)),b_=n3(vRest*6.5),r_=n3(vRest*vec3(90.,9.,90.));diffuseColor.rgb*=.62+.52*a_+.22*(r_-.5);float m_=smoothstep(.56,.76,b_)*smoothstep(.5,1.4,vRest.y+.5*a_)*(1.-smoothstep(.35,.6,sa_));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.17,.045)*(.6+.8*r_),m_*.6);kR_=.10*a_-.05;
  float w_=abs(n3(vRest*vec3(9.,2.4,9.)+5.)-.5)+.22*abs(r_-.5),o_=clamp(.12+vKi.x*.95+vKi.y*.35,0.,1.3),k_=smoothstep(.015+.035*o_,.0,w_)*o_,p_=pow(.5+.5*sin(vRest.y*5.2-uTime*(2.6+2.6*vKi.y)),3.);kE_=vec3(2.1,.10,.12)*k_*(.18+1.1*p_)+vec3(.45,.02,.03)*vKi.z*(1.-a_);diffuseColor.rgb*=1.-.65*min(1.,k_);kR_-=.35*k_;}`,
};
// ===== new black plastic under oil: what it mirrors is hell itself, the red sky, the lava along the ground and a hard white gleam. N and W are in the space of the eye
export const OIL=`vec3 oil(vec3 N,vec3 W,vec3 at,float t){N=normalize(N+.10*vec3(n3(at*7.+vec3(0.,t*.22,0.))-.5,n3(at*7.+vec3(4.,t*.16,9.))-.5,0.));float nv=max(0.,dot(N,W)),fr=.05+.95*pow(1.-nv,4.);vec3 r=(vec4(reflect(-W,N),0.)*viewMatrix).xyz;float y=r.y;
 float w_=n3(vec3(r.xz*3.1/(abs(y)+.35),t*.05));vec3 c=mix(vec3(.24,.020,.014),vec3(.045,.006,.008),smoothstep(.05,.8,y));c+=vec3(1.5,.34,.05)*exp(-pow((y+.06)*6.5,2.))*(.35+.9*w_);c+=vec3(1.9,.46,.06)*smoothstep(-.1,-.8,y)*smoothstep(.42,.7,w_);
 float a=dot(r,normalize(vec3(.45,.80,.28))),b=dot(r,normalize(vec3(-.62,.55,-.5)));vec3 gl=vec3(2.6,2.1,1.8)*smoothstep(.945,.985,a)+vec3(1.1,.30,.16)*smoothstep(.90,.97,b)+vec3(.05,.010,.006)*smoothstep(.3,.95,a);
 vec3 film=.5+.5*cos(6.283*(nv*1.15+.15*n3(at*4.)+vec3(0.,.33,.62)));return c*(.010+.52*fr*fr+.08*fr)+gl*(.20+.7*fr)+film*fr*.04;}`;
// the demons whose skin below glows by itself
export const HELLSKIN=new Set();
// flesh that has been burning for a thousand years: dead skin, char on the limbs, raw wet places, blood that never stops running, fire in the cracks when he is wounded or gathers for a blow.
// dead: how much colour is left out of the skin, tint: what colour it has instead, dark: how dark, char: how much of him is coal, raw: how much is without skin, blood, sc: how small the cracks are, base: the fire seen when he is whole, em: its colour, all: iron and stone crack too
const hide=({dead=.6,tint=[.9,.8,.72],dark=.62,char=.6,raw=.5,blood=.6,sc=6,base=.16,em=[2.6,.52,.07],all=0,wet=.25,low=.55,cc=[.016,.012,.011],rc=[.080,.007,.006]}={})=>{const f=x=>{const q=(+x).toFixed(4);return q.includes('.')?q:q+'.'},v=a=>`vec3(${a.map(f).join()})`;return `vec3 kE_=vec3(0.);float kR_=0.;{vec3 c_=diffuseColor.rgb;float mt_=smoothstep(.25,.6,qN.a),sk_=mix(1.-mt_,1.,${f(all)})*step(qA.a,.35),a_=n3(vRest*6.3),b_=n3(vRest*vec3(18.,13.,18.)+3.),f_=n3(vRest*57.),g_=dot(c_,vec3(.34,.46,.20));
 /* teeth and bare bone stay bone */sk_*=1.-.86*smoothstep(.40,.54,g_)*(1.-mt_);c_=mix(c_,g_*${v(tint)}*1.15,sk_*(1.-mt_)*${f(dead)});c_*=mix(1.,${f(dark)}*(.45+.75*a_+.35*b_),sk_);c_*=.72+.5*f_;
 float lo_=smoothstep(.95,.05,vRest.y),ar_=smoothstep(.34,.62,abs(vRest.x)),ch_=smoothstep(.60,.40,n3(vRest*vec3(4.3,3.1,4.3)+7.)+.30*(f_-.5)+.34-${f(char)}*(.5+${f(low)}*max(lo_,ar_)))*sk_;
 float r_=smoothstep(.57,.66,n3(vRest*vec3(8.5,5.2,8.5)+11.)+.10*(b_-.5)+.14*vKi.x-(1.-${f(raw)})*.22)*sk_*(1.-ch_);
 float s_=smoothstep(.64,.80,n3(vRest*vec3(37.,4.2,37.)+vec3(0.,uTime*.09,0.))+.10*vKi.x-(1.-${f(blood)})*.25)*smoothstep(.1,.5,vRest.y)*sk_;
 c_=mix(c_,${v(rc)}*(.45+1.1*f_)*(.7+.6*b_),r_*.92);c_=mix(c_,${v(cc)}*(.5+1.2*f_),ch_*.94);c_=mix(c_,vec3(.085,.005,.004),s_*.85);
 float w_=abs(n3(vRest*${f(sc)}+5.)-.5)+.30*abs(n3(vRest*${f(sc*2.7)})-.5),o_=clamp(${f(base)}+vKi.x*.85+vKi.y*.65,0.,1.35),k_=smoothstep(.016+.040*o_,.0,w_)*o_*sk_*(.30+.70*max(ch_,r_));
 float pu_=.55+.45*sin(uTime*(1.8+4.*vKi.y)-vRest.y*5.);kE_=${v(em)}*(k_*pu_+.10*smoothstep(.15*o_+.01,.0,w_)*o_*o_*sk_)+vec3(.35,.02,.01)*vKi.z*(1.-a_)*sk_;c_*=1.-.55*min(1.,k_);
 kR_=mix(0.,-.42*r_-.34*s_+.12*ch_-${f(wet)}*(1.-ch_)*b_,sk_);diffuseColor.rgb=c_;}`};
const HELL_={rogach:{tint:[.62,.30,.22],dead:.55,dark:.60,char:.72,raw:.5,base:.24},gornilo:{all:1,dead:0,dark:.66,char:.35,raw:0,blood:.45,base:.20,sc:4.4,wet:.1,em:[3.,.62,.08]},
 twoface:{tint:[.62,.60,.62],dead:.9,dark:.58,char:.5,raw:.62,base:.14},nenaeda:{tint:[.86,.66,.42],dead:.62,dark:.66,char:.34,raw:.5,blood:.7,wet:.42,sc:4.4,base:.12,em:[2.4,.95,.10]},
 counter:{tint:[.95,.88,.74],dead:.6,dark:.62,char:.6,raw:.34,blood:.7,base:.10},grebun:{tint:[.62,.40,.16],dead:.6,dark:.66,char:.66,raw:.4,base:.18,em:[2.6,1.05,.12]},
 weeper:{tint:[.62,.72,.80],dead:.7,dark:.72,char:.18,raw:.30,blood:.35,wet:.45,base:.22,em:[.25,.75,1.5],rc:[.07,.02,.035]},sixarm:{tint:[.60,.28,.20],dead:.55,dark:.58,char:.62,raw:.75,blood:.8,base:.16},
 brota:{tint:[.60,.66,.50],dead:.85,dark:.60,char:.42,raw:.66,blood:.7,wet:.36,sc:5,base:.12},brotb:{tint:[.58,.56,.52],dead:.85,dark:.55,char:.74,raw:.45,base:.20},
 terz:{tint:[.55,.16,.11],dead:.6,dark:.66,char:.42,raw:1,blood:1,wet:.45,base:.16},stitched:{dead:.35,dark:.62,char:.42,raw:.62,blood:.8,base:.08},tailor:{tint:[.80,.74,.66],dead:.7,dark:.62,char:.44,raw:.5,base:.10},
 zlorada:{tint:[.70,.48,.44],dead:.5,dark:.72,char:.4,raw:.35,base:.16,em:[2.6,.28,.10]},clockeater:{dead:.5,dark:.70,char:.5,raw:.35,base:.16,em:[2.4,1.,.2]},shellback:{all:1,dead:.3,dark:.6,char:.75,raw:.2,base:.30,sc:3.6},
 carrier:{tint:[.50,.40,.32],dead:.7,dark:.56,char:.72,raw:.4,base:.18,sc:4.5},cauldron:{all:.7,dead:.2,dark:.62,char:.5,raw:.3,base:.26,sc:4.5,em:[3.,.8,.12]},spark:{dead:.2,dark:.7,char:.85,raw:.2,base:.55,em:[3.,.9,.12]}};
for(const n in HELL_){HIDE[n]=hide(HELL_[n]);HELLSKIN.add(n)}
export const OILED=new Set(['maw','imp']);
HIDE.maw=HIDE.imp=`vec3 kE_=vec3(0.);float kR_=0.;float ol_=1.-smoothstep(.05,.12,max(qA.r,max(qA.g,qA.b)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.004,.004,.005),ol_);kR_=-.25*ol_-.2*(1.-ol_);`;
