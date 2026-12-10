import test from "node:test";
import assert from "node:assert/strict";
import {archive,history} from "../js/archive.js";
test("dokončená partie se ukládá právě jednou a aktualizuje opravené výsledky",()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const game={id:"test",result:"team-a",round:2,match:{total:2,players:[{name:"A",points:0}]},setup:{mode:"classic"},scores:{},history:[{round:1},{round:2}]};
 archive(game,storage);archive(game,storage);
 assert.equal(history(storage).length,1);
 game.match.players[0].points=2;archive(game,storage);
 assert.equal(history(storage)[0].players[0].points,2);
 game.result=null;archive(game,storage);assert.equal(history(storage).length,1);
});
