// ===== what still water shows on the highest level: the last finished picture, read along the mirrored ray.
// The colour comes from the frame before, the depth from a small copy of it, so nothing is drawn twice
import * as THREE from 'three';
export const PAST={pC:{value:null},pD:{value:null},pM:{value:new THREE.Matrix4()},pOn:{value:0}};
// from: a point of the water, d: where the ray goes. rgb is what it meets, a is how sure it is
export const SEEN=`uniform sampler2D pC;uniform highp sampler2D pD;uniform mat4 pM;uniform float pOn;
vec4 seen(vec3 from,vec3 d,float n){if(pOn<.5)return vec4(0.);float t=.35+.5*n,o=0.,s=0.;vec4 c;vec2 q;bool hit=false;
 for(int i=0;i<26;i++){c=pM*vec4(from+d*t,1.);if(c.w<.1)break;q=c.xy/c.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)break;float z=textureLod(pD,q,0.).r;s=t-o;if(c.w>z&&c.w-z<s*1.6+.4){hit=true;break;}o=t;t*=1.36;}
 if(!hit)return vec4(0.);float a=o,b=t;for(int i=0;i<5;i++){float m=(a+b)*.5;c=pM*vec4(from+d*m,1.);q=c.xy/c.w*.5+.5;if(c.w>textureLod(pD,q,0.).r)b=m;else a=m;}
 vec2 e=smoothstep(vec2(0.),vec2(.12,.07),q)*smoothstep(vec2(0.),vec2(.12,.07),1.-q);vec3 r=textureLod(pC,q,0.).rgb;return vec4(min(r,vec3(6.)),e.x*e.y*(1.-smoothstep(900.,1500.,t)));}
`;
