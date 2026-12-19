/* Knuckle Riot: sculpts one fighter away from the page, so four can be made at once. */
importScripts('core.js', 'rig.js', 'sculpt.js', 'looks.js');
onmessage = async (e) => { const b = await KR.buildBody(e.data.id, e.data.fine); postMessage({ id: e.data.id, mesh: b.mesh, tails: b.tails.map((t) => ({ ...t, at: Array.from(t.at) })) }, [b.mesh.verts, b.mesh.idx.buffer]); };
