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
const setup={names:["A","B","C"],mode:"classic"};
test("podpora obou týmů, soukromí, platný cíl a obnova",()=>{
 const game=createMatch(setup,cards);
 for(const team of TEAMS){
   assert.equal(getRoleView(game).privateHand,undefined);
   Object.assign(game,revealPendingRole(game));
   const offer=getRoleView(game).privateHand;
   const bonus=offer.find(c=>c.category==="bonus");
   assert.equal(offer.length,4);
   assert.equal(playCard(game,bonus.id,"kolej"),false);
   assert.ok(playCard(game,bonus.id));
   assert.equal(game.support[team].id,bonus.id);
   assert.equal(game.turn,team);
   assert.deepEqual(getRoleView(game).privateHand,offer.filter(c=>c!==bonus));
   assert.equal(playCard(game,bonus.id),false);
   assert.ok(playCard(game,offer[0].id));
 }
 assert.notEqual(game.support[TEAMS[0]].id,game.support[TEAMS[1]].id);
 assert.ok(figures(game).every(c=>c.category!=="bonus"));
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 saveMatch(game,storage);assert.deepEqual(loadMatch(storage).support,game.support);
 for(const team of TEAMS){Object.assign(game,revealPendingRole(game));playCard(game,getRoleView(game).privateHand[0].id);}
 Object.assign(game,revealPendingRole(game));
 assert.equal(playCard(game,getRoleView(game).privateHand[0].id,game.support[TEAMS[0]].id),false);
});
test("přeskočení bonusu a vypnuté rozdávání",()=>{
 for(const enabled of [true,false]){
   const game=revealPendingRole(createMatch({...setup,supportCards:enabled},cards));
   assert.equal(game.piles.bonus.deck.length,enabled?6:8);
   assert.ok(playCard(game,getRoleView(game).privateHand[0].id));
   assert.deepEqual(game.support,{});assert.equal(game.piles.bonus.discard.length,enabled?1:0);
 }
});
test("čtyři kola rozdají všech osm podpor a další cyklus zachová počet karet",()=>{
 const game=createMatch(setup,cards);
 const seen=[];
 for(let round=0;round<6;round++){
   for(const team of TEAMS){
     Object.assign(game,revealPendingRole(game));
     const bonus=getRoleView(game).privateHand.find(c=>c.category==="bonus");
     seen.push(bonus.id);
     if(team===TEAMS[0])assert.ok(playCard(game,bonus.id));
     assert.ok(playCard(game,getRoleView(game).privateHand[0].id));
   }
   while(game.category!=="debate"){
     Object.assign(game,revealPendingRole(game));
     assert.ok(playCard(game,getRoleView(game).privateHand[0].id,game.category==="modifier"?figures(game)[0].id:undefined));
   }
   Object.assign(game,revealPendingRole(game));
   assert.ok(endDebate(game));assert.ok(decide(game,TEAMS[0]));assert.ok(revealResult(game));
   assert.equal(new Set([...game.piles.bonus.deck,...game.piles.bonus.discard].map(c=>c.id)).size,8);
   if(round<5)assert.ok(nextRound(game));
 }
 assert.equal(new Set(seen.slice(0,8)).size,8);
});
