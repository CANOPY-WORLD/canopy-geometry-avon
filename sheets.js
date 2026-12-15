// Map a 4 x 4 group of kilometre cells to its intermediate ground texture.
export function sheetKeys(cells) {
  return new Set(cells.map(c => Math.floor(c.x/4)+'_'+Math.floor(c.y/4)));
}

export function createSheets(T, scene, draw) {
  const plane = new T.PlaneGeometry(4000,4000);
  const loader = new T.TextureLoader();
  const cache = new Map();
  let needed = new Set();
  let pending = 0;

  function pump() {
    for (const key of needed) {
      if (pending >= 4) break;
      if (cache.has(key)) continue;
      pending++;
      cache.set(key,null);
      loader.load('./districts/'+key+'.webp?v=height1', map => {
        pending--;
        if (needed.has(key)) {
          map.colorSpace = T.SRGBColorSpace;
          map.anisotropy = 4;
          const mesh = new T.Mesh(plane,new T.MeshBasicMaterial({
            map,transparent:true,depthWrite:false,opacity:0
          }));
          const [x,y] = key.split('_').map(Number);
          mesh.position.set(x*4000-2000,y*4000-2000,-.5);
          mesh.userData.started = performance.now();
          scene.add(mesh);
          cache.set(key,mesh);
        } else {
          map.dispose();
          cache.delete(key);
        }
        pump();
        draw();
      },undefined,() => {
        pending--;
        // Keep the city texture visible if this optional sheet is unavailable.
        cache.set(key,false);
        pump();
        draw();
      });
    }
  }

  return {
    update(cells) {
      needed = sheetKeys(cells);
      for (const [key,mesh] of cache) {
        if (needed.has(key) || mesh === null) continue;
        if (mesh) {
          scene.remove(mesh);
          mesh.material.map.dispose();
          mesh.material.dispose();
        }
        cache.delete(key);
      }
      pump();
    },
    render(opacity) {
      let ready = true;
      for (const key of needed) {
        const mesh = cache.get(key);
        if (mesh === false) continue;
        if (!mesh) { ready = false; continue; }
        const fade = Math.min(1,(performance.now()-mesh.userData.started)/180);
        mesh.material.opacity = fade*opacity;
        if (fade < 1) {
          ready = false;
          draw();
        }
      }
      return ready;
    }
  };
}
