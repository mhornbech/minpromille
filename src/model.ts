export type Drink={id:string;name:string;volumeMl:number;abv:number;emoji:string;pinned:boolean;order:number;createdAt:number};
export type Consumption={id:string;drinkId:string;name:string;volumeMl:number;abv:number;emoji:string;startedAt:number;endedAt:number|null;mode:'normal'|'instant';createdAt:number;updatedAt:number};
export type Profile={id:'me';weightKg:number;sexForModel:'male'|'female';heightCm?:number|null;birthYear?:number|null;distributionFactor:number|null;absorptionMinutes:number;eliminationPerHour:number};
export const defaultProfile:Profile={id:'me',weightKg:75,sexForModel:'male',heightCm:null,birthYear:null,distributionFactor:null,absorptionMinutes:45,eliminationPerHour:0.15};
export const grams=(ml:number,abv:number)=>ml*abv*0.789;
export const units=(ml:number,abv:number)=>grams(ml,abv)/12;
export const totalUnits=(items:Consumption[])=>items.reduce((s,c)=>s+units(c.volumeMl,c.abv),0);
// Watson/Maskell: https://doi.org/10.1016/j.forsciint.2018.10.033
// TBW / 0.84 is an apparent distribution volume in litres of whole blood.
// Multiply L/kg by blood density (1.055 kg/L) to obtain a dimensionless
// mass-based Widmark factor: grams / (weightKg * r) then gives g/kg (permille).
// The historical defaults and future calibrated overrides are mass-based too.
export function watsonDistribution(p:Profile,currentYear=new Date().getFullYear()):number|null{
  const height=p.heightCm,weight=p.weightKg;
  if(height==null||!Number.isFinite(height)||height<100||height>230||!Number.isFinite(weight)||weight<20||weight>300)return null;
  let water:number;
  if(p.sexForModel==='male'){
    const year=p.birthYear;
    if(year==null||!Number.isInteger(year))return null;
    const age=currentYear-year;
    if(age<18||age>120)return null;
    water=2.447-0.09516*age+0.1074*height+0.3362*weight;
  }else{
    water=-2.097+0.1069*height+0.2466*weight;
  }
  const factor=water/(0.84*weight)*1.055;
  return Number.isFinite(factor)&&factor>0?factor:null;
}
export function distribution(p:Profile,currentYear=new Date().getFullYear()){
  if(p.distributionFactor!==null&&Number.isFinite(p.distributionFactor)&&p.distributionFactor>0)return p.distributionFactor;
  return watsonDistribution(p,currentYear)??(p.sexForModel==='male'?0.68:0.55);
}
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
// Forecast from now until all registered drinks have been absorbed.
export function peakBac(items:Consumption[],p:Profile,now:number):number{
  if(!items.length)return 0;
  const snapshot=items.map(c=>c.endedAt===null?{...c,endedAt:Math.max(now,c.startedAt)}:c);
  const end=Math.max(now,...snapshot.map(c=>(c.mode==='instant'?c.startedAt:c.endedAt!)+Math.max(1,p.absorptionMinutes)*60_000));
  let peak=bacAt(snapshot,p,now);
  for(let t=now;t<end;){t=Math.min(end,t+60_000);peak=Math.max(peak,bacAt(snapshot,p,t));}
  return peak;
}
export function nextConsumption(items:Consumption[],drink:Drink,now:number,instant:boolean):Consumption[]{
  const closed=instant?items:items.map(c=>c.endedAt===null?{...c,endedAt:Math.max(now,c.startedAt),updatedAt:now}:c);
  return [...closed,{id:crypto.randomUUID(),drinkId:drink.id,name:drink.name,volumeMl:drink.volumeMl,abv:drink.abv,emoji:drink.emoji,startedAt:now,endedAt:instant?now:null,mode:instant?'instant':'normal',createdAt:now,updatedAt:now}];
}
