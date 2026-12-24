import {expect,test} from 'vitest'
import {fresh,advance} from './engine'
import {answer,invite} from './visits'
import {check} from './save'
test('离线拜帖、读档、重复回复均不重复发奖',()=>{
 const s=fresh(1)
 advance(s,120001)
 expect(s.visits[3]).toBe(1)
 answer(s,3,1)
 const copy=check(structuredClone(s))
 answer(copy,3,1)
 invite(copy)
 expect(copy).toEqual(s)
 expect(copy.arts.grass).toBe(3)
})
test('论剑影响修士成长和交情，无法再领取玄铁',()=>{
 const s=fresh(1)
 s.kills=3
 invite(s)
 answer(s,1,0);answer(s,1,1)
 expect(s.realm.people[1]).toMatchObject({favor:25,xp:30})
 expect(s.arts.ore).toBe(0)
})
