/* The only place math progress is read or written. To sync devices later, change load() and store() here. */
"use strict";
window.Save=(()=>{
  const KEY="victor-math-v1";let data=null;
  const load=()=>{if(data)return data;try{data=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!data||typeof data!=="object")data={v:1,view:"",last:null,lessons:{}};data.lessons=data.lessons||{};return data};
  const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}};
  const lesson=(course,id)=>{const d=load(),k=course+"/"+id;return d.lessons[k]||(d.lessons[k]={screen:0,step:0,quiz:null,cards:{},practice:{right:0,tried:0},game:0,done:false})};
  return {
    lesson,
    /* Save.set("trig","11",{step:3}) */
    set(course,id,patch){Object.assign(lesson(course,id),patch);const d=load();d.last={course,id};if(!/^(review|final|exam)/.test(id))(d.lasts=d.lasts||{})[course]=id;store()},
    card(course,id,card,state){lesson(course,id).cards[card]=state;store()},
    get view(){return load().view},set view(v){load().view=v;store()},
    get last(){return load().last},
    /* the lesson to resume in one course */
    lastIn(course){const d=load();return (d.lasts||{})[course]||(d.last&&d.last.course===course?d.last.id:null)}
  };
})();
