import {test,expect} from 'vitest'
import {fresh,stats,advance,spar} from './engine'
import {check} from './save'
import {guide,mark,summarize,legacyProfile} from './journey'

const profile={name:'云川',root:1,talent:0,guide:true}

test('旧档保留原属性，新档拒绝无效道号和天赋',()=>{
 const {profile:old,...raw}=fresh(1)
 expect(check(raw).profile).toEqual(legacyProfile())
 expect(stats(check(raw))).toEqual({max:100,atk:12,def:3})
 for(const change of [{name:' '},{talent:-1},{root:6},{guide:1}]){
  expect(()=>check({...raw,profile:{...old,...change}})).toThrow()
 }
})

test('木灵根与剑心通明在试剑和实战一致',()=>{
 const s=fresh(1,profile)
 expect(s.hp).toBe(120)
 expect(stats(s).atk).toBe(15)
 expect(spar(s.equip,true,0,0,30,s.arts,s.profile).stats).toEqual(stats(s))
})

test('水灵根和道体叠加，读档不重复发放修为',()=>{
 const s=fresh(1,{...profile,root:2,talent:2})
 advance(s,5001)
 expect(s.xp).toBe(13)
 const loaded=check(structuredClone(s))
 advance(loaded,5001)
 expect(loaded.xp).toBe(13)
 advance(s,120001)
 advance(loaded,120001)
 expect(loaded).toEqual(s)
})

test('引导根据存档跳过已完成的步骤',()=>{
 const s=fresh(1,profile)
 expect(guide(s).current?.[3]).toBe('洞府')
 s.arts.field=60
 advance(s,60001)
 expect(guide(s).current?.[3]).toBe('宗门')
})

test('归来只统计离开后的装备和资源变化',()=>{
 const s=fresh(1,profile)
 s.gold=20
 const before=mark(s)
 s.gold-=5;s.bag[0]++
 const report=summarize(s,before,60)
 expect(report.items[0]).toBe(1)
 expect(report.changes).toContainEqual(['灵石',-5])
 expect(report.news).toEqual([])
})
