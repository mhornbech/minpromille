import{describe,it,expect}from'vitest';import{distribution,watsonDistribution,grams,units,bacAt,peakBac,defaultProfile,type Consumption}from'./model';
const c:Consumption={id:'1',drinkId:'1',name:'Øl',volumeMl:330,abv:.046,emoji:'🍺',startedAt:1_000_000,endedAt:1_600_000,mode:'normal',createdAt:1_000_000,updatedAt:1_000_000};
describe('forecast peak',()=>{
  it('returns zero without drinks',()=>expect(peakBac([],defaultProfile,c.startedAt)).toBe(0));
  it('includes alcohol that is still being absorbed beyond the chart horizon',()=>{
    const p={...defaultProfile,absorptionMinutes:360,eliminationPerHour:0};
    const drink={...c,mode:'instant' as const,endedAt:c.startedAt};
    expect(peakBac([drink],p,c.startedAt)).toBeCloseTo(grams(c.volumeMl,c.abv)/(p.weightKg*distribution(p)),8);
  });
  it('uses the current level when the peak has already passed',()=>{
    const now=c.endedAt!+defaultProfile.absorptionMinutes*60_000+60_000;
    expect(peakBac([c],defaultProfile,now)).toBe(bacAt([c],defaultProfile,now));
  });
  it('forecasts an active drink as finished now',()=>{
    const now=c.endedAt!;
    expect(peakBac([{...c,endedAt:null}],defaultProfile,now)).toBe(peakBac([c],defaultProfile,now));
  });
});
describe('model',()=>{it('danish units',()=>{expect(grams(330,.046)).toBeCloseTo(11.976,2);expect(units(330,.046)).toBeCloseTo(1,1)});it('bac remains nonnegative',()=>{expect(bacAt([c],defaultProfile,2_000_000)).toBeGreaterThanOrEqual(0)})});

describe('personal distribution estimate',()=>{
  const male={...defaultProfile,weightKg:80,heightCm:180,birthYear:1986};
  it('uses Watson for an adult male, with the result converted to mass-based permille',()=>{
    // 44.8686 L body water, 53.415 L apparent blood volume, 56.352825 kg.
    expect(watsonDistribution(male,2026)).toBeCloseTo(0.7044103125,10);
    expect(distribution(male,2026)).toBeCloseTo(0.7044103125,10);
  });
  it('uses the female formula without requiring age',()=>{
    expect(watsonDistribution({...defaultProfile,sexForModel:'female',weightKg:65,heightCm:165},2026)).toBeCloseTo(0.6100160714285715,10);
  });
  it('falls back for legacy profiles and incomplete male details',()=>{
    expect(distribution(defaultProfile,2026)).toBe(0.68);
    expect(distribution({...defaultProfile,sexForModel:'female'},2026)).toBe(0.55);
    expect(distribution({...male,birthYear:null},2026)).toBe(0.68);
    expect(distribution({...male,heightCm:undefined},2026)).toBe(0.68);
  });
  it('rejects invalid or unsupported measurements',()=>{
    for(const patch of [{heightCm:NaN},{heightCm:0},{weightKg:0},{birthYear:2020},{birthYear:1900},{birthYear:1986.5}]){
      expect(watsonDistribution({...male,...patch},2026)).toBeNull();
    }
  });
  it('keeps a valid manual or future calibrated factor authoritative',()=>{
    expect(distribution({...male,distributionFactor:0.72},2026)).toBe(0.72);
    expect(distribution({...male,distributionFactor:NaN},2026)).toBeCloseTo(0.7044103125,10);
  });
  it('uses birth year to age the male estimate automatically',()=>{
    expect(distribution(male,2027)).toBeLessThan(distribution(male,2026));
  });
  it('integrates absorbed grams into g/kg and subtracts elimination in permille per hour',()=>{
    const year=new Date().getFullYear();
    const profile={...male,birthYear:year-40,eliminationPerHour:0,absorptionMinutes:1};
    const drink={...c,mode:'instant' as const,endedAt:c.startedAt,volumeMl:10/(0.1*0.789),abv:0.1};
    const afterHour=c.startedAt+3_600_000;
    expect(bacAt([drink],profile,afterHour)).toBeCloseTo(10/56.352825,9);
    expect(bacAt([drink],{...profile,eliminationPerHour:0.1},afterHour)).toBeCloseTo(10/56.352825-0.1,9);
  });
});
