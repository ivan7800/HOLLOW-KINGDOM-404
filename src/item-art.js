import { items } from '../data/items.js'
import { itemGrade } from './inventory.js'
// Original, locally authored vector silhouettes; no image requests or external assets.
const art={
 sword:'<path d="M37 9 44 5 43 16 24 39 18 34Z"/><path class="fine" d="M39 12 23 34M13 30l15 13M18 37 8 49l5 4 11-13"/><circle cx="10" cy="51" r="3"/>',
 mace:'<path d="M27 21 17 47 21 50 32 25Z"/><path d="m23 8 9-4 12 5 4 11-8 10-13-2-8-10Z"/><path class="fine" d="m32 4 2 23m-11-18 17 16m4-16-18 15"/>',
 bow:'<path class="fine" d="M12 5Q52 10 43 32Q39 47 12 57L23 31ZM10 31H53l-8-5m8 5-8 5"/><path d="M26 26 31 26 31 37 26 37Z"/>',
 staff:'<path d="M28 17h4l-3 40h-4Z"/><path class="fine" d="M30 22C13 19 14 4 30 5c16 0 17 14 5 16"/><path d="m30 7 6 8-6 7-6-7Z"/>',
 sickle:'<path d="M10 47 21 26 26 28 15 50ZM21 26C5 18 15 1 36 7 24 6 19 15 27 22L33 24 27 31Z"/><path d="m38 50 8-24 5 1-8 25ZM46 26C34 18 39 7 55 5 48 10 47 17 55 22l-5 8Z"/>',
 buckler:'<circle cx="32" cy="31" r="22"/><circle class="fine" cx="32" cy="31" r="17"/><circle cx="32" cy="31" r="6"/><path class="fine" d="M32 14v5m0 24v5M15 31h5m24 0h5"/>',
 pavise:'<path d="M13 8 32 4 51 8 49 43 32 57 15 43Z"/><path class="fine" d="M32 8v43M19 12l13 6 13-6"/>',
 mirror:'<path d="M32 4 50 15 53 38 32 57 11 38 14 15Z"/><path class="fine" d="m32 10 14 10 3 16-17 15-17-15 3-16Z M20 36l19-20m-10 28 14-16"/>',
 targe:'<path d="M32 6Q54 8 53 31Q51 49 32 57 13 49 11 31 10 8 32 6Z"/><path class="fine" d="M17 20 47 42M47 20 17 42"/><circle cx="32" cy="31" r="5"/>',
 habit:'<path d="m23 9 9 4 9-4 13 12-9 10-5-8 9 33H15l9-33-5 8-9-10Z"/><path class="fine" d="M32 14v39M21 39h22"/>',
 mail:'<path d="M22 8 32 14 42 8 53 18 47 30 42 25v29H22V25l-5 5-6-12Z"/><path class="fine" d="M24 24h16m-16 7h16m-16 7h16m-16 7h16M27 22v28m10-28v28"/>',
 plate:'<path d="M22 9 32 15 42 9 52 21 45 34 43 51 32 57 21 51 19 34 12 21Z"/><path class="fine" d="m19 21 13 7 13-7M32 28v23M21 39l11 6 11-6"/>',
 shroud:'<path d="M32 4 47 18 52 55 12 55 17 18Z"/><path class="fine" d="M32 10 23 24 32 29 41 24ZM25 32l-7 19m21-19 7 19M32 31v21"/>',
 medal:'<path class="fine" d="M12 5 27 29M52 5 37 29"/><circle cx="32" cy="39" r="16"/><path class="fine" d="m32 27 9 12-9 12-9-12Z"/>',
 signet:'<ellipse class="fine" cx="32" cy="38" rx="18" ry="15"/><path d="m17 16 15-10 15 10-6 16H23Z"/><path class="fine" d="M25 19h14m-7-7v14"/>',
 ring:'<circle class="fine" cx="32" cy="35" r="19"/><path d="m32 4 10 11-10 9-10-9Z"/><path class="fine" d="M32 6v14"/>',
 brooch:'<path d="M32 4 39 21 57 19 44 33 55 50 37 45 32 59 25 45 9 50 20 33 7 19 25 21Z"/><circle class="fine" cx="32" cy="32" r="11"/>',
 choker:'<path class="fine" d="M8 11Q10 47 32 50Q54 47 56 11M14 11Q16 38 32 42Q48 38 50 11"/><path d="m32 33 10 13-10 12-10-12Z"/>',
 needle:'<path d="m32 4 7 21-7 30-7-30Z"/><path class="fine" d="M11 45 26 30M53 45 38 30M32 6v44"/>',
 mending:'<path d="M27 11h10v15h15v10H37v15H27V36H12V26h15Z"/><path class="fine" d="M8 9 18 19m38-10L46 19M8 54l10-10m38 10L46 44"/>',
 corona:'<circle class="fine" cx="32" cy="32" r="19"/><circle cx="32" cy="32" r="8"/><path class="fine" d="M32 3v10m0 38v10M3 32h10m38 0h10M11 11l8 8m26 26 8 8m0-42-8 8M19 45l-8 8"/>',
 mantle:'<path d="m32 6 21 10-3 25-18 16-18-16-3-25Z"/><path class="fine" d="M32 14v34M20 24l12 9 12-9"/>',
 lamp:'<path d="M23 18h18l6 29H17Z"/><path class="fine" d="M23 18V10q9-10 18 0v8M17 47h30M32 23v20"/><path d="m32 25 5 10-5 8-5-8Z"/>',
 fan:'<path d="m32 53-23-40 8-3 16 33ZM32 53 28 5h8ZM32 53 47 10l8 3Z"/><path class="fine" d="M12 33q20-18 40 0"/>',
 heal:'<path d="M23 7h18v10l-4 5 12 12v15l-9 8H24l-9-8V34l12-12-4-5Z"/><path class="fine" d="M20 35h24M32 39v12m-6-6h12"/>',
 mana:'<path d="M27 5h10v14L48 35v16l-16 7-16-7V35l11-16Z"/><path class="fine" d="M20 39q6-5 12 0t12 0M26 46q6-4 12 0"/>',
 stamina:'<path d="M19 13h26l6 38-9 6H22l-9-6Z"/><path class="fine" d="M18 13 24 7h16l6 6M33 21l-9 16h10l-4 14 12-19H31Z"/>',
 buff:'<path d="M32 5 50 33q6 21-18 25Q8 54 14 33Z"/><path class="fine" d="M32 22 24 39l8 11 8-11Z"/>',
 ward:'<path d="M12 25h40v23l-8 8H20l-8-8Z"/><path d="M10 17h44v8H10Z"/><path class="fine" d="M24 34h16v13H24Z"/>',
 echo:'<path d="M13 43h38l-8 13H21Z"/><path class="fine" d="M25 39c-9-11 13-10 5-23s7-11 7-11M39 39c9-11-6-14 3-23"/>',
 antidote:'<path class="fine" d="M17 55 48 9M24 44Q4 44 12 27q15 0 17 10M32 33Q26 10 43 12q5 14-11 21M39 24q16 4 20-9"/><path d="m19 46 8 6-7 7-8-3Z"/>',
 pure:'<path d="M25 7h14v12l9 12v21l-16 6-16-6V31l9-12Z"/><path class="fine" d="M21 34h22M32 38l7 7-7 7-7-7Z"/>',
 ore:'<path d="m8 38 14-24 19-4 15 21-7 22-27 4Z"/><path class="fine" d="m22 14 9 20 10-24M8 38l23-4 25-3M31 34l-9 23m9-23 18 19"/>'
}
const families=[['sword','mace','bow','staff','sickle'],['buckler','pavise','mirror','targe'],['habit','mail','plate','shroud'],['medal','signet','ring','brooch','choker'],['needle','mending','corona','mantle','lamp','fan']]
const hues=['#aebaca','#d48052','#8dc9df','#ad98df','#9dbd75']
const supplyHues={heal:'#ce7977',mana:'#83b8e3',stamina:'#aaca84',buff:'#d9a968',ward:'#c8ae7e',echo:'#b59de2',antidote:'#9dbd75',pure:'#c4d5dc',ore:'#9c9b9b'}
export function itemArt(id){
 const it=items[id]
 if(!it)return null
 const n=Number(id.slice(1)),slot=it.slot
 const index=slot===0?it.style:slot===4?it.mode:n%families[slot]?.length
 const family=slot===5?it.effect:families[slot][index]
 const color=slot===5?supplyHues[family]:slot===0||slot===4?hues[it.el]:slot===2?hues[it.res]:slot===3?hues[it.attr%5]:'#d4b481'
 return {family,color,grade:itemGrade(it),variant:n%7}
}
export function itemIllustration(id){
 const a=itemArt(id)
 if(!a)return ''
 return '<svg class="hk-item-art grade-'+a.grade+'" viewBox="0 0 80 80" aria-hidden="true" focusable="false" style="--item-ink:'+a.color+'"><rect class="art-frame" x="1" y="1" width="78" height="78" rx="5"/><path class="art-corner" d="M4 19V4h15M61 4h15v15M76 61v15H61M19 76H4V61"/><circle class="art-halo" cx="40" cy="40" r="'+(28+a.variant%3)+'"/><g transform="translate(8 8)" class="art-object">'+art[a.family]+'</g><path class="art-mark" d="M34 73h12m-6-3v6"/></svg>'
}
