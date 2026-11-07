import type { Destination } from './types';
export function journeyRoute(destination:Destination,entry:string) {
 switch(destination.kind){
  case 'quran':return {pathname:'/quran' as const,params:{resume:entry}};
  case 'adhkar':return {pathname:'/learn' as const,params:{section:'dhikr',mode:destination.mode,entry}};
  case 'notes':return {pathname:'/learn' as const,params:{section:'notes',entry}};
  case 'prayer':return {pathname:'/profile' as const};
  case 'dhikr-counter':return null; // Existing Home daily-counter modal, not a new route.
 }
}
