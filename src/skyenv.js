// ===== what the metal mirrors under the open sky: the sky itself with clouds, the sun, a dark line of trees, the ground
import * as THREE from 'three';
const U={top:{value:new THREE.Color()},bot:{value:new THREE.Color()},gnd:{value:new THREE.Color()},sunC:{value:new THREE.Color()},sunD:{value:new THREE.Vector3(0,1,0)},lift:{value:1},soft:{value:.4}};
let sc=null,pm=null;const box=()=>{sc=new THREE.Scene();sc.add(new THREE.Mesh(new THREE.SphereGeometry(5,32,20),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,toneMapped:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 top,bot,gnd,sunC,sunD;uniform float lift,soft;varying vec3 p;
float h(vec3 q){q=fract(q*.3183+.1);q*=17.;return fract(q.x*q.y*q.z*(q.x+q.y+q.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 d=normalize(p);float y=d.y,s=max(0.,dot(d,sunD));vec3 tp=mix(top,vec3(dot(top,vec3(.3,.5,.2))),.42),c=mix(bot,tp,pow(clamp(y*1.5,0.,1.),.6));
 vec3 q=vec3(d.x,d.y*2.6,d.z)*2.3;float cl=smoothstep(.46,.78,n(q)*.6+n(q*2.3)*.28+n(q*5.1)*.14);c+=(bot*1.1+sunC*.10)*cl*smoothstep(.02,.3,y);
 c+=sunC*(pow(s,900.)*34.+pow(s,60.)*1.1+pow(s,8.)*.16);
 float a=atan(d.x,d.z),t=.035+.05*n(vec3(a*7.,1.,2.))+.03*n(vec3(a*23.,4.,2.));vec3 g=gnd*(.42+.75*smoothstep(0.,-.8,y))*(.75+.5*n(d*6.));c=mix(g,c,smoothstep(t-.012,t+.012,y));
 c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,mix(1.,.6,smoothstep(1.,5.,lift)))*lift;
 // three soft lights that always follow the king, as in a painter's room: without them black steel would drown at night
 vec3 L=vec3(.80,.90,1.10)*(smoothstep(.80,.93,dot(d,normalize(vec3(.75,.5,.45))))*1.5+smoothstep(.84,.95,dot(d,normalize(vec3(-.8,.32,.35))))*.9)+vec3(1.1,.8,.55)*smoothstep(.82,.96,dot(d,normalize(vec3(-.2,.35,-1.))))*1.2;
 gl_FragColor=vec4(c+L*soft,1.);}`})));};
// one picture for one state of the sky; the old one is thrown away after the new one is ready
export function skyEnv(R,o){if(!sc)box();for(const k in o)U[k].value.copy(o[k]);{const l=c=>c.r*.3+c.g*.5+c.b*.2,q=l(o.top)*.6+l(o.bot)*.4;U.lift.value=Math.min(8,Math.max(1,.105/Math.max(q,.004)));U.soft.value=.42+.42*Math.min(1,Math.max(0,1-q/.22))}U.sunD.value.normalize();if(!pm)pm=new THREE.PMREMGenerator(R);return pm.fromScene(sc,.0)}
