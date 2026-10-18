// Keep a zero baseline beside the curve, without hours of empty time at either end.
export function trimZeroMeasurements<T extends {bac:number}>(points:T[]):T[]{
  const first=points.findIndex(point=>point.bac>0);
  if(first===-1)return points.slice(0,2);
  let last=points.length-1;
  while(points[last].bac===0)last--;
  return points.slice(Math.max(0,first-1),last+2);
}
