export const localTime=(timestamp:number)=>{
  const date=new Date(timestamp);
  return `${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;
};

export function pastTime(value:string,now=Date.now()):number{
  const match=/^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if(!match)return NaN;
  const date=new Date(now);
  date.setHours(Number(match[1]),Number(match[2]),0,0);
  if(date.getTime()>now)date.setDate(date.getDate()-1);
  return date.getTime();
}
