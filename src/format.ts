export const formatAmount=(value:number,locale='en-US')=>value.toLocaleString(locale,{
  minimumSignificantDigits:2,
  maximumSignificantDigits:2,
  useGrouping:false,
});
