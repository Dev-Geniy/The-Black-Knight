// The cloth of the menu banner: folds that walk in the wind and a bottom edge that has been through a battle (torn, holed, scorched, still smouldering).
// Drawn by one small shader and only while the menu is open. Without WebGL the flat CSS cloth stays.
const M=44,LOW=64; // room round the cloth for the swaying and the tails, px
const FS=`precision highp float;uniform vec2 R,B;uniform float T,Q,Z;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.28+n(p*4.3+3.)*.17;}
float hole(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return (length(d)-1.+(fb(p*.13/Z+c)-.5)*1.1)*min(r.x,r.y);}
// a rip that opens downwards
float rip(vec2 p,float x,float top,float w){float y=p.y-top;return abs(p.x-x-(n(vec2(p.y*.09/Z,x))-.5)*11.*Z)-w*clamp(y/(60.*Z),0.,1.)+max(-y,0.);}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/Q-vec2(${M}.,0.);
 float k=clamp(p.y/B.y,0.,1.15),k2=k*k;
 p.x+=k2*(5.*sin(T*.9+p.y*.011)+2.5*sin(T*1.7-p.y*.02));
 p.y+=k2*Z*(6.*sin(p.x*.021-T*1.35)+3.*sin(p.x*.047-T*2.1+1.));
 float u=p.x/B.x,c=abs(u-.5)*2.;
 // how far the point is from the edge of the cloth: more than zero is cloth
 float foot=B.y+Z*(-40.+c*74.+(fb(vec2(p.x*.05/Z,2.))-.5)*46.+(n(vec2(p.x*.33/Z,9.))-.5)*11.);
 float e=(foot-p.y)*.75,s=min(p.x,B.x-p.x)+(n(vec2(p.y*.09,u>.5?4.:1.))-.5)*3.*k;
 float y=B.y,o=hole(p,vec2(B.x*.17,y-22.*Z),vec2(17.,13.)*Z);
 o=min(o,hole(p,vec2(B.x*.81,y-34.*Z),vec2(12.,19.)*Z));o=min(o,hole(p,vec2(B.x*.63,y-44.*Z),vec2(7.,6.)*Z));
 o=min(o,hole(p,vec2(B.x*.335,y-50.*Z),vec2(5.,7.)*Z));o=min(o,hole(p,vec2(B.x*.925,y-6.*Z),vec2(7.,9.)*Z));
 o=min(o,rip(p,B.x*.27,y-34.*Z,7.*Z));o=min(o,rip(p,B.x*.72,y-26.*Z,9.*Z));o=min(o,rip(p,B.x*.9,y-12.*Z,5.*Z));o=min(o,rip(p,B.x*.08,y-6.*Z,6.*Z));
 float burn=min(e,o),D=min(burn,s),A=smoothstep(0.,1.3,D);
 // folds walk from the rod side to the loose side
 float a=p.x*.042+sin(p.y*.006+T*.35)*.9-T*.62,b=p.x*.083-p.y*.007-T*.95,g=(p.x*.02+p.y*.013)-T*1.15;
 float sl=(cos(a)*.62+cos(b+sin(a)*.8)*.38)*(.55+.45*k)+cos(g)*.32*k,hg=sin(a)*.5+sin(g)*.3*k;
 vec3 C=mix(vec3(.137,.149,.18),vec3(.1,.108,.132),k);
 vec2 w=fract(p/3.);C*=.93+.1*step(w.x,.36)-.13*step(w.y,.36)+(fb(p*vec2(.02,.012))-.5)*.3;
 C*=1.+sl*.58+hg*.2;C+=vec3(.5,.56,.7)*pow(max(sl,0.),4.)*.05;
 // the gold seam
 float up=(p.y-(B.y-15.*Z-(1.-c)*50.*Z))*.96,in9=min(p.x-9.,B.x-9.-p.x),gs=max(smoothstep(1.6,.7,abs(in9-1.))*step(up,1.),smoothstep(1.7,.7,abs(up))*step(0.,in9));
 C=mix(C,vec3(.608,.478,.243)*(.86+sl*.3)*(.75+.4*n(p*.5)),gs*.95);
 C*=.62+.38*smoothstep(0.,B.x*.09,s);
 // fire: brown scorch, black char, a thread of ember along the very edge
 float d=burn/Z+(fb(p*.07/Z+11.)-.5)*22.;
 C=mix(C,vec3(.2,.115,.06)*(1.+sl*.35),smoothstep(40.,16.,d)*.78);C=mix(C,vec3(.022,.017,.016)*(1.+sl*.4),smoothstep(17.,5.,d)*.95);
 float em=smoothstep(3.4,.3,burn)*smoothstep(.42,.72,n(p*.06/Z+vec2(T*.16,-T*.1)))*(.75+.25*sin(T*5.+p.x*.2));
 C+=vec3(1.,.33,.06)*em*.95+vec3(.5,.12,.02)*smoothstep(14.,0.,burn)*em*.2;
 float sh=.5*exp(min(min(e,s),0.)/9.)*smoothstep(0.,40.,p.y);
 gl_FragColor=vec4(C*A,A+(1.-A)*sh);}`;
export function makeFlag(cloth,ban){
  const cv=document.createElement('canvas'),still=matchMedia('(prefers-reduced-motion:reduce)');let gl=null,U,run=0,last=0,dead=false;
  cv.style.cssText=`position:absolute;top:0;left:-${M}px;pointer-events:none`;
  function init(){
    gl=cv.getContext('webgl',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'});if(!gl)return false;
    const P=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(P,h)}
    gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)){console.warn('flag',gl.getProgramInfoLog(P));return false}
    gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);
    U={};for(const u of 'RBTQZ')U[u]=gl.getUniformLocation(P,u);cloth.appendChild(cv);cloth.classList.add('live');return true}
  const drop=()=>{dead=true;cloth.classList.remove('live');cv.remove()};
  cv.addEventListener('webglcontextlost',drop);
  function frame(now){
    const w=ban.offsetWidth,h=ban.offsetHeight;if(!w||dead){run=0;return}
    run=requestAnimationFrame(frame);if(now-last<30)return;last=now;
    const q=Math.min(devicePixelRatio||1,1.5),W=Math.round((w+2*M)*q),H=Math.round((h+LOW)*q);
    if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;cv.style.width=W/q+'px';cv.style.height=H/q+'px';gl.viewport(0,0,W,H)}
    gl.uniform2f(U.R,W,H);gl.uniform2f(U.B,w,h);gl.uniform1f(U.Q,q);gl.uniform1f(U.Z,(parseFloat(getComputedStyle(ban).paddingBottom)||84)/84);gl.uniform1f(U.T,still.matches?3:now/1000%3600);gl.drawArrays(gl.TRIANGLES,0,3)}
  return()=>{if(run||dead)return;if(!gl&&!init()){drop();return}last=0;run=requestAnimationFrame(frame)}}
// A piece of dark burgundy velvet for the plate that marks the choice: crushed pile with soft sheen and fine nap. Painted once, no work per frame.
export function velvet(w=420,h=64){
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true}),I=x.createImageData(w,h),d=I.data;let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  const G=Array.from({length:4096},rnd),v=(X,Y)=>{const i=Math.floor(X),j=Math.floor(Y);let f=X-i,g=Y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=(m,n)=>G[(m&63)+(n&63)*64];return(a(i,j)*(1-f)+a(i+1,j)*f)*(1-g)+(a(i,j+1)*(1-f)+a(i+1,j+1)*f)*g};
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const b=v(i*.009+3,j*.012)*1.7,p=v(i*.02+b,j*.016+b*.7+5),q=v(i*.047+b,j*.03+20),e=Math.abs(j/h-.5)*2;
    // the pile shines where it lies away from the eye: on soft wide bends and along the rim
    let l=.3+(p*p*(3-2*p)-.4)*.62+(q-.5)*.2+e*e*e*e*.2-(j/h-.5)*.12;l=Math.max(.02,l)*(.8+rnd()*.4);const k=(j*w+i)*4;
    d[k]=34+l*92;d[k+1]=5+l*12;d[k+2]=13+l*22;d[k+3]=255}
  x.putImageData(I,0,0);return c.toDataURL('image/png')}
