import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const cards=JSON.parse(readFileSync(new URL("../tramvaj-karty.json",import.meta.url)));
test("každý model má portrét a každý host také animaci",()=>{
 const guests=cards.filter(card=>card.category==="bonus");
 assert.equal(new Set(guests.map(card=>card.model)).size,11);
 for(const card of cards.filter(card=>card.model)) {
   for(const suffix of card.category==="bonus"?["","-poses"]:[""]) {
     const bytes=readFileSync(new URL("../assets/portraits/"+card.model+suffix+".webp",import.meta.url));
     assert.equal(bytes.toString("ascii",8,12),"WEBP");
   }
 }
});

import {createMatch,loadMatch,saveMatch,nextRound,revealResult} from "../js/match.js";
import {getRoleView,revealPendingRole} from "../js/game.js";
import {figures,playCard,TEAMS,endDebate,decide} from "../js/demo.js";
for(const supportCards of [false,true])for(const modifiers of [false,true]){
 test(`společný balíček, obnova a skóre: osobnosti ${supportCards}, modifikátory ${modifiers}`,()=>{
   let game=createMatch({names:["A","B","C"],mode:"team",sizeA:1,sizeB:1,rounds:20,supportCards,modifiers},cards);
   const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
   let protectedRounds=0;
   for(let round=1;round<=20;round++){
     assert.ok(figures(game).every(c=>c.category==="positive"));
     let modifierTurns=0;
     const hands=TEAMS.flatMap(t=>game.offers[t].positive[0]);
     assert.equal(hands.length,6);assert.equal(new Set(hands.map(c=>c.id)).size,6);
     if(!supportCards)assert.ok(hands.every(c=>c.category==="positive"));
     while(game.category!=="debate"){
       const role=game.pendingRole;
       Object.assign(game,revealPendingRole(game));
       const hand=getRoleView(game).privateHand;
       saveMatch(game,storage);game=loadMatch(storage);
       assert.equal(getRoleView(game).privateHand,undefined);
       Object.assign(game,revealPendingRole(game));
       assert.deepEqual(getRoleView(game).privateHand,hand);
       assert.equal(hand.length,3);
       const choice=hand.find(c=>c.category==="bonus")??hand[0];
       if(choice.category==="modifier")modifierTurns++;
       assert.ok(playCard(game,choice.id,choice.category==="modifier"?figures(game)[0].id:undefined));
       if(choice.category==="bonus"){
         assert.equal(game.support[role].id,choice.id);assert.ok(!figures(game).some(c=>c.id===choice.id));
       }
       assert.notEqual(game.activeRole,role);
     }
     assert.equal(modifierTurns,modifiers?2:0);
     const loser=TEAMS.find(t=>game.support[t])??TEAMS[1];
     const winner=TEAMS.find(t=>t!==loser);
     const points=game.scores[loser],player=game.match.teams[loser][0].id;
     const individual=game.match.players[player].points,penalty=game.support[loser]?0:1;
     Object.assign(game,revealPendingRole(game));assert.ok(endDebate(game));assert.ok(decide(game,winner));
     assert.ok(revealResult(game));assert.equal(revealResult(game),false);assert.equal(game.scores[loser],points+penalty);
     assert.equal(game.match.players[player].points,individual+penalty);if(!penalty)protectedRounds++;
     const pile=[...game.piles.positive.deck,...game.piles.positive.discard];
     assert.equal(pile.length,supportCards?48:40);assert.equal(new Set(pile.map(c=>c.id)).size,pile.length);
     assert.equal(nextRound(game),round<20);
   }
   assert.equal(protectedRounds>0,supportCards);
 });
}
test("uložená partie se čtvrtou kartou dohraje kolo podle svého bodování",()=>{
 const game=createMatch({names:["A","B","C"],mode:"classic",supportCards:false},cards);
 delete game.sharedDraw;
 game.setup.supportCards=true;
 const bonus=cards.find(c=>c.id==="bonus_014");
 game.piles.bonus={deck:[],discard:[]};
 game.offers[TEAMS[0]].positive[0].push(bonus);
 Object.assign(game,revealPendingRole(game));
 assert.ok(playCard(game,bonus.id));assert.equal(game.activeRole,TEAMS[0]);
 assert.equal(getRoleView(game).privateHand.length,3);
 while(game.category!=="debate"){
   if(game.pendingRole)Object.assign(game,revealPendingRole(game));
   assert.ok(playCard(game,getRoleView(game).privateHand[0].id,game.category==="modifier"?figures(game)[0].id:undefined));
 }
 Object.assign(game,revealPendingRole(game));endDebate(game);decide(game,TEAMS[1]);revealResult(game);
 assert.equal(game.scores[TEAMS[0]],1);
});
