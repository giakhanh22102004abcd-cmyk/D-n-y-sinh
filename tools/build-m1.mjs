// Run: node tools/build-m1.mjs
// Optional first argument: another local model.js exporting window.makeM1(THREE).
import {readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import * as Three from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';

const input = resolve(process.argv[2] || 'assets/model.js');
const output = fileURLToPath(new URL('../assets/M1.glb',import.meta.url));
const THREE = {...Three,RoundedBoxGeometry};
globalThis.window = {THREE};
globalThis.self = globalThis;
// The exporter uses browser FileReader for its final two Blob → ArrayBuffer operations.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob){
    this.result = await blob.arrayBuffer();
    this.onloadend?.({target:this});
  }
};
const script=await readFile(input,'utf8');
Function('window','THREE',script)(window,THREE);
assert.equal(typeof window.makeM1,'function','No window.makeM1 factory in '+input);
const assembly=window.makeM1(THREE);
assert(assembly?.isGroup,'Expected THREE.Group from window.makeM1');
assembly.name=assembly.name || 'TN03 M1';
const millimetres=new Three.Box3().setFromObject(assembly,true);
assert(!millimetres.isEmpty(),'Model is empty');
const expected=millimetres.clone().applyMatrix4(new Three.Matrix4().makeScale(.001,.001,.001));
const scene=new Three.Scene(),scale=new Three.Group();
scale.name='TN03 · M1 · metres';
scale.scale.setScalar(.001);
scale.add(assembly);scene.add(scale);
scene.updateMatrixWorld(true);

const geoCache=new Map(),attrCache=new Map(),matCache=new Map();
const meshNames=[],groups=assembly.children.filter(o=>o.isGroup).map(o=>o.name).filter(Boolean);
let triangles=0;
function hashBytes(attr){
  const ar=attr.array;
  return [ar.constructor.name,attr.itemSize,attr.normalized,createHash('sha256').update(Buffer.from(ar.buffer,ar.byteOffset,ar.byteLength)).digest('hex')].join('-');
}
function share(attr){
  const key=hashBytes(attr);
  if(!attrCache.has(key))attrCache.set(key,attr);
  return attrCache.get(key);
}
function simplify(g){
  // No texture maps in this model. Preserve material groups, sharp normals and vertex colors.
  const h=new Three.BufferGeometry();
  for (const name of ['position','normal','color']){
    if(g.attributes[name])h.setAttribute(name,g.attributes[name]);
  }
  if(g.index)h.setIndex(g.index);
  for(const group of g.groups)h.addGroup(group.start,group.count,group.materialIndex);
  if (!h.attributes.normal)h.computeVertexNormals();
  const key=[...Object.values(h.attributes).map(hashBytes),h.index?hashBytes(h.index):'',JSON.stringify(h.groups)].join('/');
  if(geoCache.has(key))return geoCache.get(key);
  for(const attr of Object.values(h.attributes))assert(attr.array.every(Number.isFinite),'Non-finite coordinate');
  // Weld only coincident vertex/normal pairs and retain the original triangle order.
  const result=h.index?h:mergeVertices(h,1e-5);
  if(result.index)result.setIndex(share(result.index));
  for(const [name,attr] of Object.entries(result.attributes))result.setAttribute(name,share(attr));
  geoCache.set(key,result);
  return result;
}
function material(m){
  if (matCache.has(m))return matCache.get(m);
  if(m.map)throw Error('Texture found on '+m.name+'. This exporter expects an untextured M1.');
  const target=m.isMeshStandardMaterial?m:new Three.MeshStandardMaterial({
    color:m.color,roughness:.8,metalness:0,side:m.side,opacity:m.opacity,
    transparent:m.transparent,vertexColors:m.vertexColors, name:m.name
  });
  matCache.set(m,target);return target;
}
assembly.traverse(o=>{
  assert(o.isMesh||o.isGroup||o.type==='Object3D','Unexpected scene element '+o.type);
  if(!o.isMesh)return;
  assert(!o.isInstancedMesh&&!o.isSkinnedMesh,'This exporter expects static mesh parts.');
  o.geometry=simplify(o.geometry);
  o.material=Array.isArray(o.material)?o.material.map(material):material(o.material);
  const n=o.geometry.index?.count || o.geometry.attributes.position.count;
  assert(n>0&&n%3===0,'Invalid triangle count');
  triangles+=n/3;
  if(!o.name)o.name=(o.parent?.name||'M1')+' · '+(meshNames.length+1);
  meshNames.push(o.name);
});
const packed=await new GLTFExporter().parseAsync(scene,{binary:true,onlyVisible:false,trs:true});
const bin=Buffer.from(packed);
assert(bin.toString('ascii',0,4)==='glTF'&&bin.readUInt32LE(4)===2);
assert.equal(bin.readUInt32LE(8),bin.length);
assert.equal(bin.toString('ascii',16,20),'JSON');
const boundary=20+bin.readUInt32LE(12);
const doc=JSON.parse(bin.toString('utf8',20,boundary));
assert.equal(doc.asset.version,'2.0');
assert.equal(bin.toString('ascii',boundary+4,boundary+8),'BIN\0');
assert.equal(boundary+8+bin.readUInt32LE(boundary),bin.length);
assert.equal(doc.buffers.length,1);
assert(!doc.buffers[0].uri&&!doc.images&&!doc.textures,'Unexpected external resource');
assert(doc.materials?.length&&doc.materials.every(m=>m.pbrMetallicRoughness),'Expected PBR materials');
assert.equal(doc.nodes.filter(n=>n.mesh!==undefined).length,meshNames.length,'Mesh instances changed');
for(const name of groups)assert(doc.nodes.some(n=>n.name===name),'Missing assembly '+name);
for(const view of doc.bufferViews)assert((view.byteOffset||0)+view.byteLength<=doc.buffers[0].byteLength);
for(const mesh of doc.meshes)for(const p of mesh.primitives){
  assert((p.mode??4)===4);
  const count=doc.accessors[p.attributes.POSITION].count;
  if(p.indices!=null)assert(doc.accessors[p.indices].max[0]<count,'Vertex index out of bounds');
}
const loaded=await new GLTFLoader().parseAsync(packed,'');
const bounds=new Three.Box3().setFromObject(loaded.scene,true);
const maxError=Math.max(bounds.min.distanceTo(expected.min),bounds.max.distanceTo(expected.max));
assert(maxError<1e-6,'Unexpected bounds after conversion to metres, delta '+maxError);
let loadedTriangles=0;
loaded.scene.traverse(o=>{
  if(!o.isMesh)return;
  loadedTriangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
});
assert.equal(loadedTriangles,triangles,'Triangle count changed on reload');
console.log(JSON.stringify({
  model:input,output,bytes:bin.length,meshInstances:meshNames.length,sharedGeometries:geoCache.size,
  materialCount:doc.materials.length,triangles,groups,dimensionsMM:millimetres.getSize(new Three.Vector3()).toArray().map(v=>+v.toFixed(4)),
  reloadedDimensionsMetres:bounds.getSize(new Three.Vector3()).toArray().map(v=>+v.toFixed(7)),boundsErrorMetres:maxError
},null,2));
if(bin.length>3000000)console.warn('File exceeds 3 MB after geometry de-duplication and vertex welding.');
await writeFile(output,bin);
assert(bin.equals(await readFile(output)),'Written file does not match verified data');
