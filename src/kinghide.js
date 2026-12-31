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
};
