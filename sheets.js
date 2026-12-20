import {verified} from './source.js?v=avon-atlas-e51129ece9-v02';
import {atlasNotice} from './avon-source.js?v=avon-atlas-e51129ece9-v02';
// Map a 4 x 4 group of kilometre cells to its intermediate ground texture.
export function sheetKeys(cells) {
  return new Set(cells.map(c => Math.floor(c.x/4)+'_'+Math.floor(c.y/4)));
}

export function createSheets(T, scene, draw) {
  let field;
  const loader = new T.TextureLoader();
  async function texture(key) {
    const path='districts/'+key+'.webp';
    const data=await verified({path,binary:true});
    const url=URL.createObjectURL(new Blob([data],{type:'image/webp'}));
    try { return await loader.loadAsync(url); }
    catch(error) {
      atlasNotice({name:path,level:3,text:'Avon atlas · Map sheet '+key+' could not be decoded.'});
      throw error;
    }
    finally { URL.revokeObjectURL(url); }
  }
  const cache = new Map();
  let needed = new Set();
  let pending = 0;

  function pump() {
    if(!field)return;
    for (const key of needed) {
      if (pending >= 4) break;
      if (cache.has(key)) continue;
      pending++;
      cache.set(key,null);
      texture(key).then(map => {
        pending--;
        if (needed.has(key)) {
          map.colorSpace = T.SRGBColorSpace;
          map.anisotropy = 4;
          const mesh = new T.Mesh(field.geometry(T,key,false),new T.MeshBasicMaterial({
            map,transparent:true,depthWrite:false,opacity:0
          }));
          mesh.renderOrder=1;
          mesh.material.side=T.DoubleSide;
          mesh.material.polygonOffset=true;
          mesh.material.polygonOffsetFactor=-1;
          mesh.material.polygonOffsetUnits=-1;
          mesh.userData.started = performance.now();
          scene.add(mesh);
          cache.set(key,mesh);
        } else {
          map.dispose();
          cache.delete(key);
        }
        pump();
        draw();
      },() => {
        pending--;
        // Keep the city texture visible if this optional sheet is unavailable.
        cache.set(key,false);
        pump();
        draw();
      });
    }
  }

  return {
    useRelief(loaded){field=loaded;pump()},
    update(cells) {
      needed = sheetKeys(cells);
      for (const [key,mesh] of cache) {
        if (needed.has(key) || mesh === null) continue;
        if (mesh) {
          scene.remove(mesh);
          mesh.geometry.dispose();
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
