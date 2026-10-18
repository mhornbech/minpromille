import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import {afterEach,beforeEach,describe,expect,it} from 'vitest';
import {db,seed,resetEvening} from './db';
import {defaultProfile,type Consumption} from './model';
const drink:Consumption={id:'d',drinkId:'d',name:'Beer',volumeMl:330,abv:0.046,emoji:'',startedAt:0,endedAt:1000,mode:'normal',createdAt:0,updatedAt:0};
beforeEach(async()=>{await db.delete();await db.open();await seed()});
afterEach(async()=>{await db.delete()});
describe('local data',()=>{
 it('resets intake while keeping profile and favorites through reopening',async()=>{
  const catalog=await db.drinks.toArray();await db.drinks.update(catalog[0].id,{pinned:true,order:20});
  const expected=await db.drinks.toArray();const profile={...defaultProfile,heightCm:180,birthYear:1986,eliminationPerHour:0.18};
  await db.profiles.put(profile);await db.consumptions.add(drink);await resetEvening();db.close();await db.open();
  expect(await db.consumptions.count()).toBe(0);expect(await db.profiles.get('me')).toEqual(profile);expect(await db.drinks.toArray()).toEqual(expected);
 });
 for(const version of [2,3])it('upgrades v'+version+' removing discontinued stores while retaining intake and settings',async()=>{
  await db.delete();const legacy=new Dexie(db.name);
  legacy.version(version).stores({drinks:'id,createdAt',consumptions:'id,startedAt,endedAt',measurements:'id,timestamp',profiles:'id',...(version===3?{eliminationPairs:'id,createdAt'}:{})});
  await legacy.open();await legacy.table('profiles').put(defaultProfile);await legacy.table('consumptions').put(drink);
  await legacy.table('drinks').put({id:'custom',name:'Custom',volumeMl:200,abv:0.05,emoji:'',pinned:true,order:2,createdAt:0});
  await legacy.table('measurements').put({id:'old',timestamp:100,value:0.2});
  if(version===3)await legacy.table('eliminationPairs').put({id:'oldpair',createdAt:0});
  legacy.close();await db.open();
  expect(db.tables.map(t=>t.name).sort()).toEqual(['consumptions','drinks','profiles']);
  expect(await db.profiles.get('me')).toEqual(defaultProfile);expect(await db.consumptions.get('d')).toEqual(drink);expect((await db.drinks.get('custom'))?.pinned).toBe(true);
 });
});
