export function appendSnapshot(state,result,receivedAt){
 if(!result?.ok)return {ok:false,reason:result?.reason??"invalid_result",state};
 const next=result.snapshot;
 if(next?.kingdom!==1885||!Array.isArray(next.rows)||next.rows.length!==74||new Set(next.rows.map(r=>r.source_id)).size!==74)return {ok:false,reason:"invalid_snapshot",state};
 const received=Date.parse(receivedAt), captured=Date.parse(next.captured_at);
 if(!Number.isFinite(received)||!Number.isFinite(captured)||captured>received)return {ok:false,reason:"invalid_time",state};
 const previous=state.snapshots.at(-1);
 if(previous&&captured<=Date.parse(previous.captured_at))return {ok:false,reason:"not_newer",state};
 const old=new Map((previous?.rows??[]).map(r=>[r.source_id,r]));
 if(previous&&next.rows.some(r=>!old.has(r.source_id)))return {ok:false,reason:"identity_mismatch",state};
 const events=[];
 for(const row of next.rows){
 const before=old.get(row.source_id);
 if(!before)continue;
 if(before.observed_owner!==row.observed_owner||before.owner_status!==row.owner_status)events.push({source_id:row.source_id,kind:"owner_observation_changed",before:before.observed_owner,after:row.observed_owner,before_status:before.owner_status,after_status:row.owner_status,captured_at:next.captured_at});
 const keys=["pct","name","type","value"];
 if(keys.some(k=>before.bonus[k]!==row.bonus[k]))events.push({source_id:row.source_id,kind:"bonus_changed",before:{...before.bonus},after:{...row.bonus},captured_at:next.captured_at});
 }
 const saved={...next,received_at:new Date(received).toISOString(),rows:next.rows.map(r=>({...r,bonus:{...r.bonus}}))};
 return {ok:true,state:{snapshots:[...state.snapshots,saved],events:[...state.events,...events]},addedEvents:events.length};
}
