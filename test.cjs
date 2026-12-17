const test = require("node:test");
const assert = require("node:assert/strict");
test("proxy base path stays on the configured origin",()=>{
  const {basePath}=require("./split.js");
  const doc=href=>({querySelector:()=>({getAttribute:()=>href})});
  assert.equal(basePath(doc("/library/"),"https://example.test"),"/library");
  assert.equal(basePath(doc("https://other.test/"),"https://example.test"),"");
  assert.equal(basePath(doc("./"),"https://example.test"),"");
});
test("scene list hook preserves another plugin's filter and fetch options",()=>{
  const {listFetch}=require("./split.js");
  globalThis.location=new URL("https://example.test/scenes");
  try {
    const original={operationName:"FindScenes",query:"query FindScenes($scene_filter:SceneFilterType){findScenes(scene_filter:$scene_filter){count}}",
      variables:{scene_filter:{NOT:{audio_codec:{value:"",modifier:"EQUALS"}}}}};
    const call=listFetch((url,opts)=>opts);
    const result=call("/graphql",{body:JSON.stringify(original),credentials:"include"});
    assert.equal(result.credentials,"include");
    assert.deepEqual(JSON.parse(result.body).variables.scene_filter.NOT.OR.NOT,original.variables.scene_filter);
  } finally { delete globalThis.location; }
});
test("English by default, persistent French and fallback for unsupported languages",()=>{
  const source=require("node:fs").readFileSync(require.resolve("./split.js"),"utf8");
  const storage=new Map();
  function load() {
    const ctx={module:{exports:{}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}};
    require("node:vm").runInNewContext(source,ctx);
    return ctx.module.exports;
  }
  const app=load();
  const plan={moves:[{},{}],path:"/test",skipped:1};
  assert.equal(app.t("language"),"Language");
  assert.match(app.confirmMove(plan),/Move 2 GIFs to \/test/);
  assert.equal(app.options().speed[0],"Speed");
  for (const [,key] of source.matchAll(/\bt\("([^"]+)"\)/g)) {
    assert.ok(app.messages[key]?.[0]?.trim(),key);
    assert.ok(app.messages[key]?.[1]?.trim(),key);
  }
  app.chooseLanguage("fr");
  assert.equal(app.t("language"),"Langue");
  assert.equal(load().options().order[1][2][1],"Aléatoire");
  assert.match(app.confirmMove(plan),/Déplacer physiquement 2 GIF vers/);
  assert.match(app.planSummary(plan),/non indexés/);
  app.chooseLanguage("en");
  assert.equal(load().t("preview"),"Preview");
  storage.set("giffy.v3.language",JSON.stringify("unknown"));
  assert.equal(load().t("close"),"Close");
});
const {toggleRow,shuffle,renderGif}=require("./split.js");
test("sélection mixte au-delà de 48 cartes et mélange sans doublon",()=>{
  let list=[];
  for(let id=1;id<=60;id++) list=toggleRow(list,{id});
  list=toggleRow(list,{id:5,scene:true});
  assert.equal(list.length,61);
  list=toggleRow(list,{id:5});
  assert.equal(list.length,60);
  assert.deepEqual(list.at(-1),{id:5,scene:true});
  const shuffled=shuffle(list.length,49);
  assert.equal(shuffled[0],49);
  assert.deepEqual([...shuffled].sort((a,b)=>a-b),list.map((_,i)=>i));
});
test("GIF : la vitesse divise les délais et chaque image est libérée",async t=>{
  const job=new AbortController(), delays=[];
  let frames=0, loops=0, released=0, closed=false;
  const original=globalThis.ImageDecoder;
  globalThis.ImageDecoder=class {
    tracks={ready:Promise.resolve(),selectedTrack:{frameCount:2}};
    async decode({frameIndex}) {
      return {image:{displayWidth:16,displayHeight:9,duration:frameIndex?200000:100000,
        close(){released++;}}};
    }
    close(){closed=true;}
  };
  t.mock.method(globalThis,"fetch",async()=>new Response("synthetic"));
  t.mock.method(globalThis,"setTimeout",(fn,ms)=>{delays.push(ms);queueMicrotask(fn);return 1;});
  try {
    const canvas={getContext:()=>({clearRect(){},drawImage(){frames++;}})};
    await renderGif(canvas,"sample",2,job.signal,()=>{},()=>{if(++loops===2)job.abort();});
    assert.deepEqual(delays,[50,100,50,100]);
    assert.equal(frames,4);
    assert.equal(released,4);
    assert.ok(closed);
  } finally { if(original)globalThis.ImageDecoder=original;else delete globalThis.ImageDecoder; }
});
test("diaporama : décompte après chargement, pause, changement de page et boucle", () => {
  const states=[], events={}, effects=[];
  let slot, next, closed=false, timer;
  const ctx={
    PluginApi:{
      React:{
        createElement:(type,props,...children)=>({type,props,children}),
        useState:init=>{
          const n=slot++;
          if(!(n in states))states[n]=typeof init==="function"?init():init;
          return [states[n],v=>{states[n]=typeof v==="function"?v(states[n]):v;}];
        },
        useRef:()=>({current:{showModal(){},close(){}}}),
        useEffect:fn=>effects.push(fn)
      },
      register:{route(){}},patch:{before(){}}
    },
    document:{hidden:false,addEventListener(){},removeEventListener(){}},
    window:{addEventListener:(name,fn)=>{events[name]=fn;},removeEventListener(){}},
    setTimeout:(fn,delay)=>{timer={fn,delay};},clearTimeout(){}
  };
  const source=require("node:fs").readFileSync(require.resolve("./split.js"),"utf8");
  require("node:vm").runInNewContext(source.replace("  function Page()", "  globalThis.show = Slideshow; function Page()"),ctx);
  function render(page,index,prefs){
    slot=0; timer=null; effects.length=0;
    const result=ctx.show({page,index,current:{total:49,rows:Array.from({length:48},(_,i)=>({id:i+page*48}))},
      prefs,navigate:n=>{next=n;},close:()=>{closed=true;}});
    for(const fn of effects)fn();
    return result;
  }
  const press=key=>events.keydown({key,target:{tagName:"BUTTON"},preventDefault(){},stopPropagation(){}});
  const modal=render(1,47);
  assert.equal(modal.type,"dialog");
  assert.equal(timer.delay,20000);
  modal.children[0].children[0].children[0].props.onLoad();
  render(1,47);
  assert.equal(timer.delay,5000);
  press(" ");
  render(1,47);
  assert.equal(timer,null);
  press(" ");
  render(1,47);
  timer.fn();
  assert.equal(next.page,2);
  assert.equal(next.index,0);
  render(2,0);
  press("ArrowRight");
  assert.equal(next.page,1);
  assert.equal(next.index,0);
  render(1,0);
  press("ArrowLeft");
  assert.equal(next.page,2);
  assert.equal(next.index,0);
  const prefs={speed:1.5,repeat:2,fit:"scale-down",order:"reverse",seconds:5};
  ctx.ImageDecoder=class {};
  const view=render(1,2,prefs);
  const stage=view.children[0].children[0];
  assert.equal(stage.props.style["--giffy-fit"],"scale-down");
  const gif=stage.children[0].props;
  assert.equal(gif.speed,1.5);
  gif.ready();
  next=null;
  gif.cycle();
  assert.equal(next,null);
  gif.cycle();
  assert.equal(next.index,1);
  press("Escape");
  assert.ok(closed);
});
const { readPage, cached, save, buildPlan, applyPlan } = require("./split.js");
test("pages mixtes de 48 sans trou ou doublon même si le nombre de WebM change", async t => {
  const gifs = Array.from({length:101},(_,i)=>({id:String(i)}));
  let clips, calls;
  const slice = (rows,n) => rows.slice((n-1)*48,n*48);
  t.mock.method(globalThis,"fetch",async (_,opts)=>{
    calls++;
    const {query,variables:v}=JSON.parse(opts.body);
    assert.match(query,/per_page:48/);
    assert.equal(v.gif.files_filter.video_file_filter.video_codec.value,"gif");
    return Response.json({data:{
      findImages:{count:gifs.length,images:slice(gifs,v.gifPage || v.page)},
      findScenes:{count:clips.length,scenes:slice(clips,v.page)}
    }});
  });
  for (const n of [0,1,47,48,49,94,105]) {
    clips=Array.from({length:n},(_,i)=>({id:String(1000+i)}));
    const rows=[...clips,...gifs];
    for(let page=1; page<=Math.ceil(rows.length/48); page++) {
      calls=0;
      const result=await readPage(page,undefined,page===2?0:n);
      assert.equal(result.total,rows.length);
      assert.deepEqual(result.rows.map(r=>r.id),slice(rows,page).map(r=>r.id));
      if(page===1)assert.equal(calls,1);
    }
  }
});
test("cache persistant par page, expiration et stockage désactivé", () => {
  const data = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis,"localStorage");
  Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{
    getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)
  }});
  try {
    const page={time:Date.now(),page:1,rows:[{id:"1"}]};
    save("page.1",page);
    assert.deepEqual(cached(1),page);
    assert.equal(cached(2),null);
    save("page.1",{...page,time:0});
    assert.equal(cached(1),null);
    globalThis.localStorage.getItem=()=>{throw Error();};
    assert.equal(cached(1),null);
  } finally {
    if(original) Object.defineProperty(globalThis,"localStorage",original);
    else delete globalThis.localStorage;
  }
});
test("rangement GIF uniquement, sans archives, collisions ni déplacement après changement", async t => {
  const folder={id:"4",path:"/test/GIF"};
  const file={id:"1",path:"/test/a.gif",basename:"a.gif",video_codec:"gif",parent_folder:{id:"2"}};
  const files=[file,{...file,basename:"A.GIF"},{...file,basename:"x.gif",zip_file:{id:3}},
    {...file,basename:"b.gif"},{...file,basename:"c.gif",parent_folder:folder},
    {...file,basename:"clip.webm",video_codec:"vp9"}];
  const plan=buildPlan(files,folder,["b.gif"]);
  assert.deepEqual(plan.moves,[{id:"1",from:file.path,size:undefined,modified:undefined}]);
  assert.equal(plan.skipped,5);
  let mutations=0;
  t.mock.method(globalThis,"fetch",async (_,opts)=>{
    const {query,variables}=JSON.parse(opts.body);
    if(query.startsWith("mutation")) {
      mutations++;
      assert.deepEqual(variables.input,{ids:["1"],destination_folder_id:"4"});
    }
    return Response.json({data:{findFolders:{count:1,folders:[folder]},moveFiles:true,
      findImages:{count:files.length,images:files.map(f=>({visual_files:[f]}))},
      findFiles:{count:1,files:[{basename:"b.gif"}]}}});
  });
  file.path="/changed/a.gif";
  await assert.rejects(applyPlan(plan),/changed/);
  assert.equal(mutations,0);
  file.path="/test/a.gif";
  await applyPlan(plan);
  assert.equal(mutations,1);
});
const { listFetch, filterList } = require("./split.js");
function syntheticTile(row) {
  let state = "still", index, pending, cleanup;
  const refs = [{current:null},{current:null}];
  const context = {
    PluginApi: {
      React: {
        createElement:(type, props, ...children) => ({type, props, children}),
        useState:() => [state, next => { state = typeof next === "function" ? next(state) : next; }],
        useRef:() => refs[index++],
        useEffect:fn => { cleanup = fn(); }
      },
      register:{route(){}}, patch:{before(){}}
    },
    window:{fetch(){}},
    setTimeout(fn, delay) { assert.equal(delay,120); pending = fn; return 1; },
    clearTimeout() { pending = null; }
  };
  const source = require("node:fs").readFileSync(require.resolve("./split.js"),"utf8");
  require("node:vm").runInNewContext(source.replace("  function Page()", "  globalThis.Tile = Tile; function Page()"), context);
  return {
    render() { index = 0; return context.Tile({row}); },
    tick() { pending?.(); pending = null; },
    remove() { cleanup(); }
  };
}
test("GIF sans légende, délai de survol, erreur et retour à la miniature", () => {
  for (const kind of ["gif"]) {
    const tile = syntheticTile({id:7,kind});
    const anchor = tile.render();
    assert.equal(anchor.children[0].props.src,"/image/7/thumbnail");
    assert.equal(anchor.children[1],null);
    anchor.props.onMouseEnter();
    anchor.props.onMouseLeave();
    tile.tick();
    assert.equal(tile.render().children[1],null);
    anchor.props.onMouseEnter();
    tile.tick();
    const preview = tile.render().children[1];
    assert.equal(preview.props.src,"/image/7/image");
    preview.props.onLoad();
    assert.equal(tile.render().props.className,"playing");
    tile.render().props.onMouseLeave();
    preview.props.onLoad();
    assert.equal(tile.render().children[1],null);
    anchor.props.onMouseEnter();
    tile.tick();
    tile.render().children[1].props.onError();
    assert.equal(tile.render().children[1],null);
  }
});
test("WebM muet en boucle au focus et arrêt à la sortie", () => {
  const tile = syntheticTile({id:8,kind:"gif",scene:true});
  tile.render().props.onFocus({currentTarget:{matches:()=>true}});
  tile.tick();
  const video = tile.render().children[1];
  assert.equal(video.type,"video");
  assert.equal(video.props.src,"/scene/8/stream");
  assert.ok(video.props.autoPlay && video.props.loop && video.props.muted);
  let paused = false;
  video.props.ref.current = {pause(){paused=true;}};
  video.props.onPlaying();
  tile.render().props.onBlur();
  assert.ok(paused);
  assert.equal(tile.render().children[1],null);
});
test("aucun chargement sur une photo ou après changement de page", () => {
  for (const kind of ["photo","gif"]) {
    const tile = syntheticTile({id:9,kind});
    tile.render().props.onMouseEnter();
    if (kind === "gif") tile.remove();
    tile.tick();
    assert.equal(tile.render().children[1],null);
  }
});
test("Giffy dans les catégories Stash, sans remplacer les boutons existants", () => {
  let hook, route;
  const api = {
    React:{createElement:(type,props,...children)=>({type,props,children}), Fragment:"fragment"},
    libraries:{Bootstrap:{Nav:{Link:"tile"}},ReactRouterDOM:{NavLink:"link"}},
    register:{route:path=>{route=path;}},
    patch:{before:(key,fn)=>{assert.equal(key,"MainNavBar.MenuItems");hook=fn;}}
  };
  require("node:vm").runInNewContext(require("node:fs").readFileSync(require.resolve("./split.js"),"utf8"),
    {PluginApi:api,window:{fetch:()=>{}}});
  const [existing,tile] = hook({children:"existing"})[0].children.children;
  assert.equal(existing,"existing");
  assert.equal(tile.type,"tile");
  const link = tile.children[0];
  assert.equal(link.props.to,route);
  const badge = link.children[0];
  assert.equal(badge.type,"svg");
  assert.equal(badge.children[0].type,"rect");
  assert.equal(badge.children[0].props.stroke,"currentColor");
  assert.equal(badge.children[1].children[0],"GIF");
  assert.match(link.children[0].props.className,/nav-menu-icon/);
  assert.equal(link.children[1].children[0],"GIFs");
  assert.equal(link.props.title,"GIFs");
});
const native = {operationName:"FindScenes",query:"query FindScenes($scene_filter: SceneFilterType){findScenes(scene_filter:$scene_filter){count}}",variables:{filter:{page:2}}};

test("même règle pour GIF et exclusion des vidéos, avec et sans audio", async t => {
  const rule = filterList(native).variables.scene_filter.NOT;
  const matches = (name, video, audio, count=1) =>
    new RegExp(rule.path.value.slice(4), "i").test(name) && video !== rule.video_codec.value &&
    audio === rule.audio_codec.value && count === rule.file_count.value;
  assert.ok(matches("clip.WEBM","vp9",""));
  assert.ok(!matches("clip.webm","vp9","opus"));
  assert.ok(!matches("clip.mp4","h264",""));
  assert.ok(!matches("clip.webm","",""));
  assert.ok(!matches("clip.webm","vp8","",2));
  t.mock.method(globalThis,"fetch",async (_,opts)=>{
    assert.deepEqual(JSON.parse(opts.body).variables.webm,rule);
    return Response.json({data:{findImages:{count:0,images:[]},findScenes:{count:1,scenes:[{id:"42"}]}}});
  });
  assert.deepEqual((await readPage(1)).rows,[{id:"42",scene:true,kind:"gif",format:"WebM"}]);
});

test("préserve les filtres, la pagination et les requêtes par identifiant", () => {
  const original = {OR:{organized:true},title:{value:"abc",modifier:"INCLUDES"}};
  const result = filterList({...native,variables:{...native.variables,scene_filter:original}});
  assert.equal(result.variables.scene_filter.NOT.OR.NOT,original);
  assert.equal(result.variables.filter.page,2);
  const direct = {...native,variables:{scene_ids:[42]}};
  assert.equal(filterList(direct),direct);
});

test("interception limitée aux listes GraphQL locales", () => {
  globalThis.location = new URL("https://example.test/scenes");
  try {
    const wrapped = listFetch((_,opts)=>opts);
    const init = {body:JSON.stringify(native)};
    assert.equal(wrapped("https://other.test/graphql",init),init);
    assert.equal(wrapped("/other",init),init);
    assert.deepEqual(JSON.parse(wrapped("/graphql",init).body),filterList(native));
  } finally { delete globalThis.location; }
});
