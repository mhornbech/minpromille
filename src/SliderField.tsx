import {useId,useState} from 'react';
import {pastTime} from './time';
import {formatAmount} from './format';

type Props={label:string;value:string;onChange:(value:string)=>void;min?:number;max?:number;step?:number;sliderStep?:number;time?:boolean;disabled?:boolean;adjustment:number;timestamp?:number;onTimestampChange?:(timestamp:number)=>void};

export function SliderField({label,value,onChange,min=0,max=100,step=0.1,sliderStep=step,time=false,disabled=false,adjustment,timestamp,onTimestampChange}:Props){
  const id=useId();
  const [base,setBase]=useState(()=>time?(timestamp??Date.now()):Number(value));
  const position=time?((timestamp??base)-base)/60000:Number(value)-base;
  const unit=time?' min':label.includes('cl')?' cl':' %';
  const [selectedValue]=useState(()=>Number(value));
  if(!time){
    const upper=selectedValue*2;
    const format=formatAmount;
    return <fieldset className="sliderfield" disabled={disabled}>
      <div className="sliderheading"><label htmlFor={id}>{label}</label><input id={id} type="number" required min={min} max={max} step="any" value={value} onChange={e=>onChange(e.target.value)} onBlur={()=>{if(value.trim()!==''&&Number.isFinite(Number(value)))onChange(format(Number(value)));}}/></div>
      <input type="range" aria-label={label+' – justering'} aria-valuetext={`${format(Number(value))}${unit}`} min={0} max={30} step={1} disabled={disabled||upper===0} value={upper>0?Math.max(0,Math.min(30,Number(value)/upper*30)):0} onChange={e=>onChange(format(Number(e.target.value)/30*upper))}/>
      <div className="sliderlimits" aria-hidden="true"><span>{format(0)}{unit}</span><span>{format(selectedValue)}{unit}</span><span>{format(upper)}{unit}</span></div>
    </fieldset>;
  }
  return <fieldset className="sliderfield" disabled={disabled}>
    <div className="sliderheading"><label htmlFor={id}>{label}</label><input id={id} type={time?'time':'number'} required min={time?undefined:min} max={time?undefined:max} step={time?60:step} value={value} onChange={e=>{if(!time||e.target.value){onChange(e.target.value);if(e.target.value)setBase(time?pastTime(e.target.value):Number(e.target.value));}}}/></div>
    <input type="range" aria-label={label+' – justering'} aria-valuetext={`${position>0?'+':''}${Number(position.toFixed(1))}${unit}, ${value}${time?'':label.includes('cl')?' cl':' %'}`} min={-adjustment} max={adjustment} step={time?4:sliderStep} value={Number.isFinite(position)?Math.max(-adjustment,Math.min(adjustment,position)):0} onChange={e=>{
      const next=Number(e.target.value);
      if(time){onTimestampChange?.(Math.min(Date.now(),base+next*60000));}
      else onChange(String(Number(Math.max(min,Math.min(max,base+next)).toFixed(step<1?1:0))));
    }}/>
    <div className="sliderlimits" aria-hidden="true"><span>−{adjustment}{unit}</span><span>0</span><span>+{adjustment}{unit}</span></div>
  </fieldset>;
}
