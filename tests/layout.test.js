import test from "node:test";
import assert from "node:assert/strict";
import { BOARD_VIEWS, renderableFigure, SLOTS, TEAMS } from "../js/demo.js";
import { animateCharacters } from "../js/3d/animations.js";

test("stranu a pohled určuje původní ID stanoviště, včetně karty vyložené soupeřem",()=>{
  for(const [i,team] of TEAMS.entries()){
    const row=SLOTS.filter(slot=>slot.team===team);
    assert.deepEqual(row.map(slot=>slot.id),[0,1,2].map(n=>team+"-"+n));
    for(const [n,slot] of row.entries()){
      const card=renderableFigure({id:"negative_001",model:"merchant",slot:slot.id,owner:TEAMS[1-i]});
      const [x,,z]=card.position;
      const [eyeX,,eyeZ]=BOARD_VIEWS[team].eye;
      const distance=Math.hypot(eyeX-x,eyeZ-z);
      assert.ok(Math.cos(card.facing)*z>0);
      assert.ok(Math.abs(Math.cos(card.facing)-(eyeZ-z)/distance)<1e-10);
      assert.ok(Math.abs(Math.sin(card.facing)-(eyeX-x)/distance)<1e-10);
      if(n)assert.ok(x-row[n-1].position[0]>3);
      const character={
        userData:{card,baseY:card.position[1],model:{userData:{legs:[]}}},
        position:{x,y:card.position[1],z},rotation:{},scale:{set(){},setScalar(){},multiplyScalar(){}}
      };
      animateCharacters([character],0,false,card.id);
      assert.ok(Math.abs(character.position.z)>Math.abs(z));
      for(const reduced of [false,true]){
        animateCharacters([character],2,reduced,card.id);
        assert.equal(character.position.x,x);
        assert.equal(character.position.z,z);
        assert.ok(Math.abs(character.rotation.y-card.facing)<=.06);
      }
    }
  }
});

test("týmové pohledy mají mírný nadhled a rozhodčí vidí střed mezi kolejemi",()=>{
  for (const team of TEAMS) {
    const {eye,aim}=BOARD_VIEWS[team];
    const distance=Math.hypot(eye[0]-aim[0],eye[2]-aim[2]);
    const pitch=Math.atan2(eye[1]-aim[1],distance)*180/Math.PI;
    assert.ok(pitch>=10 && pitch<=22);
    assert.ok(SLOTS.filter(slot=>slot.team===team).every(slot=>Math.sign(slot.position[2])===Math.sign(aim[2])));
  }
  assert.equal(BOARD_VIEWS.judge.aim[2],0);
  assert.ok(BOARD_VIEWS.judge.eye[1]>BOARD_VIEWS[TEAMS[0]].eye[1]);
});

test("osobnost sdílí stanoviště s týmovou řadou a soupeř dostane jiné volné místo",async()=>{
  const {allowedSlots,supportSeat}=await import("../js/demo.js");
  for(const team of TEAMS){
    const opponent=TEAMS.find(t=>t!==team);
    const game={sharedDraw:true,activeRole:opponent,support:{[team]:{id:"bonus"}},publicTracks:{[team]:[{slot:team+"-0"}],[opponent]:[]}};
    assert.equal(supportSeat(game,team).id,team+"-1");
    assert.deepEqual(allowedSlots(game,{category:"negative"}).map(s=>s.id),[team+"-2"]);
    game.publicTracks[team].push({slot:team+"-2"});
    assert.equal(supportSeat(game,team).id,team+"-1");
  }
});
