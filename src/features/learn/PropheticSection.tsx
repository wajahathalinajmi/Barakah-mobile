import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Action, Arabic, Artwork, Copy, Empty, Eyebrow, Panel, SourceLink, useLearnColors } from './LearnUI';
import { loadProphetAyah, prophets } from './library';
type Verse={arabic:string;meaning:string};
const cache:Record<string,Verse>={};
export function PropheticSection({search}:{search:string}) {
  const c=useLearnColors();const [verses,setVerses]=useState<Record<string,Verse>>({...cache});const [errors,setErrors]=useState<string[]>([]);const [attempt,setAttempt]=useState(0);
  useEffect(()=>{const controller=new AbortController();let active=true;setErrors([]);const keys=[...new Set(prophets.flatMap(p=>p.items.map(i=>i.ayah)))].filter(key=>!cache[key]);let cursor=0;
    async function worker(){while(cursor<keys.length&&!controller.signal.aborted){const key=keys[cursor++];try{const verse=await loadProphetAyah(key,controller.signal);cache[key]=verse;if(active)setVerses(prev=>({...prev,[key]:verse}));}catch{if(active)setErrors(prev=>[...prev,key]);}}}
    void Promise.all(Array.from({length:4},worker));return()=>{active=false;controller.abort();};
  },[attempt]);
  const query=search.trim().toLocaleLowerCase();const groups=prophets.map(p=>({...p,items:p.items.filter(i=>!query||`${p.name} ${i.ayah} ${verses[i.ayah]?.arabic??''} ${verses[i.ayah]?.meaning??''}`.toLocaleLowerCase().includes(query)),hadith:p.hadith?.filter(h=>!query||`${p.name} ${h.arabic} ${h.meaning} ${h.source}`.toLocaleLowerCase().includes(query))})).filter(p=>p.items.length||p.hadith?.length);
  return <><Panel style={{backgroundColor:c.soft,padding:14}}><Eyebrow>QUR’AN & AUTHENTIC HADITH</Eyebrow><Copy heading style={{fontSize:15,fontWeight:'700'}}>Supplications of the Prophets</Copy><Copy style={{fontSize:10,lineHeight:16.5,color:c.muted,marginTop:7}}>Browse by Prophet. Qur’anic Arabic and meanings are shown with exact ayah references; hadith reports include their collection and number. This is a curated sourced collection, not an exhaustive index. No repetition count or occasion is inferred.</Copy></Panel>
    {!!errors.length&&<Panel><Copy style={{fontSize:11,color:c.muted,marginBottom:10}}>Some cited ayahs could not load. No substitute text is shown.</Copy><Action label="Try again" onPress={()=>setAttempt(v=>v+1)}/></Panel>}
    {!groups.length&&<Empty title="No matches found" body="Try a prophet name, ayah reference, or phrase."/>}
    {groups.map(group=><View key={group.id} style={{marginTop:6,marginBottom:18}}><Panel style={{backgroundColor:c.soft,flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:14,paddingVertical:12,marginBottom:10}}><Artwork size={42}/><View style={{flex:1}}><Eyebrow>PROPHETIC REMEMBRANCE</Eyebrow><Copy heading style={{fontSize:14,fontWeight:'700'}}>{group.name}</Copy><Copy style={{fontSize:9,color:c.muted,marginTop:3}}>{group.items.length} Qur’anic {group.items.length===1?'ayah':'ayahs'}{group.hadith?.length?` · ${group.hadith.length} hadith supplications`:''}</Copy></View></Panel>
      {group.items.map(({ayah})=><Panel key={ayah} style={{padding:13}}><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8}}><Copy style={{fontSize:8,color:c.link,fontWeight:'700'}}>Qur’an · {ayah}</Copy><SourceLink url={`https://quran.com/${ayah}`}/></View>{verses[ayah]?<><Arabic>{verses[ayah].arabic}</Arabic><Copy style={{fontSize:11,lineHeight:18.7,color:c.meaning,marginTop:4}}>{verses[ayah].meaning}</Copy></>:<Copy style={{color:c.muted,fontSize:11,paddingVertical:16}}>{errors.includes(ayah)?'Cited ayah unavailable. Use Try again above.':'Loading cited ayah…'}</Copy>}</Panel>)}
      {group.hadith?.map((h,index)=><Panel key={`${group.id}-${index}`} style={{padding:13}}><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:10}}><Copy style={{fontSize:8,color:c.link,fontWeight:'700',flex:1}}>{h.source}</Copy><SourceLink url={h.url} label="Read hadith ↗"/></View><Arabic>{h.arabic}</Arabic><Copy style={{fontSize:11,lineHeight:18.7,color:c.meaning}}>{h.meaning}</Copy>{!!h.note&&<Copy style={{fontSize:9,lineHeight:14,color:c.muted,marginTop:8}}>{h.note}</Copy>}</Panel>)}
    </View>)}
  </>;
}
