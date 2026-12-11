import test from "node:test";
import assert from "node:assert/strict";
import {resolveTheme} from "../js/themes.js";
test("motivy přijímají čtyři sezony i Prahu a náhodná volba je konkrétní",()=>{
 for(const season of ["spring","summer","autumn","winter","prague"])assert.equal(resolveTheme(season),season);
 assert.equal(resolveTheme("random",()=>.99),"prague");
 assert.equal(resolveTheme("unknown"),"spring");
});
