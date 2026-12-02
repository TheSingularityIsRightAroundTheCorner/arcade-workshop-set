// A standalone, procedural workshop set for a pixel-scaled camera.
(() => {
  'use strict';
  const T = THREE;
  T.ColorManagement.legacyMode = false;
  const canvas = document.querySelector('canvas');
  let renderer;
  try {
    renderer = new T.WebGLRenderer({canvas,antialias:false});
  } catch {
    document.querySelector('#status').hidden=false;
    document.querySelector('nav').hidden=true;
    return;
  }
  renderer.setPixelRatio(1);
  renderer.outputEncoding = T.sRGBEncoding;
  const scene = new T.Scene();
  scene.background = new T.Color(0x263843);
  scene.fog = new T.FogExp2(0x324653,.065);
  const camera = new T.PerspectiveCamera(36,1,.035,30);
  scene.add(new T.HemisphereLight(0xe2efff,0x9d8f83,.90));
  const key = new T.DirectionalLight(0xffdeb5,1.05);
  key.position.set(-3,4,3); scene.add(key);
  const rim = new T.DirectionalLight(0x98dcfa,.58);
  rim.position.set(2,3,-3); scene.add(rim);
  const architecture = new T.Group();
  scene.add(architecture);
  const materials = new Map(), cube = new T.BoxGeometry(), identity = new T.Vector3();
  function material(color, glow=false) {
    const name = color+'/'+glow;
    if (!materials.has(name)) materials.set(name, glow ? new T.MeshBasicMaterial({color}) : new T.MeshLambertMaterial({color,flatShading:true}));
    return materials.get(name);
  }
  function group(parent,x=0,y=0,z=0) {
    const obj = new T.Group(); obj.position.set(x,y,z); parent.add(obj); return obj;
  }
  function mesh(parent,geo,mat,x=0,y=0,z=0) {
    const m = new T.Mesh(geo,mat); m.position.set(x,y,z); parent.add(m); return m;
  }
  function box(parent,x,y,z,w,h,d,color,glow=false) {
    const m = mesh(parent,cube,material(color,glow),x,y,z);
    m.scale.set(w,h,d);
    return m;
  }
  function bar(parent,a,b,r,color,glow=false) {
    const start=new T.Vector3(...a), end=new T.Vector3(...b), dir=end.clone().sub(start);
    const ob=mesh(parent,new T.CylinderGeometry(r,r,dir.length(),6),material(color,glow));
    ob.position.copy(start).lerp(end,.5);
    ob.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
    return ob;
  }
  function mapCanvas(w,h,paint) {
    const canvas = document.createElement('canvas'); canvas.width=w; canvas.height=h;
    paint(canvas.getContext('2d'),w,h);
    const map = new T.CanvasTexture(canvas); map.encoding=T.sRGBEncoding;
    map.magFilter=T.LinearFilter; return map;
  }
  function mapped(parent,x,y,z,w,h,map,seeThrough=false) {
    return mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:seeThrough,depthWrite:!seeThrough,side:T.DoubleSide}),x,y,z);
  }
  const cream=0xffd8a3,cyan=0x80e8ed,steel=0x465661,trim=0x7a939b,ink=0x253844,red=0xb75740;
  box(architecture,0,-.09,0,14,.16,12,0x35434a);
  box(architecture,0,1.95,-3.35,14,4,.14,0x445665);
  box(architecture,0,3.87,-1,14,.18,5.4,0x3a424d);
  for(let i=-6;i<=6;i++){
    box(architecture,i,-.002,-.35,.014,.005,6,0x63757c);
    box(architecture,i,2.02,-3.23,.065,3.80,.08,0x627884);
    if(i%2===0){
      box(architecture,i,3.62,-1,.16,.25,5,0x55616b);
      box(architecture,i,3.47,-1,.046,.024,4.31,cream,true);
    }
  }
  for(let i=-3;i<=2;i++) box(architecture,0,.004,i,10,.012,.018,0x627178);
  // Four service cabinets share the same wall mounts and floor plinths.
  for(const [i,x] of [-3.57,-2.28,2.25,3.54].entries()){
    const rack=group(architecture,x,.04,-2.99);
    box(rack,0,1.26,-.18,1.17,2.48,.14,0x202e3a);
    box(rack,0,1.28,-.096,.88,2.03,.055,0x364957);
    box(rack,0,.11,.02,1.10,.18,.61,0x5c666b);
    box(rack,0,.205,.04,.89,.014,.37,0xd2af7e,true);
    box(rack,0,2.45,-.03,1.13,.105,.29,0x78858a);
    box(rack,0,2.388,.038,.71,.019,.048,cream,true);
    for(const side of [-1,1]) box(rack,side*.53,1.29,-.037,.032,2.15,.042,0xabc1bd);
    if(i%2===0){
      for(let row=0;row<6;row++){
        const y=.52+row*.25;
        box(rack,0,y,0,.73,.19,.17,0x526674);
        box(rack,-.14,y,.091,.29,.028,.007,0x283942);
        box(rack,.217,y,.091,.037,.030,.008,row%3===0?cream:cyan,true);
      }
    }else{
      for(const side of [-1,1]){
        const cx=side*.20;
        mesh(rack,new T.CylinderGeometry(.12,.12,1.04,10),material(0x82939a),cx,.99,.036);
        for(const y of [.50,.72,1.26,1.48]){
          mesh(rack,new T.CylinderGeometry(.139,.139,.062,10),material(steel),cx,y,.036);
        }
        bar(rack,[cx,1.52,.036],[cx,1.89,.036],.036,trim);
        bar(rack,[cx,1.88,.036],[0,1.88,.036],.036,trim);
      }
    }
  }
  // Teal drafting glass, with sectional schematics and fine subdued construction lines.
  function scheme(index) {
    return mapCanvas(512,256,(c,w,h)=>{
      c.fillStyle='rgba(11,39,50,.78)';c.fillRect(0,0,w,h);
      c.strokeStyle='#36616b';c.lineWidth=1;
      for(let x=8;x<w;x+=24){c.beginPath();c.moveTo(x,8);c.lineTo(x,h-8);c.stroke();}
      for(let y=8;y<h;y+=24){c.beginPath();c.moveTo(8,y);c.lineTo(w-8,y);c.stroke();}
      c.strokeStyle='#74b7be';c.strokeRect(9,9,w-18,h-18);
      c.font='bold 14px monospace';c.fillStyle='#9bcbd1';c.fillText(index?'SERVO / SECTION B':'POWER / SECTION A',19,32);
      c.save();c.translate(138,141);c.strokeStyle='#76c4cc';c.lineWidth=2;
      for(let i=0;i<4;i++){c.beginPath();c.arc(0,0,21+i*12,.22+i*.14,5.9+i*.17);c.stroke();}
      for(let i=0;i<10;i++){const a=i*Math.PI/5;c.save();c.rotate(a);c.strokeRect(22,-3,36,6);c.restore();}
      c.restore();
      c.beginPath();c.moveTo(193,94);c.lineTo(240,67);c.lineTo(392,67);c.moveTo(189,176);c.lineTo(235,202);c.lineTo(383,202);c.stroke();
      c.strokeStyle='#73aab2';
      for(let i=0;i<7;i++){const y=87+i*14;c.strokeRect(263,y,122-(i*19)%55,4);c.fillRect(252,y,3,4);}
    });
  }
  for(const side of [-1,1]){
    const bay=group(architecture,side*3.34,1.59,-1.31);
    bay.rotation.y=-side*.58;
    mapped(bay,0,0,0,1.71,.84,scheme(side>0),true);
    box(bay,0,-.45,-.015,1.76,.052,.09,steel);
    box(bay,0,-.85,-.06,.085,.72,.095,trim);
  }
  const rearBridge=group(architecture,-.04,1.92,-2.56);
  for(const side of [-1,1]){
    const pane=group(rearBridge,side*.80,side*.038,0);
    pane.rotation.y=-side*.14;
    mapped(pane,0,0,0,1.52,.73,scheme(side>0),true);
    box(pane,0,-.394,-.02,1.55,.035,.07,trim);
    box(pane,side*.61,-.68,-.05,.048,.55,.054,steel);
  }
  box(architecture,-.01,1.18,-2.56,2.96,.096,.49,0x4e5f68);
  // Horseshoe built from tangent segments; a continuous luminous edge outlines the open well.
  function deskSegment(x,z,length,depth,angle) {
    const piece=group(architecture,x,0,z);piece.rotation.y=angle;
    box(piece,0,.43,-.055,length*.92,.78,depth*.68,ink);
    box(piece,0,.31,depth*.31-.055,length*.85,.31,.045,0x3e515a);
    box(piece,0,.843,0,length,.13,depth,steel);
    box(piece,0,.919,0,length,.026,depth,trim);
    box(piece,0,.85,depth*.5+.006,length*.91,.018,.016,0x84c9ce,true);
  }
  deskSegment(0,.42,2.32,.49,0);
  for(const s of [-1,1]){
    deskSegment(s*1.39,.16,.70,.49,s*.68);
    deskSegment(s*1.61,-.52,1.10,.49,s*Math.PI/2);
    deskSegment(s*1.48,-1.21,.56,.49,s*2.22);
  }
  // Bench instrument with a fixed bezel and a switchable signal layer.
  const dialX=-.31;
  const consoleBase=group(scene,dialX,.949,.475);
  box(consoleBase,0,0,0,.60,.035,.30,0x263a44);
  const dial=group(consoleBase,0,.29,0);
  dial.rotation.x=-.20;
  function disc(parent,z,rad,color,glow=false){
    return mesh(parent,new T.CircleGeometry(rad,48),material(color,glow),0,0,z);
  }
  function ring(parent,r0,r1,z,color,a=0,span=Math.PI*2){
    return mesh(parent,new T.RingGeometry(r0,r1,56,1,a,span),material(color,true),0,0,z);
  }
  disc(dial,.003,.31,0x84969a);disc(dial,.005,.292,0x263943,true);
  ring(dial,.278,.284,.007,0x637a82);
  ring(dial,.239,.242,.008,0x435965);
  ring(dial,.181,.184,.008,0x3b535d,1.0,4.87);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    box(dial,.250*Math.cos(a),.250*Math.sin(a),.009,.009,.010,.003,0x58727a,true);
  }
  const signal=group(dial,0,0,.012), scans=group(signal);
  ring(signal,.245,.25,0,0x338e9a);
  for(let i=0;i<5;i++) ring(scans,.218,.235,.006,cyan,i*2*Math.PI/5,.91);
  for(let i=0;i<28;i++) {
    const a=i*Math.PI/14;
    const tick=box(signal,Math.cos(a)*.258,Math.sin(a)*.258,.003,i%7?.010:.02,.004,i%7?0x5cbdca:0xd8ffff,true);
    tick.rotation.z=a;
  }
  for(let i=0;i<3;i++) ring(signal,.158+i*.012,.161+i*.012,.011,i%2?0x49b5bc:0x357887,i*1.11,4.59);
  const label=mapCanvas(384,82,(c,w,h)=>{
    c.fillStyle='#102832';c.fillRect(0,0,w,h);
    c.fillStyle='#d1ffff';c.font='bold 51px monospace';c.textAlign='center';c.fillText('SIGNAL',w/2,58);
  });
  mapped(signal,0,0,.034,.346,.074,label);
  const meters=[];
  for(let i=-4;i<=4;i++)meters.push(box(signal,i*.018,-.086,.035,.009,.026,.003,0xa9faff,true));
  const switchPlate=group(scene,.396,.965,.453);
  box(switchPlate,0,0,0,.36,.058,.26,0x26343c);
  box(switchPlate,0,.031,0,.19,.01,.19,0x788489);
  const rocker=group(switchPlate,0,.067,0);
  box(rocker,0,0,0,.117,.048,.137,red);
  const switchLamp=box(switchPlate,.115,.036,0,.034,.017,.08,0xe0a166,true);
  // Small fixed workbench diagnostics alongside the hand-operated switch.
  for(let i=0;i<5;i++) box(architecture,.69+i*.061,.937,.49,.034,.009,.13,i===3?0xd8a56a:0x435c66);
  const displayStand=group(scene,.88,.995,.70);
  const panel=group(displayStand);panel.rotation.x=-.78;
  box(panel,0,0,0,.43,.26,.026,0x283a46);
  box(panel,0,0,.017,.401,.227,.006,0x355562,true);
  for(let i=0;i<4;i++)box(panel,-.092,.071-.039*i,.021,.139-.015*i,.007,.002,0x85afb5,true);

  // Batch all architectural primitives by material to keep offline rendering inexpensive.
  architecture.updateMatrixWorld(true);
  const batches=new Map(), keep=[];
  architecture.traverse(obj=>{
    if(!obj.isMesh)return;
    if(obj.material.map){keep.push(obj);return;}
    const bin=batches.get(obj.material)||{pos:[],norm:[]};
    const geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry;
    const pos=geo.attributes.position, norm=geo.attributes.normal;
    const normalMatrix=new T.Matrix3().getNormalMatrix(obj.matrixWorld);
    for(let i=0;i<pos.count;i++){
      identity.fromBufferAttribute(pos,i).applyMatrix4(obj.matrixWorld);bin.pos.push(identity.x,identity.y,identity.z);
      identity.fromBufferAttribute(norm,i).applyMatrix3(normalMatrix).normalize();bin.norm.push(identity.x,identity.y,identity.z);
    }
    if(geo!==obj.geometry)geo.dispose();
    batches.set(obj.material,bin);
  });
  for(const m of keep)scene.attach(m);
  scene.remove(architecture);
  for(const [mat,buf] of batches){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(buf.pos,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(buf.norm,3));
    mesh(scene,geo,mat);
  }

  const views = {
    overview: {target:[0,1.18,-.71], yaw:.19, rise:.185, radius:6.55, fov:46},
    bench: {target:[.08,1.13,.31], yaw:-.34, rise:.21, radius:2.28, fov:37},
    schematics: {target:[2.53,1.56,-1.71], yaw:-.13, rise:.065, radius:3.36, fov:41}
  };
  const viewButtons=[...document.querySelectorAll('[data-view]')];
  const powerButton=document.querySelector('#power');
  const target=new T.Vector3();
  let view=views.overview, offset=0, powered=true, drag=null;
  let clock=0,previous=performance.now(),pixelWidth=0,pixelHeight=0;
  const calm=window.matchMedia('(prefers-reduced-motion: reduce)');
  function applyCamera(){
    target.fromArray(view.target);
    const narrow=T.MathUtils.clamp(1.20/camera.aspect,1,1.30);
    const distance=view.radius*narrow, angle=view.yaw+offset;
    camera.position.set(target.x+distance*Math.sin(angle),target.y+distance*view.rise,target.z+distance*Math.cos(angle));
    camera.fov=view.fov;camera.updateProjectionMatrix();camera.lookAt(target);
  }
  function setPower(on){
    powered=on;signal.visible=on;rocker.rotation.x=on?.30:-.30;
    switchLamp.material=material(on?0x68d7b2:0xf2aa60,true);
    powerButton.setAttribute('aria-pressed',String(on));
  }
  function selectView(button){
    view=views[button.dataset.view];offset=0;
    viewButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    applyCamera();
  }
  viewButtons.forEach(button=>button.addEventListener('click',()=>selectView(button)));
  powerButton.addEventListener('click',()=>setPower(!powered));
  canvas.addEventListener('pointerdown',event=>{
    if(!event.isPrimary || event.button!==0)return;
    drag={id:event.pointerId,x:event.clientX,offset};canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if(!drag || event.pointerId!==drag.id)return;
    offset=T.MathUtils.clamp(drag.offset-(event.clientX-drag.x)/canvas.clientWidth*1.16,-.56,.56);
    applyCamera();
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  function render(now){
    const width=Math.max(1,Math.round(canvas.clientWidth)),height=Math.max(1,Math.round(canvas.clientHeight));
    const scale=Math.min(1,880/width,620/height);
    const rw=Math.max(1,Math.round(width*scale)),rh=Math.max(1,Math.round(height*scale));
    if(rw!==pixelWidth||rh!==pixelHeight){
      pixelWidth=rw;pixelHeight=rh;renderer.setSize(rw,rh,false);camera.aspect=rw/rh;applyCamera();
    }
    if(!calm.matches && powered)clock+=Math.min((now-previous)/1000,.1);
    previous=now;
    scans.rotation.z=clock*.31;
    meters.forEach((meter,i)=>{meter.scale.y=.012+.044*(.5+.5*Math.sin(clock*4.8+i*.68))*(1-.10*Math.abs(i-4));});
    renderer.render(scene,camera);requestAnimationFrame(render);
  }
  setPower(true);selectView(viewButtons[0]);requestAnimationFrame(render);
})();
