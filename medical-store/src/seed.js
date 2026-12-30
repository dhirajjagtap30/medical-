// Adds any missing dummy medicines once, keeping the data already saved.
import {demo} from './demo';
try{
  if(!localStorage.getItem('medshop-seed3')){
    const db=JSON.parse(localStorage.getItem('medshop-v1'))||{batches:[],sales:[]};
    const fresh=demo(),first=!localStorage.getItem('medshop-v1');
    const have=new Set(db.batches.map(b=>b.name.toLowerCase())),ids=new Set(db.batches.map(b=>b.id));
    const add=fresh.batches.filter(b=>!have.has(b.name.toLowerCase())&&!ids.has(b.id));
    localStorage.setItem('medshop-v1',JSON.stringify(first?fresh:{...db,batches:[...db.batches,...add]}));
    localStorage.setItem('medshop-seed3','1');
  }
}catch{}
