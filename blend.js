// Composite the two scales from exactly the same orthographic camera. Blending
// the finished images avoids transparent roofs and unordered building faces.
export function createBlend(T, renderer) {
  const screen = new T.Scene();
  const camera = new T.OrthographicCamera(-1,1,1,-1,0,2);
  const material = new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false});
  const quad = new T.Mesh(new T.PlaneGeometry(2,2),material);
  quad.position.z = -1;
  screen.add(quad);
  let buffer;
  return (world, overview, view, opacity, ground) => {
    if (opacity>0) overview.add(ground);
    if (opacity<=0 || opacity>=1) {
      if (buffer) {
        buffer.dispose();
        buffer = material.map = null;
      }
      renderer.render(opacity>=1 ? overview : world,view);
      if (opacity>0) world.add(ground);
      return;
    }
    const {width,height} = renderer.domElement;
    if (!buffer) {
      buffer = new T.WebGLRenderTarget(width,height);
      buffer.texture.colorSpace = T.SRGBColorSpace;
      material.map = buffer.texture;
      material.needsUpdate = true;
    }
    buffer.setSize(width,height);
    renderer.setRenderTarget(buffer);
    renderer.render(overview,view);
    renderer.setRenderTarget(null);
    world.add(ground);
    renderer.render(world,view);
    material.opacity = opacity;
    renderer.autoClear = false;
    renderer.render(screen,camera);
    renderer.autoClear = true;
  };
}
