import{ga as e,ya as t}from"./index-Btk9X2Fs.js";import{t as n}from"./drive-JPZllmNB.js";import{Dt as r,Et as i,F as a,Ha as o,K as s,L as c,N as l,O as u,Pn as d,Pr as f,R as p,Ra as m,Rr as h,Vn as g,W as _,Wa as v,Wi as y,Wt as b,X as x,Xr as S,Zi as C,Zr as w,_a as T,aa as E,ca as D,cr as O,dr as k,en as A,eo as j,fr as M,ht as ee,lo as N,mn as P,mt as te,nn as F,oi as ne,or as re,pr as ie,qa as ae,ro as oe,to as se,uo as I,vo as ce,vr as le,wr as ue,xr as de,yt as et}from"./kit-5Zn3yy9o.js";import{n as tt,r as nt}from"./three.module-CyD-lsrr.js";import{f as rt}from"./rain-CjS-C8Wz.js";var it=10,at=40,ot=3,st=4;function ct(e){let t=[],n=-1/0,r=0,i=0;return{add(e,a,o){let s=o-n;n=o,s>0&&s<at&&(r=Math.min(it,r?r+(s-r)*.1:s)),i=s<at?Math.min(o+st,Math.max(o-ot,i+r)):o,t.push({at:i,x:e,y:a,paid:0})},frame(n){if(!t.length)return;let i=0,a=0;for(let e of t){let t=r?Math.max(e.paid,Math.min(1,(n-e.at)/r)):1;i+=e.x*(t-e.paid),a+=e.y*(t-e.paid),e.paid=t}t=t.filter(e=>e.paid<1),(i||a)&&e(i,a)},clear(){t=[]}}}var lt=e=>Math.abs(e.movementX)>=1e3||Math.abs(e.movementY)>=1e3;function ut(e,t){let n=e.getCoalescedEvents?.()??[];if(n.length>1&&Math.abs(n.reduce((e,t)=>e+t.movementX,0)-e.movementX)<=1&&Math.abs(n.reduce((e,t)=>e+t.movementY,0)-e.movementY)<=1)for(let e of n)t(e.movementX,e.movementY,e.timeStamp);else t(e.movementX,e.movementY,e.timeStamp)}var dt=e=>Math.max(-1,Math.min(1,e)),en=1.65,tn=5.5,nn=.1;function rn(e,t){let r=0;return{walk(i,a,o,s,c,l){let u=Number(o.has(`w`)||o.has(`arrowup`))-Number(o.has(`s`)||o.has(`arrowdown`)),d=Number(o.has(`d`))-Number(o.has(`a`)),f=dt(u+n.forward),p=dt(d+n.side),m=Math.min(1,Math.hypot(f,p));if(!m){r=0;return}r+=(Number(o.has(`shift`)||n.run)-r)*(1-Math.exp(-s*7));let h=t*c,g=(h+(Math.max(h,Math.min(tn,h*en))-h)*r)*m*s,_=g/Math.hypot(f,p),v=(-Math.sin(a)*f+Math.cos(a)*p)*_,y=(-Math.cos(a)*f-Math.sin(a)*p)*_,b=Math.max(1,Math.ceil(g/nn));for(let t=0;t<b;t++){let t={x:i.x,z:i.z};if(e.step(i,v/b,y/b),l?.(t)){i.x=t.x,i.z=t.z;return}}}}}function an(e){let t=e.attributes.position,n=e.index,r=[],i=new Map,a=[],o=e=>r[e]===e?e:r[e]=o(r[e]),s=new I;for(let e=0;e<t.count;e++){s.fromBufferAttribute(t,e);let n=Math.round(s.x*1e4),o=Math.round(s.y*1e4),c=Math.round(s.z*1e4),l=i.get(n);l||i.set(n,l=new Map);let u=l.get(o);u||l.set(o,u=new Map);let d=u.get(c);d===void 0&&(u.set(c,d=r.length),r.push(d)),a.push(d)}let c=n?n.count:t.count,u=e=>a[n?n.getX(e):e];for(let e=0;e+2<c;e+=3)for(let t of[u(e+1),u(e+2)])r[o(t)]=o(u(e));let d=new Map;for(let e=0;e<t.count;e++){let n=o(a[e]),r=d.get(n);r||d.set(n,r=new l),r.expandByPoint(s.fromBufferAttribute(t,e))}return[...d.values()]}function on(e,t=.01){let n=[],r=new k;e.updateMatrixWorld(!0),e.traverseVisible(e=>{let t=e;if(!t.isMesh)return;for(let e=t;e;e=e.parent)if(e.userData.travels)return;for(let e=t;e;e=e.parent)if(e.userData.door)return;for(let e=t;e;e=e.parent)if(e.userData.person)return;let i=an(t.geometry);if(t.isInstancedMesh){let t=e;for(let e=0;e<t.count;e++){t.getMatrixAt(e,r),r.premultiply(t.matrixWorld);for(let e of i)n.push(e.clone().applyMatrix4(r))}}else for(let e of i)n.push(e.applyMatrix4(t.matrixWorld))});for(let e=n.length-1;e>=0;e--)Math.max(...n[e].getSize(new I).toArray())<.005&&n.splice(e,1);let i=ln(e,n);n.push(new l(new I(-500,-1,-500),new I(500,0,500)));for(let e of n)e.expandByScalar(t/2);let a=n.map((e,t)=>t).sort((e,t)=>n[e].min.x-n[t].min.x),o=n.map((e,t)=>t),s=e=>o[e]===e?e:o[e]=s(o[e]);a.forEach((e,t)=>{for(let r=t+1;r<a.length&&n[a[r]].min.x<=n[e].max.x;r++)n[e].intersectsBox(n[a[r]])&&(o[s(a[r])]=s(e))});let c=new Map;n.forEach((e,t)=>{let n=s(t),r=c.get(n);r?(r.box.union(e),r.pieces++):c.set(n,{box:e.clone(),pieces:1})});let u=[...c.values()].sort((e,t)=>t.pieces-e.pieces).slice(1),d=e=>e.toArray().map(e=>+e.toFixed(2));return[...i,...u.map(e=>({at:d(e.box.getCenter(new I)),size:d(e.box.getSize(new I).subScalar(t)),pieces:e.pieces}))]}var sn=e=>e.toArray().map(e=>+e.toFixed(2)),cn=(e,t)=>({at:sn(e.getCenter(new I)),size:sn(e.getSize(new I)),pieces:1,why:t});function ln(e,t){let n=[],r=new I,i=t.filter(e=>(e.getSize(r),r.y<.08&&r.x*r.z>=.3&&e.max.y>.35&&e.max.y<1.3));for(let e of t){e.getSize(r);let t=r.x*r.z,a=i.filter(t=>Math.abs(e.min.y-t.max.y)<.012&&e.max.x>t.min.x+.01&&e.min.x<t.max.x-.01&&e.max.z>t.min.z+.01&&e.min.z<t.max.z-.01);if(!a.length||a.some(e=>(e.max.x-e.min.x)*(e.max.z-e.min.z)<=t))continue;let o=Math.min(...a.map(t=>Math.max(t.min.x-e.min.x,e.max.x-t.max.x,t.min.z-e.min.z,e.max.z-t.max.z)));o>.02&&n.push(cn(e,`hangs ${Math.round(o*100)} cm over an edge`))}for(let r of e.userData.doorways??[]){let e=r.along===`x`,i=new l(new I(r.x-(e?.3:1),.12,r.z-(e?1:.3)),new I(r.x+(e?.3:1),1.8,r.z+(e?1:.3)));for(let e of t)e.intersectsBox(i)&&n.push(cn(e,`stands in a doorway`));let a=e?r.x:r.z,o=new I(r.x,1.5,r.z),s=[-1,1].map(n=>{for(let i=0;i<3;i+=.01)if(o[e?`x`:`z`]=a+n*i,t.some(e=>e.containsPoint(o)))return i-r.width/2;return 3});(Math.abs(s[0]-s[1])>.02||Math.max(...s)>.05)&&n.push({at:[r.x,1.1,r.z],size:[r.width,2.2,.05],pieces:1,why:`door not centred in its opening: ${s.map(e=>Math.round(e*100)).join(` and `)} cm beside it`})}for(let r of e.userData.cables??[]){let e=new l(new I(...r.min),new I(...r.max)).expandByScalar(.012);for(let i of r.ends){let r=new l().setFromCenterAndSize(new I(...i),new I(.06,.06,.06));t.some(t=>t.max.y>.02&&t.intersectsBox(r)&&!e.containsBox(t))||n.push(cn(r,`a cable end that reaches nothing`))}}return n}var un=e=>[0,Math.sin(e/2),0,Math.cos(e/2)],dn=(e,t)=>[e[0]+t[0],e[1]+t[1],e[2]+t[2]],er=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]];function tr([e,t,n,r],[i,a,o,s]){return[r*i+e*s+t*o-n*a,r*a-e*o+t*s+n*i,r*o+e*a-t*i+n*s,r*s-e*i-t*a-n*o]}function L([e,t,n],[r,i,a,o]){let s=2*(i*n-a*t),c=2*(a*e-r*n),l=2*(r*t-i*e);return[e+o*s+i*l-a*c,t+o*c+a*s-r*l,n+o*l+r*c-i*s]}var nr=(e,t,n)=>({c:dn(L(e.c,n),t),h:e.h,q:tr(n,e.q)}),rr=new WeakMap;function ir(e){let t=rr.get(e);return t||rr.set(e,t=[L([1,0,0],e),L([0,1,0],e),L([0,0,1],e)]),t}function ar(e){let t=ir(e.q),n=[0,1,2].map(n=>Math.abs(t[0][n])*e.h[0]+Math.abs(t[1][n])*e.h[1]+Math.abs(t[2][n])*e.h[2]);return{min:er(e.c,n),max:dn(e.c,n)}}function or(e){let t=[1/0,1/0,1/0],n=[-1/0,-1/0,-1/0];for(let r of e){let e=ar(r);for(let r=0;r<3;r++)t[r]=Math.min(t[r],e.min[r]),n[r]=Math.max(n[r],e.max[r])}return{min:t,max:n}}var sr=(e,t,n=0)=>[0,1,2].every(r=>e.min[r]<=t.max[r]+n&&t.min[r]<=e.max[r]+n);function cr(e,t){let n=t.c[0]-e.c[0],r=t.c[1]-e.c[1],i=t.c[2]-e.c[2],a=Math.sqrt(e.h[0]*e.h[0]+e.h[1]*e.h[1]+e.h[2]*e.h[2])+Math.sqrt(t.h[0]*t.h[0]+t.h[1]*t.h[1]+t.h[2]*t.h[2]);if(n*n+r*r+i*i>a*a)return 0;let o=ir(e.q),s=ir(t.q),c=1/0;for(let a=0;a<15;a++){let l,u,d;if(a<6)[l,u,d]=a<3?o[a]:s[a-3];else{let e=o[(a-6)/3|0],t=s[(a-6)%3];l=e[1]*t[2]-e[2]*t[1],u=e[2]*t[0]-e[0]*t[2],d=e[0]*t[1]-e[1]*t[0]}if(l*l+u*u+d*d<1e-12)continue;let f=0;for(let n=0;n<3;n++){let r=o[n],i=s[n];f+=Math.abs(r[0]*l+r[1]*u+r[2]*d)*e.h[n]+Math.abs(i[0]*l+i[1]*u+i[2]*d)*t.h[n]}let p=f-Math.abs(n*l+r*u+i*d);if(p<=0)return p;let m=p/Math.hypot(l,u,d);c=Math.min(c,m)}return c}var lr=.004,ur={low:.4,high:1.5,area:.12},dr={low:.65,high:1.2,side:.45},ei=.45,ti=(e,t)=>{let n=new I,r=new w,i=new I;e.decompose(n,r,i);let a=new I(1,1,1);return t&&(t.getCenter(n).applyMatrix4(e),t.getSize(a)),{c:[n.x,n.y,n.z],h:[Math.abs(a.x*i.x)/2,Math.abs(a.y*i.y)/2,Math.abs(a.z*i.z)/2],q:[r.x,r.y,r.z,r.w]}};function ni(e){let t;for(let n=e;n;n=n.parent){if(n.userData.person||n.userData.held||n.userData.door||n.userData.cable)return!1;t??=n.userData.object}return t}var ri=e=>e.geometry.type===`PlaneGeometry`&&!Array.isArray(e.material)&&!!e.material.map&&!e.material.transparent;function ii(e){e.updateMatrixWorld(!0);let t=[],n=[],r=[],i=new k,a=(e,n)=>{if(![...e.c,...e.h,...e.q].every(Number.isFinite)||!(Math.max(...e.h)>0)||Math.min(...e.h)>3)return;let r=ar(e);t.push({part:e,owner:n,min:r.min,max:r.max})};e.traverseVisible(e=>{if(!(e instanceof M))return;let t=e.material;if(!Array.isArray(t)&&(!t.visible||t.transparent&&t.opacity<.05))return;let o=ni(e);if(o!==!1){if(ri(e)&&!e.userData.wall){let{width:t,height:r}=e.geometry.parameters;t>.02&&r>.02&&r<2&&n.push(e)}if(e.geometry.type!==`PlaneGeometry`){if(r.push(e),e instanceof P){let t=e.userData.owners;for(let n=0;n<e.count;n++)e.getMatrixAt(n,i),a(ti(i.premultiply(e.matrixWorld)),t?.[n]??o)}else for(let t of an(e.geometry))a(ti(e.matrixWorld,t),o)}}});let o=[],s=e=>e.map(e=>+e.toFixed(2)),c=(e,t,n=0)=>[0,1,2].every(r=>e.min[r]<t.max[r]+n&&t.min[r]<e.max[r]+n),l=new Map,u=[];for(let e of t){if(!e.owner){u.push(e);continue}let t=l.get(e.owner);t||l.set(e.owner,t={parts:[],min:[...e.min],max:[...e.max]}),t.parts.push(e);for(let n=0;n<3;n++)t.min[n]=Math.min(t.min[n],e.min[n]),t.max[n]=Math.max(t.max[n],e.max[n])}let d=u.filter(e=>e.max[1]>dr.low&&e.max[1]<dr.high&&e.max[0]-e.min[0]>=dr.side&&e.max[2]-e.min[2]>=dr.side&&e.max[1]-e.min[1]<.09),f=u.filter(e=>Math.max(...[0,1,2].map(t=>e.max[t]-e.min[t]))<=ei),p=f.filter(e=>e.max[1]-e.min[1]>=.012&&d.some(t=>t!==e&&Math.abs(e.min[1]-t.max[1])<.006&&(e.min[0]+e.max[0])/2>t.min[0]&&(e.min[0]+e.max[0])/2<t.max[0]&&(e.min[2]+e.max[2])/2>t.min[2]&&(e.min[2]+e.max[2])/2<t.max[2])),m=new Set;for(let e of p){if(m.has(e))continue;let t=[e];m.add(e);for(let e=0;e<t.length;e++)for(let n of f)!m.has(n)&&c(t[e],n,lr)&&!d.includes(n)&&(m.add(n),t.push(n));let n=`thing at ${e.part.c[0].toFixed(2)}, ${e.part.c[2].toFixed(2)}`;l.set(n,{parts:t,min:[0,1,2].map(e=>Math.min(...t.map(t=>t.min[e]))),max:[0,1,2].map(e=>Math.max(...t.map(t=>t.max[e])))})}for(let e=u.length-1;e>=0;e--)m.has(u[e])&&u.splice(e,1);let h=[...l],g=(e,t)=>{let n=0,r=[],i=``;for(let a of e)for(let e of t){if(!c(a,e,-.004))continue;let t=cr(a.part,e.part);t>n&&(n=t,r=a.part.c,i=`${e.max.map((t,n)=>(t-e.min[n]).toFixed(2)).join(` x `)} at ${s(e.part.c).join(` `)}`)}return{worst:n,where:r,into:i}};for(let e=0;e<h.length;e++){let[t,r]=h[e],i=t.startsWith(`fitted/`);for(let n=0;n<e;n++){let[e,i]=h[n];if(t.includes(`/`)&&e.split(`/`)[0]===t.split(`/`)[0]||!c(r,i,-.004))continue;let{worst:a,where:l}=g(r.parts,i.parts);a>lr&&o.push({kind:`through`,what:`${t} goes through ${e}`,depth:a,at:s(l)})}let a=u.filter(e=>c(r,e,-.004)&&e.max[1]>r.min[1]+lr+.002&&[...e.part.h].sort((e,t)=>e-t)[1]>.008&&Math.min(...e.part.h)>5e-4),l=g(r.parts,a);if(!i&&l.worst>.008&&o.push({kind:`furniture`,what:`${t} goes into the furniture (${l.into})`,depth:l.worst,at:s(l.where)}),!i&&r.min[1]>.012){let e=[...u,...h.filter(e=>e[0]!==t).flatMap(e=>e[1].parts)].filter(e=>c(r,e,.008));!e.length&&!n.length?o.push({kind:`floats`,what:`${t} floats`,depth:0,at:s(r.min)}):e.length||o.push({kind:`floats`,what:`${t} touches nothing`,depth:0,at:s(r.min)});let i=r.min[1],a=e.filter(e=>!e.owner&&Math.abs(e.max[1]-i)<.008&&(e.max[0]-e.min[0])*(e.max[2]-e.min[2])>ur.area);if(a.length){let e=Math.max(Math.min(...a.map(e=>e.min[0]))-r.min[0],r.max[0]-Math.max(...a.map(e=>e.max[0])),Math.min(...a.map(e=>e.min[2]))-r.min[2],r.max[2]-Math.max(...a.map(e=>e.max[2])));e>.015&&o.push({kind:`overhang`,what:`${t} hangs over an edge`,depth:e,at:s(r.min)})}}}let _=new y,v=new w,b=new I,x=new I;for(let e of n){let{width:t,height:i}=e.geometry.parameters;x.set(0,0,1).applyQuaternion(e.getWorldQuaternion(v));let a=new Map,c=0,l=0;for(let o=0;o<9;o++)for(let s=0;s<9;s++){b.set((o/8-.5)*t*.9,(s/8-.5)*i*.9,0).applyMatrix4(e.matrixWorld).addScaledVector(x,.25),_.set(b,x.clone().negate()),_.far=.249,c++;let u=ni(e),d=_.intersectObjects([...r,...n.filter(t=>t!==e)],!1).find(e=>e.object.material.transparent?!1:!u||ni(e.object)!==u);if(!d)continue;l++;let f=d.object.userData.owners,p=(d.instanceId===void 0?void 0:f?.[d.instanceId])||ni(d.object)||`a box of the room at ${d.point.toArray().map(e=>e.toFixed(2)).join(` `)}, ${(.249-d.distance).toFixed(3)} m proud,`;a.set(p,(a.get(p)??0)+1)}if(l<c/8)continue;let u=[...a].sort((e,t)=>t[1]-e[1])[0][0],d=e.getWorldPosition(new I);o.push({kind:`covers`,what:`${u} covers ${Math.round(l/c*100)}% of the writing (sheet ${t.toFixed(2)} x ${i.toFixed(2)}, facing ${x.toArray().map(e=>Math.round(e)).join(` `)})`,depth:0,at:s(d.toArray())})}return o}var ai=`RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );`,oi=tt.lights_fragment_begin,si=oi.indexOf(`#if ( NUM_POINT_LIGHTS > 0 )`),ci=oi.indexOf(`#if ( NUM_SPOT_LIGHTS > 0 )`),li=0,ui=e=>e.replace(ai,()=>(li++,`if ( directLight.visible ) ${ai}`));if(si>=0&&ci>si){let e=oi.indexOf(`#endif`,oi.indexOf(`#pragma unroll_loop_end`,ci));tt.lights_fragment_begin=oi.slice(0,si)+ui(oi.slice(si,ci))+ui(oi.slice(ci,e))+oi.slice(e)}function di(e,t,n,r){let i=r?new ce(1,1,{type:F}):null;e.setRenderTarget(i);let a=t.userData.later??[],o=Promise.all([t,...a].map(r=>e.compileAsync(r,n,t)));return e.setRenderTarget(null),o.catch(e=>console.error(e)).then(()=>{i?.dispose()})}function ea(e,t,n){let r=[],i=[],a=e=>e instanceof d||e.children.some(a);t.traverse(e=>{e.frustumCulled&&(e.frustumCulled=!1,r.push(e)),!e.visible&&!a(e)&&(e.visible=!0,i.push(e))}),e.shadowMap.needsUpdate=!0,n();for(let e of r)e.frustumCulled=!0;for(let e of i)e.visible=!1;e.shadowMap.needsUpdate=!0,n();let o=e.getContext();o.readPixels(0,0,1,1,o.RGBA,o.UNSIGNED_BYTE,new Uint8Array(4))}async function ta(e,t,n,r,i,a){let o=()=>di(e,t,n,a&&r.finish()!==`none`),s=e.domElement.parentElement,c=window.setInterval(()=>{let t=e.info.programs??[];s&&t.length&&(s.dataset.stage=`Preparing the picture… ${Math.round(100*t.filter(e=>e.isReady()).length/t.length)}%`)},100);if(await o().finally(()=>window.clearInterval(c)),await new Promise(requestAnimationFrame),!e.domElement.isConnected)return;if(s&&(s.dataset.stage=`Sending the room to the graphics card…`),await new Promise(requestAnimationFrame),!r.unmeasured())return ea(e,t,i);let l=e.getContext(),u=new Uint8Array(4),d=()=>l.readPixels(0,0,1,1,l.RGBA,l.UNSIGNED_BYTE,u);i(),d();let f=performance.now();for(let e=0;e<3;e++)i();d(),r.measured((performance.now()-f)/3),r.frame(0),await o(),ea(e,t,i)}function na(e,n){let r=``;return{outdated(){let i=`${e.width}x${e.height} ${e.clientWidth}x${e.clientHeight} ${JSON.stringify(t)} ${n()}`;return i!==r&&(r=i,!0)},moved:()=>{r=``}}}function ra(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new p;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=ia(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=ia(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function ia(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new c(o,n,r),l=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=l/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,l);l+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var R={surface:`metal`},z={surface:`satin`},B=724239,aa=1711392,oa=1184790,sa=2303530,ca=3948871,la=7323530;function ua(e,t,n,r=.11){e.box(0,0,0,.24,.012,.17,aa,R),e.box(0,.012,-.005,.17,.008,.12,sa,R),e.box(0,.018,-.035,.05,r+.08,.026,aa,R),e.box(0,r+.04,-.028,.09,.09,.02,sa,R),e.box(0,r,0,t+.03,n+.034,.028,oa,z),e.box(0,r+.004,.0142,.05,.007,.001,9080982,R),e.box(t/2-.02,r+.005,.0142,.008,.005,.001,la,{surface:`glow`,power:1.8}),e.box(0,r+n*.18,-.022,t*.56,n*.6,.022,sa,z);for(let i=0;i<5;i++)e.box(0,r+n*.56+i*.016,-.0335,t*.36,.006,.002,B);return{y:r+.015+n/2,z:.019}}function da(e,{w:t=.46,shell:n=sa,keys:r=ca,mouse:i=!0}={}){e.box(0,0,0,t,.018,.16,n,z);let a=(t-.03)/13;for(let n=0;n<4;n++){let i=-.056+n*.029,o=n===0?1:1+n*.35,s=(13-o*2)/Math.round(13-o*2),c=-t/2+.015;for(let n=0;n<Math.round(13-o*2)+2;n++){let l=n===0||c>t/2-.015-a*(o+.5)?o:s;if(e.box(c+l*a/2,.018,i,l*a-.006,.009,.023,r,{jitter:.16}),(c+=l*a)>t/2-.02)break}}for(let[n,i]of[[-.36,1.4],[-.25,1.2],[0,5.6],[.25,1.2],[.36,1.4]])e.box(n*t,.018,.06,i*a-.006,.009,.023,r,{jitter:.1});if(e.box(t/2-.03,.018,-.073,.02,.002,.006,la,{surface:`glow`,power:1.4}),!i)return;let o=e.at(t/2+.09,0,.012);o.box(0,0,0,.062,.02,.1,n,{...z,shape:`soft`}),o.box(0,.016,.008,.054,.014,.066,n,{...z,shape:`soft`}),o.box(0,.027,-.022,.002,.003,.036,B),o.box(0,.026,-.024,.01,.008,.02,9080982,R)}function eo(e,{open:t=!0,w:n=.34,d:r=.23,lid:i=.22,tilt:a=-.2,lidZ:o=-.139,shell:s=7172984}={}){e.box(0,.002,0,n,.014,r,s,R);for(let t of[-1,1])for(let i of[-1,1])e.box(t*(n/2-.03),0,i*(r/2-.025),.03,.002,.012,B);for(let[t,r,i]of[[-1,-.05,.018],[-1,-.02,.014],[-1,.008,.014],[1,-.04,.026],[1,0,.008]])e.box(t*(n/2+5e-4),.006,r,.002,.006,i,B);if(!t){e.box(0,.016,0,n,.012,r,s,R),e.box(0,.028,0,.04,.001,.03,0xc3c8cc,R);return}e.box(0,.016,-r*.11,n-.04,.001,r*.46,aa,z);let c=(n-.052)/12;for(let t=0;t<5;t++){let i=-r*.3+t*r*.092;for(let a=0;a<12;a++)t===4&&a>3&&a<8||e.box(-n/2+.026+(a+.5)*c,.0165,i,c-.005,.004,r*.074,ca,{jitter:.14})}e.box(0,.0165,-r*.3+4*r*.092,c*4-.005,.004,r*.074,ca),e.box(0,.016,r*.31,n*.31,.0012,r*.27,4212557,R),e.box(0,.016,r*.31,n*.29,.002,r*.25,9080982,R);for(let t of[-n*.3,n*.3])e.box(t,.012,-r/2-.004,.05,.012,.016,aa,R);e.box(0,.016,o,n,i,.01,s,{...R,tilt:a});let l=(e,t)=>[.016+i/2+e*Math.cos(a)-t*Math.sin(a),o+e*Math.sin(a)+t*Math.cos(a)],[u,d]=l(0,.0052);e.box(0,u-(i-.008)/2,d,n-.008,i-.008,.001,oa,{...z,tilt:a});let[f,p]=l(i/2-.009,.0062);e.box(0,f-.002,p,.006,.004,.001,2768725,{surface:`glow`,tilt:a})}function to(e,t=1842979){for(let t of[-.08,.08])for(let n of[-.19,.19])e.box(t,0,n,.03,.012,.03,B);e.box(0,.012,0,.22,.448,.48,t,z),e.box(0,.026,.243,.2,.42,.006,aa,z),e.box(0,.4,.247,.16,.03,.002,sa,R),e.box(0,.414,.249,.12,.004,.001,B);for(let t of[-.05,-.02])e.box(t,.358,.247,.02,.008,.002,3108784,R);e.box(.055,.352,.247,.022,.022,.004,9080982,{...R,shape:`soft`}),e.box(.022,.359,.247,.006,.006,.002,5748735,{surface:`glow`,power:2});for(let t=0;t<9;t++)e.box(0,.06+t*.026,.247,.15,.011,.002,B);for(let t=0;t<6;t++)e.box(.111,.1+t*.022,-.08,.002,.008,.19,B)}function no(e,t,n,r,i=7042172){e.box(0,0,0,t,n,r,i,z);let a=r/2;e.box(0,.015,a+.002,t-.02,n-.03,.004,sa,z);let o=(t-.1)/3;for(let r=0;r<3;r++){let i=-t/2+.025+o*(r+.5);e.box(i,.03,a+.006,o-.014,n*.45,.006,2830647,R);for(let t=0;t<4;t++)e.box(i,.075+t*.022,a+.0095,o-.04,.008,.002,B);e.box(i,.04,a+.012,o-.03,.014,.008,0xc27a2c,z),e.box(i+o/2-.022,.03+n*.45-.022,a+.01,.006,.006,.002,la,{surface:`glow`,power:.8})}e.box(t/2-.035,n*.58,a+.006,.02,.02,.006,9080982,{...R,shape:`soft`});for(let r=0;r<6;r++)e.box(-.04,n-.1+r*.012,a+.005,t*.55,.005,.002,B);for(let i of[-1,1])for(let a=0;a<7;a++)e.box(i*(t/2+.001),n*.25+a*.022,-r*.1,.002,.008,r*.45,B)}function ro(e,t,n,r,{shell:i=0xa9aba4,trim:a=3817284}={}){let o=r/2,s=n*.4;e.box(0,.008,0,t,n-.008,r,i,z);for(let n of[-1,1])for(let i of[-1,1])e.box(n*(t/2-.035),0,i*(r/2-.035),.04,.008,.04,B);e.box(0,.02,o+.004,t-.06,n*.22,.008,i,z),e.box(0,.02+n*.13,o+.01,t*.3,n*.05,.006,a,z),e.box(t*.38,.03,o+.0095,.012,n*.16,.002,0xe4e2d8),e.box(0,s-.012,o+.002,t*.7,n*.17,.004,B),e.box(0,s-.022,o+.085,t*.66,.01,.17,a,z);for(let n of[-1,1])e.box(n*t*.32,s-.016,o+.085,.012,.016,.17,a,z);e.box(0,s-.012,o+.085,t*.55,.012,.15,0xe4e2d8),e.box(.008,s,o+.09,t*.55,.002,.15,0xf4f1e8,{turn:.035}),e.box(t*.33,n-.06,o+.003,t*.24,.055,.006,oa,z);for(let r=0;r<3;r++)e.box(t*.33-.035+r*.024,n-.083,o+.007,.014,.01,.003,9080982,R);e.box(t*.33+.045,n-.083,o+.007,.012,.012,.003,3970140,z),e.box(0,n,-.01,t-.03,.01,r-.05,1777702,R),e.box(0,n+.01,-.02,t-.02,.035,r-.05,a,{...z,shape:`soft`}),e.box(0,n+.02,o-.045,t*.2,.012,.008,B);for(let i of[-1,1])e.box(i*t*.3,n,-r/2+.02,.05,.05,.02,sa,R);for(let i of[-1,1])for(let a=0;a<6;a++)e.box(i*(t/2+.001),n*.5+a*.018,-r*.12,.002,.007,r*.36,B)}function io(e,t,n,r,i){e.box(0,0,-.02,t-.04,.05,r-.06,B),e.box(0,.05,0,t,n-.08,r,i,z),e.box(0,n-.03,.006,t+.02,.03,r+.02,i,z);for(let a of[-1,1])e.box(a*t*.25,.07,r/2+.004,t/2-.02,n-.12,.008,i,z),e.box(a*.035,n*.55,r/2+.014,.012,n*.18,.012,0xaeb2b5,R)}function ao(e,t=2764339){e.box(0,0,0,.22,.042,.18,t,{...z,shape:`soft`}),e.box(.042,.038,-.045,.125,.018,.08,t,{...z,tilt:.35}),e.box(.042,.0485,-.045,.095,.01,.048,8370336,{surface:`glow`,power:.9,tilt:.35});for(let t=0;t<4;t++)for(let n=0;n<3;n++)e.box(.012+n*.032,.042,.012+t*.021,.022,.006,.014,0xc9ccc8,z);for(let t=0;t<3;t++)e.box(-.022,.042,.015+t*.026,.014,.004,.012,[3970140,9080982,0xb04a34][t],z);e.box(-.068,.058,-.002,.036,.022,.15,oa,{...z,shape:`soft`});for(let t of[-.075,.07])e.box(-.068,.042,t,.05,.022,.044,oa,{...z,shape:`soft`}),e.box(-.068,.06,t,.05,.024,.044,oa,{...z,shape:`soft`});for(let t=0;t<11;t++)e.box(-.11-Math.sin(t/10*Math.PI)*.028+t%2*.006,.004,.075-t*.012,.012,.008,.007,B);e.box(.05,.001,-.087,.022,.012,.022,B,{shape:`round`})}function oo(e,t){for(let t of[-.228,.228]){e.box(t,-.008,-.064,.036,.1,.006,9080982,R);for(let n of[.002,.074])e.box(t,n,-.058,.012,.012,.005,sa,{...R,shape:`soft`})}e.box(0,0,0,.42,.085,.128,0xd4d7d2,{...z,shape:`soft`}),e.box(0,.006,.065,.4,.073,.003,sa,z);for(let t=0;t<7;t++)e.box(-.11+t*.037,.0848,-.01,.014,.002,.08,7041912);return t.map((t,n)=>{let r=-.1575+n*.045;return e.box(r,.016,.067,.03,.028,.003,9080982,R),e.box(r,.019,.069,.022,.019,.002,B),e.box(r,.055,.068,.009,.007,.002,t?la:3752252,t?{surface:`glow`,power:1.8}:z),[r,.03,.07]})}var so=[];function co(e){let t=new Set,n=new Set,r=e=>{e instanceof m&&t.add(e)};r(e.environment),r(e.background),e.traverse(e=>{let{geometry:t,material:r}=e;t?.dispose();for(let e of[r].flat())e&&n.add(e);(e instanceof P||e instanceof u)&&e.dispose(),e instanceof T&&e.skeleton.dispose(),e instanceof d&&e.dispose()});for(let e of so)for(let t of Object.values(e))t instanceof re&&n.add(t);for(let e of n)Object.values(e).forEach(r),e instanceof D&&Object.values(e.uniforms).forEach(e=>r(e.value)),e.dispose();let i=nt;for(let e of[`LTC_FLOAT_1`,`LTC_FLOAT_2`,`LTC_HALF_1`,`LTC_HALF_2`])r(i[e]);t.forEach(e=>e.dispose()),e.clear()}var lo=new I;function V(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;lo.copy(t),lo[r]=0,lo.normalize();let l=.5*o/(o+s),u=1-lo.angleTo(e)/c;return Math.sign(lo[n])===1?u*l:s/(o+s)+l+l*(1-u)}var uo=class e extends a{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new I,c=new I,l=new I(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new I,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=V(m,c,`z`,`y`,i,n),f[a+1]=1-V(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-V(m,c,`z`,`y`,i,n),f[a+1]=1-V(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-V(m,c,`x`,`z`,i,e),f[a+1]=V(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-V(m,c,`x`,`z`,i,e),f[a+1]=1-V(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-V(m,c,`x`,`y`,i,e),f[a+1]=1-V(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=V(m,c,`x`,`y`,i,e),f[a+1]=1-V(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}},H=(e,t=.6,n=.2)=>new de({color:e,roughness:t,metalness:n,flatShading:!0}),es=(e,t)=>new de({color:e,roughness:.12,metalness:.1,transparent:!0,opacity:t,depthWrite:!1}),ts=e=>new ie({color:e}),U=function(e){return so.push(e),e}({dark:H(2764856),slate:H(4147799),steel:H(9148840,.4,.6),bright:H(0xc2ccd6,.3,.7),white:H(0xd0d7df),brown:H(6050633),tan:H(0x9b8d7a),wood:H(8020554),glass:es(0x98b6cc,.28),warmGlass:es(0xaca496,.22),blue:H(3960732),amber:H(0xc48a3a),green:H(4165478),brass:H(0xb89650,.4,.7),lampOk:ts(5169290),lampWarn:ts(0xefa53a),lampFail:ts(0xff5a48),lampOff:ts(3817800),graphite:H(5858931,.5,.35),frame:H(7042948,.45,.45),shade:H(3752524,.75,.15),rubber:H(4541783,.85,.05),cream:H(0xd8d0bd),gold:H(0xd2ae5a,.35,.75),tinted:es(6264258,.42),red:H(0xb4463e),orange:H(0xcc7038),yellow:H(0xd4a93f),pcb:H(3111512,.65,.1)}),ns=new a(1,1,1);function W(e,[t,n,r],i,a=0,o=0,s=0){let c=new M(ns,i);return c.scale.set(t,n,r),c.position.set(a,o,s),e.add(c),c}function G(e,t,n,r,i=0,a=0,o=0,s=0,c=0,l=8){let u=new M(new ee(t,t,n,l),r);return u.position.set(i,a,o),u.rotation.set(s,0,c),e.add(u),u}var rs=(e,t)=>new de({vertexColors:!0,roughness:e,metalness:t,flatShading:!0}),is=rs(.6,.18),as=rs(.42,.55),os=e=>e instanceof de&&!e.transparent&&!e.map;function K(e){let t=new Map;for(let n of e.children){if(!(n instanceof M)||n instanceof P||n.userData.keep)continue;let e=n.material,r=e===is||e===as||!os(e)?e:e.metalness>.3?as:is;t.set(r,[...t.get(r)??[],n])}for(let[n,r]of t){if(r.length<2)continue;let t=r.map(e=>{e.updateMatrix();let t=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone(),r=e.material;if((n===is||n===as)&&r!==n){let e=new Float32Array(t.attributes.position.count*3);for(let t=0;t<e.length;t+=3)r.color.toArray(e,t);t.setAttribute(`color`,new c(e,3))}return t.applyMatrix4(e.matrix)});e.add(new M(ra(t),n));for(let t of r)e.remove(t);for(let e of t)e.dispose()}return e}var q=(e,t=0,n=0,r=0)=>{let i=new A;return i.position.set(t,n,r),e.add(i),i};function ss(e,t,n,r,i,a,o){let s=new M(new h(t,n),new ie({map:r}));return s.position.set(i,a,o),e.add(s),s}function cs(e,t,n,r,i){let a=document.createElement(`canvas`);a.width=e,a.height=t;let o=a.getContext(`2d`);o.fillStyle=r,o.fillRect(0,0,e,t),o.fillStyle=i,o.textAlign=`center`,o.textBaseline=`middle`,o.font=`700 ${Math.floor(t/(n.length+1.2))}px "Source Sans 3 Variable", sans-serif`,n.forEach((r,i)=>o.fillText(r,e/2,t*(i+1)/(n.length+1),e-12));let s=new _(a);return s.colorSpace=E,s}var ls=new Map;function J(e,[t,n,r],i,a=0,o=0,s=0,c=.006){c=Math.min(c,Math.min(t,n,r)*.3);let l=[t,n,r,c].join(),u=ls.get(l);u||ls.set(l,u=new uo(t,n,r,1,c));let d=new M(u,i);return d.position.set(a,o,s),e.add(d),d}function Y(e,t,n,r,i=`z`,a=.005,o=U.bright){G(e,a,.003,o,t,n,r,i===`z`?Math.PI/2:0,i===`x`?Math.PI/2:0,6),W(e,i===`z`?[a*1.3,a*.3,.001]:i===`x`?[.001,a*.3,a*1.3]:[a*1.3,.001,a*.3],U.shade,t+(i===`x`?Math.sign(t||1)*.0018:0),n+(i===`y`?.0018:0),r+(i===`z`?.0018:0))}function X(e,t,n,r,i,a,o,s,c,l,u=`z`,d=U.shade){for(let f=0;f<i;f++)for(let p=0;p<a;p++){let m=(f-(i-1)/2)*o,h=(p-(a-1)/2)*s;u===`z`?W(e,[c,l,.0016],d,t+m,n+h,r):u===`x`?W(e,[.0016,l,c],d,t,n+h,r+m):W(e,[c,.0016,l],d,t+m,n,r+h)}}function us(e,t,n,r,i=1){let a=.016*i,o=.013*i,s=.0022*i;W(e,[a,o,.002],U.shade,t,n,r+.001);for(let i of[-1,1])W(e,[s,o+s*2,.005],U.bright,t+i*(a+s)/2,n,r+.0025),W(e,[a,s,.005],U.bright,t,n+i*(o+s)/2,r+.0025);W(e,[a*.45,o*.24,.001],U.rubber,t,n-o*.34,r+.0026),W(e,[a*.7,o*.16,.001],U.gold,t,n+o*.3,r+.0026)}function ds(e,t,n,r,i,a=1){return W(e,[.014*a,.011*a,.012*a],U.white,t,n,r+.008*a),J(e,[.015*a,.013*a,.018*a],i,t,n,r+.022*a,.003),W(e,[.006*a,.002*a,.018*a],i,t,n+.008*a,r+.014*a).rotation.x=-.18,[t,n,r+.03*a]}function ec(e,t,n,r=.004){let i=new s(t.map(e=>new I(...e)),!1,`centripetal`),a=new M(new ae(i,t.length*7,r,6),n);return a.userData.cable=!0,e.add(a),a}function tc(e,t,n,r,i=1){J(e,[.038*i,.03*i,.006],U.graphite,t,n,r+.003,.002),W(e,[.028*i,.02*i,.001],U.shade,t,n,r+.0062);for(let[a,o]of[[-.007,-.003],[.007,-.003],[0,.004]])W(e,[.003*i,.007*i,.002],U.gold,t+a*i,n+o*i,r+.007)}var nc=1024,rc=new Map,Z;function ic(e,t,n){if(!Z){let e=document.createElement(`canvas`);e.width=e.height=nc;let t=new _(e);t.colorSpace=E,t.anisotropy=4,Z={g:e.getContext(`2d`),material:new ie({map:t}),x:0,y:0,row:0}}if(Z.x+e>nc&&(Z.x=0,Z.y+=Z.row,Z.row=0),Z.y+t>nc)return;let{x:r,y:i}=Z;Z.g.drawImage(n,r,i,e,t),Z.material.map.needsUpdate=!0,Z.x+=e+2,Z.row=Math.max(Z.row,t+2);let a=new h(1,1),o=a.attributes.uv;for(let n=0;n<o.count;n++)o.setXY(n,(r+o.getX(n)*e)/nc,1-(i+(1-o.getY(n))*t)/nc);return a}function ac(e,t,n,r,i,a,o,s=`#e8ecf0`,c=`#2a3038`){let l=Math.max(24,Math.round(256*n/t)),u=[l,s,c,...r].join(`|`),d=rc.get(u);if(!d){let f=cs(256,l,r,s,c);if(!(d=ic(256,l,f.image)))return ss(e,t,n,f,i,a,o);rc.set(u,d),f.dispose()}let f=new M(d,Z.material);return f.scale.set(t,n,1),f.position.set(i,a,o),e.add(f),f}function oc(e,t,n,r,i,a,o,s,c=!1){let l=document.createElement(`canvas`);l.width=r,l.height=Math.round(r*n/t),i(l.getContext(`2d`),l.width,l.height);let u=new _(l);u.colorSpace=E,u.anisotropy=4;let d=ss(e,t,n,u,a,o,s);return c&&(d.material.transparent=!0,d.material.depthWrite=!1),d}function sc(e,t=.4){let n=0,r=0;return e(0),{set:e=>{r=O.clamp(e,0,1)},get:()=>r,tick(i){n!==r&&(n+=Math.sign(r-n)*Math.min(Math.abs(r-n),i/t),e(n*n*(3-2*n)))}}}function Q(e,t,n,r,i,a,o,s=.25,c){let l=r===`slide`||r===`press`?n.position[i]:n.rotation[i],u=1,d=r===`spin`?{set:e=>{u=e},get:()=>u,tick:e=>{n.rotation[i]+=e*o*u}}:sc(c??(e=>{let t=l+a+(o-a)*e;r===`slide`||r===`press`?n.position[i]=t:n.rotation[i]=t}),s),f={name:t,object:n,kind:r,axis:i,from:a,to:o,set:d.set,value:d.get,tick:d.tick};return n.name=t,n.userData.mover=f,e[t]=f}var cc=(e,t)=>{for(let n in e)e[n].tick(t)},lc=(e,t,...n)=>({group:e,movers:t,setOpen:e=>n.forEach(n=>t[n].set(e)),tick:e=>cc(t,e)});function uc(e,t,n,r,i,a=`door`){let o=q(e,t,0,n),s={};return i(o,s),K(o),K(e),Q(s,a,o,`hinge`,`y`,0,-r,.4),lc(e,s,a)}function dc(e,t,n,r,i,a,o,s){let c=new A,l=Math.ceil(a.length/i),u=(e-.08)/i,d=(t-.008)/l,f=.16,p=n/2,m=-n/2,h=e/2-.038;W(c,[e,t,n-f],r,0,t/2,-.08);for(let n of[.002,t-.002])W(c,[e,.004,f],r,0,n,p-f/2);for(let n of[-1,1])W(c,[.004,t,f],r,n*(e/2-.002),t/2,p-f/2);J(c,[.072,t-.008,f],r,h,t/2,p-f/2,.003);for(let n=1;n<i;n++)W(c,[.004,t-.008,f],r,-e/2+.004+n*u,t/2,p-f/2);for(let t=1;t<l;t++)W(c,[e-.08,.004,f],r,-.036,.004+t*d,p-f/2);a.forEach((t,n)=>{let r=-e/2+.004+(n%i+.5)*u,a=.004+(l-1-Math.floor(n/i)+.5)*d;W(c,[u-.012,d-.012,.003],U.shade,r,a,p-f+.0015),W(c,[u*.3,.008,.012],U.gold,r,a,p-f+.008)});for(let i of[-1,1]){W(c,[.012,.012,n-.04],U.bright,i*(e/2+.006),t/2),J(c,[.028,t,.005],o?r:U.frame,i*(e/2+.014),t/2,p-.004,.0015);for(let n of t>.1?[.02,t-.02]:[t/2])Y(c,i*(e/2+.018),n,p-5e-4,`z`,.0055,o?U.brass:U.bright)}W(c,[e-.02,.0012,.003],U.shade,0,t+6e-4,p-f-.02),X(c,0,t+6e-4,p-f-.07,16,4,(e-.08)/16,.016,.012,.007,`y`);for(let n of[-e/2+.03,e/2-.03])Y(c,n,t+.001,p-f-.02,`y`,.006);let g={},_=q(c,h-.008,t/2-(l>1?.03:0),p+.002);if(G(_,.0095,.005,U.shade,0,0,0,Math.PI/2,0,10),Q(g,`powerButton`,_,`press`,`z`,0,-.002,.08),l>1){X(c,h,.028,p+6e-4,7,2,.008,.008,.004,.004);for(let e of[-.018,0,.018])W(c,[.01,.004,.002],U.shade,h+e,.085,p+.001)}let v=q(c,0,0,m);v.rotation.y=Math.PI;let y=Math.min(.11,e*.22);for(let n of[0,1]){let r=-e/2+.012+y/2+n*(y+.008),i=t/2;J(v,[y,t-.012,.008],U.frame,r,i,.002,.002),tc(v,r+y*.22,i,.005,Math.min(1,t/.05)),X(v,r-y*.24,i,.0068,4,3,.01,(t-.02)/3,.006,(t-.03)/3),W(v,[y*.3,.004,.01],U.orange,r-y*.2,t-.006,.008)}for(let n=0;n<4;n++)us(v,e/2-.03-n*.026,t/2,0,.9);K(v),s?.(c);let b=W(c,[.01,.01,.004],U.lampOk,h+.014,t/2-(l>1?.03:0),p+.002);b.userData.keep=!0,K(c);let x=a.map((t,n)=>{let r=n%i,a=l-1-Math.floor(n/i),s=q(c,-e/2+.004+(r+.5)*u,.004+(a+.5)*d,p),f=d-.01,m=u-.01;J(s,[m,f,.012],o?U.cream:U.bright,0,0,.006,.002);for(let e of[-1,1])W(s,[.003,f-.008,.14],U.graphite,e*(m/2-.0045),0,-.07);J(s,[m-.014,f-.01,.128],U.graphite,0,0,-.072,.003),W(s,[m*.6,.001,.07],U.white,0,(f-.01)/2+5e-4,-.06),W(s,[m*.45,.001,.008],U.shade,-m*.05,(f-.01)/2+.0012,-.04),W(s,[m*.3,.006,.008],U.white,0,0,-.14);for(let e of[-.035,-.11])for(let t of[-1,1])Y(s,t*(m/2-.0025),0,e,`x`,.003,U.white);if(o){let e=q(s,0,-f*.18,.012);for(let t of[-1,1])W(e,[.006,.006,.02],U.shade,t*m*.22,0,.008);G(e,.004,m*.44+.006,U.shade,0,0,.018,0,Math.PI/2),K(e),Q(g,`latch${n+1}`,e,`hinge`,`x`,0,.9,.15),X(s,-m*.08,f*.2,.0125,6,2,m*.1,.008,m*.06,.004)}else{X(s,-m*.06,f*.14,.0125,7,2,m*.095,f*.24,m*.055,f*.13);let e=q(s,-m*.41,-f*.28,.013);J(e,[m*.62,f*.26,.006],U.graphite,m*.31,0,.002,.002),Q(g,`latch${n+1}`,e,`hinge`,`y`,0,-.9,.15),J(s,[m*.14,f*.3,.007],U.blue,m*.3,-f*.27,.015,.002)}K(s);let h=W(s,[.007,.007,.004],U.lampOk,m/2-.009,f/2-.007,.0135);return h.name=`light-drive${n+1}`,Q(g,`sled${n+1}`,s,`slide`,`z`,0,.15,.3),{sled:s,lamp:h}}),S=!0,C=0,w=()=>{b.material=S?U.lampOk:U.lampOff,x.forEach(({sled:e,lamp:t},n)=>{let r=a[n];e.visible=r!==`empty`,t.material=S?r===`ok`?U.lampOk:r===`busy`?Math.floor(C*8)%2?U.lampOff:U.lampWarn:Math.floor(C*4)%2?U.lampOff:U.lampFail:U.lampOff})};return w(),b.name=`light-power`,{group:c,movers:g,pullDrive:e=>g[`sled${e+1}`]?.set(1),insertDrive:e=>g[`sled${e+1}`]?.set(0),setDrive:(e,t)=>{x[e]&&(a[e]=t,w())},setPower:e=>{S=e,w()},tick(e){C+=e,cc(g,e),w()}}}var el=(e=`NODE-OLD04`,t=[`ok`,`busy`,`ok`,`failed`,`ok`,`ok`,`empty`,`ok`])=>dc(.48,.176,.58,U.brown,4,[...t],!0,t=>{for(let e of[-1,1]){for(let n of[.044,.132])W(t,[.012,.012,.034],U.brass,e*.258,n,.303);G(t,.008,.11,U.brass,e*.258,.088,.32)}J(t,[.066,.036,.004],U.shade,.204,.13,.292,.001),ss(t,.058,.028,cs(192,96,[e],`#20262d`,`#f0c06d`),.204,.13,.2945),ac(t,.052,.018,[`EST. 2009`],.204,.157,.2945,`#d8d0bd`)});function tl(e=`Old DB - do not unplug`){let t=new A,n=.66,r=1.98,i=.78;for(let e of[-1,1]){J(t,[.025,1.96,.75],U.brown,e*(n/2-.0125),1,-.015,.008),X(t,e*.331,1.66,-.02,10,6,.05,.03,.03,.01,`x`);for(let n of[.1,1,1.9])for(let r of[-.34,.31])Y(t,e*.331,n,r,`x`,.008,U.brass);for(let n of[-.33,.3])G(t,.028,.02,U.rubber,e*.27,.01,n)}for(let e of[.04,1.96])J(t,[n,.04,.75],U.brown,0,e,-.015,.008);W(t,[.61,1.9,.02],U.shade,0,r/2,-.38);let a=[.4,.85,1.3,1.65];for(let e of a)W(t,[.61,.012,.7000000000000001],U.steel,0,e-.003,-.02),W(t,[.61,.022,.012],U.steel,0,e-.008,i/2-.065);a.forEach((e,n)=>{let r=.42-n*.03,i=.09+n%2*.08,a=n%2?.05:-.04,o=e+i/2+.008;J(t,[r,i,.5],n%2?U.tan:U.frame,a,o,-.02,.01),J(t,[r-.012,i-.012,.01],n%2?U.cream:U.graphite,a,o,.23,.003),W(t,[r*.32,.007,.002],U.shade,a+r*.22,o+i*.18,.23600000000000002),W(t,[r*.32,.018,.003],U.shade,a+r*.22,o-i*.08,.23550000000000001),G(t,.009,.006,U.rubber,a+r*.4,o-i*.28,.23700000000000002,Math.PI/2,0,10),X(t,a-r*.18,o-i*.12,.23550000000000001,8,3,r*.035,.012,r*.02,.008),W(t,[.012,.012,.006],n===2?U.lampWarn:U.lampOk,-.12,e+.05,.238);for(let n of[-1,1])G(t,.012,.008,U.rubber,a+n*(r/2-.04),e+.004,.18)}),J(t,[.34,.05,.07],U.cream,.02,.085,.12,.012);for(let e=0;e<4;e++){let n=-.09+e*.075,r=a[e]+.05;W(t,[.034,.002,.034],U.shade,n,.111,.12),J(t,[.028,.028,.03],U.rubber,n,.126,.12,.006),ec(t,[[n,.14,.12],[.2+e*.018,.22+e*.05,.22-e*.02],[.275-e*.012,r-.14,.27],[.16,r-.012,.28],[.1-e*.03,r,.24]],e%2?U.blue:U.rubber,.007),ds(t,.1-e*.03,r,.232,e%2?U.blue:U.rubber,1.4)}return uc(t,-.33,i/2-.009,1.5,(t,i)=>{J(t,[n,r,.028],U.tan,n/2,r/2,.014,.008),J(t,[.5700000000000001,1.8599999999999999,.006],U.tan,n/2,r/2,.029),X(t,n/2,.55,.033,2,9,.21,.038,.18,.016),X(t,n/2,1.86,.033,2,2,.21,.034,.18,.014);for(let e of[.18,r/2,1.8])G(t,.012,.11,U.brass,.008,e,.034),W(t,[.03,.09,.004],U.brass,.03,e,.033);J(t,[.045,.16,.012],U.brass,.605,1.02,.036),G(t,.014,.05,U.brass,.605,1.03,.058,Math.PI/2);let a=q(t,.605,1.03,.078);J(a,[.022,.095,.02],U.brass,0,-.035,0),Q(i,`latch`,a,`turn`,`z`,0,-1.5),G(t,.008,.008,U.shade,.605,1.075,.044,Math.PI/2),ss(t,.3,.11,cs(384,140,[e],`#e5dcc5`,`#2a3038`),n/2,1.55,.0335);for(let e of[-1,1])W(t,[.055,.022,.001],U.cream,n/2+e*.135,1.6,.0345).rotation.z=-e*.7;for(let e of[.04,.62])for(let n of[.05,1.93])Y(t,e,n,.03,`z`,.008,U.brass)})}function nl(e=.78){let t=new A,n=.62,r=.36;J(t,[e,r,n],U.brown,0,r/2,0,.012),J(t,[e,.19999999999999996,n],U.brown,0,1.58,0,.012);for(let n of[-1,1])W(t,[.08,1.12,.616],U.brown,n*(e/2-.04),.9199999999999999);W(t,[e-.16,1.12,.03],U.shade,0,.9199999999999999,-.295);let i=e-.2;for(let n=0;n<6;n++){let r=.39+n*.18;W(t,[e-.16,.012,.22],U.steel,0,r,-.31+.14);for(let e=0,a=-i/2;a<=i/2;e++,a+=.085)if(W(t,[.004,.09,.2],U.frame,a+.0425,r+.05,-.18),(e*7+n*3)%6!=0){J(t,[.07,.11,.16],[U.blue,U.blue,U.amber,U.green][(e+n)%4],a,r+.062,-.18,.008),W(t,[.05,.034,.002],U.white,a,r+.082,-.099);for(let e=0;e<6;e++)W(t,[e%3?.002:.004,.016,.001],U.shade,a-.017+e*.007,r+.086,-.0975);W(t,[.04,.012,.008],U.shade,a,r+.03,-.098)}}for(let n of[.372,1.468])J(t,[e-.14,.024,.014],U.graphite,0,n,.306);for(let n of[-1,1])J(t,[.024,1.12,.014],U.graphite,n*(e/2-.08),.9199999999999999,.306);J(t,[.21,.12,.012],U.graphite,-e*.24,.23,.314),ss(t,.17,.055,cs(256,84,[`SLOTS 61/72`],`#20262d`,`#f0c06d`),-e*.24,.256,.3208);for(let n=0;n<4;n++)J(t,[.028,.018,.008],U.cream,-e*.24-.054+n*.036,.195,.321,.002);J(t,[.2,.09,.008],U.frame,e*.2,.23,.313),W(t,[.13,.016,.004],U.shade,e*.2,.232,.318),ac(t,.1,.022,[`MAIL SLOT`],e*.2,.2,.3175),X(t,0,.09,.311,Math.round(e*16),4,.052,.022,.036,.009);for(let n of[-e/2+.03,e/2-.03])for(let e of[.05,.32,1.52,1.64])Y(t,n,e,.311,`z`,.008,U.brass);ac(t,.24,.05,[`TL-2 ARCHIVE`],0,1.58,.311,`#e5dcc5`),W(t,[e-.16,1.12,.008],U.warmGlass,0,.9199999999999999,n/2-.02).userData.keep=!0;for(let n of[.39,1.45])W(t,[e-.18,.022,.022],U.bright,0,n,.01);K(t);let a=q(t,0,0,.04);G(a,.012,1.12,U.bright,0,.9199999999999999);for(let e of[.39999999999999997,1.44])J(a,[.06,.035,.045],U.graphite,0,e);K(a),a.userData.travels=!0;let o=q(a,0,.6,0);J(o,[.1,.08,.07],U.brass,0,0,0,.014);for(let e of[-.04,.04])J(o,[.012,.028,.12],U.bright,e,0,-.09,.003),W(o,[.016,.028,.012],U.rubber,e*.85,0,-.147);W(o,[.012,.012,.004],U.lampOk,0,.018,.037).userData.keep=!0,K(o);let s=0,c=0,l=new N(0,.6),u=new N(0,.6),d=e=>{s=e,l.set(a.position.x,o.position.y),u.set((e*.618%1-.5)*(i-.1),.44999999999999996+e%6*.18),c=0};return{group:t,moveToSlot:d,tick(e){(c+=e)>2.4&&d(s+1);let t=Math.min(1,c*1.8),n=t*t*(3-2*t);a.position.x=O.lerp(l.x,u.x,n),o.position.y=O.lerp(l.y,u.y,n)}}}function rl(){let e=new A;W(e,[.6,.004,.6],U.shade,0,.002),[U.blue,U.blue,U.amber,U.green,U.rubber].forEach((t,n)=>{let r=(n-2)*.085;ec(e,[[-.29,.018,r],[-.15,.018,r+Math.sin(n*2)*.03],[.02,.024,r-Math.cos(n)*.035],[.17,.018,r+.012],[.29,.018,r]],t,n===4?.017:.012)});for(let t of[-.27,.27])for(let n of[-.27,.27])J(e,[.07,.006,.07],U.steel,t,.007,n,.002),G(e,.014,.04,U.steel,t,.03,n),G(e,.024,.01,U.brass,t,.022,n,0,0,6),J(e,[.06,.006,.06],U.bright,t,.047,n,.002);K(e);let t=q(e);J(t,[.585,.03,.585],U.tan,0,.065,0,.007),W(t,[.592,.008,.592],U.rubber,0,.066),X(t,0,.0808,0,9,7,.046,.055,.028,.016,`y`);for(let e of[-.25,.25])for(let n of[-.25,.25])Y(t,e,.081,n,`y`,.012);K(t);let n={};return Q(n,`tile`,t,`slide`,`x`,0,.5,.4,e=>{t.position.set(e*.5,e*.05,0),t.rotation.z=-e*.12}),lc(e,n,`tile`)}function il(e=1.4,t=1.9){let n=new A;for(let r of[-1,1]){J(n,[.05,t,.05],U.graphite,r*e/2,t/2),J(n,[.11,.012,.11],U.frame,r*e/2,.006);for(let t of[-.035,.035])Y(n,r*e/2+t,.014,.035,`y`,.008)}J(n,[e,.05,.05],U.graphite,0,t);let r=e-.08;return uc(n,-e/2+.03,0,1.45,(e,n)=>{for(let n of[.08,t/2,t-.1])J(e,[r,.04,.035],U.graphite,r/2,n);for(let n of[.012,r-.012])J(e,[.024,t-.14,.03],U.graphite,n,t/2-.01);for(let n=.02;n<=r;n+=(r-.04)/16)G(e,.004,t-.18,U.steel,n,t/2-.01,0,0,0,5);for(let n=.2;n<t-.14;n+=.11)G(e,.004,r-.03,U.steel,r/2,n,.007,0,Math.PI/2,5);for(let n of[.3,t-.35])G(e,.018,.1,U.frame,-.012,n,0),W(e,[.06,.05,.008],U.frame,.03,n,.022);J(e,[.1,.05,.012],U.frame,r-.05,1,.024);let i=new M(new v(.022,.006,6,8,Math.PI),U.bright);i.position.set(r-.04,.985,.042),e.add(i);for(let t of[-.022,.022])G(e,.006,.02,U.bright,r-.04+t,.976,.042);let a=q(e,r-.04,.94,.042);J(a,[.07,.06,.03],U.brass,0,0,0,.008),G(a,.007,.004,U.shade,0,-.005,.017,Math.PI/2),K(a),Q(n,`padlock`,a,`slide`,`y`,0,-.014,.15),ac(e,.24,.08,[`AUTHORISED`,`STAFF ONLY`],r/2,t/2+.16,.02,`#d4a93f`,`#2a2416`)})}function al(){let e=new A;J(e,[1.5,.05,.72],U.wood,0,.78,0,.01);for(let t of[-.66,.66]){for(let n of[-.28,.28])J(e,[.055,.74,.055],U.graphite,t,.385,n),G(e,.028,.016,U.rubber,t,.008,n);W(e,[.035,.035,.52],U.graphite,t,.2,0)}W(e,[1.29,.03,.4],U.frame,0,.22,-.05),J(e,[.72,.006,.56],U.blue,.3,.808,.01,.002),ec(e,[[.64,.812,-.24],[.71,.815,-.33],[.72,.7,-.37],[.69,.45,-.32]],U.yellow,.004);for(let t of[-.54,-.36]){J(e,[.11,.028,.15],U.steel,t,.819,.12,.006),W(e,[.075,.001,.09],U.white,t,.8335,.13),W(e,[.055,.001,.012],U.blue,t-.006,.8343,.1),W(e,[.05,.01,.008],U.gold,t,.819,.042);for(let n of[-.045,.045])Y(e,t+n,.834,.06,`y`,.004)}for(let[t,n]of[U.amber,U.red,U.blue].entries()){let r=q(e,-.5+t*.05,.818,-.13);r.rotation.y=(t-1)*.16,G(r,.013,.07,n,0,0,.035,Math.PI/2,0,6),G(r,.009,.012,U.rubber,0,0,-.005,Math.PI/2,0,6),G(r,.004,.1,U.bright,0,0,-.06,Math.PI/2,0,6)}let t=q(e,.34,.811,0);W(t,[.46,.008,.44],U.frame);for(let e of[-1,1])W(t,[.008,.075,.44],U.frame,e*.226,.037),W(t,[.46,.075,.008],U.frame,0,.037,e*.216),W(t,[.012,.012,.4],U.bright,e*.236,.04);W(t,[.3,.004,.3],U.pcb,-.06,.008,-.04),W(t,[.08,.008,.08],U.bright,-.09,.014,-.05);for(let e=0;e<9;e++)W(t,[.072,.03,.003],U.steel,-.09,.033,-.082+e*.008);for(let e=0;e<4;e++)W(t,[.009,.006,.14],U.rubber,-.015+e*.022,.013,-.05),e!==2&&(W(t,[.004,.028,.13],U.pcb,-.015+e*.022,.028,-.05),W(t,[.005,.014,.1],U.shade,-.015+e*.022,.03,-.05));for(let e=0;e<4;e++){let n=-.165+e*.11;J(t,[.1,.066,.03],U.graphite,n,.038,.15,.004),G(t,.028,.004,U.shade,n,.038,.167,Math.PI/2,0,10);for(let e of[0,1,2])W(t,[.05,.007,.002],U.steel,n,.038,.169).rotation.z=e*Math.PI/3;G(t,.008,.005,U.bright,n,.038,.171,Math.PI/2)}J(t,[.1,.05,.17],U.steel,.16,.031,-.12,.004),ac(t,.07,.03,[`800 W`],.16,.057,-.12).rotation.x=-Math.PI/2,ec(t,[[.13,.045,-.04],[.11,.075,.01],[.09,.02,.05]],U.yellow,.007),ec(t,[[.1,.012,-.02],[.08,.05,.08],[.02,.014,.11]],U.red,.004);let n=q(e,.735,.227,.05);return n.rotation.z=.2,J(n,[.012,.46,.44],U.frame,0,0,0,.003),X(n,.0065,.08,0,8,5,.035,.03,.022,.01,`x`),K(n),K(t),{group:K(e)}}function ol(e=U.tan,t=`19.5°C`){let n=new A,r={};J(n,[.84,1.8,.56],e,0,.98,0,.016),J(n,[.82,.08,.54],U.graphite,0,.04);let i=new M(new v(.3,.032,6,24),U.frame);i.position.set(0,1.3,.29),n.add(i),G(n,.29,.012,U.shade,0,1.3,.276,Math.PI/2,0,24);for(let e=0;e<8;e++){let t=(e+.5)/8*Math.PI*2;Y(n,Math.cos(t)*.3,1.3+Math.sin(t)*.3,.323,`z`,.009)}J(n,[.72,.46,.012],U.frame,0,.36,.281),W(n,[.67,.42,.004],U.shade,0,.36,.287);for(let e=0;e<10;e++)W(n,[.66,.026,.006],U.steel,0,.17+e*.042,.296).rotation.x=-.6;J(n,[.46,.2,.014],U.graphite,0,.75,.283),ss(n,.22,.11,cs(256,128,[t],`#20262d`,`#9ad1ad`),-.08,.76,.2905);for(let e=0;e<3;e++){let t=q(n,.09+e%2*.06,.785-Math.floor(e/2)*.052,.294);J(t,[.04,.032,.012],e===0?U.cream:U.frame,0,0,0,.006),Q(r,`key${e+1}`,t,`press`,`z`,0,-.005,.08)}W(n,[.014,.014,.004],U.lampOk,.15,.733,.291),ac(n,.2,.034,[`ROOM UNIT`],0,1.74,.2815),W(n,[.76,.004,.002],U.shade,0,.895,.281);for(let e of[-.36,.36]){let t=q(n,e,.75,.283);G(t,.018,.008,U.bright,0,0,0,Math.PI/2,0,10),W(t,[.022,.005,.003],U.shade,0,0,.005),Q(r,e<0?`latch1`:`latch2`,t,`turn`,`z`,0,Math.PI/2,.2);for(let t of[.11,1.84])Y(n,e*1.08,t,.281,`z`,.008)}X(n,.421,1.4,0,8,10,.05,.045,.032,.014,`x`),X(n,-.421,1.4,0,8,10,.05,.045,.032,.014,`x`),K(n);let a=q(n,0,1.3,.3);G(a,.055,.03,U.frame,0,0,0,Math.PI/2,0,10),G(a,.025,.012,U.bright,0,0,.02,Math.PI/2,0,10);for(let e=0;e<7;e++){let t=e/7*Math.PI*2,n=q(a);n.rotation.z=t,W(n,[.085,.2,.006],U.steel,.012,.15).rotation.set(0,.45,-.18),n.updateMatrix();for(let e of[...n.children])e.updateMatrix(),e.applyMatrix4(n.matrix),a.add(e);a.remove(n)}K(a);for(let e of[.09,.16,.23]){let t=new M(new v(e,.004,4,24),U.graphite);t.position.set(0,1.3,.335),n.add(t)}for(let e=0;e<4;e++)W(n,[.58,.008,.008],U.graphite,0,1.3,.337).rotation.z=e*Math.PI/4;return G(n,.04,.01,U.bright,0,1.3,.341,Math.PI/2,0,10),Q(r,`fan`,a,`spin`,`z`,0,-4.5),{group:K(n),movers:r,tick:e=>cc(r,e)}}function sl(e,t,n,r,i,a=0){return t.group.userData.object??=`prop at ${n} ${i}`,t.group.position.set(n,r,i),t.group.rotation.y=a,e.add(t.group),t}function cl(e,t){let n=new A;for(let e of[-1,1])W(n,[.012,.125,.002],U.blue,e*.021,-.05).rotation.z=e*.34;return J(n,[.022,.018,.008],U.bright,0,-.106,0,.002),W(n,[.01,.022,.003],U.steel,0,-.118,.003),J(n,[.096,.142,.005],U.white,0,-.194,0,.002),W(n,[.03,.006,.006],U.shade,0,-.132),oc(n,.088,.122,256,(n,r,i)=>{n.fillStyle=`#eef1f5`,n.fillRect(0,0,r,i),n.fillStyle=`#3c6f9c`,n.fillRect(0,0,r,56),n.textAlign=`center`,n.textBaseline=`middle`,n.fillStyle=`#ffffff`,n.font=`700 32px sans-serif`,n.fillText(`ACCESS ID`,r/2,30),n.fillStyle=`#c3ccd6`,n.fillRect(r/2-50,70,100,118),n.fillStyle=`#6b7784`,n.beginPath(),n.arc(r/2,112,26,0,7),n.ellipse(r/2,188,42,40,0,Math.PI,0),n.fill(),n.fillStyle=`#2a3038`,n.font=`700 30px sans-serif`,n.fillText(e,r/2,222,r-16),n.font=`600 24px sans-serif`,n.fillText(t,r/2,256,r-16);for(let e=40,t=0;e<r-40;e+=7,t++)n.fillRect(e,i-62,t%3?2:5,40)},0,-.2,.0029),{group:K(n)}}function ll(){let e=new A;W(e,[.36,.44,.02],U.frame,0,0,.01);for(let t of[-1,1])W(e,[.012,.44,.08],U.frame,t*.174,0,.06),W(e,[.36,.012,.08],U.frame,0,t*.214,.06);W(e,[.29,.3,.004],U.pcb,0,.035,.024);for(let t of[-.13,.13])for(let n of[-.1,.17])Y(e,t,n,.028,`z`,.007);let t=[`12V +`,`GND`,`LOCK`,`REX`,`DOOR SENSE`];oc(e,.13,.25,256,(e,n,r)=>{e.fillStyle=`#eef3ee`,e.font=`700 40px sans-serif`,e.textAlign=`right`,e.textBaseline=`middle`,t.forEach((t,i)=>e.fillText(t,n-6,r*(i+.5)/5,n-10))},-.005,.035,.0265,!0);let n=[U.red,U.rubber,U.yellow,U.blue,U.green];for(let t=0;t<5;t++){let r=.135-t*.05;J(e,[.04,.032,.022],U.green,.095,r,.037,.003),Y(e,.095,r,.049,`z`,.008,U.brass),ec(e,[[.114,r,.038],[.14,r-.012,.045],[.135-t*.005,-.13,.042],[.05-t*.012,-.19,.05],[.05-t*.012,-.214,.05]],n[t],.0035)}J(e,[.055,.045,.028],U.blue,-.09,-.07,.04,.004),W(e,[.045,.045,.008],U.shade,-.085,.13,.03);for(let t=0;t<4;t++)G(e,.008,.02,U.graphite,-.105+t*.022,.07,.036,Math.PI/2);return W(e,[.01,.01,.004],U.lampOk,-.085,-.025,.028),J(e,[.11,.02,.04],U.graphite,.026,-.21,.05),ec(e,[[.026,-.21,.05],[.026,-.26,.045],[.03,-.31,.012]],U.rubber,.012),uc(e,-.18,.102,1.7,e=>{J(e,[.36,.44,.016],U.steel,.18,0,.008,.005),J(e,[.3,.38,.004],U.steel,.18,0,.017,.002);for(let t of[-.15,.15])G(e,.008,.07,U.frame,.002,t,.016);G(e,.014,.012,U.bright,.315,0,.022,Math.PI/2,0,10),W(e,[.003,.014,.002],U.shade,.315,0,.029),ac(e,.2,.06,[`DOOR 1`,`CONTROLLER`],.17,.13,.0195);for(let t of[.04,.32])for(let n of[-.18,.18])Y(e,t,n,.02,`z`,.006)},`lid`)}var ul=new Map,dl=e=>{let t=ul.get(e);return t||ul.set(e,t=new de({color:e,roughness:.6})),t},eu=(e,t)=>e.at.map((n,r)=>n+e.out[r]*t);function tu(e,t,n){let r=new A;r.position.set(...t.at),r.quaternion.setFromUnitVectors(new I(0,0,1),new I(...t.out)),W(r,[.022,.018,.006],U.rubber,0,0,-.002),ds(r,0,0,0,n),e.add(r)}function nu(e,t,n,r,i=[],a=.0032){let o=new A;return o.userData.cable=!0,e.add(o),tu(o,t,dl(r)),tu(o,n,dl(r)),ec(o,[eu(t,.028),eu(t,.065),...i,eu(n,.065),eu(n,.028)],dl(r),a),o}function ru(e){e.userData.cable=!0;let t=[];e.updateMatrixWorld(!0),e.traverse(e=>{e.isMesh&&t.push(e)});for(let n of t)e.attach(n);for(let t of[...e.children])t.isMesh||e.remove(t);return K(e)}function iu(e,t,n,r,i=[],a=.0045){let o=new A;o.userData.cable=!0,e.add(o),tu(o,t,dl(r)),tu(o,n,dl(r));let s=[eu(t,.028),eu(t,.05),...i,eu(n,.05),eu(n,.028)].map(e=>new I(...e)),c=new te,l=s[0];for(let e=1;e<s.length-1;e++){let t=s[e],n=Math.min(.03,t.distanceTo(l)/2,t.distanceTo(s[e+1])/2),r=t.clone().lerp(l,n/(t.distanceTo(l)||1)),i=t.clone().lerp(s[e+1],n/(t.distanceTo(s[e+1])||1));c.add(new g(l,r)),c.add(new S(r,t,i)),l=i}return c.add(new g(l,s[s.length-1])),o.add(new M(new ae(c,Math.ceil(c.getLength()/.02),a,5),dl(r))),o}var au=.0045,ou=1908772;function su(e,t,{screens:n,top:r,back:i,tower:[a,o],pc:s=!0}){let c=(e,n,r)=>t.point(e,n,r).toArray(),l=(e,n,r)=>t.point(e,n,r).sub(t.point(0,0,0)).toArray(),u=l(0,0,-1),d=o-.243;s&&to(t.at(a,0,o)),n.forEach(([t,n],o)=>{let s=a-.04+o*.04,l=i-o*.012;iu(e,{at:c(t,r+.09,n-.05),out:u},{at:c(s,.3,d),out:u},ou,[c(t,r+au,n-.115),c(t,r+au,l),c(t,au,l),c(s,au,l),c(s,.3,l)])});let f=a>0?-1:1,p=a+f*.42,m=i-.05;t.box(p,0,m,.26,.036,.055,0xd8dad6,{surface:`satin`}),t.box(p-f*.1,.036,m,.018,.004,.018,0xff5b3a,{surface:`glow`,power:1.6}),iu(e,{at:c(a+.06,.07,d),out:u},{at:c(p+f*-.13,.02,m),out:l(-f,0,0)},921361,[c(a+.06,au,d-.07),c(p-f*.19,au,m)],au)}function cu(e,t){let n=(e,n,r)=>t.point(e,n,r).toArray(),r=(e,n,r)=>t.point(e,n,r).sub(t.point(0,0,0)).toArray();t.box(.03,0,-.19,.17,.045,.14,2303530,{surface:`satin`,shape:`soft`}),t.box(.085,.02,-.262,.008,.008,.002,5748735,{surface:`glow`,power:2}),iu(e,{at:n(0,.09,-.05),out:r(0,0,-1)},{at:n(0,.022,-.12),out:r(0,0,1)},ou),t.box(.24,0,-.19,.04,.004,.04,921361,{surface:`satin`}),iu(e,{at:n(.115,.022,-.19),out:r(1,0,0)},{at:n(.24,.002,-.19),out:r(0,1,0)},ou)}var lu={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},uu=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},du=new f(-1,1,1,-1,0,1),ed=new class extends p{constructor(){super(),this.setAttribute(`position`,new b([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new b([0,2,0,0,2,0],2))}},td=class{constructor(e){this._mesh=new M(ed,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,du)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},nd=class extends uu{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof D?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=j.clone(e.uniforms),this.material=new D({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new td(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},rd=class extends uu{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state,a,o;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0),this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},id=class extends uu{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},ad=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new N);this._width=n.width,this._height=n.height,t=new ce(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:F}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new nd(lu),this.copyPass.material.blending=0,this.timer=new o}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}rd!==void 0&&(r instanceof rd?n=!0:r instanceof id&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new N);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,(e=this.renderTarget1.clone()).setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},od={name:`GTAOShader`,defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new N},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new k},cameraProjectionMatrixInverse:{value:new k},cameraWorldMatrix:{value:new k},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new I(-1,-1,-1)},sceneBoxMax:{value:new I(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif

		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).r;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).r;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}

		void main() {
			float depth = getDepth(vUv.xy);

			#ifdef USE_REVERSED_DEPTH_BUFFER
				if (depth <= 0.0) {
					discard;
					return;
				}
			#else
				if (depth >= 1.0) {
					discard;
					return;
				}
			#endif
			
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {

				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w);
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				#if PERSPECTIVE_CAMERA == 1
					vec3 viewDir = normalize(-viewPos.xyz);
				#else
					vec3 viewDir = vec3(0., 0., 1.);
				#endif
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));

				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));

				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},sd={name:`GTAODepthShader`,defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},cd={name:`GTAOBlendShader`,uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`};function ld(e=5){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=ud(t),r=n.length,i=new Uint8Array(r*4);for(let e=0;e<r;++e){let t=n[e],a=2*Math.PI*t/r,o=new I(Math.cos(a),Math.sin(a),0).normalize();i[e*4]=(o.x*.5+.5)*255,i[e*4+1]=(o.y*.5+.5)*255,i[e*4+2]=127,i[e*4+3]=255}let a=new et(i,t,t);return a.wrapS=C,a.wrapT=C,a.needsUpdate=!0,a}function ud(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=t*t,r=Array(n).fill(0),i=Math.floor(t/2),a=t-1;for(let e=1;e<=n;)i===-1&&a===t?(a=t-2,i=0):(a===t&&(a=0),i<0&&(i=t-1)),r[i*t+a]===0?(r[i*t+a]=e++,a++,i--):(a-=2,i++);return r}var dd={name:`PoissonDenoiseShader`,defines:{SAMPLES:16,SAMPLE_VECTORS:ef(16,2,1),NORMAL_VECTOR_TYPE:1},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new N},cameraProjectionMatrixInverse:{value:new k},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;

		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).r;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).r;
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);

			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;

			denoised += w * neighborColor;
			totalWeight += w;
		}

		void main() {
			float depth = getDepth(vUv.xy);
			vec3 viewNormal = getViewNormal(vUv);
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);

			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}

			if (totalWeight > 0.) {
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function ef(e,t,n){let r=tf(e,t,n),i=`vec3[SAMPLES](`;for(let t=0;t<e;t++){let n=r[t];i+=`vec3(${n.x}, ${n.y}, ${n.z})${t<e-1?`,`:`)`}`}return i}function tf(e,t,n){let r=[];for(let i=0;i<e;i++){let a=2*Math.PI*t*i/e,o=(i/(e-1))**n;r.push(new I(Math.cos(a),Math.sin(a),o))}return r}var nf=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,i,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,s=Math.floor(e+o),c=Math.floor(t+o),l=(3-Math.sqrt(3))/6,u=(s+c)*l,d=s-u,f=c-u,p=e-d,m=t-f,h,g;p>m?(h=1,g=0):(h=0,g=1);let _=p-h+l,v=m-g+l,y=p-1+2*l,b=m-1+2*l,x=s&255,S=c&255,C=this.perm[x+this.perm[S]]%12,w=this.perm[x+h+this.perm[S+g]]%12,T=this.perm[x+1+this.perm[S+1]]%12,E=.5-p*p-m*m;E<0?n=0:(E*=E,n=E*E*this._dot(this.grad3[C],p,m));let D=.5-_*_-v*v;D<0?r=0:(D*=D,r=D*D*this._dot(this.grad3[w],_,v));let O=.5-y*y-b*b;return O<0?i=0:(O*=O,i=O*O*this._dot(this.grad3[T],y,b)),70*(n+r+i)}noise3d(e,t,n){let r,i,a,o,s=(e+t+n)*(1/3),c=Math.floor(e+s),l=Math.floor(t+s),u=Math.floor(n+s),d=1/6,f=(c+l+u)*d,p=c-f,m=l-f,h=u-f,g=e-p,_=t-m,v=n-h,y,b,x,S,C,w;g>=_?_>=v?(y=1,x=b=0,C=S=1,w=0):g>=v?(y=1,x=b=0,S=1,C=0,w=1):(b=y=0,S=x=1,C=0,w=1):_<v?(b=y=0,x=1,S=0,w=C=1):g<v?(y=0,b=1,S=x=0,w=C=1):(y=0,b=1,x=0,C=S=1,w=0);let T=g-y+d,E=_-b+d,D=v-x+d,O=g-S+2*d,k=_-C+2*d,A=v-w+2*d,j=g-1+3*d,M=_-1+3*d,ee=v-1+3*d,N=c&255,P=l&255,te=u&255,F=this.perm[N+this.perm[P+this.perm[te]]]%12,ne=this.perm[N+y+this.perm[P+b+this.perm[te+x]]]%12,re=this.perm[N+S+this.perm[P+C+this.perm[te+w]]]%12,ie=this.perm[N+1+this.perm[P+1+this.perm[te+1]]]%12,ae=.6-g*g-_*_-v*v;ae<0?r=0:(ae*=ae,r=ae*ae*this._dot3(this.grad3[F],g,_,v));let oe=.6-T*T-E*E-D*D;oe<0?i=0:(oe*=oe,i=oe*oe*this._dot3(this.grad3[ne],T,E,D));let se=.6-O*O-k*k-A*A;se<0?a=0:(se*=se,a=se*se*this._dot3(this.grad3[re],O,k,A));let I=.6-j*j-M*M-ee*ee;return I<0?o=0:(I*=I,o=I*I*this._dot3(this.grad3[ie],j,M,ee)),32*(r+i+a+o)}noise4d(e,t,n,r){let i=this.grad4,a=this.simplex,o=this.perm,s=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,l,u,d,f,p,m=(e+t+n+r)*s,h=Math.floor(e+m),g=Math.floor(t+m),_=Math.floor(n+m),v=Math.floor(r+m),y=(h+g+_+v)*c,b=h-y,x=g-y,S=_-y,C=v-y,w=e-b,T=t-x,E=n-S,D=r-C,O=w>T?32:0,k=w>E?16:0,A=T>E?8:0,j=w>D?4:0,M=T>D?2:0,ee=+(E>D),N=O+k+A+j+M+ee,P=+(a[N][0]>=3),te=+(a[N][1]>=3),F=+(a[N][2]>=3),ne=+(a[N][3]>=3),re=+(a[N][0]>=2),ie=+(a[N][1]>=2),ae=+(a[N][2]>=2),oe=+(a[N][3]>=2),se=+(a[N][0]>=1),I=+(a[N][1]>=1),ce=+(a[N][2]>=1),le=+(a[N][3]>=1),ue=w-P+c,de=T-te+c,et=E-F+c,tt=D-ne+c,nt=w-re+2*c,rt=T-ie+2*c,it=E-ae+2*c,at=D-oe+2*c,ot=w-se+3*c,st=T-I+3*c,ct=E-ce+3*c,lt=D-le+3*c,ut=w-1+4*c,dt=T-1+4*c,en=E-1+4*c,tn=D-1+4*c,nn=h&255,rn=g&255,an=_&255,on=v&255,sn=o[nn+o[rn+o[an+o[on]]]]%32,cn=o[nn+P+o[rn+te+o[an+F+o[on+ne]]]]%32,ln=o[nn+re+o[rn+ie+o[an+ae+o[on+oe]]]]%32,un=o[nn+se+o[rn+I+o[an+ce+o[on+le]]]]%32,dn=o[nn+1+o[rn+1+o[an+1+o[on+1]]]]%32,er=.6-w*w-T*T-E*E-D*D;er<0?l=0:(er*=er,l=er*er*this._dot4(i[sn],w,T,E,D));let tr=.6-ue*ue-de*de-et*et-tt*tt;tr<0?u=0:(tr*=tr,u=tr*tr*this._dot4(i[cn],ue,de,et,tt));let L=.6-nt*nt-rt*rt-it*it-at*at;L<0?d=0:(L*=L,d=L*L*this._dot4(i[ln],nt,rt,it,at));let nr=.6-ot*ot-st*st-ct*ct-lt*lt;nr<0?f=0:(nr*=nr,f=nr*nr*this._dot4(i[un],ot,st,ct,lt));let rr=.6-ut*ut-dt*dt-en*en-tn*tn;return rr<0?p=0:(rr*=rr,p=rr*rr*this._dot4(i[dn],ut,dt,en,tn)),27*(l+u+d+f+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,i){return e[0]*t+e[1]*n+e[2]*r+e[3]*i}},rf=class e extends uu{constructor(e,t,n=512,r=512,i,a,o){super(),this.width=n,this.height=r,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=ld(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new ce(this.width,this.height,{type:F,depthBuffer:!1}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new D({defines:Object.assign({},od.defines),uniforms:j.clone(od.uniforms),vertexShader:od.vertexShader,fragmentShader:od.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new le,this.normalMaterial.blending=0,this.pdMaterial=new D({defines:Object.assign({},dd.defines),uniforms:j.clone(dd.uniforms),vertexShader:dd.vertexShader,fragmentShader:dd.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new D({defines:Object.assign({},sd.defines),uniforms:j.clone(sd.uniforms),vertexShader:sd.vertexShader,fragmentShader:sd.fragmentShader,blending:0}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new D({uniforms:j.clone(lu.uniforms),vertexShader:lu.vertexShader,fragmentShader:lu.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this.blendMaterial=new D({uniforms:j.clone(cd.uniforms),vertexShader:cd.vertexShader,fragmentShader:cd.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this._fsQuad=new td(null),this._originalClearColor=new x,this.setGBuffer(i?i.depthTexture:void 0,i?i.normalTexture:void 0),a!==void 0&&this.updateGtaoMaterial(a),o!==void 0&&this.updatePdMaterial(o)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget&&this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget&&this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){if(e!==void 0)this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1;else{if(this.normalRenderTarget===void 0){let e=new r;e.format=i,e.type=oe,this.normalRenderTarget=new ce(this.width,this.height,{minFilter:ue,magFilter:ue,type:F,depthTexture:e})}this.depthTexture=this.normalRenderTarget.depthTexture,this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0}let n=+!!this.normalTexture;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.needsUpdate=!0,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.needsUpdate=!0,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=ef(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(t,n,r){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(t,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(t,this.gtaoMaterial,this.gtaoRenderTarget,0xffffff,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(t,this.pdMaterial,this.pdRenderTarget,0xffffff,1),this.output){case e.OUTPUT.Off:break;case e.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(t,this.depthRenderMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalTexture||null,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(t,this.blendMaterial,this.renderToScreen?null:n);break;default:console.warn(`THREE.GTAOPass: Unknown output type.`)}}_renderPass(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_renderOverride(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new nf,n=e*e*4,r=new Uint8Array(n);for(let n=0;n<e;n++)for(let i=0;i<e;i++){let a=n,o=i;r[(n*e+i)*4]=(t.noise(a,o)*.5+.5)*255,r[(n*e+i)*4+1]=(t.noise(a+e,o)*.5+.5)*255,r[(n*e+i)*4+2]=(t.noise(a,o+e)*.5+.5)*255,r[(n*e+i)*4+3]=(t.noise(a+e,o+e)*.5+.5)*255}let i=new et(r,e,e,ne,se);return i.wrapS=C,i.wrapT=C,i.needsUpdate=!0,i}};rf.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var af=class extends uu{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new x}render(e,t,n){let r=e.autoClear,i,a;e.autoClear=!1,this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},of={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new x(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},sf=class e extends uu{constructor(e,t=1,n,r){super(),this.strength=t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new N(256,256):new N(e.x,e.y),this.clearColor=new x(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new ce(i,a,{type:F,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new ce(i,a,{type:F,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new ce(i,a,{type:F,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),i=Math.round(i/2),a=Math.round(a/2)}let o=of;this.highPassUniforms=j.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new D({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let s=[6,10,14,18,22];i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(s[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new N(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new I(1,1,1),new I(1,1,1),new I(1,1,1),new I(1,1,1),new I(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=j.clone(lu.uniforms),this.blendMaterial=new D({uniforms:this.copyUniforms,vertexShader:lu.vertexShader,fragmentShader:lu.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new x,this._oldClearAlpha=1,this._basic=new ie,this._fsQuad=new td(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new N(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new D({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new N(.5,.5)},direction:{value:new N(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new D({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};sf.BlurDirectionX=new N(1,0),sf.BlurDirectionY=new N(0,1);function cf(n,r,i){let a=r.domElement,o=document.createElement(`div`);o.setAttribute(`aria-hidden`,`true`),o.style.cssText=`white-space:pre;font:11px/1.35 ui-monospace,monospace;color:#e8ecf2;background:rgb(0 0 0 / 0.6);padding:3px 6px;border-radius:3px`,o.hidden=!0;let s=document.createElement(`div`);s.style.cssText=`position:absolute;left:4px;bottom:58px;display:flex;align-items:flex-end;gap:4px;pointer-events:none`,s.append(o),n.append(s);let c=n=>{n.ctrlKey||n.altKey||n.metaKey||(n.key,n.key===`F3`&&(n.preventDefault(),n.repeat||e({nightFps:!t.nightFps})))};window.addEventListener(`keydown`,c);let l=0,u=0,d=0,f=1/0,p=0,m=()=>{d=p=0,f=1/0};return{rest:()=>{l=-1/0},frame:(e,n)=>{o.hidden=!t.nightFps;let r=e-l;l=e,!t.nightFps||r>1e3?(u=e,m()):(d++,f=Math.min(f,r),p=Math.max(p,r),e-u<1e3||(o.textContent=`${Math.round(1e3*d/(e-u))} fps
slowest ${p.toFixed(1)} ms
jitter ${(p-f).toFixed(1)} ms
${i()} · ${a.width}×${a.height}`,u=e,m()))},dispose:()=>{window.removeEventListener(`keydown`,c),s.remove()}}}var $=.1,lf=.24,uf=.3,df=1.7,ep=1.62;function tp(e,t=rt){let n=Math.ceil((t.east+t.x)/$),r=Math.ceil((t.front-t.back)/$),i=new Uint8Array(n*r),a=new l,o=new k,s=new l(new I(-.5,-.5,-.5),new I(.5,.5,.5));e.updateMatrixWorld(!0),e.traverse(e=>{if(e instanceof P&&e.geometry.type===`BoxGeometry`&&!e.userData.gate)for(let c=0;c<e.count;c++){if(e.getMatrixAt(c,o),a.copy(s).applyMatrix4(o.premultiply(e.matrixWorld)),a.max.y<uf||a.min.y>df)continue;let l=o.elements;if([Math.hypot(l[0],l[1],l[2]),Math.hypot(l[4],l[5],l[6]),Math.hypot(l[8],l[9],l[10])].sort((e,t)=>e-t)[1]<.04)continue;let u=Math.hypot(l[0],l[2]),d=Math.hypot(l[8],l[10]),f=Math.abs(l[1])<1e-4&&Math.abs(l[9])<1e-4&&u>0&&d>0,p=Math.max(0,Math.floor((a.min.x-lf+t.x)/$)),m=Math.min(n-1,Math.floor((a.max.x+lf+t.x)/$)),h=Math.max(0,Math.floor((a.min.z-lf-t.back)/$)),g=Math.min(r-1,Math.floor((a.max.z+lf-t.back)/$));for(let e=p;e<=m;e++)for(let r=h;r<=g;r++){if(f){let n=-t.x+(e+.5)*$-l[12],i=t.back+(r+.5)*$-l[14];if(Math.abs(n*l[0]+i*l[2])/u>u/2+lf||Math.abs(n*l[8]+i*l[10])/d>d/2+lf)continue}i[e+r*n]=1}}});let c=(e,i)=>{let a=Math.floor((e+t.x)/$),o=Math.floor((i-t.back)/$);return a<0||o<0||a>=n||o>=r?-1:a+o*n},u=(e,t)=>{let n=c(e,t);return n>=0&&!i[n]},d=e=>[-t.x+(e%n+.5)*$,t.back+(Math.floor(e/n)+.5)*$],f=(e,t)=>{let a=new Uint8Array(n*r),o=[c(e,t)];a[o[0]]=1;for(let e=0;e<o.length;e++){let t=o[e];for(let e of[t-1,t+1,t-n,t+n])e<0||e>=n*r||a[e]||i[e]||(a[e]=1,o.push(e))}return o},p;return{free:u,nearest:(e,t,n)=>{for(let e=.1;!u(...n)&&e<3;e+=.1){let t=[[e,0],[-e,0],[0,e],[0,-e]].find(([e,t])=>u(n[0]+e,n[1]+t));t&&(n=[n[0]+t[0],n[1]+t[1]])}p??=f(...n);let r=n,i=1/0;for(let n of p){let[a,o]=d(n),s=(a-e)**2+(o-t)**2;s<i&&(i=s,r=[a,o])}return r},step:(e,n,r)=>{let i=Math.max(1,Math.ceil(Math.hypot(n,r)/($/2)));for(let t=0;t<i;t++){let t=!u(e.x,e.z);(t||u(e.x+n/i,e.z))&&(e.x+=n/i),(t||u(e.x,e.z+r/i))&&(e.z+=r/i)}e.x=O.clamp(e.x,-t.x+.2,t.east-.2),e.z=O.clamp(e.z,t.back+.2,t.front-.2)}}}export{ra as $,G as A,tc as B,nl as C,J as D,Q as E,U as F,da as G,uo as H,ds as I,ao as J,eo as K,us as L,ss as M,K as N,W as O,ac as P,to as Q,Y as R,sl as S,el as T,co as U,cs as V,io as W,no as X,ro as Y,oo as Z,ll as _,ct as _t,af as a,ar as at,rl as b,nd as c,tr as ct,cu as d,er as dt,na as et,su as f,or as ft,cl as g,rn as gt,iu as h,an as ht,sf as i,dn as it,oc as j,ec as k,td as l,sr as lt,nu as m,on as mt,tp as n,di as nt,rf as o,cr as ot,ru as p,un as pt,ua as q,cf as r,ii as rt,ad as s,nr as st,ep as t,ta as tt,uu as u,L as ut,il as v,ut as vt,al as w,tl as x,ol as y,lt as yt,X as z};