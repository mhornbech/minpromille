import {describe,expect,it} from 'vitest';
import {trimZeroMeasurements} from './chart';

const points=(values:number[])=>values.map((bac,t)=>({t,bac}));
describe('trimZeroMeasurements',()=>{
  it('keeps one zero point before and after the curve',()=>{
    const input=points([0,0,0,.2,.5,.1,0,0,0]);
    expect(trimZeroMeasurements(input)).toEqual(input.slice(2,7));
  });
  it('preserves sober gaps between drinking periods',()=>{
    const input=points([0,.2,0,0,.3,0]);
    expect(trimZeroMeasurements(input)).toEqual(input);
  });
  it('preserves an ongoing curve without a final zero',()=>{
    const input=points([0,0,.2,.3]);
    expect(trimZeroMeasurements(input)).toEqual(input.slice(1));
  });
  it('keeps a short baseline when all measurements are zero',()=>{
    expect(trimZeroMeasurements(points([0,0,0,0]))).toEqual(points([0,0]));
    expect(trimZeroMeasurements([])).toEqual([]);
  });
});
