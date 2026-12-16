// Small, side-effect-free bridge shared with the geometry workers. Only the
// browser entry loads the dictionary; workers and Node tools keep source labels.
let dictionary, column = -1
export const choices = ['zh','en','ja']
export function preferred(languages,manual){
  if(choices.includes(manual)) return manual
  for(const tag of languages || []){
    const language = String(tag).toLowerCase().split(/[-_]/)[0]
    if(choices.includes(language)) return language
  }
  return 'en'
}
export function activate(messages,language){
  dictionary=messages
  column=choices.indexOf(language)-1
}
export function tr(source,values){
  const copy=column<0?source:dictionary?.[source]?.[column]??source
  return values ? copy.replace(/\{(\w+)\}/g,(_,key)=>values[key]) : copy
}
