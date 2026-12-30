// Pointer tilt for glass cards (mouse only)
const sel='.grid article,.stats article,.hero aside,.kpis div,.bs-card';
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&matchMedia('(pointer: fine)').matches){
  let active;
  addEventListener('pointermove',e=>{
    const el=e.target.closest?.(sel);
    if(active&&active!==el)active.style.transform='';
    active=el;if(!el)return;
    const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    el.style.transform=`perspective(800px) rotateX(${-y*8}deg) rotateY(${x*8}deg) translateY(-6px)`;
  });
}
