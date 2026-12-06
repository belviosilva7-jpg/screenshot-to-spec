import {describe,it,expect} from 'vitest';
import {dateKey,shiftDate,filterMatches,type Match} from '@/lib/football';
describe('Calendar data integrity',()=>{
 it('never creates matches when the provider has none',()=>{expect(filterMatches([],'','all','all')).toEqual([])});
 it('next seven day boundary advances exactly seven calendar days',()=>{expect(dateKey(shiftDate(new Date(2026,11,6,12),7))).toBe('2026-12-13')});
 it('only marks actual in-play or paused matches as live',()=>{const base:Match={id:1,home_team:'test',away_team:'test',competition:'test',country:null,kickoff:'2026-12-06T12:00:00Z',status:'SCHEDULED',home_score:null,away_score:null,updated_at:'2026-12-06T12:00:00Z',source_id:'test'};expect(filterMatches([base,{...base,id:2,status:'IN_PLAY'},{...base,id:3,status:'PAUSED'}],'','all','live').map(m=>m.id)).toEqual([2,3])});
});
