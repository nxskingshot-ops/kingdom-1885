// Display-only helpers. Original player IDs and provider values stay unchanged.
export function formatPlayerNumber(value) {
 if(value===null||value===undefined||value==='')return 'Not available';
 if(typeof value!=='number'&&typeof value!=='string')return 'Not available';
 const number=Number(value);
 return Number.isFinite(number)&&number>=0?number.toLocaleString('en-US',{maximumFractionDigits:0}):'Not available';
}
export function captureKey(value) {
 if(value===null||value===undefined||value==='')return '';
 let date;
 if(typeof value==='number'||(typeof value==='string'&&/^\d+(?:\.\d+)?$/.test(value))){
  const number=Number(value);
  if(!Number.isFinite(number)||number<0)return '';
  date=new Date(number>=1e12?number:number*1000);
 }else if(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)&&/(?:Z|[+-]\d{2}:\d{2})$/.test(value))date=new Date(value);
 else return '';
 if(!Number.isFinite(date.getTime()))return '';
 const fractional=typeof value==='string'&&value.match(/T\d{2}:\d{2}:\d{2}\.(\d+)/)?.[1];
 const extra=fractional?fractional.slice(3,9).padEnd(6,'0'):'000000';
 return date.toISOString().replace(/Z$/,extra+'Z');
}
export function formatPlayerUtc(value) {
 const key=captureKey(value);
 return key?key.slice(0,10)+' · '+key.slice(11,19)+' UTC':'Not available';
}
export function formatPlayerSection(status) {
 return ({available:'Available',empty:'No entries',missing:'Not available',unexpected_shape:'Unsupported data format'})[status]||'Unconfirmed';
}
export function playerLookupError(status) {
 return ({401:'Your session has expired. Please sign in again.',403:'Your account does not have permission for this lookup.',404:'No player was found for this Kingshot Player ID.',429:'The lookup quota has been reached. Please try again later.',502:'The player data source is unavailable or returned unconfirmed data.',503:'Player lookup is unavailable. Please try again later.',504:'The player data source did not respond in time.'})[status]||'Lookup unavailable ('+status+').';
}

// Provider leaderboard names are documented keys, never inferred Mystic Trial stages.
export const rankingLabels={personal_power:'Total Power',kills:'Kills',town_center:'Town Center',rebel_conquest:'Rebel Conquest',single_hero:'Single Hero',hero_total:'Hero Total',troop_power:'Troop Power',building_power:'Building Power',research_power:'Research Power',hero_no_equip:'Heroes without Equipment',hero_equip:'Hero Equipment',gov_gear:'Governor Gear',gov_charm:'Governor Charms',pet_power:'Pet Power',island_prosperity:'Island Prosperity',migrant_score:'Transfer Score',mystic_trial:'Mystic Trial',coliseum:'Coliseum',forest_of_life:'Forest of Life',crystal_cave:'Crystal Cave',knowledge_nexus:'Knowledge Nexus',molten_fort:'Molten Fort',radiant_spire:'Radiant Spire',master_power:'Master Power'};
export function canonicalRankingName(name){
 const key=String(name||'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
 return ({power:'personal_power',total_power:'personal_power',kill_count:'kills',town_center_level:'town_center',governor_gear:'gov_gear',governor_charms:'gov_charm',hero_equipment:'hero_equip',heroes_without_equipment:'hero_no_equip'})[key]||key;
}
function playerRankingEntries(values){
 const v=values||{},entries=[];
 for(const [key,field,rank] of [['personal_power','power','power_rank'],['kills','kills','kills_rank'],['town_center','town_center_level','town_center_rank'],['migrant_score','migrant_score','migrant_rank'],['mystic_trial','mystic_trial','mystic_rank']]){
  if(v[field]!=null||v[rank]!=null)entries.push({name:key,value:v[field],kingdom_rank:v[rank],captured_at:v.player_captured_at,source:'provider_player'});
 }
 const boards=new Set((Array.isArray(v.boards)?v.boards:[]).map(b=>canonicalRankingName(b?.name)+'|'+captureKey(b?.captured_at)));
 for(const b of Array.isArray(v.leaderboards)?v.leaderboards:[]){
  if(typeof b?.name!=='string'||!b.name.trim())continue;
  const source=b.source||(boards.has(canonicalRankingName(b.name)+'|'+captureKey(b.captured_at))?'provider_kingdom':'provider_player');
  entries.push({...b,source});
 }
 return entries;
}
function sourcePriority(entry){
 return entry?.source==='saved_snapshot'?0:1;
}
function compareCaptures(a,b){
 return captureKey(a?.captured_at).localeCompare(captureKey(b?.captured_at))||sourcePriority(a)-sourcePriority(b);
}
export function playerRankingMap(values){
 const out=Object.create(null);
 for(const item of playerRankingEntries(values)){
  const key=canonicalRankingName(item.name);
  const previous=out[key];
  if(!previous){out[key]=item;continue;}
  const [newer,older]=compareCaptures(item,previous)>=0?[item,previous]:[previous,item];
  const capture=captureKey(newer.captured_at);
  // A dated observation may be split across the player fields and ranking entries.
  out[key]=capture&&capture===captureKey(older.captured_at)&&newer.source===older.source
   ?{...newer,value:newer.value??older.value,kingdom_rank:newer.kingdom_rank??older.kingdom_rank}
   :newer;
 }
 return out;
}
export function playerRankingRows(values) {
 const v=values||{},map=new Map(Object.entries(playerRankingMap(v)));
 const rows=[...map].map(([key,b])=>[rankingLabels[key]||b.name,'Value: '+formatPlayerNumber(b.value)+' · Kingdom rank: '+formatPlayerNumber(b.kingdom_rank)+rankingSourceText(b)]);
 for(const b of Array.isArray(v.boards)?v.boards:[])if(b.status==='not_listed'&&!map.has(canonicalRankingName(b.name)))rows.push([rankingLabels[b.name]||b.name,'Not listed in available Top 100'+rankingSourceText(b)]);
 if(v.board_status==='unavailable')rows.push(['Additional kingdom boards','Unavailable; player standings remain displayed']);
 return rows.length?rows:[['Rankings','Not available from this source']];
}
export function rankingSourceText(entry){
 const label=({saved_snapshot:'Stored snapshot',provider_player:'Provider player capture',provider_kingdom:'Provider kingdom capture'})[entry?.source]||'Provider data';
 return ' · '+label+' · Captured: '+formatPlayerUtc(entry?.captured_at);
}
const powerNumber=x=>!['number','string'].includes(typeof x)||String(x).trim()===''?null:Number.isFinite(Number(x))&&Number(x)>=0?Number(x):null;
export function matchedTruePower(total,troop){
 const captured=captureKey(total?.captured_at),a=powerNumber(total?.value),b=powerNumber(troop?.value);
 if(!captured||captured!==captureKey(troop?.captured_at)||!total.source||total.source!==troop.source||a===null||b===null||a<b)return null;
 return {value:a-b,captured_at:total.captured_at,source:total.source};
}

export const truePowerPeerMinimum=20;
export const truePowerComparisonHours=24;

export function selectTruePowerCohort(metric,players,candidateIds){
 const candidateCapture=captureKey(metric.captured_at);
 if(!metric.calculated||!candidateCapture)return null;
 const candidateTime=Date.parse(candidateCapture);
 const groups=new Map();
 for(const row of players){
  const ids=[row.uid,row.governor_id].filter(Boolean).map(String);
  if(row.true_power_verified!==true||!Number.isFinite(row.true_power)||row.true_power<0
    ||!ids.length||ids.some(id=>candidateIds.includes(id)))continue;
  const capture=captureKey(row.true_power_captured_at);
  const gapMs=Math.abs(Date.parse(capture)-candidateTime);
  if(!Number.isFinite(gapMs)||gapMs>truePowerComparisonHours*3600000)continue;
  if(!groups.has(capture))groups.set(capture,{capture,gapMs,players:new Map()});
  groups.get(capture).players.set(ids[0],row);
 }
 const cohorts=[...groups.values()].map(({capture,gapMs,players})=>({capture,gapMs,peers:[...players.values()]}));
 const eligible=cohorts.filter(cohort=>cohort.peers.length>=truePowerPeerMinimum);
 eligible.sort((a,b)=>Number(b.capture===candidateCapture)-Number(a.capture===candidateCapture)
  ||a.gapMs-b.gapMs||b.capture.localeCompare(a.capture));
 return eligible[0]||cohorts.reduce((largest,cohort)=>cohort.peers.length>(largest?.peers.length||0)?cohort:largest,null);
}

// Reuse PHX-TC-TRUEGOLD-INTERPRETATION-20261021; do not extrapolate TG tiers.
export function formatCastle(value){
 if(value===null||value===undefined||value==='')return 'Not available';
 if(typeof value==='string'&&!/^\d+$/.test(value))return value;
 const raw=Number(value);if(!Number.isSafeInteger(raw)||raw<1)return 'Not available';
 if(raw>=40&&raw<=55){const tier=raw>=50?5:raw>=45?4:3,base=tier===5?50:tier===4?45:40;return 'TG'+tier+' '+(raw-base)+'/5';}
 return 'TC '+raw;
}
export function compactPower(value){
 if(value===null||value===undefined||value==='')return 'Not available';
 const n=Number(value);if(!Number.isFinite(n)||n<0)return 'Not available';
 return n>=1e6?(n/1e6).toLocaleString('en-US',{maximumFractionDigits:2})+' M':formatPlayerNumber(n);
}
export function playerSummaryMetrics(values,profile={}){
 const v=values||{},map=playerRankingMap(v);
 const profileEntry=powerNumber(profile.power)===null?null:{value:profile.power,captured_at:profile.captured_at,source:'provider_player'};
 const entries=playerRankingEntries(v);
 const totals=[...entries.filter(e=>canonicalRankingName(e.name)==='personal_power'),profileEntry].filter(Boolean);
 const troops=entries.filter(e=>canonicalRankingName(e.name)==='troop_power');
 const power=totals.filter(entry=>powerNumber(entry.value)!==null).sort((a,b)=>compareCaptures(b,a))[0];
 const metric=(key,label,entry,castle=false)=>({key,label,value:powerNumber(entry?.value),rank:entry?.kingdom_rank??null,text:castle?formatCastle(entry?.value):compactPower(entry?.value),captured_at:entry?.captured_at,source:entry?.source,details:entry?('Exact value: '+formatPlayerNumber(entry.value)+rankingSourceText(entry)):'No verified value available.'});
 let pair=null;
 for(const total of totals)for(const troop of troops){
  const result=matchedTruePower(total,troop);
  if(result&&(!pair||compareCaptures(result,pair.result)>0))pair={total,troop,result};
 }
 const truePower=metric('true_power','True Power',pair?.result);
 truePower.calculated=Boolean(pair);
 if(pair){
  truePower.details='Calculated: '+formatPlayerNumber(pair.total.value)+' minus '+formatPlayerNumber(pair.troop.value)+rankingSourceText(pair.result)+'. Non-troop power, not a battle prediction.';
 }else if(!troops.some(entry=>powerNumber(entry.value)!==null)){
  const board=(Array.isArray(v.boards)?v.boards:[]).find(entry=>canonicalRankingName(entry?.name)==='troop_power');
  truePower.details=board?.status==='not_listed'?'Troop Power: player not listed in the available Top 100.'
   :v.board_status==='unavailable'?'Troop Power was not supplied. Additional kingdom boards are unavailable.'
   :'The available data did not include a usable Troop Power value.';
 }else{
  truePower.details='No valid Total Power and Troop Power pair from the same source and capture.';
 }
 const towns=entries.filter(entry=>canonicalRankingName(entry.name)==='town_center'&&formatCastle(entry.value)!=='Not available');
 if(profile.castle_level!=null&&formatCastle(profile.castle_level)!=='Not available'){
  towns.unshift({value:profile.castle_level,captured_at:profile.captured_at,source:'provider_player'});
 }
 towns.sort((a,b)=>compareCaptures(b,a)||(a.source==='provider_player'?-1:0)-(b.source==='provider_player'?-1:0));
 const castle=metric('castle','Castle / Truegold',towns[0],true);
 if(towns[0]){
  castle.details='Source level: '+String(towns[0].value)+rankingSourceText(towns[0]);
  const alternate=towns.find(entry=>formatCastle(entry.value)!==castle.text);
  if(alternate)castle.details+=' · Other capture: '+formatCastle(alternate.value)+' (source level '+String(alternate.value)+')'+rankingSourceText(alternate);
 }
 return [metric('power','Total Power',power),truePower,metric('master_power','Master Power · score',map.master_power),metric('pet_power','Pet Power · score',map.pet_power),metric('hero_total','Hero Power · score',map.hero_total),castle];
}
