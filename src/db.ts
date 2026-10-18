import {defaultDrinks} from './presets';
import Dexie,{type Table} from 'dexie';
import type {Drink,Consumption,Measurement,Profile} from './model';
import {defaultProfile} from './model';
class AppDB extends Dexie{drinks!:Table<Drink,string>;consumptions!:Table<Consumption,string>;measurements!:Table<Measurement,string>;profiles!:Table<Profile,string>;constructor(){super('promille-local-v1');this.version(1).stores({drinks:'id,createdAt',consumptions:'id,startedAt,endedAt',measurements:'id,timestamp',profiles:'id'});this.version(2).stores({}).upgrade(async tx=>{
const table=tx.table<Drink,string>('drinks');const drinks=await table.toArray();
const old=[['Øl',330,0.046],['Stor øl',500,0.05],['Vin',150,0.12],['Shot',40,0.4]] as const;
const matches=old.map(([name,volumeMl,abv])=>drinks.find(d=>d.name===name&&d.volumeMl===volumeMl&&d.abv===abv));
if(matches.every(Boolean)){const indices=[0,2,3,6];for(let i=0;i<matches.length;i++)await table.put({...matches[i]!,...defaultDrinks[indices[i]],order:indices[i]});for(const i of [1,4,5])await table.add({...defaultDrinks[i],id:crypto.randomUUID(),pinned:false,order:i,createdAt:Date.now()});}
});}}
export const db=new AppDB();
export async function seed(){if(await db.drinks.count())return;const now=Date.now();await db.transaction('rw',db.drinks,db.profiles,async()=>{if(!await db.drinks.count()){await db.drinks.bulkAdd(defaultDrinks.map((d,i)=>({...d,id:crypto.randomUUID(),pinned:false,order:i,createdAt:now})));}if(!await db.profiles.get('me'))await db.profiles.put(defaultProfile);});}

export async function resetEvening(){await db.transaction('rw',db.consumptions,db.measurements,async()=>{await db.consumptions.clear();await db.measurements.clear();});}

export async function moveFavorite(id:string,direction:-1|1){
  await db.transaction('rw',db.drinks,async()=>{
    const favorites=(await db.drinks.toArray()).filter(d=>d.pinned).sort((a,b)=>a.order-b.order);
    const index=favorites.findIndex(d=>d.id===id);const target=index+direction;
    if(index<0||target<0||target>=favorites.length)return;
    [favorites[index],favorites[target]]=[favorites[target],favorites[index]];
    for(let order=0;order<favorites.length;order++)await db.drinks.update(favorites[order].id,{order});
  });
}
