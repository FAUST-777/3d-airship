#!/usr/bin/env python3
"""把新鸚鵡螺號的深淵場景（abyss/js/world.js）換成浮空國度的天空：藍天、遠方的地球、雲海、長草的浮空島（樹、河、瀑布）。
浮空島的樣子用浮空國度原本的版本（tools/sky-island.src.js），玩法邏輯（區塊、怪物、砲台）照新鸚鵡螺號。"""
import os, re
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p = os.path.join(D, 'abyss/js/world.js'); s = open(p).read()
src = open(os.path.join(D, 'tools/sky-island.src.js')).read()
isle = src[src.index('function floatingIsland(spec, streams) {'):src.index('export function createWorld')]
isle = isle.replace('function floatingIsland(spec, streams) {', 'function floatingIsland(spec, streams, sway) { // 浮空國度：長草的浮空島（樹、河、瀑布）')
a = s.index('function floatingIsland(spec, streams, sway) {'); b = s.index('export function createWorld')
s = s[:a] + isle + s[b:]
env = src[src.index('export function createWorld(scene) {'):src.index('  const sectors=new Map()')]
env = env.replace("uniforms:{photo:{value:earth},sky:{value:skyColor}}", "uniforms:{photo:{value:earth},sky:{value:skyColor},clock:{value:0}}")
env += """  // 陽光光柱（很淡）＋飄過去的雲霧
  const rays=new T.Group(); scene.add(rays);
  const rayMat=new T.MeshBasicMaterial({color:0xfff4d6,transparent:true,opacity:.035,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  for(let i=0;i<7;i++){ const m=mesh(rays,new T.CylinderGeometry(2+i%3,7+i%4*2,120,10,1,true),rayMat,(i*37%90)-45,30,(i*53%90)-45); m.rotation.z=.25; m.rotation.x=-.1; }
  const snowN=900, snowP=new Float32Array(snowN*3);
  for(let i=0;i<snowN;i++){snowP[i*3]=(Math.random()-.5)*160;snowP[i*3+1]=Math.random()*60-20;snowP[i*3+2]=(Math.random()-.5)*160;}
  const snowG=new T.BufferGeometry(); snowG.setAttribute('position',new T.BufferAttribute(snowP,3));
  const snow=new T.Points(snowG,new T.PointsMaterial({color:0xffffff,size:.5,transparent:true,opacity:.35,depthWrite:false})); scene.add(snow);
"""
a = s.index('export function createWorld(scene) {'); b = s.index('  const sectors=new Map()')
s = s[:a] + env + s[b:]
s = s.replace('// 深淵版', '// 浮空國度（天空版）')
open(p, 'w').write(s)
# 吸貓嚕狗店長的島：沙地換成草地
p = os.path.join(D, 'abyss/js/base.js'); s = open(p).read()
s = s.replace("g.fillStyle = '#c9b98a';", "g.fillStyle = '#7fae5a';").replace("['#b8a877', '#d8c99a', '#a99a6b', '#8fa37a']", "['#6f9c4c', '#8fbf68', '#5f8a42', '#a5c97a']")
open(p, 'w').write(s)
print('sky world ok')
