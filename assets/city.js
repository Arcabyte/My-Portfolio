/* Animated night city, shared by every page. Needs <canvas id="city"> and night.css.
   The camera follows the sections inside <main>: first section = rooftop, last = dawn. */
const night=window.night={p:0,mx:0,my:0};
{ const secs=[...document.querySelectorAll("main > section")], n=secs.length;
  const f=()=>{ const y=scrollY, max=document.documentElement.scrollHeight-innerHeight, t=secs.map(s=>Math.max(0,s.offsetTop-60)); t[n-1]=Math.min(t[n-1],max);
    let k=0; while(k<n-2&&y>=t[k+1])k++; night.p=(k+Math.min(1,Math.max(0,(y-t[k])/Math.max(1,t[k+1]-t[k]))))*4/(n-1); };
  addEventListener("scroll",f,{passive:true}); addEventListener("resize",f); addEventListener("load",f); f();
  addEventListener("pointermove",e=>{ if(e.pointerType==="touch")return; night.mx=e.clientX/innerWidth-.5; night.my=e.clientY/innerHeight-.5; },{passive:true}); }

/* ---------- 3D night city. If it can't run, the violet gradient stays. ---------- */
const still=matchMedia("(prefers-reduced-motion: reduce)").matches, small=innerWidth<761;
try{
const T=await import("./three.min.js");
const cv=document.getElementById("city"), r=new T.WebGLRenderer({canvas:cv,antialias:!small,powerPreference:"high-performance"});
const scene=new T.Scene(), cam=new T.PerspectiveCamera(58,1,.5,900);
let s=20261220; const rnd=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296}, R=(a,b)=>a+(b-a)*rnd();
const U={t:{value:0},on:{value:still?1:0},dawn:{value:0}};
const common=`uniform float t,on,dawn;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 vec3 haze(float y){vec3 a=mix(vec3(.80,.20,.86),vec3(1.,.52,.66),dawn),b=mix(vec3(.20,.06,.56),vec3(.47,.22,.75),dawn);return mix(a,b,smoothstep(-.02,.34,y));}`;
/* Sky, stars and moon */
const sky=new T.Mesh(new T.SphereGeometry(800,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:common+`varying vec3 d;void main(){vec3 v=normalize(d);vec3 c=haze(v.y);c=mix(c,mix(vec3(.075,.025,.27),vec3(.22,.12,.52),dawn),smoothstep(.2,.8,v.y));
 vec2 q=vec2(atan(v.x,-v.z),v.y)*70.;vec2 g=floor(q),f=fract(q)-.5;float n=h(g);vec2 o=vec2(h(g+3.),h(g+7.))-.5;float st=step(.8,n)*smoothstep(.09*n,.0,length(f-o*.7))*(.55+.45*sin(t*(1.+n*3.)+n*40.));c+=st*smoothstep(.05,.4,v.y)*(1.-dawn*.8)*vec3(1.,.85,1.);
 vec3 M=normalize(vec3(.30,.40,-1.));float a=acos(clamp(dot(v,M),-1.,1.));vec2 lp=vec2(v.x-M.x,v.y-M.y);float cr=.05*smoothstep(.034,.026,length(lp-vec2(-.02,.018)))+.04*smoothstep(.022,.016,length(lp-vec2(.026,-.02)))+.04*smoothstep(.014,.009,length(lp-vec2(.02,.036)));
 float disc=smoothstep(.078,.0755,a);c+=vec3(.95,.5,1.)*(.55*exp(-a*8.)+.5*exp(-a*26.))*on;c=mix(c,vec3(1.,.93,1.)-cr*1.6,disc*on);
 gl_FragColor=vec4(c,1.);}`}));scene.add(sky);
/* Buildings: windows are drawn by the shader */
const frag=common+`varying vec3 w,n;varying float sd;varying vec2 uv2;
 vec3 pal(float k){return k<.42?vec3(1.,.70,.38):k<.64?vec3(1.,.38,.82):k<.82?vec3(.45,.90,1.):k<.9?vec3(.62,1.,.55):vec3(1.,.90,.98);}
 void main(){vec3 base=mix(vec3(.052,.02,.17),vec3(.13,.045,.37),step(.5,abs(n.x)));base+=vec3(.42,.07,.46)*exp(-max(w.y,0.)*.11);vec3 c=base;
 if(abs(n.y)<.5){float strip=step(.68,fract(sd*7.3));vec2 sz=mix(vec2(1.5,2.),vec2(2.9,1.75),strip);vec2 q=uv2/sz,g=floor(q),f=fract(q);vec2 fw=fwidth(q);
 float row=h(vec2(g.y,floor(sd*91.)));float k=h(g+floor(sd*371.));float lit=mix(step(.60,k),step(.46,row)*step(.18,k),strip);lit*=step(k*.75+row*.25,on*1.1);lit*=.82+.18*sin(t*(.4+k)+k*60.);
 vec2 m=mix(vec2(.2,.24),vec2(.05,.3),strip);vec2 e=fw*.8+.01;float win=smoothstep(m.x-e.x,m.x+e.x,f.x)*smoothstep(1.-m.x+e.x,1.-m.x-e.x,f.x)*smoothstep(m.y-e.y,m.y+e.y,f.y)*smoothstep(1.-m.y+e.y,1.-m.y-e.y,f.y);
 float far=smoothstep(.35,1.1,max(fw.x,fw.y));vec3 pc=mix(pal(h(g*1.7+sd)),pal(fract(sd*3.1)),.35+strip*.45);vec3 wc=mix(vec3(.10,.04,.30),pc,lit);c=mix(c,wc,win*(1.-far));c=mix(c,base+vec3(.36,.16,.46)*on,far*.75);}
 else c+=vec3(.12,.03,.22);
 float dist=length(w-cameraPosition);vec3 v=normalize(w-cameraPosition);float fog=1.-exp(-dist*.0068);fog=max(fog,.0);c=mix(c,haze(max(v.y,0.)+.02),clamp(fog,0.,.93));gl_FragColor=vec4(c,1.);}`;
const box=new T.BoxGeometry(1,1,1).translate(0,.5,0), bm=new T.ShaderMaterial({uniforms:U,vertexShader:`attribute float seed;varying vec3 w,n;varying float sd;varying vec2 uv2;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);w=p.xyz;n=normal;sd=seed;vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));uv2=vec2(abs(normal.x)>.5?(position.z+.5)*sc.z:(position.x+.5)*sc.x,p.y);gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:frag});
const B=[]; for(let z=14;z>-390;z-=small?19:16) for(const sd of [-1,1]) for(let k=0;k<(small?3:5);k++){ const w=R(9,14),d=R(9,14.5),x=sd*(17+k*17+R(-1.5,1.5)); if(k===0&&z>4) continue; let h=R(12,30)+k*R(1,5)+(rnd()<.16?R(16,34):0); if(z>-20&&k<2)h=Math.min(h,20); B.push([x,h,z+R(-2,2),w,d]); if(rnd()<.35&&h>22)B.push([x+R(-1,1),h+R(3,8),z,w*.6,d*.6]); }
const im=new T.InstancedMesh(box,bm,B.length), M=new T.Matrix4(), seeds=new Float32Array(B.length); B.forEach(([x,h,z,w,d],i)=>{M.makeScale(w,h,d).setPosition(x,0,z);im.setMatrixAt(i,M);seeds[i]=rnd()}); box.setAttribute("seed",new T.InstancedBufferAttribute(seeds,1)); im.frustumCulled=false; scene.add(im);
/* Round towers, a nod to the Doha skyline */
const round=(pts,x,z,seed)=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),40);const m=new T.ShaderMaterial({uniforms:{...U,sd0:{value:seed}},side:T.DoubleSide,vertexShader:`uniform float sd0;varying vec3 w,n;varying float sd;varying vec2 uv2;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=vec3(.6,0.,.8);sd=sd0;uv2=vec2(uv.x*48.,p.y);gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:frag});const o=new T.Mesh(g,m);o.position.set(x,0,z);scene.add(o)};
const bullet=[...Array(24)].map((_,i)=>{const t=i/23;return [7*(t<.72?1:Math.sqrt(Math.max(0,1-((t-.72)/.28)**2))),t*58]}), torn=[...Array(24)].map((_,i)=>{const t=i/23;return [5.2+9*(t-.5)**2*1.6+.6*t,t*52]});
round(bullet,30,-52,.3);round(torn,-31,-84,.82);round(bullet,-33,-205,.36);round(torn,34,-240,.77);
/* Wet street */
const st=new T.Mesh(new T.PlaneGeometry(400,900).rotateX(-Math.PI/2).translate(0,0,-300),new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:common+`varying vec3 w;void main(){vec3 c=vec3(.07,.02,.22);float g=exp(-abs(abs(w.x)-9.)*.35);c+=vec3(.8,.18,.75)*g*(.4+.35*h(vec2(floor(w.z*.3),floor(w.x))))*on;c+=vec3(.9,.8,1.)*step(abs(w.x),.12)*step(.5,fract(w.z*.12))*.5;float d=length(w-cameraPosition);c=mix(c,haze(.0),1.-exp(-d*.0085));gl_FragColor=vec4(c,1.);}`}));scene.add(st);
/* Neon signs */
const sign=(txt,col,x,y,z,hh)=>{const c=document.createElement("canvas"),n=txt.length;c.width=128;c.height=n*118+40;const g=c.getContext("2d");g.fillStyle="#12053c";g.fillRect(0,0,128,c.height);g.strokeStyle=col;g.lineWidth=8;g.strokeRect(8,8,112,c.height-16);g.fillStyle=col;g.shadowColor=col;g.shadowBlur=18;g.font="86px Dela,Impact,sans-serif";g.textAlign="center";g.textBaseline="middle";[...txt].forEach((l,i)=>g.fillText(l,64,80+i*118));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(hh*128/c.height,hh),new T.MeshBasicMaterial({map:t,side:T.DoubleSide,toneMapped:false}));m.position.set(x,y,z);scene.add(m);return m};
await document.fonts.load("86px Dela"); const signs=[sign("DOHA","#ff6fd0",9.3,15,-34,15),sign("OPEN","#73e6ff",-9.3,12,-58,12),sign("QATAR","#ffc46b",9.2,17,-92,17),sign("NIGHT","#b98bff",-9.2,18,-118,17),sign("HELLO","#ff6fd0",9.2,20,-150,17)];
/* Lights: star flares, floating dust and traffic */
const pts=(n,f,vs,fs)=>{const g=new T.BufferGeometry(),p=new Float32Array(n*3),a=new Float32Array(n*3);for(let i=0;i<n;i++)f(i,p,a);g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("a",new T.BufferAttribute(a,3));const m=new T.Points(g,new T.ShaderMaterial({uniforms:{...U,px},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute vec3 a;uniform float t,on,px;varying vec3 c;varying float k;`+vs,fragmentShader:`varying vec3 c;varying float k;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);${fs}}`}));m.frustumCulled=false;scene.add(m)}, px={value:1};
pts(small?34:64,(i,p,a)=>{const b=B[rnd()*B.length|0];p[i*3]=b[0]-Math.sign(b[0])*(b[3]/2+.4);p[i*3+1]=R(.2,.98)*b[1];p[i*3+2]=b[2]+b[4]/2+.4;a[i*3]=rnd();a[i*3+1]=R(.5,1);a[i*3+2]=rnd()},
 `void main(){c=a.x<.5?vec3(1.,.5,.9):a.x<.75?vec3(.6,.9,1.):vec3(1.,.8,.6);k=(.5+.5*sin(t*(.5+a.z)+a.z*30.))*on;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(190.,a.y*2600./-m.z)*px;gl_Position=projectionMatrix*m;}`,
 `float s=exp(-abs(q.x)*70.)*exp(-abs(q.y)*9.)+exp(-abs(q.y)*70.)*exp(-abs(q.x)*9.)+exp(-d*26.);gl_FragColor=vec4(c*s*k*smoothstep(.5,.3,d),1.);`);
pts(small?120:260,(i,p,a)=>{p[i*3]=R(-34,34);p[i*3+1]=R(0,110);p[i*3+2]=R(40,-330);a[i*3]=rnd();a[i*3+1]=R(.3,1);a[i*3+2]=rnd()},
 `void main(){vec3 p=position;p.y=mod(p.y+t*(.5+a.y),110.);p.x+=sin(t*.3+a.z*20.)*2.;c=a.x<.6?vec3(1.,.45,.85):vec3(.6,.6,1.);k=.16*a.y*on;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=min(46.,a.y*240./-m.z)*px;gl_Position=projectionMatrix*m;}`,
 `gl_FragColor=vec4(c*k*smoothstep(.5,.42,d),1.);`);
pts(small?50:110,(i,p,a)=>{const l=rnd()<.5?-1:1;p[i*3]=l*R(2.2,5.5);p[i*3+1]=.9;p[i*3+2]=R(-400,40);a[i*3]=l;a[i*3+1]=R(14,30);a[i*3+2]=rnd()},
 `void main(){vec3 p=position;p.z=mod(p.z+400.+t*a.y*-a.x,440.)-400.;c=a.x>0.?vec3(1.,.16,.35):vec3(1.,.93,.85);k=on;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=min(90.,420./-m.z)*px;gl_Position=projectionMatrix*m;}`,
 `gl_FragColor=vec4(c*k*(exp(-d*15.)*1.3)*smoothstep(.5,.3,d),1.);`);
/* Camera path: one stop per section */
const P=[[0,25,48, 5,37,-60],[0,10,0, 0,18,-60],[0,24,-80, 0,28,-160],[0,62,-146, 0,64,-260],[0,84,-196, 31,88,-300]], lerp=(a,b,t)=>a+(b-a)*t;
let p=night.p,mx=0,my=0,last=0,t0=performance.now();
const size=()=>{const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,small?1.5:1.6);r.setPixelRatio(d);px.value=d;r.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?72:58;cam.updateProjectionMatrix()};size();
let sw=innerWidth;addEventListener("resize",()=>{if(innerWidth!==sw||!small){sw=innerWidth;size();if(still)draw(0)}});
const draw=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;U.t.value=still?1:t;const q=still?1:1-Math.exp(-dt*3.4);p+=(night.p-p)*q;mx+=(night.mx-mx)*q;my+=(night.my-my)*q;
 const i=Math.min(3,Math.floor(p)),f=p-i,e=f*f*(3-2*f),a=P[i].map((v,k)=>lerp(v,P[i+1][k],e));const bob=still?0:Math.sin(t*.4)*.5;
 cam.position.set(a[0]+mx*5,a[1]+bob-my*2,a[2]);cam.lookAt(a[3]+mx*16,a[4]-my*9,a[5]);if(!still)cam.rotateZ(mx*-.03);sky.position.copy(cam.position);
 U.on.value=still?1:Math.min(1,(now-t0)/2200);U.dawn.value=Math.max(0,Math.min(1,(p-2.9)/1.1));signs.forEach((m,k)=>m.material.color.setScalar(still?1:.86+.14*Math.sin(t*2+k)-(Math.sin(t*.7+k*2.1)>.985?.5:0)));r.render(scene,cam)};
if(still){draw(0);addEventListener("scroll",()=>draw(0),{passive:true})}else r.setAnimationLoop(draw);
document.documentElement.dataset.city="on";
}catch(e){console.warn("City background unavailable",e)}
