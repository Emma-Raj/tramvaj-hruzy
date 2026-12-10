import test from "node:test";
import assert from "node:assert/strict";
import {resolveTheme} from "../js/themes.js";
test("motivy přijímají jen čtyři sezony a náhodná volba je konkrétní",()=>{
 for(const season of ["spring","summer","autumn","winter"])assert.equal(resolveTheme(season),season);
 assert.equal(resolveTheme("random",()=>.99),"winter");
 assert.equal(resolveTheme("unknown"),"spring");
});
