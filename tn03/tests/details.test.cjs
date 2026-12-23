const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const api=globalThis;
function load(file){return fs.readFileSync(path.join(__dirname,'..',file+'.js'),'utf8')}
const T=Function('window',load('assets/vendor/three.min')+';return THREE')(api);
for(const file of ['assets/model','assets/mounts','assets/box','data/gallery','data/details']) Function('window',load(file))(api);
for(const nov of [false,true])test('Chạm đúng chi tiết · '+(nov?'11':'12')+'/2026',()=>{
 const scene=api.makeM1(T,nov);
 scene.add(api.makeController(T,nov));api.enrichM1(T,scene,nov);
 assert.equal(scene.children.length,7);
 scene.children.forEach((g,i)=>{
  const items=api.M1_DETAILS[i].filter(x=>x[nov?'nov':'dec']);
  const matches=items.map(x=>new RegExp(x.match,'i'));
  for(const m of g.children){
   assert.equal(matches.filter(re=>re.test(m.name)).length,1,g.name+' / '+m.name);
  }
  for(const [j,d] of items.entries()){
   const file=d.photo+'.webp';
   assert.ok(g.children.some(m=>matches[j].test(m.name)),d.label);
   assert.ok(d.role && d.check && api.PHOTOS_TN03.some(x=>x.file===file),d.label);
   assert.ok(fs.existsSync(path.join(__dirname,'../assets/photos',file)),file);
  }
 })
});
