export function validate(freeze,payload,now,previous=null){
 const fail=reason=>({ok:false,reason,retain:previous});
 if(freeze.kingdom!==1885||freeze.rows.length!==74||new Set(freeze.rows.map(r=>String(r.source_id))).size!==74||new Set(freeze.rows.map(r=>`${r.x},${r.y}`)).size!==74)return fail("invalid_freeze");
 if(payload.kingdom!==1885||payload.fresh!==true||!Array.isArray(payload.source_rows)||payload.source_rows.length!==74)return fail("invalid_source");
 const captured=typeof payload.cached_at==="number"?payload.cached_at*1000:Date.parse(payload.cached_at);
 if(!Number.isFinite(captured)||captured>now||now-captured>3*3600000)return fail("stale_or_future");
 if(previous&&captured<=Date.parse(previous.captured_at))return fail("not_newer");
 const index=new Map(freeze.rows.map(r=>[String(r.source_id),r])),seen=new Set(),rows=[];
 for(const r of payload.source_rows){
 const id=String(r.id),m=index.get(id);
 if(!m||seen.has(id)||r.x!==m.x||r.y!==m.y||r.level!==m.level)return fail("identity_or_geometry");
 if(r.verified!==true||!Object.hasOwn(r,"owner")||!(r.owner===null||(typeof r.owner==="string"&&r.owner.trim().length>0))||!r.buff||typeof r.buff.name!=="string"||!Number.isFinite(r.buff.pct)||r.buff.pct<0)return fail("invalid_fields");
 seen.add(id);rows.push({source_id:id,observed_owner:r.owner,owner_status:r.owner===null?"unknown":"observed",bonus:r.buff});
 }
 return {ok:true,snapshot:{kingdom:1885,captured_at:new Date(captured).toISOString(),rows}};
}
