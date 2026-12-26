// ===== the arenas: how each one looks, sounds and is lit. None of them changes the rules: the ring is the same everywhere.
// sun: [colour, strength, x, y, z], hemi: [sky, ground, strength], fog: [near, far, colour], sky: see the shader in arena.js, step: what is heard underfoot
export const ARENAS=[
 {id:'moss',n:'Замшелая яма',d:'Старые плиты под луной, мох и плющ помнят всех павших',step:'stone',air:{l_fire:.3,l_night:.4},
  floor:'rings',stone:[.445,.48,.475],wall:[.43,.455,.445],core:0x6a6864,moss:[0x18240a,0x344717,0x66742f],mossOn:[.55,.8],lay:.40,pool:1,rune:0xff3a14,dirt:0x2a2118,
  fire:0xff9448,sun:[0xb4c8ff,3.1,-26,40,-30],hemi:[0x8fa6d0,0x2c2418,1.6],fog:[30,120,0x0b1018],
  sky:{top:[.006,.010,.024],hor:[.055,.075,.105],glow:[.05,.05,.03],hill:[.008,.012,.014],moon:[-.42,.40,-.81],mc:[.90,.93,.86],disc:.9983,stars:1,cloud:.35,aurora:0},
  mirror:[[.03,.045,.09],[.12,.13,.17],1],fly:['ember','glow'],ivy:1,trees:'dead'}];
export const arenaBy=id=>ARENAS.find(a=>a.id===id)||ARENAS[0];
