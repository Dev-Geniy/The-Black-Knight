// ===== the arenas: how each one looks, sounds and is lit. None of them changes the rules: the ring is the same everywhere.
// sun: [colour, strength, x, y, z], hemi: [sky, ground, strength], fog: [near, far, colour], sky: see the shader in arena.js, step: what is heard underfoot
// floor: rings | court | hex | tiles, cover: moss | snow, crest: what stands over the arch, top: how the gatehouse ends, post: what carries the fires
export const ARENAS=[
 {id:'moss',n:'Замшелая яма',d:'Старые плиты под луной, мох и плющ',step:'stone',air:{l_fire:.3,l_night:.4},
  floor:'rings',carve:'crown',stone:[.445,.48,.475],wall:[.43,.455,.445],core:0x6a6864,cover:'moss',moss:[0x18240a,0x344717,0x66742f],mossOn:[.55,.8],lay:.40,pool:1,rune:0xff3a14,dirt:0x2a2118,
  fire:0xff9448,sun:[0xb4c8ff,3.1,-26,40,-30],hemi:[0x8fa6d0,0x2c2418,1.6],fog:[30,120,0x0b1018],
  sky:{top:[.006,.010,.024],hor:[.055,.075,.105],glow:[.05,.05,.03],hill:[.008,.012,.014],moon:[-.42,.40,-.81],mc:[.90,.93,.86],disc:.9983,stars:1,cloud:.35,aurora:0},
  mirror:[[.03,.045,.09],[.12,.13,.17],1],fly:['ember','glow'],ivy:1,trees:'dead',crest:'skull',top:'teeth',post:'pier',bones:1,rubble:1,litter:[0x5a3a1c,0x6a5a24,0x3c3a18]},
 {id:'snow',n:'Снежный двор',d:'Лёд на плитах и северное сияние над стеной',step:'snow',air:{l_night:.55,l_fire:.2},
  floor:'court',carve:'knot',stone:[.50,.56,.64],wall:[.46,.52,.60],core:0x76808e,cover:'snow',snow:1,lay:.5,pool:1,rune:0x3aa8ff,dirt:0x3a4250,
  lamp:.62,fire:0xffa050,sun:[0xc4dcff,2.3,28,34,-26],hemi:[0x9ab8ea,0x4a5a78,1.35],fog:[24,105,0x1c2c44],
  sky:{top:[.008,.018,.050],hor:[.085,.135,.215],glow:[.03,.06,.09],hill:[.050,.072,.105],moon:[.55,.34,-.76],mc:[.82,.92,1],disc:.9988,stars:1.2,cloud:.12,aurora:1,cap:1},
  mirror:[[.05,.09,.17],[.20,.27,.36],1],fly:['ember','snow'],ivy:0,trees:'firs',crest:'shield',top:'teeth',post:'pier',bones:0,rubble:1,ruin:0},
 {id:'forge',n:'Кузня у лавы',d:'Чёрный базальт, а в щелях между плитами огонь',step:'stone',air:{l_volcano:.5,l_fire:.4},
  floor:'hex',stone:[.34,.33,.345],wall:[.27,.255,.262],core:0x2c2826,lay:0,rune:0xff5a14,dirt:0,lava:1,ember:[1.25,.22,.02],
  fire:0xff6a20,sun:[0xffc4a4,2.0,-20,40,26],hemi:[0x9a7a7c,0x8a3410,1.35],fog:[26,110,0x1c0a06],
  sky:{top:[.012,.006,.008],hor:[.20,.055,.022],glow:[.42,.10,.02],hill:[.020,.008,.006],moon:[-.3,.5,.8],mc:[.9,.42,.24],disc:.9988,stars:.15,cloud:.95,aurora:0},
  mirror:[[.09,.03,.02],[.34,.12,.05],1],fly:['ember','ash'],ivy:0,trees:'horns',crest:'skull',top:'spikes',post:'pier',bones:1,rubble:1,ruin:0,chains:1},
 {id:'temple',n:'Затопленный храм',d:'Тёплый закат в воде, колонны и лианы',step:'water',air:{l_day:.35,l_swamp:.2,l_fire:.2},
  floor:'tiles',carve:'sun',stone:[.80,.75,.64],wall:[.84,.80,.70],core:0xa89c86,cover:'moss',moss:[0x22340e,0x4a6420,0x8a9440],mossOn:[.3,.75],lay:.22,water:1,rune:0xffb030,dirt:0x4a4030,
  fire:0xffa860,sun:[0xffcf9a,3.8,-32,25,-32],hemi:[0xa8bce4,0x7a6a50,2.1],fog:[40,170,0x5c4038],
  sky:{top:[.075,.120,.240],hor:[.62,.34,.19],glow:[.34,.14,.03],hill:[.085,.065,.075],moon:[-.60,.13,-.79],mc:[1.5,.86,.42],disc:.9972,stars:0,cloud:.8,aurora:0},
  mirror:[[.16,.20,.32],[.62,.38,.24],0],fly:['ember','petal','glow'],ivy:1,trees:'cypress',crest:'sun',top:'gable',post:'column',bones:0,rubble:1,litter:[0xd88a7a,0xe8c0a8,0x7a8a3a]}];
export const arenaBy=id=>ARENAS.find(a=>a.id===id)||ARENAS[0];
