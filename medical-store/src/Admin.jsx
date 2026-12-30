import {useEffect,useState} from 'react';
import './admin.css';
import Editor from './Editor';
import {offset,demo} from './demo';
import {brandOf} from './brandOf';
import BrandManager from './BrandManager';
import SaveBar from './SaveBar';

const KEY='medshop-v1',LOW=10;
const day=()=>new Date().toLocaleDateString('en-CA');
const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0);
const rs=n=>'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2});
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||demo();}catch{return demo();}};

export default function Admin({logout,...editor}){
  const [tab,setTab]=useState('overview'),[note,setNote]=useState('');
  const [db,setDb]=useState(load),[edit,setEdit]=useState(null),[find,setFind]=useState('');
  useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(db));}catch{alert('Could not save data in this browser.');}},[db]);
  const {batches,sales}=db,today=day(),month=today.slice(0,7);
  const good=batches.filter(b=>b.expiry>=today);
  const names=[...new Set(batches.map(b=>b.name))];
  const low=names.map(n=>[n,sum(good.filter(b=>b.name===n),b=>b.qty)]).filter(([,q])=>q<=LOW);
  const expired=batches.filter(b=>b.expiry<today&&b.qty>0);
  const todays=sales.filter(s=>s.date===today),pending=sales.filter(s=>!s.paid);
  const cards=[['Total Medicines',names.length],["Today's Sales",rs(sum(todays,s=>s.total))],['Monthly Sales',rs(sum(sales.filter(s=>s.date.startsWith(month)),s=>s.total))],
    ['Total Purchase',rs(sum(batches,b=>b.bought*b.cost))],['Available Stock',sum(good,b=>b.qty)],['Low Stock Medicines',low.length],['Expired Medicines',expired.length],
    ['Total Customers',new Set(sales.map(s=>s.customer.toLowerCase()).filter(Boolean)).size],['Pending Payments',rs(sum(pending,s=>s.total))],["Today's Profit",rs(sum(todays,s=>s.profit))]];

  const submit=fn=>e=>{e.preventDefault();const f=e.target;if(fn(Object.fromEntries(new FormData(f)))!==false)f.reset();};
  const sold=id=>sum(sales.filter(x=>x.batch===id),x=>x.qty);
  const buy=submit(v=>{const qty=+v.qty;setNote(v.name.trim()+' added to stock.');setDb(d=>({...d,batches:[...d.batches,{id:Date.now(),name:v.name.trim(),brand:v.brand.trim(),qty,bought:qty,cost:+v.cost,price:+v.price,expiry:v.expiry}]}));});
  const sell=submit(v=>{
    const b=good.find(x=>x.id===+v.batch),qty=+v.qty,customer=v.customer.trim(),paid=v.paid==='on';
    if(!b||qty>b.qty){alert('Not enough stock in this batch.');return false;}
    if(!paid&&!customer){alert('Enter the customer name for a pending payment.');return false;}
    setDb(d=>({...d,batches:d.batches.map(x=>x.id===b.id?{...x,qty:x.qty-qty}:x),
      sales:[...d.sales,{id:Date.now(),batch:b.id,name:b.name,qty,total:qty*b.price,profit:qty*(b.price-b.cost),customer,paid,date:today}]}));
  });
  const markPaid=id=>setDb(d=>({...d,sales:d.sales.map(s=>s.id===id?{...s,paid:true}:s)}));
  const undo=s=>confirm('Delete this sale?')&&setDb(d=>({...d,batches:d.batches.map(b=>b.id===s.batch?{...b,qty:b.qty+s.qty}:b),sales:d.sales.filter(x=>x.id!==s.id)}));
  const change=(k,v)=>setEdit(e=>({...e,[k]:v}));
  const field=(k,type='text')=><input aria-label={k} type={type} min={type==='number'?0:undefined} value={edit[k]??''} onChange={e=>change(k,e.target.value)}/>;
  const saveStock=()=>{if(!edit.name.trim()||!edit.expiry)return alert('Enter name and expiry date.');
    setDb(d=>({...d,batches:d.batches.map(b=>b.id===edit.id?{...b,name:edit.name.trim(),brand:edit.brand.trim(),qty:+edit.qty,bought:Math.max(0,b.bought+(+edit.qty-b.qty)),price:+edit.price,expiry:edit.expiry}:b)}));setEdit(null);};
  const saveSale=()=>{const old=sales.find(s=>s.id===edit.id),b=batches.find(x=>x.id===old.batch),qty=+edit.qty,more=qty-old.qty;
    if(qty<1||(b&&more>b.qty))return alert('Check the quantity.');
    if(!old.paid&&!edit.customer.trim())return alert('Enter the customer name.');
    setDb(d=>({...d,batches:d.batches.map(x=>x.id===old.batch?{...x,qty:x.qty-more}:x),sales:d.sales.map(s=>s.id===old.id?{...s,qty,customer:edit.customer.trim(),total:s.total/s.qty*qty,profit:s.profit/s.qty*qty}:s)}));setEdit(null);};
  const week=[6,5,4,3,2,1,0].map(n=>{const date=offset(-n);return [date.slice(5),sum(sales.filter(s=>s.date===date),s=>s.total)];}),peak=Math.max(1,...week.map(w=>w[1]));
  const brands=[...new Set(batches.map(brandOf))].sort();
  const match=x=>(x.name+' '+(x.batch?'':brandOf(x))).toLowerCase().includes(find.toLowerCase());
  const remove=id=>confirm('Delete this batch?')&&setDb(d=>({...d,batches:d.batches.filter(b=>b.id!==id)}));

  const menu=[['overview','📊 Overview'],['brands','🏷️ Brands & stock'],['add','➕ Add medicine'],['stock','📦 Stock'],['sale','🛒 New sale'],['history','🧾 Sales history'],['site','🌐 Edit website']];
  return <div className="admin">
    <aside className="side" aria-label="Dashboard menu">{menu.map(([k,l])=><button key={k} className={tab===k?'on':''} aria-current={tab===k?'page':undefined} onClick={()=>{setTab(k);setEdit(null);setFind('');setNote('');}}>{l}</button>)}</aside>
    <div className="main">
    <header><h1>Shop dashboard</h1><button onClick={()=>confirm('Replace all data with demo data?')&&setDb(demo())}>Load demo data</button><button onClick={()=>confirm('Delete all data?')&&setDb({batches:[],sales:[]})}>Clear all</button><a href="#/">View website</a><button onClick={logout}>Logout</button></header>
    <SaveBar db={db} setDb={setDb} site={editor.site} setSite={editor.setSite}/>
    {tab==='overview'&&<><div className="kpis">{cards.map(([l,v])=><div key={l} style={{animationDelay:cards.findIndex(c=>c[0]===l)*60+'ms'}}><span>{l}</span><b>{v}</b></div>)}</div>
    <div className="chart"><h2>Sales in the last 7 days</h2><div className="cols7">{week.map(([d,v],i)=><div key={d}><small>{rs(v)}</small><i style={{height:v/peak*120+4,animationDelay:i*90+'ms'}}/><small>{d}</small></div>)}</div></div>
    </>}
    {tab==='brands'&&<BrandManager db={db} setDb={setDb}/>}
    {tab==='add'&&<form onSubmit={buy}><h2>Add medicine</h2>
        <input name="name" placeholder="Medicine name" required pattern=".*\S.*"/>
        <input name="brand" placeholder="Brand name" required pattern=".*\S.*"/>
        <input name="qty" type="number" min="1" placeholder="Quantity" required/>
        <input name="cost" type="number" min="0" step="0.01" placeholder="Purchase price per unit" required/>
        <input name="price" type="number" min="0" step="0.01" placeholder="Selling price per unit" required/>
        <label>Expiry date<input name="expiry" type="date" required/></label><button>Add medicine</button>{note&&<p role="status">{note}</p>}</form>}
    {tab==='sale'&&<form onSubmit={sell}><h2>New sale</h2>
        <select name="batch" required defaultValue=""><option value="" disabled>Choose medicine</option>
          {good.filter(b=>b.qty>0).map(b=><option key={b.id} value={b.id}>{b.name} ({b.qty} left, exp {b.expiry})</option>)}</select>
        <input name="qty" type="number" min="1" placeholder="Quantity" required/>
        <input name="customer" placeholder="Customer name"/>
        <label className="check"><input name="paid" type="checkbox" defaultChecked/> Payment received</label><button>Save sale</button></form>}
    {tab==='stock'&&<><div className="kpis">{[['Units added',sum(batches,b=>b.qty+sold(b.id))],['Units sold',sum(batches,b=>sold(b.id))],['Units left',sum(batches,b=>b.qty)]].map(([l,v])=><div key={l}><span>{l}</span><b>{v}</b></div>)}</div>
<input className="search" placeholder="Search medicine" aria-label="Search medicine" value={find} onChange={e=>setFind(e.target.value)}/>
    <h2>Brand wise stock</h2><div className="kpis">{brands.map(n=><div key={n}><span>{n}</span><b>{sum(good.filter(b=>brandOf(b)===n),b=>b.qty)}</b></div>)}</div><h2>Stock</h2><div className="scroll"><table><thead><tr><th>Brand</th><th>Medicine</th><th>Added</th><th>Sold</th><th>Left</th><th>Price</th><th>Expiry</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      {[...batches].sort((a,b)=>brandOf(a).localeCompare(brandOf(b))).filter(match).map(b=>edit?.id===b.id?<tr key={b.id}><td>{field('brand')}</td><td>{field('name')}</td><td>{b.qty+sold(b.id)}</td><td>{sold(b.id)}</td><td>{field('qty','number')}</td><td>{field('price','number')}</td><td>{field('expiry','date')}</td><td/><td><button onClick={saveStock}>Save</button> <button onClick={()=>setEdit(null)}>Cancel</button></td></tr>
        :<tr key={b.id} className={b.expiry<today?'bad':low.some(([n])=>n===b.name)?'warn':''}><td>{brandOf(b)}</td><td>{b.name}</td><td>{b.qty+sold(b.id)}</td><td>{sold(b.id)}</td><td><b>{b.qty}</b><meter min="0" max={b.qty+sold(b.id)||1} value={b.qty}/></td><td>{rs(b.price)}</td><td>{b.expiry}</td><td>{b.expiry<today?'Expired':b.qty===0?'Out of stock':b.qty<=LOW?'Low stock':'In stock'}</td><td><button onClick={()=>setEdit({...b,brand:brandOf(b)})}>Edit</button> <button onClick={()=>remove(b.id)}>Delete</button></td></tr>)}</tbody></table></div>
    </>}
    {tab==='history'&&<><input className="search" placeholder="Search medicine" aria-label="Search medicine" value={find} onChange={e=>setFind(e.target.value)}/>
    <h2>Sales</h2><div className="scroll"><table><thead><tr><th>Date</th><th>Medicine</th><th>Qty</th><th>Amount</th><th>Customer</th><th>Actions</th></tr></thead><tbody>
      {[...sales].reverse().filter(match).map(s=>edit?.id===s.id?<tr key={s.id}><td>{s.date}</td><td>{s.name}</td><td>{field('qty','number')}</td><td>{rs(s.total)}</td><td>{field('customer')}</td><td><button onClick={saveSale}>Save</button> <button onClick={()=>setEdit(null)}>Cancel</button></td></tr>
        :<tr key={s.id}><td>{s.date}</td><td>{s.name}</td><td>{s.qty}</td><td>{rs(s.total)}</td><td>{s.customer||'Walk-in'}</td><td>{!s.paid&&<button onClick={()=>markPaid(s.id)}>Mark paid</button>} <button onClick={()=>setEdit({id:s.id,qty:s.qty,customer:s.customer})}>Edit</button> <button onClick={()=>undo(s)}>Delete</button></td></tr>)}</tbody></table></div></>}
    {tab==='site'&&<Editor {...editor}/>}
    </div>
  </div>;
}
