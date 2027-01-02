// The colonnade and its two wings share a single set of architectural details.
const repeat = (n: number) => Array.from({length:n}, (_,i)=>i)

function Wing() {
  return <g>
    <path fill="#98baf8" d="M-8 267 8 222h267v51Z"/>
    <path fill="#4270d7" d="M-8 261h280v10H-8z"/>
    <path fill="#d1e3ff" d="M-8 270h280v134H-8z"/>
    <path fill="#b1cdfa" d="M-8 270h280v9H-8zM-8 329h280v7H-8z"/>
    <path stroke="#f7fbff" strokeWidth="5" d="M0 326h272"/>
    {repeat(8).map(i=><g key={i} transform={'translate('+(i*33+4)+' 0)'}>
      <path d="M0 320v-28a10 10 0 0 1 20 0v28Z M0 392v-39a10 10 0 0 1 20 0v39Z" fill="#6f9af2" stroke="#f5faff" strokeWidth="3"/>
      <path d="M10 283v37m0 24v47M0 297h20M0 358h20" stroke="#d3e6ff" strokeWidth="2"/>
    </g>)}
  </g>
}

function Tree({x,y,s=1, dark=false}:{x:number;y:number;s?:number;dark?:boolean}) {
  return <g transform={'translate('+x+' '+y+') scale('+s+')'}>
    <path d="M0 0C-39 1-20-116 0-122C20-119 36-1 0 0Z" fill={dark?'#2854bd':'#729cf6'}/>
    <path d="M0 0V-122C19-115 36-5 0 0Z" fill={dark?'#163e9f':'#507ee6'}/>
    <path d="M0 24V-90M0-10l-13-16M0-34l13-15M0-48l-9-14" stroke={dark?'#112f82':'#2754b3'} strokeWidth="3" fill="none"/>
  </g>
}

export default function Campus() {
  return <svg className="login-campus" viewBox="0 0 720 500" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="lawn" x2="0" y2="1">
        <stop stopColor="#96b7ff"/><stop offset="1" stopColor="#5986ea"/>
      </linearGradient>
      <linearGradient id="dome"><stop stopColor="#93c2fd"/><stop offset="1" stopColor="#335cd0"/></linearGradient>
    </defs>
    <circle cx="365" cy="299" r="170" fill="#fff" opacity=".66"/>
    <g fill="#fff" opacity=".84" className="login-cloud">
      <path d="M-5 138Q12 96 50 108C77 45 135 66 151 107Q188 98 200 124Q229 119 250 138Z"/>
      <path d="M458 179Q474 157 514 159C532 113 585 113 608 153Q639 134 665 161Q697 126 738 156V179Z"/>
    </g>
    <g className="login-flight">
      <path d="M48 212C111 213 161 170 198 145S290 113 267 83C243 55 185 116 288 122S510 64 577 46" fill="none" stroke="#729af4" strokeWidth="2.3"/>
      <g className="login-plane">
        <path d="M542 41 659 4 592 59Z" fill="#659aff"/>
        <path d="M581 55 659 4 593 80Z" fill="#183eae"/>
        <path d="M593 80 592 59 659 4Z" fill="#88afff"/>
        <path d="M592 59 659 4 636 81Z" fill="#315bea"/>
      </g>
    </g>
    <path d="M110 48q9 0 14 7q6-10 19-10M148 71q6 0 10 5q7-7 12-7M485 130q6 0 10 5q7-7 12-7" stroke="#6690ec" fill="none" strokeWidth="3" strokeLinecap="round"/>
    <path fill="#bad5ff" d="M0 202q41-25 65 4q26-47 70 4q38-36 78 16q67-54 116 22h112q17-64 74-26q27-46 68-16q30-61 75-12q24-52 65-19v248H0Z"/>
    <Wing/><g transform="translate(720 0) scale(-1 1)"><Wing/></g>
    <path d="M304 237v-81h112v81" fill="#e7f2ff"/>
    <path d="M309 169h102v55H309z" fill="#91b6f7"/>
    {repeat(5).map(i=><path key={i} d={'M'+(320+i*20)+' 220v-33a6 6 0 0 1 12 0v33'} fill="#4369cc" stroke="#daebff" strokeWidth="3"/>)}
    <path d="M360 57v42" stroke="#3e63c7" strokeWidth="3"/>
    <path d="M361 57q19-7 36 3l-7 8 7 9q-21-8-36-3Z" fill="#3868ef"/>
    <path d="M307 160Q310 114 360 93Q410 114 413 160Z" fill="url(#dome)"/>
    <path d="M337 160q0-39 23-67q23 28 23 67" fill="#396ad6"/>
    <path d="M300 159h120v10H300z" fill="#426ad1"/>
    <path d="M297 156h126v5H297zM304 170h112v5H304z" fill="#f6fbff"/>
    <path d="M236 266h248v136H236z" fill="#769be6"/>
    <path d="M254 286h212v115H254z" fill="#4b74d1"/>
    {repeat(5).map(i=><path key={i} d={'M'+(269+i*39)+' 400v-67a13 13 0 0 1 26 0v67Z'} fill="#284dac"/>)}
    {repeat(6).map(i=><g key={i} transform={'translate('+(251+i*39)+' 0)'}>
      <path fill="#eef6ff" d="M-8 288H8v106H-8z"/>
      <path fill="#bfd8ff" d="M3 288h6v105H3zM-11 292h22v8h-22z"/>
      <path fill="#fff" d="M-13 287h26v6h-26zM-12 388h24v9h-24z"/>
    </g>)}
    <path d="M227 275h266v13H227z" fill="#d3e6ff"/>
    <path d="M216 273l144-75 144 75Z" fill="#bad4ff" stroke="white" strokeWidth="9"/>
    <path d="M209 271l151-79 151 79" stroke="#3b66ce" strokeWidth="7" fill="none"/>
    <circle cx="360" cy="241" r="23" fill="white" stroke="#4975da" strokeWidth="5"/>
    <path d="M360 226v15l10 6" fill="none" stroke="#305bc5" strokeWidth="4" strokeLinecap="round"/>
    <path fill="url(#lawn)" d="M0 399h720v101H0z"/>
    <path d="M292 420l-115 80h366l-115-80" fill="#cedfff"/>
    {repeat(4).map(i=><path key={i} d={'M'+(239-i*8)+' '+(396+i*8)+'h'+(242+i*16)} stroke={i%2?'#779feb':'#eff6ff'} strokeWidth="8"/>)}
    {[false,true].map(flip=><g key={String(flip)} transform={flip?'translate(720 0) scale(-1 1)':''}>
      <Tree x={112} y={375} s={1.72}/><Tree x={203} y={392} s={.92}/>
      <Tree x={42} y={397} s={1.65} dark/><Tree x={158} y={404} s={1.2} dark/>
      <path d="M0 357q41-32 84 31q49-11 64 25q80-28 110 27H0Z" fill="#3461cb"/>
      <path d="M0 383q49-15 80 33q85-19 97 32q50-19 75 15L106 500H0Z" fill="#2148ad"/>
      <path d="M0 424q54-20 75 37q70-24 97 39H0Z" fill="#163785"/>
    </g>)}
  </svg>
}
