// Paint only the visible part of a kilometre square at street scale. Both maps
// use the same terrain vertices, source polygons, layer masks and world origin.
export function windowFor(d,x,y,span) {
  if(!d||d.spacing!==2||span>475)return null;
  const side=span<=79?128:span<=176?256:span<=340?512:768;
  const snap=side/8;
  const xc=Math.round(x/snap)*snap,yc=Math.round(y/snap)*snap;
  const west=Math.max(d.e,xc-side/2),south=Math.max(d.n,yc-side/2);
  const east=Math.min(d.e+1000,xc+side/2),north=Math.min(d.n+1000,yc+side/2);
  const density=side===768?3:2048/side;
  if(east===west||north===south||east<west||north<south)return null;
  return {west,south,east,north,density,id:[west,south,east,north,density].join('_')};
}
export function setup(T,m) {
  const close={value:m.map},bounds={value:new T.Vector4(2,2,1,1)};
  m.userData.focus={close,bounds,view:null};
  m.onBeforeCompile=shader=>{
    const base=T.ShaderChunk.map_fragment;
    const field=base.replace('vec4 sampledDiffuseColor = texture2D( map, vMapUv );',
      'vec4 sampledDiffuseColor = texture2D( map, vMapUv );\n'+
      'vec2 streetUV=(vMapUv-avonBounds.xy)*avonBounds.zw;\n'+
      'vec2 edgeDistance=min(streetUV,1.0-streetUV);\n'+
      'float streetMix=smoothstep(0.0,0.008,min(edgeDistance.x,edgeDistance.y));\n'+
      'sampledDiffuseColor=mix(sampledDiffuseColor,texture2D(avonFocus,streetUV),streetMix);');
    shader.uniforms.avonFocus=close;shader.uniforms.avonBounds=bounds;
    shader.fragmentShader='uniform sampler2D avonFocus;\nuniform vec4 avonBounds;\n'+
      shader.fragmentShader.replace('#include <map_fragment>',field);
  };
}
export function clear(m){
  const f=m.userData.focus;if(!f?.view)return;
  const old=f.close.value;
  old.dispose();old.image.width=old.image.height=0;
  f.close.value=m.map;f.bounds.value.set(2,2,1,1);f.view=null;
}
export function update(T,m,x,y,span,paint){
  const d=m?.userData?.drape,f=m?.userData?.focus;
  if(!f)return;
  const window=windowFor(d,x,y,span);
  if(window?.id===f.view?.id)return;
  clear(m);if(!window)return;
  const {west,south,east,north,density}=window;
  const el=document.createElement('canvas');
  el.width=(east-west)*density;el.height=(north-south)*density;
  if(!el.width||!el.height)return;
  paint(el,d,window);
  const map=new T.CanvasTexture(el);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  f.close.value=map;f.view=window;
  f.bounds.value.set((west-d.e)*.001,(south-d.n)*.001,1000/(east-west),1000/(north-south));
}
