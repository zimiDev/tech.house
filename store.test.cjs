const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
function context(saved = null){
  let value = saved;
  const sandbox = vm.createContext({
    sessionStorage: {getItem:()=>value,setItem:(_,v)=>value=v},
    window: {addEventListener(){}},
    document: {getElementById:()=>null,querySelectorAll:()=>[]},
    console, alert(){}, setTimeout(){}
  });
  vm.runInContext(fs.readFileSync('script.js','utf8'), sandbox);
  return code => vm.runInContext(code, sandbox);
}
test('cart rejects corrupt storage and rebuilds trusted catalog prices',()=>{
  let run=context('{"bad":true}');
  assert.equal(run('getCart().length'),0);
  run=context(JSON.stringify([{id:1,price:-100,quantity:99},{id:1},{id:999}]));
  assert.equal(run('getCart().length'),1);
  assert.equal(run('calculateTotal()'),1200000);
});
test('adding directly does not depend on implicit window.event',()=>{
  const run=context();
  run('addToCart(1); addToCart(1); addToCart(999)');
  assert.equal(run('getCart().length'),1);
  run('removeFromCart(1)');
  assert.equal(run('calculateTotal()'),0);
});
test('category, sale and search constraints combine',()=>{
  const run=context();
  run("activeCategory='tozalash'; onlySale=true; activeSearch='robot'");
  assert.equal(run('filteredProducts().length'),1);
  assert.equal(run('filteredProducts()[0].id'),3);
  run("activeSearch='no matching product'");
  assert.equal(run('filteredProducts().length'),0);
});

test('sort remains combined with category, sale and search',()=>{
  const run=context();
  run("activeCategory='tozalash'; activeSort='price-high'");
  assert.equal(run("filteredProducts().every((p,i,a)=>i===0||a[i-1].price>=p.price)"),true);
  assert.equal(run("filteredProducts().every(p=>p.category==='tozalash')"),true);
  run("onlySale=true; activeSearch='robot'; sortProducts('price-low')");
  assert.equal(run("filteredProducts().length"),1);
  assert.equal(run("filteredProducts()[0].id"),3);
});
