import {describe,expect,it} from 'vitest';
import {localTime,pastTime} from './time';

describe('pastTime',()=>{
  const now=new Date(2026,9,18,1,30).getTime();
  it('uses today for a time already passed',()=>{
    expect(pastTime('00:45',now)).toBe(new Date(2026,9,18,0,45).getTime());
  });
  it('uses yesterday for a later clock time across midnight',()=>{
    expect(pastTime('23:45',now)).toBe(new Date(2026,9,17,23,45).getTime());
  });
  it('accepts the current minute',()=>expect(pastTime('01:30',now)).toBe(now));
  it('rejects empty and invalid times',()=>{
    expect(pastTime('',now)).toBeNaN();
    expect(pastTime('24:00',now)).toBeNaN();
  });
  it('formats local clock time',()=>expect(localTime(now)).toBe('01:30'));
});
