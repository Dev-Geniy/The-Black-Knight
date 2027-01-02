// ===== the light levels: a picture drawn on a canvas or loaded from a file goes to the card at half its size, which takes a quarter of its memory. A weak card that is full
// moves pictures to and fro all the time, and that is what stutters. The card itself makes them smaller, so the edges of leaves and the depth in the fourth channel stay right.
// The source stays with the browser: when the player picks a higher level, the whole pictures come back one by one
import * as THREE from 'three';
export function makeHalve(R,scene){const gl=R.getContext();if(!gl.texStorage2D||!gl.copyTexSubImage2D)return null;
  const api={on:false,n:0},T2=gl.TEXTURE_2D,half=new WeakSet(),temp=new Map();let want=null,fb=null,tm=0;const raw={st:gl.texStorage2D,sub:gl.texSubImage2D},call=(f,a)=>f.apply(gl,a),big=(w,h)=>w*h>=5e5&&!(w&1)&&!(h&1),good=f=>f===gl.RGBA8||f===gl.SRGB8_ALPHA8;
  // the place for the picture is asked for first and the picture comes after it: what it is made from is known only then
  const settle=()=>{if(want){const w=want;want=null;call(raw.st,w)}};
  gl.texStorage2D=function(t,l,f,w,h){settle();if(api.on&&t===T2&&l>1&&big(w,h)&&good(f)){want=[t,l,f,w,h];return}return call(raw.st,arguments)};
  gl.texSubImage2D=function(t){const a=arguments,s=a[a.length-1],pic=a.length===7&&s&&typeof s==='object'&&!ArrayBuffer.isView(s);if(!want&&!(pic&&t===T2&&a[1]===0))return call(raw.sub,a);
    if(want&&!(pic&&t===T2&&a[1]===0)){settle();return call(raw.sub,a)}
    let f,w,h,id;if(want){const [,l,F,W,H]=want;want=null;f=F;w=W;h=H;id=gl.getParameter(gl.TEXTURE_BINDING_2D);call(raw.st,[T2,l-1,f,w/2,h/2]);half.add(id);sizes.set(id,[f,w,h]);api.n++}else{id=gl.getParameter(gl.TEXTURE_BINDING_2D);if(!id||!half.has(id))return call(raw.sub,a);[f,w,h]=sizes.get(id)}
    shrink(id,f,w,h,a)};
  function shrink(id,f,w,h,a){const k=f+'_'+w+'_'+h;let q=temp.get(k);if(!q){q=gl.createTexture();temp.set(k,q);gl.bindTexture(T2,q);call(raw.st,[T2,2,f,w,h])}else gl.bindTexture(T2,q);call(raw.sub,a);gl.generateMipmap(T2);
    const was=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);fb=fb||gl.createFramebuffer();gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T2,q,1);gl.bindTexture(T2,id);gl.copyTexSubImage2D(T2,0,0,0,0,0,w/2,h/2);gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T2,null,0);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,was);
    clearTimeout(tm);tm=setTimeout(()=>{for(const q of temp.values())gl.deleteTexture(q);temp.clear()},1500)}
  // tried once on a small square of one colour: a browser where this does not work keeps the whole pictures
  let ok=null;const works=()=>{if(ok!==null)return ok;ok=false;const was=gl.getParameter(gl.TEXTURE_BINDING_2D),fw=gl.getParameter(gl.FRAMEBUFFER_BINDING),P=[gl.UNPACK_FLIP_Y_WEBGL,gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,gl.UNPACK_ALIGNMENT],old=P.map(p=>gl.getParameter(p)),c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=16;x.fillStyle='rgb(200,100,50)';x.fillRect(0,0,16,16);
    try{gl.pixelStorei(P[0],false);gl.pixelStorei(P[1],false);gl.pixelStorei(P[2],4);ok=[gl.RGBA8,gl.SRGB8_ALPHA8].every(f=>{const t=gl.createTexture(),b=new Uint8Array(4),F=gl.createFramebuffer();gl.bindTexture(T2,t);call(raw.st,[T2,4,f,8,8]);shrink(t,f,16,16,[T2,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c]);gl.generateMipmap(T2);gl.bindFramebuffer(gl.FRAMEBUFFER,F);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T2,t,0);gl.readPixels(4,4,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);gl.deleteFramebuffer(F);gl.deleteTexture(t);return Math.abs(b[0]-200)<5&&Math.abs(b[1]-100)<5&&Math.abs(b[2]-50)<5&&b[3]>250})}catch(e){console.warn(e)}
    P.forEach((p,i)=>gl.pixelStorei(p,old[i]));gl.bindFramebuffer(gl.FRAMEBUFFER,fw);gl.bindTexture(T2,was);return ok};
  const sizes=new WeakMap();
  // a new level: every picture that is not of the right size is given to the card anew, one in a few frames, so that the game goes on
  let queue=[],run=false;const alive=t=>{const i=t.image;return i&&!t.isDataTexture&&!('data'in i)&&i.width>0&&big(i.width,i.height)};
  api.set=on=>{if(on&&!works())on=false;if(on===api.on)return;api.on=on;const L=new Set(),see=x=>{if(Array.isArray(x)){x.slice(0,8).forEach(see);return}if(x&&x.isTexture&&!x.isRenderTargetTexture&&!x.isFramebufferTexture&&x.generateMipmaps&&alive(x)){const p=R.properties.get(x);if(p.__webglTexture&&half.has(p.__webglTexture)!==on)L.add(x)}},mats=new Set();
    scene.traverse(o=>{for(const m of[].concat(o.material||[])){if(mats.has(m))continue;mats.add(m);Object.values(m).forEach(see);for(const u of[m.uniforms,R.properties.get(m).uniforms])if(u)for(const v of Object.values(u))see(v&&v.value)}});queue=[...L];if(run||!queue.length)return;run=true;
    const step=()=>{const t=queue.shift();if(!t){run=false;return}const p=R.properties.get(t);if(p.__webglTexture&&half.has(p.__webglTexture)!==api.on){t.dispose();try{R.initTexture(t)}catch(e){console.warn(e)}}setTimeout(step,60)};step()};
  api.left=()=>queue.length;api.has=x=>half.has(x);api.ok=()=>ok;api.reset=()=>{temp.clear();fb=null;want=null;ok=null};return api}
