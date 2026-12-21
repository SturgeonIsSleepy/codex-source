import {sectors} from './operations.mjs'

export const CAMPAIGN_KEY='kamakura-fps-campaign-v1'
export const freshCampaign=()=>({version:1,current:0,cleared:[],scores:{}})
export function loadCampaign(storage=globalThis.localStorage){
 try{
  const parsed=JSON.parse(storage?.getItem(CAMPAIGN_KEY)||'null')
  if(parsed?.version===1&&Number.isInteger(parsed.current))return {...freshCampaign(),...parsed}
 }catch{}
 return freshCampaign()
}
export function saveCampaign(state,storage=globalThis.localStorage){
 try{storage?.setItem(CAMPAIGN_KEY,JSON.stringify(state))}catch{}
 return state
}
export function clearCampaign(storage=globalThis.localStorage){
 const next=freshCampaign();saveCampaign(next,storage);return next
}
export function completeChapter(state,index,stats={},storage=globalThis.localStorage){
 const next={...state,cleared:[...new Set([...(state.cleared||[]),index])],scores:{...(state.scores||{}),[index]:stats},current:Math.min(index+1,sectors.length)}
 return saveCampaign(next,storage)
}
export const campaignComplete=state=>(state?.cleared?.length||0)>=sectors.length

