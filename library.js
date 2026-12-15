const $=id=>document.getElementById(id), dialog=document.querySelector("dialog");
const base="assets/library/",downloads="https://raw.githubusercontent.com/Yatging/RestRawResort/0125eb8b4594c16623b95fa218ec396aa7bae649/";
let catalog,geo,active,frame,category="All",serial=0;
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,"");
const human=s=>s.replace(/^SM_(RR_?)?/,"").replaceAll("_"," ").replace(/([a-z])([A-Z])/g,"$1 $2");
function filter(){
 const q=norm($("query").value);
 const found=catalog.filter(c=>(category==="All"||category===c.category)&&[c.title,c.category,c.description,...c.models].some(x=>norm(x).includes(q)));
 $("count").textContent=found.length+" / "+catalog.length+" collections";
 $("cards").replaceChildren();
 for(const c of found){
  const b=document.createElement("button"); b.className="card";
  b.innerHTML='<img loading="lazy" alt="" src="'+base+c.images[0]+'"><span class="by">'+c.category+'<span>'+c.models.length+' FBX &nbsp; ↗</span></span><h3>'+c.title+'</h3>';
  b.onclick=()=>openPack(c,q&&c.models.find(x=>norm(x).includes(q)));
  $("cards").append(b);
 }
 if(!found.length)$("cards").textContent="No matching models. Try another name or category.";
}
function openPack(c,model){
 active=c;frame=0;
 $("title").textContent=c.title;$("type").textContent=c.category+" / "+c.models.length+" FBX";
 $("desc").textContent=c.description;
 $("model").replaceChildren(...c.models.map(m=>new Option(human(m),m)));
 if(model)$("model").value=model;
 $("links").replaceChildren(...c.archives.map(a=>{
  const link=document.createElement("a");link.href=downloads+a.file;link.className="dl";link.download=a.file;
  link.innerHTML=a.label+" <span>"+(a.size/1e6).toFixed(1)+" MB &nbsp; ↓</span>";
  link.title=a.file;return link;
 }));
 dialog.showModal();dialog.scrollTop=0;mode(!!model);
}
function picture(step){
 frame=(frame+step+active.images.length)%active.images.length;
 $("slide").parentNode.href=$("slide").src=base+active.images[frame];
 $("slide").alt=active.title+" render "+(frame+1);
 $("number").textContent=(frame+1)+" / "+active.images.length;
}
function mode(mesh){
 serial++;
 $("renders").setAttribute("aria-pressed",!mesh);$("mesh").setAttribute("aria-pressed",mesh);
 $("gallery").hidden=$("pagination").hidden=mesh;
 $("object").hidden=$("stats").hidden=!mesh;
 if(!mesh)return picture(0);
 const name=$("model").value,[n,d]=geo[name];
 $("stats").textContent=n.toLocaleString("en")+" triangles · "+d.join(" × ")+" m · Drag to rotate";
 preview($("object"),name,active.images[0],serial);
}
$("prev").onclick=()=>picture(-1);$("next").onclick=()=>picture(1);
$("renders").onclick=()=>mode(false);$("mesh").onclick=$("model").onchange=()=>mode(true);
$("close").onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{serial++;$("object").dispose?.()};
$("query").oninput=()=>{if(catalog)filter()};
async function preview(host,name,image,request){
 host.dispose?.();host.textContent="Loading geometry…";
 const hero=host.id==="showcase";
 try{
  const res=await fetch(base+"geometry/"+name+".gz");
  if(!res.ok)throw Error("Model unavailable");
  let bytes=await res.arrayBuffer();
  if(new Uint8Array(bytes)[0]===31&&new Uint8Array(bytes)[1]===139)
   bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  if(!hero&&request!==serial)return;
  const [nv,ni]=new Uint32Array(bytes,0,2);
  const points=new Int16Array(bytes,8,3*nv);
  const faces=nv<65536?new Uint16Array(bytes,8+6*nv):new Uint32Array(bytes.slice(8+6*nv));
  const canvas=document.createElement("canvas"),gl=canvas.getContext("webgl2",{antialias:true});
  if(!gl)throw Error("WebGL unavailable");
  const p=gl.createProgram();
  function shader(type,src){
   const s=gl.createShader(type);gl.shaderSource(s,"#version 300 es\nprecision highp float;\n"+src);
   gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(p,s);gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`layout(location=0) in vec3 pos;
  uniform vec4 cam; out vec3 view;
  void main(){
   vec2 v=mat2(cos(cam.x),sin(cam.x),-sin(cam.x),cos(cam.x))*pos.xy;
   vec2 yz=mat2(cos(cam.y),sin(cam.y),-sin(cam.y),cos(cam.y))*vec2(v.y,pos.z);
   view=vec3(v.x,yz.y,-yz.x)/30500.;
   gl_Position=vec4(view.xy*cam.zw,-view.z,1.);
  }`);
  shader(gl.FRAGMENT_SHADER,`in vec3 view;out vec4 color;
  void main(){
   vec3 n=normalize(cross(dFdx(view),dFdy(view)));
   float key=max(dot(n,normalize(vec3(-.5,.8,.45))),0.);
   float rim=pow(1.-abs(n.z),3.);
   vec3 c=mix(vec3(.21,.29,.30),vec3(1.,.91,.71),key*.86+.14*n.y+.15);
   color=vec4(c+rim*vec3(.23,.2,.14)+.07*view.z,1.);
  }`);
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error("Shader");
  gl.useProgram(p);gl.enable(gl.DEPTH_TEST);
  const buffers=[points,faces].map((data,i)=>{
   const target=i?gl.ELEMENT_ARRAY_BUFFER:gl.ARRAY_BUFFER,b=gl.createBuffer();
   gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b;
  });
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,0,0);
  const cam=gl.getUniformLocation(p,"cam");
  let yaw,pitch,zoom,drag;
  function draw(){
   const w=canvas.width,h=canvas.height;if(!w||!h)return;
   gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   const scale=zoom*Math.min(w,h*(hero?1.85:1));
   gl.uniform4f(cam,yaw,pitch,scale/w,scale/h);
   gl.drawElements(gl.TRIANGLES,ni,nv<65536?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,0);
  }
  function reset(){yaw=hero?.38:-.48;pitch=hero?.36:.45;zoom=hero?.92:.73;draw()}
  function magnify(r){zoom=Math.min(6,Math.max(.45,zoom*r));draw()}
  canvas.tabIndex=0;canvas.setAttribute("aria-label",human(name)+" · Rotate with arrow keys, zoom with plus or minus");
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]};
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])*.012;pitch=drag[3]+(e.clientY-drag[1])*.012;draw()}};
  canvas.onkeydown=e=>{
   if(e.key.startsWith("Arrow")){e.preventDefault();yaw+=e.key==="ArrowRight"?.14:e.key==="ArrowLeft"?-.14:0;pitch+=e.key==="ArrowUp"?.14:e.key==="ArrowDown"?-.14:0;draw()}
   if(e.key==="+"||e.key==="=")magnify(1.2);if(e.key==="-")magnify(1/1.2);
  };
  const ctl=document.createElement("div");ctl.className="controls";
  for(const [label,title,fn] of [["−","Zoom out",()=>magnify(1/1.25)],["+","Zoom in",()=>magnify(1.25)],["↺","Reset view",reset]]){
   const b=document.createElement("button");b.textContent=label;b.title=title;b.setAttribute("aria-label",title);b.onclick=fn;ctl.append(b)
  }
  host.replaceChildren(canvas,ctl);
  const ro=new ResizeObserver(()=>{
   const d=Math.min(2,window.devicePixelRatio);canvas.width=canvas.clientWidth*d;canvas.height=canvas.clientHeight*d;draw()
  });
  reset();ro.observe(canvas);
  host.dispose=()=>{ro.disconnect();buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(p);gl.getExtension("WEBGL_lose_context")?.loseContext();host.dispose=null};
 }catch(err){
  if(!hero&&request!==serial)return;
  host.innerHTML='<img src="'+base+image+'" alt="Collection render">';
  $(hero?"tip":"stats").textContent=hero?"Model render":"3D unavailable · Showing the collection render";
 }
}
fetch(base+"catalog.json").then(r=>r.json()).then(data=>{
 ({catalog,geo}=data);
 for(const c of [category,...new Set(catalog.map(x=>x.category))]){
  const b=document.createElement("button");b.textContent=c;b.setAttribute("aria-pressed",c===category);
  b.onclick=()=>{category=c;for(const el of $("categories").children)el.setAttribute("aria-pressed",el===b);filter()};
  $("categories").append(b);
 }
 filter();
 const whale=catalog.find(c=>c.key==="whale");
 $("whale").onclick=()=>openPack(whale,"SM_WhaleSkeleton_Only");
 preview($("showcase"),"SM_WhaleSkeleton_Only",whale.images[0]);
}).catch(()=>{$("cards").innerHTML='<a href="https://github.com/Yatging/RestRawResort/tree/asset-library-v1">Browse the ZIP downloads on GitHub ↗</a>'});
