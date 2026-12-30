import {createContext,useContext,useEffect,useState} from 'react';
import {Routes,Route,Link,NavLink,useLocation,Navigate} from 'react-router-dom';
import Medicines from './Medicines';
import Wellness from './Wellness';
import Cells from './Cells';
import Contact from './Contact';
import {About,Faq} from './Pages';
import Admin from './Admin';
import Login from './Login';
import shop from './shop';

const defaultItems=[['💊','Prescription medicines','Dispensed against a valid prescription.'],['🤧','Cold and cough','Everyday care for seasonal illness.'],['🩹','First aid','Bandages, antiseptics and dressing supplies.'],['👶','Baby care','Diapers, wipes and baby essentials.'],['🩺','Health devices','BP monitors, thermometers and glucometers.'],['🧴','Personal care','Skin, hair and hygiene products.'],['🌿','Ayurvedic products','Common herbal and ayurvedic items.'],['🥛','Nutrition','Health drinks and supplements.'],['♿','Mobility support','Supports, belts and walking aids.']];
const defaultFaqs=[['Do I need a prescription?','Prescription medicines need a valid prescription from a registered doctor.'],['Do you deliver?','Message us with your area and we will tell you if delivery is possible.'],['Can you suggest a medicine?','Our pharmacist can guide you on everyday products. For symptoms or dosage, please see a doctor.']];

const links=[['/','Home'],['/about','About'],['/products','Products'],['/faq','FAQ'],['/contact','Contact']];

const defaults={...shop,title:'Your medicines and daily health needs, in one place.',intro:'Check which brands and medicines are in stock before you visit the shop.',about:'We are a neighbourhood medical store for prescription medicines and daily health needs.',tagline:'Your neighbourhood medical store for medicines and daily health needs.',items:defaultItems,faqs:defaultFaqs};
const loadSite=()=>{try{const s={...defaults,...JSON.parse(localStorage.getItem('medshop-site'))};if(/order/i.test(s.intro))s.intro=defaults.intro;s.faqs=s.faqs.filter(f=>!/order/i.test(f.join(' ')));return s;}catch{return defaults;}};
const Site=createContext(defaults);
const useSite=()=>{const site=useContext(Site);return {site,shop:site,items:site.items,faqs:site.faqs,wa:text=>`https://wa.me/${site.phone.replace(/\D/g,'')}?text=${encodeURIComponent(text)}`};};

function Nav(){
  const {shop}=useSite();
  const [open,setOpen]=useState(false),{pathname}=useLocation();
  useEffect(()=>{setOpen(false);scrollTo({top:0,behavior:'instant'});},[pathname]);
  return <nav className="glass">
    <Link className="brand" to="/">✚ {shop.name}</Link>
    <button className="burger" aria-label="Menu" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'✕':'☰'}</button>
    <div className={open?'menu open':'menu'}>{links.map(([to,l])=><NavLink key={to} to={to} end onClick={()=>setOpen(false)}>{l}</NavLink>)}</div>
  </nav>;
}

const Home=()=>{const {site,shop,items,wa}=useSite();return <>
<header className="hero">
  <Cells/>
  <div className="intro">
    <h1>{site.title}</h1>
    <p>{site.intro}</p>
    <div className="actions"><Link className="cta" to="/products">See products</Link><Link className="ghost" to="/contact">Contact us</Link></div>
    <ul><li>Pharmacist checks your prescription</li><li>Brand wise stock online</li><li>Valid prescription required</li></ul>
  </div>
  <aside><h2>Ask our pharmacist</h2><p>Message or call us about any medicine.</p>
    <a href={wa('Hello, I have a question.')}>Chat on WhatsApp</a><a href={'tel:+'+shop.phone}>Call {shop.display}</a></aside>
</header>
<Medicines limit={6}/>
<section><h2>Popular categories</h2>
  <div className="grid">{items.map(([i,t,d])=><article key={t+d}><span className="icon" aria-hidden="true">{i}</span><div><h3>{t}</h3><p>{d}</p></div></article>)}</div>
  <Link className="cta solid" to="/products">See all products</Link></section>
<Wellness/>
<section><div className="band"><h2>Have a prescription ready?</h2><p>Send a clear photo and our pharmacist will confirm availability.</p>
  <a className="cta" href={wa('Hello, I want to send my prescription.')}>Send on WhatsApp</a></div></section>
</>;};


const Products=()=>{const {site,shop,items,wa}=useSite();return <><Medicines/><section><h2>What you will find with us</h2>
  <div className="grid">{items.map(([i,t,d],n)=><article key={t+d} style={{animationDelay:n*.07+'s'}}><span className="icon" aria-hidden="true">{i}</span><div><h3>{t}</h3><p>{d}</p></div></article>)}</div></section></>;};




const ContactPage=()=>{const {shop,wa}=useSite();return <Contact shop={shop} wa={wa}/>;};

export default function App(){
  const [site,setSite]=useState(loadSite);
  useEffect(()=>{try{localStorage.setItem('medshop-site',JSON.stringify(site));}catch{}},[site]);
  const shop=site,items=site.items,wa=text=>`https://wa.me/${site.phone.replace(/\D/g,'')}?text=${encodeURIComponent(text)}`;
  const {pathname}=useLocation();
  const [isAdmin,setAdmin]=useState(()=>sessionStorage.getItem('admin')==='1');
  const onLogin=v=>{sessionStorage.setItem('admin',v?'1':'0');setAdmin(v);};
  return <Site.Provider value={site}>
    <Nav/>
    <main className="page" key={pathname}>
      <Routes>
        <Route path="/" element={<Home/>}/><Route path="/about" element={<About shop={site} items={site.items} wa={wa}/>}/><Route path="/products" element={<Products/>}/>
        <Route path="/faq" element={<Faq faqs={site.faqs} wa={wa}/>}/><Route path="/contact" element={<ContactPage/>}/><Route path="/admin" element={isAdmin?<Admin site={site} setSite={setSite} reset={()=>setSite(defaults)} logout={()=>onLogin(false)}/>:<Navigate to="/login" replace/>}/>
        <Route path="/login" element={<Login onLogin={onLogin}/>}/>
        <Route path="*" element={<Home/>}/>
      </Routes>
    </main>
    {pathname!=='/admin'&&<footer>
      <div className="cols">
        <div><Link className="brand" to="/">✚ {shop.name}</Link><p>{site.tagline}</p></div>
        <nav aria-label="Footer"><h3>Quick links</h3>{links.map(([to,l])=><Link key={to} to={to}>{l}</Link>)}</nav>
        <div><h3>Categories</h3>{items.map(([,t])=><Link key={t} to="/products">{t}</Link>)}</div>
        <div><h3>Contact us</h3><p>{shop.address}</p><p>{shop.hours}</p><a href={'tel:+'+shop.phone}>{shop.display}</a><a href={wa('Hello, I have a question.')}>Chat on WhatsApp</a></div>
      </div>
      <div className="bottom"><span>© {new Date().getFullYear()} {shop.name}. All rights reserved.</span><Link className="adminlink" to={isAdmin?'/admin':'/login'}>{isAdmin?'Admin dashboard':'Admin login'}</Link><span>Please consult a doctor before taking any medicine.</span></div>
    </footer>}
  </Site.Provider>;
}
