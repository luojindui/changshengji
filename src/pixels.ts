// One character per pixel. Sprite origins sit on the stone path.
const ink: Record<string,string> = {
 k:'#171831',n:'#303052',b:'#494d72',g:'#a2b2d2',w:'#fff9e6',s:'#ffcb95',
 p:'#dd856a',t:'#12536a',j:'#12958d',m:'#63e5c1',y:'#ffca4c',r:'#d4393c',o:'#ff782d'
}
export type Pose='sit'|'idle'|'run'|'cast'|'pick'|'brace'|'recoil'

export function pixels(name:Pose|'fox'|'foxIdle'|'wolf'|'boss'|'mouse'|'rock'|'sword'|'herb'|'shadow'|'stag'|'lava'|'turtle'|'roc',i=0,robe=-1){
 const tile=document.createElement('canvas')
 tile.width=64;tile.height=64
 const c=tile.getContext('2d')!
 const silk=robe===4?{...ink,t:'#363b83',j:'#5965b7',m:'#d6e6ff',g:'#afb5ee'}:
  robe===1?{...ink,t:'#563e42',j:'#986247',m:'#eeb36d',g:'#d5b08b'}:ink
 function stamp(x:number,y:number,rows:string[],palette=silk){
  rows.forEach((row,dy)=>[...row].forEach((key,dx)=>{
   if(palette[key]){c.fillStyle=palette[key];c.fillRect(32+x+dx,64+y+dy,1,1)}
  }))
 }
 const wave=[0,-1,0,1][i],step=[-3,0,3,0][i]
 if(name==='shadow'){
  c.fillStyle='#10173375';c.beginPath();c.ellipse(32,60,14,3,0,0,7);c.fill()
 }else if(name==='sword'){
  stamp(-14,-4,['......y','.....kyk','rykkkywyggggggggggggggggg','....kywwwwwwwwwwwwwwwwwwwww','.....kykmmmmmmmmmmmmmmmmm','......y'])
 }else if(name==='herb'){
  stamp(-9,-15,['....kkkkkk','..kkoyyyyykk','korroooooryok','krrrkkorrrrok','kyyk..krrryyk','.kk..kyyyyk','....kokkkk...kk','....kyk....kjmk','kmjkkyk...kjjk','.kjjkok.kkjtk','..kttkktjttk','....kjtjkk','..kkttkk'])
 }else if(name==='fox'||name==='foxIdle'||name==='wolf'||name==='boss'){
  const pal=name==='fox'||name==='foxIdle'?ink:{...ink,w:name==='boss'?'#c64330':'#446683',g:name==='boss'?'#7a2134':'#233957',s:name==='boss'?'#ffab22':'#a2cece',p:'#fff3aa'}
  stamp(-17,-13+wave,['..kkkkk','.kwwwwwkk','kwwggwwwwk','kgk..kwwwwk','.k....kgwwk','.......kgggk','........kkk'],pal)
  // Plant the paws under the body at rest. While running, bend each
  // leg from its shoulder so even the widest stride stays connected.
  const stride=name==='foxIdle'?0:step/3
  function paw(x:number,dx:number,far:boolean){
   const fur=far?'kgk':'kwk'
   stamp(x,-6,[fur,fur],pal)
   stamp(x+dx,-4,[fur],pal)
   stamp(x+2*dx,-3,['kkk'],pal)
  }
  paw(-8,stride,true)
  paw(-2,-stride,true)
  paw(-7,-stride,false)
  paw(-1,stride,false)
  stamp(-10,-18,[
  '..........k.....k','..........kk...kk','..........kwkkkwk','.........kwpwwspk','.........kwwwwwwk',
  '........kgwwwwkwk','...kkkkkkgwwwwkwwkk','.kkwwwwwkgwwswwwwwk','kwwwwwwwwkgwwwwkkk',
  'kwwwwwwwwgrrrrk','kwwwwwwwwgkyyk','kgwwwggwwwkyk','.kgwgkkkgwwk','..kkk...kkk'],pal)
  if(name==='boss')for(let a=0;a<4;a++)stamp(-13+a*5,-17+(a%2?wave:-wave),['...r','..rr','..or.r','.roorr','royyo','oyyo','yoo'])
 }else if(name==='mouse'){
  stamp(-16,-13,['...........kkkk','..........kppppk','......kkkkkpgppk','....kkgbbbbbbbkk','...kgbbbbbbbbggk','...kbbbbbbbbkwbgk','..kbbbbbbbbbkbbggk','p.kbbbbbbbbbggggggp','ppkbbbgkbbbbggkkkk','..kkbbbkggggkk','....kkppkkkpp'])
 }else if(name==='turtle'){
  for(const x of [-11,-6,4,10])stamp(x,-7,['ktttk','ktjtk','kjjtk','kmmjk','kwggk','kkkkk'])
  stamp(-15,-20+wave,[
   '...........k.....kk','.......kk.kyk...kyk','......kjkkjmk..kjkk..kk','.....ktmkmjmjkkymtk.kjk',
   '...kkjmjtjyjmyjmtmjktmk','..ktmtjymjjtjjyjjttjmtjk','..kjymjtjttkttjymjtjtjjjk',
   '.kjtjttkkktmtkkttjmjykttjk','kttkkkyttkjmjktykktttjtttk','kkkykttttktmtkttjjkykkktttk',
   'kyttkykkkkyyykkkkkttttkyyyk','kyykttttttktkttttttkkytjjjk','kttkyyyykyttkyyyyyyktttmmjk',
   '.kkkkttttkkkkttttttkkkkkkk','.ktggmmmmmmmmmmmmmmmmmmmgk','..kkgggggggggggggggggggkk','....kkkkkkkkkkkkkkkkkkkk'])
  stamp(6,-16+wave,['....k....kk','...kykkkkymk','..kjmmjjymk','..kmmjtjjjkk','..ktjkykjmmmk','..kttjjjttkkk','..kjjgggmmmk','.kmmjkkkkkk','.kmmgk','ktmgk','kkkk'])
 }else if(name==='roc'){
  const plumage={...ink,t:'#423983',j:'#7964bf',m:'#c6b5ff',g:'#78d4ff'}
  for(const side of [-1,1]){
   const wing=['k','kk','kmk','kjmk','ktjmk','kktjmk','kmktjmk','kjtktjmk','.kjtktjmk',
    'kkkjtktjmk','kmkkjtkjmkk','.kjtktkmgjmk','..kjtktkjgjmk','...kkjtkjgmmk','..kmmktkjmjjk',
    '...kjmmkjjjtk','....kkjtjjtk','......ktttk','.......kkk']
   stamp(side>0?1:-14,-31+wave*3,side>0?wing.map(row=>[...row.padEnd(14,'.')].reverse().join('')):wing,plumage)
   stamp(side*3-2,-10+wave,['ktjtk','kyyyk','kykyk','kk.kk'])
  }
  stamp(-6,-26+wave,['....g....g','....mg..gm','..k..mkkm','..kkkjmmkkk','...kmgwmggk',
   '...ktmwmkyykk','...ktjjmyyyyk','..kkjjgmkkkyk','..kjmmwgjmk.k','..ktjgwgmjk','..ktjmgmjjk',
   '...kjmgmjtk','...ktjgjtk','....ktmtk','.....ktk','.....kk'],plumage)
 }else if(name==='stag'){
  stamp(-13,-32,[
   '...............m......w','..............wm...m..m..m','...........m..mw..m..mw.m',
   '...........wm..wwmw..wwm','............wm..wm...mw..m','.............mwwwm..mwmwm',
   '.................wm.mw','.............gg...wmw..g','..............wggggggggw',
   '...............kwmmmwwk','...............kwwwwwwk','..............ktwwgwwkkk',
   '..............ktwgwkwwwkk','.............ktwgmggwwwwk','.............kgwmwggkkkk',
   'kwk.........kgmwwygk','kgwkkkkkkkkkgmwwgyk','.kwwwwwwwwwwwwmgyk',
   '..kgwmgwwmgwwwgyk','..kgmwggwggwwwwgk','..ktggggggggwwgk',
   '..ktggttttttggk','..kgwkk...kkwgk','..kwkkk....kgwk','..kgkkk....kwgk',
   '.kgk.kgk...kgkgk','.kwk.kwk...kwkwk','.kgk.kgk...kgkgk','.ktk.ktk...ktktk',
   '.kmk.kmk...kmkmk','.kkk.kkk...kkkkk','.kkk.kkk...kkkkk'])
 }else if(name==='rock'||name==='lava'){
  if(name==='lava'){
   for(const side of [-1,1])stamp(side*10-5,-21+wave,['..r...r','..or.rr','.koyyrok','kbbbyrbnk','knnoyrbnk','knnbornnk','kgnnonnnk','krggobnnk','korbbrrnk','kyorrornk','kbboyornk','knbbrnnnk','.kkkkkkk'])
   stamp(-9,-28,['.o.............o','.yr....o......ry','.kyo..oyo...oyk','..koyyyyyyyyok','..kbbboorbbbnk','..knnooyonnnnk'])
  }
  stamp(-10,-23,['....kkkkkkkkkk','...kgggggggbbbk','..kgbbbbbbbbbnk','..kbnkkkkkkknnk','..kbkyykkkyyknk','..knkkkkkkkkknk','...knnggggnnnk','..kkbbbbbbbbbbkk','kkggkkggggggkkggkk','kgbbnkbbbbbbkgbbnk','kbbbnknbyybknbbbnk','knnnnknbyybknnnnnk','kgggbknnbbnkkgggbk','kbbbnkggggggkbbbnk','knnnnkbbbbbnknnnnk','.kkkkknnnnnnkkkkk','....kbbkkkbbbk','...kbbbk.kbbbk','..kgggbk.kgggbk','..kbbbnk.kbbbnk','..knnnnk.knnnnk','..kkkkkk.kkkkkk'])
  if(name==='lava')stamp(-6,-16,['.....o','....oyo','...oywyo','..royyyo','...royo','....ro','..orr....ro','.yo.......or'])
 }else{
  const seated=name==='sit'||name==='pick',run=name==='run'
  const y=seated?7+wave:run?-Math.abs(wave):name==='brace'?1:name==='recoil'?2:0
  const x=run?3:name==='pick'?4:name==='recoil'?-3:name==='cast'?2:0
  if(!seated)for(const side of [-1,1]){
   const foot=side*(run?step*2:4)
   stamp(foot-2,-9+(run&&side*wave>0?-3:0),['kbbbk','knnnk','kngk','knnk','knnk','ktjk','knnk','knnnkk','kkkkkk'])
  }
  stamp(-24+x,-32+y+wave,[
   '.............kkkkkk','...........kkbbnnnnkk','.........kkbnnnnnkkk','........kbnnnkkk','.......kbnnkk','.....kkbnkk','...kkbnkk','kkknnkk','.kkkk'])
  stamp(x-9,-38+y,[
   '...kkkkk','..knbbbnk','..kbnknnk','...kkyyykkkk','...kyyknbbbbkk','..kkknnnbbnnnnk','..kknbnbnnnnnnnk',
   '.kknnbnnnnknnnkk','.kknnnnnnksknnnk','.kknnknnkspskknk','.kkknkpkssskssk','.kkknkpsssskssk',
   '..kkknkkpssssspk','...kkknkppssssk','....kkkkkpppkk','......kppsk'])
  stamp(-21,-17+y+wave,['...............rrrrrrrr','..........rrrrrr','.......rrrooo','..rrrrrr','rrr'])
  stamp(-11,-23+y,[
   '.......kttkppkk','.....kkgjmwkwwk','....kgwwwgmwwjkk','...kgwwwwwwjmgwk','...kgwwggwwmtgwk',
   '..kgwgkgwwmtgggk','..kggkkggjtgggk','.kgwgkkyyyyyyyk','kgwwkkttrrykttk','kggkkjtgggwttjmk',
   'kkkgjtkggwwwttjmk','..kmtkggwwwwwttjmk','.kjtkgwwwwwwwgttjmk','kjtkgwwwwwwwwggttjmk','kttgggggggggggggtttk','kkkkkkkkkkkkkkkkkkk'])
  if(seated)stamp(-10,-6,['..kkkkkk.....kkkkkk','.kggggwwkkkkkwwggggk','kgwwwgggwwwwwggwwwggk','kgggggttgggggttgggggk','.ktttjjjjjjjjjjttttk','..kkkkkkkkkkkkkkkkk'])
  if(robe===4)stamp(-9,-13+y,['....w.....w','...wjw...wjw','..wjwjw.wjwjw','...w.....w'])
  if(name==='cast'||name==='pick')stamp(1,-22+y,['.kkkkkkkkk....kkkk','kgwwwwwwmjkkksssssk','kgwwggwwmjsssss','kggggggwmjkkkkk','..kkkkkkk'])
  else if(name==='brace'||name==='recoil')stamp(0,-25+y,['.....kk','....kssk','....kssk','...kkjjk','..kwwmmk','.kwwggk','kgwwggk','kggggk','.kkkk'])
  else stamp(-6,-20+y,['.kkkk','kgwwgk','kgwwwgk','kgwwwwkk','kggwwgmjkkk','.kgggmjssssk','..kkkkkkkkk'])
 }
 return tile
}
