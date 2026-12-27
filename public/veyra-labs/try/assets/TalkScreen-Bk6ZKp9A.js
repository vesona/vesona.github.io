import{i as e}from"./rolldown-runtime-DqrI3NbM.js";import{An as t,Sn as n,pt as r}from"./index-BuSzqs2-.js";import{_ as i}from"./Arrival-CWdnvtUE.js";import{Rr as a,Zi as o,ca as s,fr as c,lo as l,o as u}from"./kit-5Zn3yy9o.js";import{o as d,x as f}from"./rain-CjS-C8Wz.js";import{d as p}from"./Phone-DLy_VRrY.js";var m=.27,h=.14,g=.06,_=.204,v=.026;function y(e,t,n){let r=[Math.sin(n),Math.cos(n)],i=[Math.cos(n),-Math.sin(n)],a=[e[0]+r[0]*h,t,e[1]+r[1]*h],o=e=>[a[0]+i[0]*e*.09-r[0]*.02,t+v,a[2]+i[1]*e*.09-r[1]*.02],s=[e[0]-r[0]*m,e[1]-r[1]*m],c=Math.max(0,t-.77);return{person:s,chair:[s[0]+r[0]*g,s[1]+r[1]*g],raised:c,seat:.5+c,rest:.144,yaw:n,keyboard:a,hands:[o(-1),o(1)]}}function b(e,t,n){return f(1024,512,(r,i,a)=>{let o=u(e),s=i/t.wide,c=a/(t.high-t.low),l=e=>a-(e-t.low)*c;r.clearRect(0,0,i,a);for(let e=0;e<t.wide;){let i=Math.min(t.wide-e,t.block[0]+o()*(t.block[1]-t.block[0])),u=t.roofs[0]+o()*(t.roofs[1]-t.roofs[0]),d=e*s,f=l(u),p=i*s-6;r.fillStyle=t.wall[Math.floor(o()*t.wall.length)],r.fillRect(d,f,p,a-f),r.fillRect(d+p*.15,f-7,p*.22,7);for(let e=d+8;e<d+p-t.step*s*.6;e+=t.step*s)for(let i=f+10;i<a;i+=t.step*c*1.15){let a=o();r.fillStyle=n?a>1-t.lit?`#cfe4f4`:`#4a5d70`:a>1-t.lit?a>1-t.lit/4?`#8fd4f0`:`#ffd08a`:`#0d1320`,r.fillRect(e,i,t.step*s*.55,t.step*c*.7)}e+=i+(o()<.25?.6:0)}for(let e=0;e<3;e++)r.fillStyle=[`#ff5a4f`,`#62e0c0`,`#ff9ad0`][e],r.fillRect(o()*i,l(t.roofs[0]-.8-o()),e?46:8,8)}).texture}var x=`
  varying vec2 pane;
  varying vec3 eye;
  void main() {
    pane = position.xy;
    eye = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,S=`
  uniform sampler2D far, middle, near;
  uniform float time, day, flash;
  uniform vec2 size;
  varying vec2 pane;
  varying vec3 eye;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }

  vec3 through(vec3 behind, sampler2D map, vec3 ray, float depth, float wide, float low, float high, float haze, vec3 air) {
    vec2 at = pane + ray.xy * (depth / -ray.z);
    vec4 c = texture2D(map, vec2(at.x / wide + 0.5, clamp((at.y - low) / (high - low), 0.0, 0.999)));
    return mix(behind, mix(c.rgb, air, haze), c.a * step(at.y, high));
  }

  float rain(vec3 ray, float depth, float speed) {
    vec2 at = pane + ray.xy * (depth / -ray.z);
    at.x += at.y * 0.16;
    vec2 cell = vec2(at.x * 22.0, at.y * 1.7 + time * speed);
    cell.y += hash(vec2(floor(cell.x), 3.0)) * 7.0;
    float drop = hash(floor(cell));
    return step(0.86, drop) * smoothstep(0.5, 0.0, abs(fract(cell.x) - 0.5) * 3.0) * smoothstep(0.0, 0.5, fract(cell.y)) * smoothstep(1.0, 0.8, fract(cell.y));
  }

  void main() {
    vec3 ray = normalize(vec3(pane, 0.0) - eye);
    ray.z = min(ray.z, -0.05);
    float up = (ray.y / -ray.z);
    vec3 air = mix(vec3(0.045, 0.072, 0.135), vec3(0.62, 0.66, 0.72), day);
    vec3 colour = mix(air * 1.5, vec3(0.006, 0.012, 0.032), smoothstep(0.0, 0.55, up));
    colour = mix(colour, mix(vec3(0.95, 0.72, 0.52), vec3(0.24, 0.45, 0.78), smoothstep(0.0, 0.4, up)), day);
    colour += mix(vec3(0.02, 0.026, 0.045), vec3(0.14, 0.12, 0.11), day) * smoothstep(0.55, 1.0, sin(up * 17.0 + pane.x * 0.8 + ray.x * 4.0) * sin(ray.x * 6.0 - up * 5.0) + 0.6);
    colour += vec3(0.2, 0.26, 0.4) * flash * (0.4 + 0.6 * smoothstep(0.0, 0.3, up));
    colour = through(colour, far, ray, 40.0, 60.0, -9.0, 15.0, 0.55, air);
    colour = through(colour, middle, ray, 17.0, 30.0, -9.0, 6.0, 0.25, air);
    colour += vec3(0.16, 0.2, 0.3) * rain(ray, 9.0, 9.0) * 0.5 * (1.0 - day);
    colour = through(colour, near, ray, 7.0, 17.0, -8.0, 2.0, 0.04, air);
    colour += vec3(0.3, 0.36, 0.5) * rain(ray, 2.5, 6.0) * 0.45 * (1.0 - day);

    if (day > 0.5) {
      gl_FragColor = vec4(colour, 1.0);
      #include <colorspace_fragment>
      return;
    }

    // On the glass: still drops that bend the light a little, and here and there one running down.
    vec2 cell = pane * 26.0, id = floor(cell);
    vec2 off = fract(cell) - 0.5 - (vec2(hash(id), hash(id + 7.0)) - 0.5) * 0.6;
    float bead = step(0.82, hash(id + 3.0)) * smoothstep(0.16, 0.09, length(off * vec2(1.0, 0.8)));
    colour = mix(colour, colour * 0.6 + vec3(0.1, 0.13, 0.2) * smoothstep(0.1, -0.12, off.y), bead);
    float lane = floor(pane.x * 7.0);
    float head = size.y * 0.5 - mod(time * (0.12 + hash(vec2(lane, 1.0)) * 0.25) + hash(vec2(lane, 2.0)) * 5.0, size.y + 1.2);
    float x = (fract(pane.x * 7.0) - 0.5) / 7.0 + sin(pane.y * 23.0 + lane) * 0.004;
    float run = smoothstep(0.014, 0.006, length(vec2(x, (pane.y - head) * 0.7))) + smoothstep(0.004, 0.001, abs(x)) * step(head, pane.y) * smoothstep(0.45, 0.0, pane.y - head);
    colour += vec3(0.11, 0.14, 0.2) * run * step(0.45, hash(vec2(lane, 9.0)));

    gl_FragColor = vec4(colour, 1.0);
    #include <colorspace_fragment>
  }
`;function C(e,t,n=!1){let r=(e,t)=>n?t:e,i=new s({vertexShader:x,fragmentShader:S,uniforms:{far:{value:b(5,{wide:60,low:-9,high:15,roofs:[0,11],block:[2.5,6],wall:r([`#1a2338`,`#202a42`],[`#8c97ab`,`#a39c9c`]),lit:.12,step:.8},n)},middle:{value:b(9,{wide:30,low:-9,high:6,roofs:[-1,4.5],block:[2.5,5.5],wall:r([`#121a2a`,`#182134`,`#1c1f30`],[`#b0745a`,`#c9a27e`,`#8f6e66`]),lit:.2,step:.55},n)},near:{value:b(14,{wide:17,low:-8,high:2,roofs:[-2.4,.9],block:[3,5.5],wall:r([`#0c1119`,`#131722`,`#171419`],[`#7c4534`,`#a8673f`,`#5d5a52`]),lit:.24,step:.6},n)},day:{value:+!!n},time:{value:0},flash:{value:0},size:{value:new l(e,t)}}});for(let e of[`far`,`middle`,`near`])i.uniforms[e].value.wrapS=o;let u=new c(new a(e,t),i);return u.onBeforeRender=()=>{i.uniforms.time.value=performance.now()/1e3%1e3,i.uniforms.flash.value=n?0:d()},u}var w=e(t(),1),T=n();function E({name:e,note:t,text:n,hint:a,leave:o,children:s}){let c=w.useRef(null);return w.useEffect(()=>{p(n)},[n]),w.useEffect(()=>r(e=>{e.repeat||e.ctrlKey||e.metaKey||e.altKey||(/^[1-9]$/.test(e.key)?c.current?.querySelectorAll(`:scope > button`)[Number(e.key)-1]?.click():e.key===`Escape`&&o&&(e.stopImmediatePropagation(),o()))},!0)),T.jsxs(i,{label:`Talking with ${e}`,className:`talk night-hud appear`,scrollsItself:!0,children:[T.jsxs(`div`,{className:`flex flex-col gap-1 self-center`,children:[T.jsxs(`p`,{className:`text-sm`,children:[T.jsx(`b`,{className:`font-serif text-lg text-accent`,children:e}),` `,t&&T.jsx(`span`,{className:`text-muted`,children:t})]}),T.jsx(`p`,{role:`status`,className:`font-serif text-2xl leading-snug`,children:n}),a&&T.jsx(`p`,{className:`text-sm text-muted`,children:a})]}),T.jsxs(`div`,{className:`flex flex-col justify-center gap-2`,children:[T.jsx(`div`,{ref:c,className:`talk-replies`,children:s}),o&&T.jsxs(`button`,{type:`button`,onClick:o,className:`cursor-pointer self-start text-sm text-muted hover:text-accent`,children:[T.jsx(`kbd`,{children:`Esc`}),` Leave it there`]})]})]})}export{y as i,C as n,_ as r,E as t};