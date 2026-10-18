// Small drink illustrations share a palette and proportions across platforms.
export function DrinkIcon({name,emoji}:{name:string;emoji:string}){
const bottle=name.toLocaleLowerCase('da-DK')==='flaskeøl'&&['🍺','🍾'].includes(emoji);
const beer=['🍺','🍻'].includes(emoji);
const shot=emoji==='🥃';
const white=emoji==='🥂';const wine=white||emoji==='🍷';
if(!bottle&&!beer&&!shot&&!wine)return <>{emoji}</>;
return <svg className="drinkicon" viewBox="0 0 32 36" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
{bottle?<><path d="M13 3h6v9l4 6v14H9V18l4-6Z" fill="#78502c" stroke="#d6b077" strokeWidth="1.5"/><path d="M12 2h8v4h-8Z" fill="#d4b35a"/><path d="M10 21h12v8H10Z" fill="#f5e4bd"/><path d="M14 9v6l-3 5" fill="none" stroke="#ba8a51" strokeWidth="2"/></>:
shot?<><path d="m9 9 3 24h12l3-24Z" fill="#d9f0f5" fillOpacity=".25" stroke="#d9f0f5" strokeWidth="1.5"/><path d="m11 20 1.5 12h11l1.5-12Z" fill="#edbc62"/><ellipse cx="18" cy="9" rx="9" ry="2.5" fill="#bce2e9" fillOpacity=".35" stroke="#d9f0f5"/><path d="m13 13 1 5" stroke="#fff" strokeWidth="1.5"/></>:
wine?<><path d="M8 3h16l-1 11c-.5 5-3 7-7 7s-6.5-2-7-7Z" fill="#d9f0f5" fillOpacity=".18" stroke="#d9f0f5" strokeWidth="1.5"/><path d="m9.5 11 .4 3c.5 4 2.5 6 6.1 6s5.6-2 6.1-6l.4-3Z" fill={white?'#f0d184':'#b54c67'}/><path d="M16 22v10m-6 1h12" stroke="#d9f0f5" strokeWidth="2"/></>:
<><path d="M24 11h3c4 0 4 13 0 13h-3" fill="none" stroke="#d9f0f5" strokeWidth="3"/><path d="M6 9h18v23H6Z" fill="#e9af43" stroke="#f5db9a" strokeWidth="1.5"/><path d="M6 12C0 8 5 3 9 5c2-5 8-4 9-1 6-2 10 5 6 8Z" fill="#fff2d9"/><path d="M11 16v11m6-11v11" stroke="#f9d880" strokeWidth="2"/></>}
</svg>;
}
