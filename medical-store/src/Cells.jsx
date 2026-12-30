import {useEffect,useRef} from 'react';
import * as THREE from 'three';

export default function Cells(){
  const ref=useRef(null);
  useEffect(()=>{
    const el=ref.current;
    let renderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch{return;}
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    el.appendChild(renderer.domElement);
    const scene=new THREE.Scene();scene.fog=new THREE.FogExp2('#0b4f4a',.035);
    const cam=new THREE.PerspectiveCamera(37,1,.1,90);cam.position.z=16;
    const geo=new THREE.CapsuleGeometry(.55,1.5,8,20);
    const pos=geo.attributes.position,col=[],c1=new THREE.Color('#ff7a59'),c2=new THREE.Color('#f4fffb');
    for(let i=0;i<pos.count;i++){const c=pos.getY(i)>0?c1:c2;col.push(c.r,c.g,c.b);}
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3});
    const key=new THREE.DirectionalLight('#dcf5ff',3);key.position.set(6,7,5);
    const rim=new THREE.DirectionalLight('#a0e3ee',4);rim.position.set(5,5,-8);
    scene.add(key,rim,new THREE.HemisphereLight('#b4d5e6','#0b4f4a',1.2));
    const hero=new THREE.Mesh(geo,mat);hero.position.set(1.2,-.4,0);hero.scale.setScalar(.8);scene.add(hero);
    const N=innerWidth<768?16:30,R=Math.random;
    const spawn=z=>({x:(R()-.5)*26,y:(R()-.5)*17,z,s:.3+R()*.7,a:R()*6,b:R()*6,v:1.2+R()*1.6});
    const data=Array.from({length:N},()=>spawn(-34+R()*42));
    const mesh=new THREE.InstancedMesh(geo,mat,N);mesh.frustumCulled=false;scene.add(mesh);
    const o=new THREE.Object3D(),m={x:0,y:0};
    const move=e=>{if(e.pointerType!=='touch'){m.x=e.clientX/innerWidth*2-1;m.y=e.clientY/innerHeight*2-1;}};
    addEventListener('pointermove',move);
    const size=()=>{const w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h);cam.aspect=w/h;
      hero.position.x=w<768?0:1.2;cam.updateProjectionMatrix();};
    const ro=new ResizeObserver(size);ro.observe(el);
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last=0,t=0;
    const frame=now=>{
      const dt=Math.min((now-last)/1000,.05);last=now;t+=dt;
      data.forEach((c,i)=>{
        if(!still){c.z+=c.v*dt;c.a+=dt*.4;c.b+=dt*.3;}
        if(c.z>12)data[i]=c=spawn(-34);
        o.position.set(c.x,c.y,c.z);o.rotation.set(c.a,c.b,0);
        o.scale.setScalar(c.s*Math.min(1,(c.z+34)/10));o.updateMatrix();mesh.setMatrixAt(i,o.matrix);
      });
      mesh.instanceMatrix.needsUpdate=true;
      hero.rotation.set(-.35+Math.sin(t*.4)*.15,.5+Math.sin(t*.3)*.2,.6);
      const k=1-Math.exp(-dt*2);
      cam.position.x+=(m.x*3-cam.position.x)*k;cam.position.y+=(-m.y*2-cam.position.y)*k;
      cam.lookAt(0,0,0);renderer.render(scene,cam);
    };
    const io=new IntersectionObserver(([e])=>renderer.setAnimationLoop(e.isIntersecting?frame:null));io.observe(el);
    return()=>{renderer.setAnimationLoop(null);io.disconnect();ro.disconnect();removeEventListener('pointermove',move);
      geo.dispose();mat.dispose();renderer.dispose();renderer.domElement.remove();};
  },[]);
  return <div className="cells" ref={ref} aria-hidden="true"/>;
}
