const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const {webcrypto} = require("node:crypto");
const source = fs.readFileSync(__dirname + "/stats.js", "utf8");

function page({storage = new Map(), path = "/invite/", valid = true, state = "visible",
    now = Date.UTC(2026,11,5), blocked = false, offline = false, robot = false,
    prerender = false, preview = false, origin = "https://dancecopilot.cn"} = {}) {
  const sent = [], handlers = {}, button = {hidden: !valid};
  button.addEventListener = (name, fn) => {handlers[name] = fn;};
  const document = {visibilityState:state, prerendering:prerender, getElementById:()=>button,
    addEventListener:(name, fn)=>{handlers[name]=fn;}};
  vm.runInNewContext(source, {location:{origin, pathname:path, search:"?code=sample&nickname=private" + (preview ? "&preview=1" : "")},
    document, window:{addEventListener:(name,fn)=>{handlers[name]=fn;}}, navigator:{webdriver:robot},
    URLSearchParams, crypto:webcrypto, Uint8Array, Date:{now:()=>now},
    localStorage:{getItem:k=>storage.get(k), setItem:(k,v)=>{if (blocked) throw Error(); storage.set(k,v);}},
    fetch:(_url, params)=>{sent.push(params); return offline ? Promise.reject(Error()) : Promise.resolve();}});
  return {handlers, document, sent};
}

test("one visible view per presentation, independent of the native navigation", () => {
  const p = page({state:"hidden",prerender:true,offline:true});
  assert.equal(p.sent.length, 0);
  p.document.visibilityState="visible"; p.handlers.visibilitychange();
  assert.equal(p.sent.length, 0);
  p.document.prerendering=false; p.handlers.prerenderingchange(); p.handlers.visibilitychange();
  p.handlers.pageshow({persisted:false}); p.handlers.click({isTrusted:false});
  p.handlers.click({isTrusted:true});
  p.handlers.pageshow({persisted:true});
  assert.deepEqual(p.sent.map(x=>x.body.get("kind")),["view","open_app","view"]);
  for (const r of p.sent) {
    assert.equal(r.keepalive,true); assert.equal(r.credentials,"omit"); assert.equal(r.referrerPolicy,"no-referrer");
    assert.equal(r.body.has("nickname"),false);
  }
  assert.equal(new Set(p.sent.map(x=>x.body.get("event_id"))).size,3);
});

test("browser marker is scoped to one Beijing day; storage failure leaves only event counts", () => {
  const storage = new Map(), now = Date.UTC(2026,11,5,15,59,59);
  const payload = opts=>page(opts).sent[0].body;
  const first=payload({now,storage});
  assert.equal(payload({now,storage}).get("visitor"),first.get("visitor"));
  const next=payload({now:now+1000,storage});
  assert.notEqual(next.get("visitor"),first.get("visitor"));
  assert.equal(Number(next.get("day")), Number(first.get("day"))+1);
  assert.equal(payload({blocked:true}).has("visitor"),false);
});

test("campaign, invalid link, automated browser and local QA traffic stay out", () => {
  for (const opts of [{path:"/rewards/"},{valid:false},{preview:true},{robot:true},{origin:"http://127.0.0.1"}]) {
    assert.equal(page(opts).sent.length,0);
  }
});
