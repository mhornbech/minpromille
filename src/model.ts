export type Drink={id:string;name:string;volumeMl:number;abv:number;emoji:string;pinned:boolean;order:number;createdAt:number};
export type Consumption={id:string;drinkId:string;name:string;volumeMl:number;abv:number;emoji:string;startedAt:number;endedAt:number|null;mode:'normal'|'instant';createdAt:number;updatedAt:number};
export type Measurement={id:string;timestamp:number;value:number;unit:'permille'|'mg_per_l_breath';notes:string;createdAt:number;updatedAt:number};
export type Profile={id:'me';weightKg:number;sexForModel:'male'|'female';distributionFactor:number|null;absorptionMinutes:number;eliminationPerHour:number};
export const defaultProfile:Profile={id:'me',weightKg:75,sexForModel:'male',distributionFactor:null,absorptionMinutes:45,eliminationPerHour:0.15};
export const grams=(ml:number,abv:number)=>ml*abv*0.789;
export const units=(ml:number,abv:number)=>grams(ml,abv)/12;
export const totalUnits=(items:Consumption[])=>items.reduce((s,c)=>s+units(c.volumeMl,c.abv),0);
export function distribution(p:Profile){return p.distributionFactor??(p.sexForModel==='male'?0.68:0.55)}
// Approximation: constant consumption, uniform absorption over a fixed time, linear elimination while BAC > 0.
// Numerical integration prevents elimination from making BAC negative.
export function bacAt(items:Consumption[],p:Profile,at:number):number{
  const first=Math.min(...items.map(c=>c.startedAt));if(!items.length||at<=first)return 0;
  const step=60_000;let bac=0;const factor=p.weightKg*distribution(p);
  if(factor<=0)return 0;
  const absorbMs=Math.max(1,p.absorptionMinutes)*60_000;
  for(let t=first;t<at;t+=step){const dt=Math.min(step,at-t);const mid=t+dt/2;let absorbed=0;
    for(const c of items){if(mid<c.startedAt)continue;
      const end=c.endedAt??Math.min(at,Date.now());
      const duration=c.mode==='instant'?0:Math.max(0,end-c.startedAt);
      // Cumulative absorbed mass = convolution of uniform intake with uniform absorption lag.
      const cumulative=(time:number)=>{if(time<=0)return 0;if(duration===0)return Math.min(1,time/absorbMs);const integrated=(x:number)=>{const a=Math.max(0,x);return (a*a-Math.max(0,a-absorbMs)**2)/(2*absorbMs)};return Math.max(0,Math.min(1,(integrated(time)-integrated(time-duration))/duration))};
      absorbed+=grams(c.volumeMl,c.abv)*(cumulative(mid+dt/2-c.startedAt)-cumulative(mid-dt/2-c.startedAt));
    }
    bac=Math.max(0,bac+absorbed/factor-p.eliminationPerHour*dt/3_600_000);
  }
  return bac;
}
export function measurementIssue(m:Measurement,items:Consumption[]):string|null{
  if(!Number.isFinite(m.value)||m.value<0)return 'Målingen skal være et ikke-negativt tal.';
  if(m.timestamp>Date.now()+60_000)return 'Målingen kan ikke ligge i fremtiden.';
  const windowMs=20*60_000;
  for(const c of items){const end=c.endedAt;
    if(c.startedAt<=m.timestamp&&(end===null||m.timestamp<=end))return 'Målingen ligger under et aktivt indtag.';
    if(end!==null&&m.timestamp>end&&m.timestamp-end<windowMs)return 'Vent mindst 20 minutter efter seneste afsluttede indtag.';
  }
  return null;
}
export function nextConsumption(items:Consumption[],drink:Drink,now:number,instant:boolean):Consumption[]{
  const closed=instant?items:items.map(c=>c.endedAt===null?{...c,endedAt:Math.max(now,c.startedAt),updatedAt:now}:c);
  return [...closed,{id:crypto.randomUUID(),drinkId:drink.id,name:drink.name,volumeMl:drink.volumeMl,abv:drink.abv,emoji:drink.emoji,startedAt:now,endedAt:instant?now:null,mode:instant?'instant':'normal',createdAt:now,updatedAt:now}];
}
