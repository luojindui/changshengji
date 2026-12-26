import {test,expect} from 'vitest'
import {fresh,stats,advance,spar} from './engine'
import {check} from './save'
import {record} from './world'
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
 expect(report.friendUpdate).toBeUndefined()
})

test('归山显示离开期间的故人进展，拜帖与普通切磋不挤走林晚舟的故事',()=>{
 const s=fresh(1,profile)
 const start=mark(s)
 advance(s,5600_001)
 const away=summarize(s,start,5600)
 expect(away.friendUpdate).toMatchObject({person:0,msg:'林晚舟炼成结金丹，开始闭关。'})
 const next=mark(s)
 advance(s,28800_001)
 expect(summarize(s,next,23200).friendUpdate).toMatchObject({person:0,msg:'林晚舟突破金丹！'})
 expect(away.friendUpdate?.msg).toContain('开始闭关')
 expect(summarize(s,mark(s),30).friendUpdate).toBeUndefined()
})

test('没有林晚舟的进展时，归山选取最近一位突破的故人',()=>{
 const s=fresh(1,profile)
 const start=mark(s)
 record(s,'赵无极突破。',1,0,2)
 const recent=record(s,'沈青禾突破。',3,0,2)
 record(s,'沈青禾与赵无极切磋。',3,0,3,1)
 record(s,'筑基成功。',-1,0,2)
 expect(summarize(s,start,60).friendUpdate).toEqual(recent)
})
