import {useId,useState} from 'react';
import {pastTime} from './time';
import {formatAmount} from './format';

type Props={label:string;value:string;onChange:(value:string)=>void;min?:number;max?:number;time?:boolean;disabled?:boolean;adjustment?:number;timestamp?:number;onTimestampChange?:(timestamp:number)=>void};

export function SliderField({label,value,onChange,min=0,max=100,time=false,disabled=false,adjustment=60,timestamp,onTimestampChange}:Props){
  const id=useId();
  const [base,setBase]=useState(()=>time?(timestamp??Date.now()):Number(value));
  const position=time?((timestamp??base)-base)/60000:Number(value)-base;
  const unit=time?' min':label.includes('cl')?' cl':' %';
  const [selectedValue]=useState(()=>Number(value));
  if(!time){
    const lower=selectedValue*0.5;
    const upper=selectedValue*1.5;
    const span=upper-lower;
    const format=formatAmount;
    return <fieldset className="sliderfield" disabled={disabled}>
      <div className="sliderheading"><label htmlFor={id}>{label}</label><input id={id} type="number" required min={min} max={max} step="any" value={value} onChange={e=>onChange(e.target.value)} onBlur={()=>{if(value.trim()!==''&&Number.isFinite(Number(value)))onChange(format(Number(value)));}}/></div>
      <input type="range" aria-label={label+' – justering'} aria-valuetext={`${format(Number(value))}${unit}`} min={0} max={20} step={1} disabled={disabled||span===0} value={span>0?Math.max(0,Math.min(20,(Number(value)-lower)/span*20)):0} onChange={e=>onChange(format(lower+Number(e.target.value)/20*span))}/>
      <div className="sliderlimits" aria-hidden="true"><span>{format(lower)}{unit}</span><span>{format(selectedValue)}{unit}</span><span>{format(upper)}{unit}</span></div>
    </fieldset>;
  }
  return <fieldset className="sliderfield" disabled={disabled}>
    <div className="sliderheading"><label htmlFor={id}>{label}</label><input id={id} type="time" required step={60} value={value} onChange={e=>{if(e.target.value){onChange(e.target.value);setBase(pastTime(e.target.value));}}}/></div>
    <input type="range" aria-label={label+' – justering'} aria-valuetext={`${Number(position.toFixed(1))}${unit}, ${value}`} min={-adjustment} max={0} step={adjustment/20} value={Number.isFinite(position)?Math.max(-adjustment,Math.min(0,position)):0} onChange={e=>{
      const next=Number(e.target.value);
      onTimestampChange?.(Math.min(Date.now(),base+next*60000));
    }}/>
    <div className="sliderlimits" aria-hidden="true"><span>−{adjustment}{unit}</span><span>−{adjustment/2}{unit}</span><span>0{unit}</span></div>
  </fieldset>;
}
