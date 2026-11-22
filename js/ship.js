import { parts } from './catalog.js';
const T = THREE;
export const sample = {
  hull:['h_haul','h_dart','h_old'], bow:['w_blunt','w_spike','w_drill'],
  bridge:['b_cab','b_tac','b_cat'], cargo:['c_small','c_std','c_cold'],
  engine:['e_ion','e_twin','e_sail'], main:['m_rail','m_gold','m_beam'],
  gun:['g_pulse','g_laser','g_mini','g_cat','g_fab','g_hose'], missile:['s_swarm','s_spiral'],
};
export const starters = Object.fromEntries(Object.entries(sample).map(([slot,ids])=>[slot,ids[0]]));
const metal = '#5d6567', steel = '#8a9291', dark = '#2a3038', black = '#181f29', warm = '#75504a', bolt = '#a6a8a0';
const cyan = '#51ddef', red = '#ed5269', magenta = '#ec67aa';
const geometries = new Map(), materials = new Map();
function geometry(key, create) {
  if (!geometries.has(key)) geometries.set(key,create());
  return geometries.get(key);
}
function material(color, glow) {
  const key=color+Boolean(glow);
  if (!materials.has(key)) materials.set(key,new T.MeshStandardMaterial({
    color, metalness:glow?0.05:0.47, roughness:0.62, flatShading:true, emissive:glow?color:0, emissiveIntensity:0.95,
  }));
  return materials.get(key);
}
function draw(g, geo, color, x, y, z, glow=false) {
  const m=new T.Mesh(geo,material(color,glow));
  m.position.set(x,y,z);
  g.add(m);
  return m;
}
const box=(g,x,y,z,w,h,d,c,e)=>draw(g,geometry('b'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z,e);
function tube(g,x,y,z,r1,r2,length,c,axis='z',segments=10,e=false) {
  const m=draw(g,geometry('c'+[r1,r2,length,segments],()=>new T.CylinderGeometry(r1,r2,length,segments)),c,x,y,z,e);
  if (axis==='z') m.rotation.x=-Math.PI/2;
  if (axis==='x') m.rotation.z=-Math.PI/2;
  return m;
}
function solid(g,x,y,z,w,h,d,taper,c) {
  const key='a'+[w,h,d,taper];
  const geo=geometry(key,()=>{
    const sections=[[-d/2,taper],[d/2,1]], vertices=[];
    for (const [z,scale] of sections) for (const [fx,fy] of [[-.36,-1],[.36,-1],[.5,-.45],[.5,.45],[.32,1],[-.32,1],[-.5,.45],[-.5,-.45]]) vertices.push(fx*w*scale,fy*h*scale/2,z);
    const index=[];
    for(let i=0;i<8;i++) {
      const j=(i+1)%8;
      index.push(i,j,i+8,j,j+8,i+8);
    }
    for(let i=1;i<7;i++) index.push(0,i+1,i,8,8+i,8+i+1);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setIndex(index); g.computeVertexNormals();
    return g;
  });
  return draw(g,geo,c,x,y,z);
}
function torus(g,x,y,z,r,width,c,tilt=0) {
  const m=draw(g,geometry('r'+[r,width],()=>new T.TorusGeometry(r,width,6,16)),c,x,y,z);
  m.rotation.y=tilt;
  return m;
}
function rails(g,x,y,z,count,color) {
  for(let i=0;i<count;i++) box(g,x,y,z+i*0.19,0.083,0.11,0.092,color,true);
}
function bolts(g,width,y,zs) {
  for(const sign of [-1,1]) for(const z of zs) tube(g,sign*width,y,z,0.075,0.075,0.052,bolt,'y',6);
}
function hull(g,i) {
  const width=[4.85,3.82,4.34][i], length=[13.4,14.65,13][i], radius=width/2;
  const profile=[[-.5,.17],[-.47,.49],[-.40,.82],[-.30,.97],[-.12,1],[.15,1],[.28,.94],[.38,.78],[.46,.55],[.50,.37]];
  const shell=geometry('submarine'+i,()=>{
    const vertices=[], triangles=[], facets=24;
    for(const [axial,section] of profile) for(let n=0;n<facets;n++){
      const angle=2*Math.PI*n/facets;
      vertices.push(Math.sin(angle)*radius*section,Math.cos(angle)*1.62*section-0.32,axial*length);
    }
    for(let row=0;row<profile.length-1;row++) for(let n=0;n<facets;n++){
      const a=row*facets+n,b=row*facets+(n+1)%facets;
      triangles.push(a,a+facets,b,b,a+facets,b+facets);
    }
    const shape=new T.BufferGeometry();
    shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    shape.setIndex(triangles);shape.computeVertexNormals();
    return shape;
  });
  draw(g,shell,['#657580','#4c646e','#626b68'][i],0,0,0);
  tube(g,0,-0.32,-length*0.5,0.27,0.40,0.14,dark);
  tube(g,0,-0.32,length*0.5,0.68,0.52,0.16,dark);
  for(const [z,section] of [[-.38,.865],[-.27,.988],[.11,1],[.27,.945],[.41,.69]]){
    const seam=torus(g,0,-0.32,z*length,1,i===2?0.027:0.014,i===2?'#a3a29a':'#3f525c');
    seam.scale.set(radius*section,1.62*section,1);
  }
  const deck=solid(g,0,1.03,-0.68,width*0.50,0.34,length*0.80,0.69,'#455660');
  deck.name='dorsal deck';
  for(const side of [-1,1]){
    const edge=side*radius;
    for(let n=0;n<6;n++){
      const z=-3.78+n*1.39;
      const plate=solid(g,edge*0.91,0.08,z,.42,.60,1.19,0.82,metal);
      plate.rotation.z=side*-0.31;
      box(g,edge*0.937,0.36,z-.39,0.048,0.10,0.18,n%2?cyan:red,true);
      box(g,edge*0.91,-0.34,z+.14,0.12,0.07,0.48,'#253a43');
    }
    for(const z of [-3.8,-2.3,-0.8,0.7,2.2]){
      box(g,edge*0.47,1.19,z,0.11,0.045,0.42,bolt);
    }
    const fin=solid(g,side*(radius+0.47),-0.52,length*0.325,1.86,0.22,2.86,0.21,'#566e77');
    fin.rotation.y=side*0.48;
    box(g,side*(radius+0.82),-0.44,length*0.36,.25,.13,.42,side<0?red:cyan,true);
    const forePlane=solid(g,side*(radius*0.8),-0.65,-length*0.31,1.92,0.18,1.30,0.47,'#526670');
    forePlane.rotation.y=side*-0.29;
  }
  const tail=solid(g,0,0.68,length*0.423,0.29,2.17,1.38,0.45,dark);
  tail.rotation.x=-0.24;
  box(g,0,1.78,length*0.459,0.16,0.068,.50,red,true);
  bolts(g,radius*0.36,1.22,[-3.3,-1.7,-0.1,1.5,3.0]);
  return {width,length};
}
function bow(g,i) {
  solid(g,0,-0.01,0.22,1.93,0.62,1.05,0.67,dark);
  if (i===0) {
    solid(g,0,0.29,-0.5,1.35,0.83,1.56,0.62,'#82796c');
    solid(g,0,-0.1,-1.18,0.78,0.47,0.87,0.65,steel);
    for(const s of [-1,1]){
      const horn=torus(g,s*0.53,0.59,-0.42,0.48,0.13,'#a29682',s*0.38);
      horn.rotation.z=s*0.4;
      box(g,s*0.32,0.29,-1.02,0.22,0.12,0.16,red,true);
    }
  } else if(i===1) {
    solid(g,0,0.06,-0.93,1.57,0.53,2.47,0.035,steel);
    for(const s of [-1,1]){
      const plate=solid(g,s*0.45,0.27,-0.92,0.39,0.17,1.83,0.05,metal);
      plate.rotation.y=s*0.24;
      box(g,s*0.35,0.33,-0.55,0.09,0.06,0.72,cyan,true);
    }
  } else {
    for(let i=0;i<5;i++) {
      const r=0.74-i*0.126;
      tube(g,0,0.15,-i*0.27-0.26,r*0.92,r,0.32,i%2?warm:steel);
      tube(g,0,0.15,-i*0.27-0.37,r*0.91,r*0.91,0.043,red,'z',10,i%2===0);
    }
    tube(g,0,0.15,-1.76,0,0.22,0.55,steel);
  }
}
function bridge(g,i) {
  const width=[1.73,2.06,2.07][i], tint=[red,'#86cbd7',cyan][i];
  solid(g,0,0.22,0,width,0.52,1.58,0.82,dark);
  solid(g,0,0.61,0.03,width*0.87,0.58,1.38,i===2?0.65:0.82,metal);
  solid(g,0,0.92,0.2,width*0.8,0.18,0.97,0.75,steel);
  for(const col of [-1,0,1]) {
    const window=box(g,col*0.46,0.69,-0.64,0.35,i===2?0.34:0.15,0.055,tint,true);
    window.userData.paintRole='glass';
    window.rotation.x=i===2?-0.42:-0.26;
  }
  for(const s of [-1,1]) {
    const pane=box(g,s*width*0.437,0.7,-0.09,0.045,i===2?0.32:0.105,0.72,tint,true);
    pane.userData.paintRole='glass';
    pane.rotation.y=s*0.11;
    box(g,s*0.61,0.26,0.54,0.49,0.25,0.42,black);
  }
  if(i===1) {
    tube(g,-0.61,1.08,0.29,0.027,0.04,0.57,bolt,'y');
    box(g,0.39,1.08,0.21,0.49,0.16,0.28,dark);
  }
  if(i===2) for(const s of [-1,1]) tube(g,s*0.58,1.02,0.28,0.06,0.23,0.27,dark,'y',4);
  for(const x of [-0.23,0.23])box(g,x,.70,-.68,.042,i===2?.40:.21,.045,steel);
  if(i===1)for(const x of [-.19,.19])box(g,x,1.11,-.06,.23,.16,.11,'#426a72');
  if(i===0)for(const x of [-.32,.32])box(g,x,.95,.31,.23,.075,.33,dark);
}
function cargo(g,i) {
  const color=[magenta,cyan,cyan][i], width=[1.83,2.27,2.12][i];
  solid(g,0,0.28,0,width,0.83,1.83,1,i===2?'#43595b':dark);
  solid(g,0,0.6,0,width*0.95,0.16,1.78,1,metal);
  for (const side of [-1,1]){
    for(const z of [-0.68,0.61]) solid(g,side*width*0.395,0.33,z,0.25,0.76,0.24,1,steel);
    for(const z of [-0.54,0,0.54]) {
      box(g,side*width*0.504,0.37,z,0.035,i===2?0.43:0.20,0.424,i===2?'#347c86':metal,i===2);
      box(g,side*width*0.53,0.55,z+0.05,0.04,0.09,0.11,color,true);
    }
  }
  for (const x of [-0.31,0.31]) box(g,x,0.37,0.93,0.55,0.55,0.065,metal);
  for(const side of [-1,1]){
    box(g,side*width*.33,.695,0,.10,.092,1.74,steel);
    if(i===0)for(const angle of [-.55,.55]){
      const brace=box(g,side*width*.51,.38,.01,.043,.066,.53,steel);
      brace.rotation.x=angle;
    }
    if(i===2)for(const z of [-.54,0,.54])box(g,side*width*.525,.2,z,.041,.055,.30,cyan,true);
  }
  bolts(g,width*0.381,0.71,[-0.6,0,0.6]);
}
function engine(g,i) {
  const count=i===0?1:i===1?2:3;
  box(g,0,0,0.16,count===1?1.46:2.37,0.95,0.62,dark);
  const jets=[];
  for(let k=0;k<count;k++){
    const x=(k-(count-1)/2)*0.77, y=count===3&&k===1?0.34:0;
    const r=count===1?0.64:0.37, fire=i===2?'#68ffeb':cyan;
    tube(g,x,y,0.43,r,r*0.87,0.89,metal);
    tube(g,x,y,0.83,r*1.12,r*1.05,0.17,warm);
    tube(g,x,y,0.93,r*0.74,r*0.74,0.06,black);
    tube(g,x,y,0.975,r*0.51,r*0.51,0.05,fire,'z',10,true).userData.paintRole='glow';
    const jet=tube(g,x,y,1.23,r*0.31,0,0.62,fire,'z',8,true);
    jet.userData.paintRole='flame';
    jets.push(jet);
  }
  for(const side of [-1,1]){
    solid(g,side*(count===1?.55:1.04),.18,.31,.19,.56,.91,.7,steel);
    for(const z of [.22,.44,.66])box(g,side*(count===1?.66:1.15),.20,z,.06,.11,.085,i===2?magenta:cyan,true);
  }
  rails(g,-0.68,0.49,-0.03,3,i===2?magenta:cyan);
  return jets;
}
function weapon(g,type,i) {
  const small=type==='gun', color=small?[red,cyan,magenta,'#ee4ccc','#ff9a3c','#5eeaff'][i]:[red,'#f7c266','#ae8aff'][i];
  const size=small?0.64:1;
  const armor=i===1&&!small?'#9a7b50':metal;
  tube(g,0,0.12,0,0.47*size,0.55*size,0.19,dark,'y',10);
  solid(g,0,0.36,0.11,0.88*size,0.46,0.93*size,0.76,armor);
  solid(g,0,0.56,0.2,0.62*size,0.13,0.56*size,0.63,steel);
  const rotor=new T.Group();
  rotor.position.set(0,0.46,-0.19); g.add(rotor);
  const barrels=small?[1,2,6,1,4,1][i]:[1,1,2][i], length=small?[0.76,0.85,0.86,0.83,0.97,0.88][i]:[1.67,1.53,1.84][i];
  for(let b=0;b<barrels;b++){
    const circular=barrels>=4;
    const angle=b*2*Math.PI/barrels;
    const x=circular?Math.cos(angle)*0.125:(b-(barrels-1)/2)*(small?0.23:0.3);
    const y=circular?Math.sin(angle)*0.125:0;
    const radius=circular?0.042:small?(i===5?0.14:0.082):i===1?0.202:0.135;
    tube(rotor,x,y,-length/2,radius,radius*1.3,length,armor);
    for(const p of [0.22,0.7,0.94]) tube(rotor,x,y,-length*p,radius*1.25,radius*1.25,0.09,dark);
    tube(rotor,x,y,-length+0.013,radius*0.6,radius*0.6,0.027,black);
    if (!circular) box(rotor,x,y+radius*1.37,-length*0.33,0.065,0.028,length*0.43,color,true);
  }
  for(const s of [-1,1]) rails(g,s*0.31*size,0.615,0.04,3,color);
  if(small){
    if(barrels>=4){
      tube(rotor,0,0,-length*0.19,0.23,0.24,0.20,i===2?dark:steel);
      tube(rotor,0,0,-length*0.83,0.19,0.20,0.12,steel);
      tube(rotor,0,0,-length*0.32,0.24,0.24,0.052,color,'z',12,true);
    }
    for(const side of [-1,1]){
      const plate=solid(g,side*0.28,0.40,0.15,i===5?0.22:0.14,0.34,0.51,0.71,i===5?'#a19d87':'#537375');
      plate.rotation.z=side*0.26;
      if(i===3) tube(g,side*0.30,0.43,-0.22,0.047,0.047,0.40,color,'z',8,true);
    }
    if(i===5) for(const z of [-.42,-.56,-.73])tube(rotor,0,0,z,.172,.172,.035,steel);
  }else{
    for(const side of [-1,1]){
      solid(g,side*.26,0.39,.04,.18,.39,.69,.67,i===1?'#bd9260':steel);
      tube(g,side*.38,.36,.18,.086,.086,.069,dark,'x',8);
    }
    if(i===1)tube(rotor,0,0,-length*.79,.243,.22,.31,'#bd9860');
    if(i===2)for(const x of [-.28,.28])box(rotor,x,.16,-length*.40,.105,.055,length*.61,'#898891');
  }
  g.userData.rotor=barrels>=4?rotor:null;
  g.userData.muzzle=new T.Vector3(0,0.46,-length-0.2);
}
function missile(t,i) {
  // Keep Water World's proportions; adapt the position-first mesh helpers.
  const colors={metal:steel,hull:dark,accent:metal,trim:bolt,glow:cyan};
  const meshBox=(g,w,h,d,c,x,y,z,e)=>box(g,x,y,z,w,h,d,c,e);
  const meshCylinder=(g,rt,rb,h,c,x,y,z,n)=>tube(g,x,y,z,rt,rb,h,c,'y',n);
  if(!i){
    const columns = [-0.28, 0.28];
    const ports = [];
    meshCylinder(t, 0.38, 0.48, 0.11, colors.metal, 0, 0.055, 0.06, 12);
    meshBox(t, 1.21, 0.55, 0.94, colors.hull, 0, 0.34, 0);
    meshBox(t, 1.27, 0.08, 1.00, colors.metal, 0, 0.65, 0);
    meshBox(t, 1.15, 0.45, 0.05, '#27333b', 0, 0.34, -0.49);
    for (const side of [-1, 1]) {
      meshBox(t, 0.09, 0.13, 0.91, colors.accent, side * 0.58, 0.55, 0);
      for (const z of [-0.34, 0.33]) meshCylinder(t, 0.032, 0.032, 0.022, colors.trim, side * 0.49, 0.698, z, 6);
      for (const z of [-0.17, -0.04, 0.09, 0.22]) {
        meshBox(t, 0.025, 0.17, 0.056, '#263138', side * 0.612, 0.32, z).rotation.x = -0.32;
      }
    }
    for (const y of [0.225, 0.466]) for (const x of columns) {
      meshCylinder(t, 0.106, 0.115, 0.06, colors.metal, x, y, -0.534, 10).rotation.x = -Math.PI / 2;
      meshCylinder(t, 0.075, 0.075, 0.013, '#111b22', x, y, -0.569, 10).rotation.x = Math.PI / 2;
      if (x !== 0) ports.push(new T.Vector3(x, y, -0.58));
    }
    for (const x of [-0.13, 0, 0.13]) meshBox(t, 0.065, 0.035, 0.08, colors.glow, x, 0.706, 0.28, true);
    t.userData.salvoPorts = ports;
  }else{
    meshBox(t, 0.99, 0.13, 1.25, colors.metal, 0, 0.09, 0);
    meshBox(t, 0.91, 0.28, 1.12, colors.hull, 0, 0.26, 0);
    for (const side of [-1, 1]) {
      meshBox(t, 0.07, 0.09, 1.2, colors.accent, side * 0.43, 0.4, 0);
      for (const z of [-0.53, 0.53]) {
        meshBox(t, 0.12, 0.47, 0.11, colors.metal, side * 0.4, 0.36, z);
        meshCylinder(t, 0.034, 0.034, 0.04, colors.trim, side * 0.4, 0.61, z, 6);
      }
    }
    for (const x of [-0.245, 0.245]) for (const z of [-0.30, 0.30]) {
      const active = x < 0 && z < 0;
      meshCylinder(t, 0.166, 0.182, 0.49, colors.metal, x, 0.585, z, 10);
      meshCylinder(t, 0.184, 0.173, 0.10, colors.trim, x, 0.84, z, 10);
      meshCylinder(t, 0.125, 0.125, 0.018, '#152128', x, 0.898, z, 10);
      if (!active) meshBox(t, 0.18, 0.023, 0.075, colors.accent, x, 0.912, z);
      meshBox(t, 0.05, 0.09, 0.035, active ? colors.glow : colors.accent, x, 0.62, z - 0.17, active);
    }
    t.userData.muzzle = new T.Vector3(-0.245, 0.925, -0.30);
  }
}
export const mountCounts = { main:4, gun:6, missile:5 };
export function weaponLoadout(equipment,slot){
  const value=equipment[slot];
  if(slot==='main'&&Array.isArray(value)&&value.length===3)return [...value,starters.main];
  return Array.isArray(value)?value:Array(mountCounts[slot]).fill(value);
}
export function buildShip(equipment,look={}) {
  const model=new T.Group(), mounts={main:[],gun:[],missile:[]};
  const variant=(slot,id=equipment[slot])=>Math.max(0,sample[slot].indexOf(id));
  const {width,length}=hull(model,variant('hull'));
  const group=(x,y,z)=>{
    const g=new T.Group();g.position.set(x,y,z);model.add(g);
    return g;
  };
  const fit=(slot,x,y,z,build)=>{
    const g=group(x,y,z);mounts[slot]=g;build(g,variant(slot));return g;
  };
  fit('bow',0,-0.27,-length/2+0.02,bow);
  const bridgeMount=fit('bridge',0,1.21,0.64,bridge);
  bridgeMount.scale.set(1.16,1.3,1.25);
  tube(bridgeMount,0,1.55,0.29,0.033,0.051,1.22,steel,'y');
  box(bridgeMount,0,2.19,0.29,0.087,0.088,0.087,red,true);
  tube(bridgeMount,-0.43,1.12,0.38,0.065,0.09,0.52,bolt,'y');
  const cargoMount=fit('cargo',0,-3.06,0.45,cargo);
  cargoMount.scale.set(1.45,1.95,2.58);
  const engines=fit('engine',0,-0.29,length/2-0.06,(g,i)=>{g.userData.jets=engine(g,i);});
  engines.scale.setScalar(1.19);
  const main=weaponLoadout(equipment,'main'), guns=weaponLoadout(equipment,'gun'), missiles=weaponLoadout(equipment,'missile');
  for(const [index,[x,y,z]] of [[0,0.80,-5.66],[0,1.03,-4.45],[0,1.22,-3.24],[0,1.45,-2.0]].entries()){
    if(index>0)tube(model,x,y-0.14,z,0.43,0.53,index===2?0.53:0.25,dark,'y');
    const g=group(x,y,z);g.scale.setScalar(0.66);
    weapon(g,'main',variant('main',main[index]));
    mounts.main.push(g);
  }
  for(const side of [-1,1])for(let index=0;index<6;index++){
    const z=-3.78+index*1.39;
    const rim=width*(index===0?0.46:index===5?0.465:0.493);
    tube(model,side*rim,0.19,z,0.24,0.27,0.35,dark,'x');
    const g=group(side*(rim+0.20),0.11,z);g.scale.setScalar(0.70);
    g.rotation.y=-side*Math.PI/2;
    g.userData.side=side;g.userData.mountIndex=index;
    weapon(g,'gun',variant('gun',guns[index]));
    mounts.gun.push(g);
  }
  for(const [index,z] of [1.97,2.69,3.41,4.13,4.85].entries()){
    const y=1.18-Math.max(0,index-2)*0.10;
    solid(model,0,y-0.02,z,1.33,0.17,0.67,0.89,dark);
    const g=group(0,y,z);g.scale.set(0.78,0.76,0.57);
    missile(g,variant('missile',missiles[index]));mounts.missile.push(g);
  }
  const paintMaterials=new Map();
  const slotByMount=new Map(Object.entries(mounts).flatMap(([slot,value])=>(Array.isArray(value)?value:[value]).map(g=>[g,slot])));
  for(const root of model.children){
    const slot=slotByMount.get(root)||'hull';
    root.traverse(node=>{
      if(!node.isMesh)return;
      const base=node.material, emissive=base.emissiveIntensity>0&&base.emissive.getHex()!==0;
      const role=node.userData.paintRole||(emissive?'lights':'body');
      const body=look[slot]||(['main','gun','missile'].includes(slot)?look.wpn:'')||look.hull;
      const hex=role==='body'?body:look[role];
      if(!hex&&(role!=='body'||!look.finish))return;
      const key='paint:'+base.uuid+':'+role+':'+(hex||'')+':'+(look.finish||'');
      if(!paintMaterials.has(key)){
        const m=base.clone();
        if(hex){
          m.color.set(hex);
          if(role==='body')m.color.multiplyScalar(.42+base.color.getHSL({}).l*.75);
          else m.emissive.set(hex);
        }
        if(role==='body'&&look.finish){
          m.metalness=look.finish==='metal'?.83:.18;
          m.roughness=look.finish==='metal'?.32:.87;
        }
        paintMaterials.set(key,m);
      }
      node.material=paintMaterials.get(key);
    });
  }
  return {model,mounts,jets:engines.userData.jets,hp:parts[equipment.hull].hp,disposePaint:()=>{for(const m of paintMaterials.values())m.dispose();}};
}
