'use strict';
const T=THREE;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.01,80);
camera.position.z=4;
const view=new T.Group(),system=new T.Group();
scene.add(view);view.add(system);
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
const loader=new T.TextureLoader();
function texture(name){
  const t=loader.load('maps/'+name);
  t.wrapS=T.RepeatWrapping;
  t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  return t;
}
const surfaces=maps.map(n=>texture(n+'.jpg'));
const clouds=texture('earth_clouds.jpg'),night=texture('earth_nightmap.jpg');
const ball=new T.SphereGeometry(1,128,80);
const vertexShader=`
varying vec2 coords;
varying vec3 norm;
varying vec3 toEye;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  coords=uv; norm=normalMatrix*normal; toEye=-p.xyz;
  gl_Position=projectionMatrix*p;
}`;
const clock={value:0};
function planet(i){
  const material=new T.ShaderMaterial({
    uniforms:{surface:{value:surfaces[i]},clouds:{value:clouds},night:{value:night},
      time:clock,tint:{value:new T.Color(worlds[i][1])},earth:{value:i===2}},
    vertexShader,fragmentShader:`
    varying vec2 coords;
    varying vec3 norm,toEye;
    uniform sampler2D surface,clouds,night;
    uniform vec3 tint;
    uniform float time;
    uniform bool earth;
    void main(){
      vec3 N=normalize(norm), V=normalize(toEye), L=normalize(vec3(-.84,.47,.38));
      float light=dot(N,L);
      float sun=smoothstep(-.13,.23,light);
      vec3 albedo=texture2D(surface,coords).rgb;
      vec3 c=albedo*(.065+sun*(.32+.76*sqrt(max(light,0.))));
      float rim=pow(1.-max(0.,dot(N,V)),3.);
      if(earth){
        float water=smoothstep(.025,.14,albedo.b-albedo.r);
        c*=vec3(.92,1.06,1.16);
        c+=vec3(.33,.43,.52)*water*pow(max(dot(normalize(L+V),N),0.),42.);
        c+=texture2D(night,coords).rgb*(1.-sun)*vec3(1.05,.82,.55);
        float cloud=texture2D(clouds,coords+vec2(time*.0007,0.)).r;
        c=mix(c,vec3(.94,.97,1.)*(.08+sun*(.46+.7*max(light,0.))),cloud*.98);
        c+=vec3(.12,.48,1.)*rim*(.3+sun*1.35);
        c+=vec3(.04,.18,.5)*pow(rim, .48)*sun;
      }else c+=tint*rim*(.12+.27*sun);
      gl_FragColor=vec4(c,1.);
    }`
  });
  const mesh=new T.Mesh(ball,material);
  mesh.userData.id=i;
  if(i===5){
    const geo=new T.RingGeometry(1.18,2.24,160);
    const pos=geo.attributes.position;
    for(let j=0;j<pos.count;j++){
      geo.attributes.uv.setXY(j,Math.hypot(pos.getX(j),pos.getY(j))<1.5?0:1,.5);
    }
    const ring=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture('ring.png'),transparent:true,side:T.DoubleSide,depthWrite:false}));
    ring.rotation.x=Math.PI/2;mesh.add(ring);
  }
  return mesh;
}
const planets=worlds.map((_,i)=>planet(i));
const sunMap=texture('sun.jpg');sunMap.colorSpace=T.SRGBColorSpace;
const sun=new T.Mesh(ball,new T.MeshBasicMaterial({map:sunMap}));
sun.scale.setScalar(.104);system.add(sun);
const minis=planets.map((p,i)=>{
  const mini=p.clone(),r=.195+i*.13;
  mini.scale.setScalar([.019,.031,.033,.025,.062,.049,.041,.039][i]);
  mini.rotation.z=i===5 ? .45 : 0;mini.userData.radius=r;
  const line=Array.from({length:180},(_,j)=>new T.Vector3(r*Math.cos(j*Math.PI/90),0,r*Math.sin(j*Math.PI/90)));
  system.add(mini,new T.LineLoop(new T.BufferGeometry().setFromPoints(line),new T.LineBasicMaterial({color:0x92b7df,transparent:true,opacity:.36})));
  return mini;
});
const atmosphere=new T.Mesh(new T.SphereGeometry(1.045,128,80),new T.ShaderMaterial({
  vertexShader,transparent:true,side:T.BackSide,depthWrite:false,blending:T.AdditiveBlending,
  fragmentShader:`varying vec3 norm,toEye;
  void main(){
    vec3 N=normalize(norm);
    float a=abs(dot(N,normalize(toEye)));
    float light=max(0.,dot(N,normalize(vec3(-.84,.47,.38))));
    gl_FragColor=vec4(.14,.48,1.,pow(smoothstep(0.,.3,a),3.)*(.12+light*.84));
  }`
}));
planets[2].add(atmosphere);
view.add(...planets);
let zoom=1,spin=0,tilt=0,drag=null,previous=0,base=1;
function reset(){
  zoom=1;tilt=selected<0 ? .55 : selected===5 ? .29 : .18;
  spin=selected===2?-2.45:-1.5;
}
function showWorld(i){
  reset();system.visible=i<0;
  planets.forEach((p,j)=>p.visible=i===j);
  $('#halo').style.setProperty('--glow',i<0?'#db8d33':worlds[i][1]);
}
function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(w,h,false);
  camera.aspect=w/h;camera.updateProjectionMatrix();
  base=Math.min(1,camera.aspect)*1.015;
}
new ResizeObserver(resize).observe(canvas);
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
function scale(k){zoom=clamp(zoom*k,.65,1.95)}
$('#plus').onclick=()=>scale(1.2);$('#minus').onclick=()=>scale(1/1.2);$('#reset').onclick=reset;
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.001))};
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,spin,tilt};
};
canvas.onpointermove=e=>{
  if(!drag)return;
  spin=drag.spin+(e.clientX-drag.x)*.009;
  tilt=clamp(drag.tilt+(e.clientY-drag.y)*.009,-1.5,1.5);
};
canvas.onpointercancel=()=>drag=null;
canvas.onpointerup=e=>{
  if(drag&&mode==='system'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7){
    const b=canvas.getBoundingClientRect();
    const ray=new T.Raycaster();
    ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
    const hit=ray.intersectObjects(minis,false)[0];
    if(hit)lesson(hit.object.userData.id);
  }
  drag=null;
};
function render(now){
  const dt=Math.min((now-previous)/1000,.06);previous=now;
  if(running&&!drag){clock.value+=dt;if(selected>=0)spin+=dt*.048}
  view.scale.setScalar(base*zoom*(selected===5 ? Math.min(.62,.49*Math.max(1,camera.aspect)) : 1));
  view.rotation.x=tilt;
  view.rotation.z=selected===5 ? .36 : 0;
  if(selected>=0)planets[selected].rotation.y=spin;
  else{
    system.rotation.y=spin;
    minis.forEach((m,i)=>{
      const r=m.userData.radius,t=i*2.4+clock.value*.38*Math.pow(.2/r,1.5);
      m.position.set(r*Math.cos(t),0,r*Math.sin(t));
      m.rotation.y=clock.value*.3;
    });
  }
  renderer.render(scene,camera);requestAnimationFrame(render);
}
resize();motion();lesson(2);requestAnimationFrame(render);
