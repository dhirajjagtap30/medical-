import {useState} from 'react';
import {brandOf} from './brandOf';

// Add or remove brands, medicines and stock. An empty brand is kept in db.brands.
export default function BrandManager({db,setDb}){
  const [msg,setMsg]=useState('');
  const brands=[...new Set([...(db.brands||[]),...db.batches.map(brandOf)])].sort();
  const today=new Date().toLocaleDateString('en-CA');
  const same=(a,b)=>a.toLowerCase()===b.toLowerCase();

  const addBrand=e=>{e.preventDefault();const name=new FormData(e.target).get('brand').trim();
    if(brands.some(b=>same(b,name)))return setMsg(name+' is already in the list.');
    setDb(d=>({...d,brands:[...(d.brands||[]),name]}));setMsg(name+' added.');e.target.reset();};
  const removeBrand=name=>confirm(`Delete brand ${name} and all its stock?`)&&(setDb(d=>({...d,brands:(d.brands||[]).filter(b=>b!==name),batches:d.batches.filter(b=>brandOf(b)!==name)})),setMsg(name+' deleted.'));
  const addMedicine=brand=>e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target)),qty=+v.qty;
    setDb(d=>({...d,batches:[...d.batches,{id:Date.now(),brand,name:v.name.trim(),qty,bought:qty,cost:+v.cost,price:+v.price,expiry:v.expiry}]}));
    setMsg(v.name.trim()+' added to '+brand+'.');e.target.reset();};
  const change=(id,sign)=>e=>{const input=e.target.closest('.row').querySelector('input'),n=Math.floor(+input.value),old=db.batches.find(b=>b.id===id);
    if(!(n>0))return setMsg('Enter a quantity of 1 or more.');
    if(sign<0&&n>old.qty)return setMsg(`Only ${old.qty} units of ${old.name} are left.`);
    setDb(d=>({...d,batches:d.batches.map(b=>b.id===id?{...b,qty:b.qty+sign*n,bought:Math.max(0,b.bought+sign*n)}:b)}));
    setMsg(`${n} units ${sign>0?'added to':'removed from'} ${old.name}.`);input.value='';};
  // Keeps the brand in the list after its last medicine is removed.
  const removeMedicine=(b,brand)=>confirm(`Delete ${b.name}?`)&&setDb(d=>({...d,brands:[...new Set([...(d.brands||[]),brand])],batches:d.batches.filter(x=>x.id!==b.id)}));

  return <>
    <form onSubmit={addBrand}><h2>Add brand</h2>
      <input name="brand" placeholder="Brand name" aria-label="Brand name" required pattern=".*\S.*"/><button>Add brand</button></form>
    {msg&&<p role="status">{msg}</p>}
    {brands.map(brand=>{const list=db.batches.filter(b=>brandOf(b)===brand);return <div className="chart" key={brand}>
      <div className="row brandhead"><h2>{brand}</h2><button onClick={()=>removeBrand(brand)}>Delete brand</button></div>
      {list.map(b=><div className="row item" key={b.id}>
        <span><b>{b.name}</b><br/><small>{b.qty} units, {b.expiry<today?'expired':'expires'} {b.expiry}</small></span>
        <input type="number" min="1" placeholder="Qty" aria-label={'Quantity for '+b.name}/>
        <button onClick={change(b.id,1)}>+ Add stock</button><button onClick={change(b.id,-1)}>− Remove stock</button>
        <button onClick={()=>removeMedicine(b,brand)}>Delete</button></div>)}
      {!list.length&&<p>No medicines yet. This brand shows on the website after you add one.</p>}
      <details><summary>Add medicine to {brand}</summary>
        <form className="row" onSubmit={addMedicine(brand)}>
          <input name="name" placeholder="Medicine name" aria-label="Medicine name" required pattern=".*\S.*"/>
          <input name="qty" type="number" min="1" placeholder="Quantity" aria-label="Quantity" required/>
          <input name="cost" type="number" min="0" step="0.01" placeholder="Purchase price" aria-label="Purchase price" required/>
          <input name="price" type="number" min="0" step="0.01" placeholder="Selling price" aria-label="Selling price" required/>
          <input name="expiry" type="date" min={today} aria-label="Expiry date" required/>
          <button>Add medicine</button></form></details>
    </div>;})}
  </>;
}
