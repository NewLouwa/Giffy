(() => {
  "use strict";
  const route = "/plugins/giffy";
  // Stash normally lives at /. Respect a same-origin <base> provided by a proxy.
  function basePath(doc, origin) {
    const href = doc?.querySelector?.("base[href]")?.getAttribute("href");
    if (!href || !origin || href === "." || href === "./") return "";
    try {
      const url = new URL(href, origin);
      return url.origin === origin && !url.pathname.startsWith("//") ? url.pathname.replace(/\/+$/, "") : "";
    } catch { return ""; }
  }
  const root = basePath(globalThis.document,globalThis.location?.origin);
  const size = 48;
  const gifFilter = {
    file_count: { value: 1, modifier: "EQUALS" },
    files_filter: { video_file_filter: { video_codec: { value: "gif", modifier: "EQUALS" } } }
  };
  async function graphql(query, variables, signal) {
    const response = await fetch(root + "/graphql", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables }), signal
    });
    if (!response.ok) throw Error(t("offline"));
    const json = await response.json();
    if (json.errors?.length || !json.data) throw Error(t("denied"));
    return json.data;
  }

  const pageQuery = `query GiffyPage($page:Int!, $gifPage:Int!, $gif:ImageFilterType!, $webm:SceneFilterType!) {
    findScenes(scene_filter:$webm, filter:{page:$page,per_page:48,sort:"id",direction:DESC}) {
      count scenes { id }
    }
    findImages(image_filter:$gif, filter:{page:$gifPage,per_page:48,sort:"id",direction:DESC}) {
      count images { id }
    }
  }`;
  // Put silent clips first. GIFs can straddle two native pages when the last clip page is partial.
  async function readPage(page, signal, knownClips = 0) {
    const start = (page - 1) * size;
    const nativePage = clips => 1 + Math.floor(Math.max(0, start - clips) / size);
    const gifPage = nativePage(knownClips);
    const { findScenes: clips, findImages: gifs } = await graphql(pageQuery,
      { page, gifPage, gif: gifFilter, webm: silentWebm }, signal);
    const rows = clips.scenes.map(({id}) => ({ id, scene:true, kind:"gif", format:"WebM" }));
    const offset = Math.max(0, start - clips.count);
    const limit = Math.min(gifs.count, offset + size - rows.length);
    for (let n = nativePage(clips.count); (n - 1) * size < limit; n++) {
      if (limit <= offset) break;
      const batch = n === gifPage ? gifs : (await graphql(`query GiffyTail($page:Int!, $gif:ImageFilterType!) {
        findImages(image_filter:$gif,filter:{page:$page,per_page:48,sort:"id",direction:DESC}) { images { id } }
      }`, { page:n, gif:gifFilter }, signal)).findImages;
      const base = (n - 1) * size;
      for (const {id} of batch.images.slice(Math.max(0,offset-base), limit-base))
        rows.push({ id, kind:"gif", format:"GIF" });
    }
    return { page, rows, clips:clips.count, total:clips.count + gifs.count };
  }

  const prefix = "giffy.v3." + (root ? root + "." : "");
  const messages = {
    offline: ["Stash is unavailable.","Stash indisponible."],
    denied: ["Stash rejected the request.","Requête refusée par Stash."],
    partial: ["Incomplete list. Try again.","Liste incomplète. Réessaie."],
    absolute: ["Enter an absolute path in Stash.","Indique un chemin absolu dans Stash."],
    indexed: ["Choose an existing folder indexed by Stash.","Choisis un dossier existant et déjà indexé dans Stash."],
    nothing: ["No files to move.","Aucun fichier à déplacer."],
    changed: ["The list changed. Preview it again.","La liste a changé. Relance la prévisualisation."],
    unconfirmed: ["Stash did not confirm the move.","Déplacement non confirmé."],
    checking: ["Checking folder…","Vérification du dossier…"],
    moving: ["Moving files…","Déplacement en cours…"],
    moved: ["Stash confirmed the move.","Déplacement confirmé par Stash."],
    review: [" Check the folder before trying again."," Vérifie le dossier avant de réessayer."],
    folder: ["GIF folder","Dossier des GIF"],
    help: ["Move GIFs manually from all pages. WebM files stay in place. Saving a path does not move files.","Rangement manuel des GIF de toutes les pages. Les WebM restent à leur emplacement. Enregistrer un chemin ne déplace aucun fichier."],
    path: ["Folder path in Stash","Chemin du dossier dans Stash"],
    saved: ["Folder saved in this browser.","Dossier enregistré dans ce navigateur."],
    storage: ["Local storage unavailable.","Stockage local indisponible."],
    save: ["Save","Enregistrer"],
    preview: ["Preview","Prévisualiser"],
    order: ["Order","Ordre"],
    reverse: ["Reverse","Inversé"],
    random: ["Shuffle","Aléatoire"],
    plays: ["Plays","Lectures"],
    fixed: ["Fixed duration","Durée fixe"],
    duration: ["Duration","Durée"],
    speed: ["Speed","Vitesse"],
    display: ["Display","Affichage"],
    fit: ["Fit to screen","Adapter à l’écran"],
    original: ["Original size","Taille d’origine"],
    unsupported: ["Fullscreen is unavailable in this browser.","Plein écran indisponible dans ce navigateur."],
    retry: ["Retry","Réessayer"],
    loading: ["Loading…","Chargement…"],
    unavailable: ["Media unavailable","Média indisponible"],
    player: ["GIF slideshow","Diaporama GIFs"],
    prevArrow: ["← Previous","← Précédent"],
    resume: ["Resume","Reprendre"],
    nextArrow: ["Next →","Suivant →"],
    settings: ["Settings","Réglages"],
    exitFull: ["Exit fullscreen","Quitter le plein écran"],
    full: ["Fullscreen","Plein écran"],
    close: ["Close","Fermer"],
    native: ["Native playback at normal speed · ","Lecture native à vitesse normale · "],
    refreshError: ["Could not refresh. Try again.","Actualisation impossible. Réessaie."],
    playAll: ["▶ Play all","▶ Tout lire"],
    slideshow: ["▶ Slideshow","▶ Diaporama"],
    done: ["Done","Terminer"],
    select: ["Select","Sélectionner"],
    addPage: ["Add page","Ajouter la page"],
    selection: ["▶ Selection (","▶ Sélection ("],
    clear: ["Clear selection","Effacer la sélection"],
    previous: ["Previous","Précédent"],
    next: ["Next","Suivant"],
    refresh: ["Refresh","Actualiser"],
    options: ["Slideshow settings","Réglages du diaporama"],
    empty: ["No GIFs or WebM files without audio.","Aucun GIF ou WebM sans piste audio."],
    webm: ["WebM without audio","WebM sans audio"],
    language: ["Language","Langue"],
  };
  let language = stored("language", "en") === "fr" ? "fr" : "en";
  const t = key => messages[key][language === "fr" ? 1 : 0];
  function chooseLanguage(value) {
    language = value === "fr" ? "fr" : "en";
    save("language", language);
    return language;
  }
  const gifCount = n => n + (language === "fr" || n === 1 ? " GIF" : " GIFs");
  const mediaName = row => row.scene ? t("webm") : "GIF";
  function confirmMove(plan) {
    const count = gifCount(plan.moves.length);
    return language === "fr"
      ? `Déplacer physiquement ${count} vers ${plan.path} ? Les chemins d’origine changeront.`
      : `Move ${count} to ${plan.path}? This changes their original file paths.`;
  }
  function planSummary(plan) {
    const count = gifCount(plan.moves.length);
    return language === "fr"
      ? `${count} à déplacer vers ${plan.path} · ${plan.skipped} ignorés (archives, doublons de nom ou fichiers déjà rangés). Vérifie aussi les fichiers non indexés du dossier.`
      : `${count} to move to ${plan.path} · ${plan.skipped} skipped (archives, name conflicts or files already there). Check the folder for unindexed files too.`;
  }

  function stored(key, fallback) {
    try { return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback; }
    catch { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(prefix + key, JSON.stringify(value)); return true; }
    catch { return false; }
  }
  function cached(page) {
    const data = stored("page." + page, null);
    return data?.page === page && Array.isArray(data.rows) && data.rows.length <= size &&
      data.rows.every(r => r && /^\d+$/.test(r.id)) && data.time <= Date.now() &&
      Date.now() - data.time < 86400000 ? data : null;
  }

  function buildPlan(files, folder, existing) {
    const key = name => name.normalize("NFC").toLowerCase();
    const used = new Set(existing.map(key));
    const moves = [];
    let skipped = 0;
    for (const file of files) {
      if (!file || file.video_codec !== "gif" || file.zip_file || !file.parent_folder ||
          !file.id || !file.path || /[\\/\x00-\x1f]/.test(file.basename) || /^\.{1,2}$/.test(file.basename) ||
          file.parent_folder.id === folder.id || !file.basename || used.has(key(file.basename))) {
        skipped++;
        continue;
      }
      used.add(key(file.basename));
      moves.push({ id:file.id, from:file.path, size:file.size, modified:file.mod_time });
    }
    return { folder:folder.id, path:folder.path, moves, skipped };
  }

  async function collect(query, variables, field, list) {
    const results = [];
    for (let page = 1; ; page++) {
      const result = (await graphql(query, { ...variables, page }))[field];
      results.push(...result[list]);
      if (results.length >= result.count) return results;
      if (!result[list].length) throw Error(t("partial"));
    }
  }
  async function prepare(path) {
    if (!path.startsWith("/") || path === "/" || path.split("/").includes(".."))
      throw Error(t("absolute"));
    const {findFolders} = await graphql(`query GiffyFolder($path:String!) {
      findFolders(folder_filter:{path:{value:$path,modifier:EQUALS}},filter:{per_page:2}) {
        count folders { id path zip_file { id } }
      }
    }`, { path });
    const folder = findFolders.folders[0];
    if (findFolders.count !== 1 || folder.path !== path || folder.zip_file)
      throw Error(t("indexed"));
    const files = await collect(`query GiffySources($gif:ImageFilterType!, $page:Int!) {
      findImages(image_filter:$gif,filter:{per_page:250,page:$page,sort:"id",direction:ASC}) {
        count images { visual_files { ... on VideoFile { id path basename size mod_time video_codec parent_folder{id} zip_file{id} } } }
      }
    }`, {gif:gifFilter}, "findImages", "images");
    const existing = await collect(`query GiffyExisting($folder:FileFilterType!, $page:Int!) {
      findFiles(file_filter:$folder,filter:{per_page:250,page:$page,sort:"id",direction:ASC}) {
        count files { ... on BaseFile { basename } }
      }
    }`, {folder:{parent_folder:{value:[folder.id],modifier:"INCLUDES",depth:0}}}, "findFiles", "files");
    return buildPlan(files.map(x => x.visual_files.length === 1 ? x.visual_files[0] : null),
      folder, existing.map(f => f.basename));
  }
  async function applyPlan(plan) {
    if (!plan?.moves.length) throw Error(t("nothing"));
    const current = await prepare(plan.path);
    if (JSON.stringify(plan) !== JSON.stringify(current))
      throw Error(t("changed"));
    const result = await graphql("mutation GiffyMove($input:MoveFilesInput!){moveFiles(input:$input)}",
      {input:{ids:current.moves.map(x => x.id),destination_folder_id:current.folder}});
    if (!result.moveFiles) throw Error(t("unconfirmed"));
  }

  const silentWebm = {
    path: { value: "(?i)[.]webm$", modifier: "MATCHES_REGEX" },
    file_count: { value: 1, modifier: "EQUALS" },
    video_codec: { value: "", modifier: "NOT_EQUALS" },
    audio_codec: { value: "", modifier: "EQUALS" }
  };

  function filterList(request) {
    if (request.operationName !== "FindScenes" || request.variables?.scene_ids != null ||
        !request.query?.includes("$scene_filter")) return request;
    const variables = request.variables || {};
    const current = variables.scene_filter;
    // Stash permits only one logical operator at a level. X AND !W = !(W OR !X).
    const excluded = current && Object.keys(current).length ?
      { ...silentWebm, OR: { NOT: current } } : silentWebm;
    return { ...request, variables: { ...variables, scene_filter: { NOT: excluded } } };
  }

  function listFetch(previous) {
    return function(input, init) {
      if (typeof init?.body === "string" && init.body.includes("FindScenes")) {
        try {
          const url = new URL(input.url || input, location.href);
          if (url.origin === location.origin && url.pathname === root + "/graphql") {
            const original = JSON.parse(init.body);
            const filtered = filterList(original);
            if (filtered !== original) init = { ...init, body: JSON.stringify(filtered) };
          }
        } catch { /* Leave unrelated requests untouched. */ }
      }
      return previous.call(this, input, init);
    };
  }

  const api = globalThis.PluginApi;
  if (!api && typeof module !== "undefined") {
    module.exports = { basePath, t, messages, chooseLanguage, options, confirmMove, planSummary, toggleRow, shuffle, renderGif, readPage, cached, save, buildPlan, applyPlan, listFetch, filterList };
    return;
  }
  const { createElement: h, useState, useEffect, useRef } = api.React;
  function Tile({ row }) {
    const [phase, setPhase] = useState("still");
    const timer = useRef(null);
    const video = useRef(null);
    const base = root + (row.scene ? "/scene/" : "/image/") + row.id;
    const canPlay = row.kind === "gif";
    function stop() {
      clearTimeout(timer.current);
      video.current?.pause();
      setPhase("still");
    }
    function start() {
      if (!canPlay || phase !== "still") return;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setPhase("loading"), 120);
    }
    useEffect(() => () => clearTimeout(timer.current), []);
    const ready = () => setPhase(current => current === "loading" ? "playing" : current);
    const preview = phase === "still" ? null : row.scene
      ? h("video", { ref: video, src: base + "/stream", muted: true, autoPlay: true,
          loop: true, playsInline: true, onPlaying: ready, onError: stop, "aria-hidden": true })
      : h("img", { src: base + "/image", alt: "", onLoad: ready, onError: stop });
    return h("a", {
      href: root + (row.scene ? "/scenes/" : "/images/") + row.id,
      "aria-label": mediaName(row) + " " + row.id,
      className: phase === "playing" ? "playing" : "",
      onMouseEnter: start, onMouseLeave: stop, onBlur: stop,
      onFocus: e => { if (e.currentTarget.matches(":focus-visible")) start(); }
    }, h("img", { className: "still", loading: "lazy", alt: "",
      src: base + (row.scene ? "/screenshot" : "/thumbnail") }), preview);
  }

  function FolderSettings({ refresh, locale }) {
    const [path, setPath] = useState(() => stored("folder", ""));
    const [plan, setPlan] = useState(null);
    const [busy, setBusy] = useState(false);
    const [note, setNote] = useState("");
    useEffect(() => { if (!busy) setNote(""); }, [locale]);
    async function preview() {
      setBusy(true);
      setPlan(null);
      setNote(t("checking"));
      try {
        const next = await prepare(path.trim().replace(/\/+$/, ""));
        setPlan(next);
        setNote("");
      } catch (e) { setNote(e.message); }
      finally { setBusy(false); }
    }
    async function move() {
      if (!plan || busy || !window.confirm(confirmMove(plan))) return;
      setBusy(true);
      setNote(t("moving"));
      try {
        await applyPlan(plan);
        setNote(t("moved"));
        refresh();
      } catch (e) {
        setNote(e.message + t("review"));
      } finally { setBusy(false); setPlan(null); }
    }
    return h("details", { className:"giffy-folder" },
      h("summary", null, t("folder")),
      h("p", null, t("help")),
      h("div", { className:"controls" },
        h("input", { className:"form-control", placeholder:t("path"),
          "aria-label":t("folder"), value:path, disabled:busy, onChange:e => {
            setPath(e.target.value); setPlan(null); setNote("");
          } }),
        h("button", { className:"btn btn-secondary", disabled:busy, onClick:() =>
          setNote(save("folder",path.trim()) ? t("saved") : t("storage")) }, t("save")),
        h("button", { className:"btn btn-secondary", disabled:busy || !path.trim(), onClick:preview }, t("preview"))),
      note && h("p", {role:"status"},note),
      plan && h("div", null,
        h("p", null, planSummary(plan)),
        h("ul", null, ...plan.moves.map(m => h("li",{key:m.id},m.from))),
        h("button", { className:"btn btn-warning", disabled:busy || !plan.moves.length, onClick:move },
          (language === "fr" ? "Déplacer " : "Move ") + gifCount(plan.moves.length))));
  }

  function mediaId(row) { return (row.scene ? "s" : "i") + row.id; }
  function toggleRow(list, row) {
    const rest = list.filter(item => mediaId(item) !== mediaId(row));
    return rest.length === list.length ? [...list,row] : rest;
  }
  function shuffle(total, first) {
    const order = Array.from({length:total},(_,i)=>i);
    for (let i=total-1; i>0; i--) {
      const j = Math.floor(Math.random()*(i+1));
      [order[i],order[j]] = [order[j],order[i]];
    }
    const at = order.indexOf(first);
    if (at >= 0) [order[0],order[at]] = [order[at],order[0]];
    return order;
  }
  function options() {
    return {
    order: [t("order"), [["normal","Normal"],["reverse",t("reverse")],["random",t("random")]]],
    repeat: [t("plays"), [[0,t("fixed")],...[1,2,3,4,5,10].map(n=>[n,language === "fr" ? n+" fois" : n+(n===1 ? " play" : " plays")])]],
    seconds: [t("duration"), [3,5,8,10,15,30].map(n=>[n,n+" s"])],
    speed: [t("speed"), [0.25,0.5,0.75,1,1.25,1.5,2,3].map(n=>[n,n.toLocaleString(language)+"×"])],
    fit: [t("display"), [["contain",t("fit")],["scale-down",t("original")]]]
    };
  }
  function preferences() {
    const defaults = {order:"normal", repeat:0, speed:1, seconds:stored("seconds",5), fit:"contain"};
    const saved = stored("player", {});
    for (const [field,[,values]] of Object.entries(options()))
      if (values.some(([v])=>v===saved[field])) defaults[field]=saved[field];
    return defaults;
  }
  function Settings({ prefs, change }) {
    return h("div", {className:"giffy-options"}, ...Object.entries(options())
      .filter(([name])=>name!=="seconds" || !prefs.repeat)
      .map(([name,[label,values]])=>h("label",{key:name},label,
        h("select",{value:prefs[name], onChange:e=>{
          const value = values[e.target.selectedIndex][0];
          change({...prefs,[name]:value});
          e.target.blur();
        }}, ...values.map(([value,text])=>h("option",{key:value,value},text))))));
  }

  // Decode one frame at a time so playback rate and loop boundaries follow the file.
  async function renderGif(canvas, src, speed, signal, ready, cycle) {
    const response = await fetch(src,{signal});
    if (!response.ok) throw Error();
    const decoder = new ImageDecoder({data:await response.arrayBuffer(), type:"image/gif", preferAnimation:true});
    try {
      await decoder.tracks.ready;
      const count = decoder.tracks.selectedTrack.frameCount;
      if (count < 2) throw Error();
      const ctx = canvas.getContext("2d");
      let first = true;
      while (!signal.aborted) {
        for (let i=0; i<count; i++) {
          const {image} = await decoder.decode({frameIndex:i});
          let delay;
          try {
            if (signal.aborted) return;
            if (first) { canvas.width=image.displayWidth; canvas.height=image.displayHeight; }
            ctx.clearRect(0,0,canvas.width,canvas.height);
            ctx.drawImage(image,0,0);
            delay = (image.duration >= 20000 ? image.duration/1000 : 100) / speed;
          } finally { image.close(); }
          if (first) { first=false; ready(); }
          await new Promise(resolve=>{
            const end = () => { clearTimeout(timer); signal.removeEventListener("abort",end); resolve(); };
            const timer = setTimeout(end,delay);
            signal.addEventListener("abort",end,{once:true});
          });
          if (signal.aborted) return;
        }
        cycle();
      }
    } finally { decoder.close(); }
  }
  function AnimatedGif({src,speed,ready,cycle,fallback}) {
    const canvas=useRef(null);
    const callbacks=useRef(null);
    callbacks.current={ready,cycle,fallback};
    useEffect(()=>{
      const job = new AbortController();
      renderGif(canvas.current,src,speed,job.signal,
        ()=>callbacks.current.ready(),()=>callbacks.current.cycle())
        .catch(()=>{ if (!job.signal.aborted) callbacks.current.fallback(); });
      return ()=>job.abort();
    },[src,speed]);
    return h("canvas",{ref:canvas,"aria-label":"GIF"});
  }

  function slideAt(page, index, step, total) {
    const position = ((page - 1) * size + index + step + total) % total;
    return { page: Math.floor(position / size) + 1, index: position % size };
  }

  function Slideshow({ current, page, index, navigate, close, error, retry, prefs=preferences(), change, sequence }) {
    const dialog = useRef(null);
    const screen = useRef(null);
    const random = useRef(sequence);
    const [paused, pause] = useState(false);
    const [visible, show] = useState(!document.hidden);
    const [full, setFull] = useState(false);
    const [warning,warn] = useState("");
    const [settings, configure] = useState(false);
    const row = current?.rows[index];
    const key = row && mediaId(row) + "-" + prefs.speed + "-" + prefs.repeat;
    const [loaded, mark] = useState(null);
    const [fallback, native] = useState(null);
    const cycles = useRef(0);
    const position = (page-1)*size + index;
    const total = current?.total || 0;
    const custom = !!prefs.repeat || prefs.speed !== 1;
    const limited = row && !row.scene && custom && (typeof ImageDecoder === "undefined" || fallback===key);
    function advance(step) {
      if (total < 2) return;
      mark(null);
      cycles.current=0;
      if (prefs.order === "random") {
        if (random.current?.length !== total) random.current=shuffle(total,position);
        const at = random.current.indexOf(position);
        navigate(slideAt(1,0,random.current[(at+step+total)%total],total));
      } else navigate(slideAt(page,index,prefs.order==="reverse" ? -step : step,total));
    }
    function cycle() {
      if (!paused && visible && prefs.repeat && ++cycles.current >= prefs.repeat) advance(1);
    }
    async function fullscreen() {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await screen.current.requestFullscreen();
        warn("");
      } catch { warn(t("unsupported")); }
    }
    useEffect(() => {
      const el = dialog.current;
      el.showModal();
      const update = () => show(!document.hidden);
      const sync = () => setFull(document.fullscreenElement === screen.current);
      document.addEventListener("visibilitychange", update);
      document.addEventListener("fullscreenchange",sync);
      return () => {
        document.removeEventListener("visibilitychange", update);
        document.removeEventListener("fullscreenchange",sync);
        el.close();
      };
    }, []);
    useEffect(() => {
      if (!visible || paused || !row || total < 2) return;
      const waiting = loaded?.key !== key;
      if (!waiting && !loaded.failed && prefs.repeat && !limited) return;
      const delay = waiting ? 20000 : loaded.failed ? 1500 : prefs.seconds * 1000;
      const timer = setTimeout(() => advance(1), delay);
      return () => clearTimeout(timer);
    }, [key,loaded,paused,prefs.seconds,prefs.order,visible,page,index,total,limited]);
    useEffect(() => {
      function handle(e) {
        if (e.target.tagName === "SELECT" || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === "Escape") { if (document.fullscreenElement) return; close(); }
        else if (e.key === "ArrowRight") advance(1);
        else if (e.key === "ArrowLeft") advance(-1);
        else if (e.key === " ") pause(p => !p);
        else if (e.key.toLowerCase() === "f") fullscreen();
        else return;
        e.preventDefault();
        e.stopPropagation();
      }
      window.addEventListener("keydown", handle, true);
      return () => window.removeEventListener("keydown", handle, true);
    });
    const ready = () => { cycles.current=0; mark({key}); };
    const failed = () => mark({key, failed:true});
    const btn = (label, action, disabled = false) =>
      h("button", {type:"button", className:"btn btn-secondary", onClick:action, disabled}, label);
    const blocked = !row || total < 2;
    const src = row && root + (row.scene ? "/scene/"+row.id+"/stream" : "/image/"+row.id+"/image");
    const stage = h("div", {className:"giffy-stage",style:{"--giffy-fit":prefs.fit}},
      !row ? (error ? btn(t("retry"), retry) : t("loading")) :
      loaded?.key === key && loaded.failed ? t("unavailable") :
      row.scene ? h("video", {key,src, muted:true, loop:!prefs.repeat, autoPlay:true, playsInline:true,
        onLoadedData:e=>{ e.currentTarget.playbackRate=prefs.speed; ready(); },
        onEnded:e=>{cycle(); e.currentTarget.play().catch(()=>{});}, onError:failed}) :
      custom && !limited ? h(AnimatedGif,{key,src,speed:prefs.speed,ready,cycle,fallback:()=>native(key)}) :
      h("img", {key,src,alt:"GIF",onLoad:ready,onError:failed}));
    return h("dialog", {className:"giffy-show", ref:dialog, "aria-label":t("player"), onCancel:close},
      h("div",{ref:screen,className:"giffy-screen"},stage,
        h("div", {className:"giffy-bar"},
          btn(t("prevArrow"), () => advance(-1), blocked),
          btn(paused ? t("resume") : "Pause", () => pause(p => !p)),
          btn(t("nextArrow"), () => advance(1), blocked),
          row && h("span", null, (position+1) + " / " + total),
          btn(t("settings"),()=>configure(v=>!v)),
          btn(full ? t("exitFull") : t("full"),fullscreen),
          btn(t("close"),close),
          settings && h(Settings,{prefs,change:p=>{if (p.order!==prefs.order) random.current=null;change(p);}}),
          limited && h("span",null,t("native")+prefs.seconds+" s"),
          warning && h("span",null,warning))));
  }

  function Page() {
    const [locale,setLocale] = useState(language);
    const [prefs,setPrefs] = useState(preferences);
    const [picking,pick] = useState(false);
    const [selected,select] = useState([]);
    const [playingSelection,onlySelected] = useState(false);
    const sequence = useRef(null);
    const change = value => { setPrefs(value); save("player",value); };
    const [slide, setSlide] = useState(null);
    const [page, go] = useState(1);
    const [data, setData] = useState(() => cached(1));
    const [error, setError] = useState("");
    const [revision, bump] = useState(0);
    const refresh = () => bump(n => n + 1);
    useEffect(() => {
      if (playingSelection && slide !== null) return;
      const job = new AbortController();
      let running = false;
      async function update() {
        if (running) return;
        running = true;
        try {
          const result = await readPage(page, job.signal, stored("clips",0));
          if (job.signal.aborted) return;
          const last = Math.max(1, Math.ceil(result.total / size));
          if (page > last) { setSlide(null); go(last); return; }
          setSlide(i => i === null || !result.rows.length ? null : Math.min(i,result.rows.length - 1));
          save("clips", result.clips);
          save("page." + page, {...result, time:Date.now()});
          setData(result);
          setError("");
        } catch {
          if (!job.signal.aborted) setError(t("refreshError"));
        } finally { running = false; }
      }
      function visible() { if (slide === null && !document.hidden) update(); }
      if (slide === null || data?.page !== page || error) update();
      const timer = setInterval(visible, 90000);
      document.addEventListener("visibilitychange", visible);
      return () => {
        job.abort();
        clearInterval(timer);
        document.removeEventListener("visibilitychange", visible);
      };
    }, [page, revision, slide !== null]);
    const current = data?.page === page ? data : cached(page);
    const pages = Math.max(1, Math.ceil((current?.total ?? data?.total ?? 0) / size));
    function start(selectedOnly) {
      const total = selectedOnly ? selected.length : current.total;
      if (!total) return;
      sequence.current = prefs.order==="random" ? shuffle(total) : null;
      const first = sequence.current?.[0] ?? (prefs.order==="reverse" ? total-1 : selectedOnly ? 0 : (page-1)*size);
      onlySelected(selectedOnly);
      if (!selectedOnly) go(Math.floor(first/size)+1);
      setSlide(selectedOnly ? first : first%size);
    }
    return h("section", { className:"giffy", lang:locale },
      h("div", {className:"giffy-heading"},
        h("h2", null, "GIFs"),
        h("label",null,t("language"),
          h("select",{value:locale,onChange:e=>{
            setLocale(chooseLanguage(e.target.value));
            setError("");
          }}, h("option",{value:"en",lang:"en"},"English"),
              h("option",{value:"fr",lang:"fr"},"Français")))),
      h("div", { className:"controls" },
        h("button", { className:"btn btn-primary", disabled:!current?.rows.length,
          onClick:() => start(false) }, picking ? t("playAll") : t("slideshow")),
        h("button",{className:"btn btn-secondary", onClick:()=>pick(!picking)},picking ? t("done") : t("select")),
        picking && h("button",{className:"btn btn-secondary",disabled:!current?.rows.length,
          onClick:()=>select(list=>[...new Map([...list,...current.rows].map(r=>[mediaId(r),r])).values()])},t("addPage")),
        selected.length>0 && h("button",{className:"btn btn-primary",onClick:()=>start(true)},t("selection")+selected.length+")"),
        selected.length>0 && h("button",{className:"btn btn-secondary",onClick:()=>select([])},t("clear")),
        h("button", { className:"btn btn-secondary", disabled:page <= 1, onClick:() => go(page-1) }, t("previous")),
        h("span", null, page + " / " + pages),
        h("button", { className:"btn btn-secondary", disabled:page >= pages, onClick:() => go(page+1) }, t("next")),
        h("button", { className:"btn btn-secondary", onClick:refresh }, t("refresh")),
        h("span", {role:"status"}, error || (current ? gifCount(current.total-current.clips) + " · " + current.clips + " " + t("webm") : t("loading")))),
      h("details",{className:"giffy-folder"},h("summary",null,t("options")),h(Settings,{prefs,change})),
      h(FolderSettings, { refresh, locale }),
      slide !== null && h(Slideshow, { current:playingSelection ? {rows:selected,total:selected.length} : current,
        page:playingSelection ? 1 : page, index:slide, error, retry:refresh, prefs, change, sequence:sequence.current,
        close:() => { setSlide(null); onlySelected(false); }, navigate:next => {
          if (playingSelection) setSlide((next.page-1)*size+next.index);
          else {go(next.page);setSlide(next.index);}
        } }),
      current?.total === 0 && h("p", null, t("empty")),
      h("div", { className:"tiles" }, ...(current?.rows || []).map(row =>
        picking ? h("label",{className:"giffy-pick",key:mediaId(row)},
          h("img",{loading:"lazy",alt:"",src:root+(row.scene?"/scene/"+row.id+"/screenshot":"/image/"+row.id+"/thumbnail")}),
          h("input",{type:"checkbox","aria-label":t("select")+" "+mediaName(row)+" "+row.id,
            checked:selected.some(r=>mediaId(r)===mediaId(row)),onChange:()=>select(list=>toggleRow(list,row))}))
        : h(Tile, { key:mediaId(row), row }))));
  }
  api.register.route(route, Page);
  api.patch.before("MainNavBar.MenuItems", props => {
    const { Bootstrap, ReactRouterDOM } = api.libraries;
    const badge = h("svg", {
      className: "svg-inline--fa nav-menu-icon d-block d-xl-inline mb-2 mb-xl-0",
      width: "1.136em", height: "1em", viewBox: "0 0 50 44", "aria-hidden": true
    }, h("rect", { x: 2, y: 5, rx: 5, width: 46, height: 34,
      fill: "none", stroke: "currentColor", strokeWidth: 4 }),
    h("text", { x: 25, y: 29, fill: "currentColor", textAnchor: "middle",
      fontFamily: "Segoe UI, sans-serif", fontSize: 20, fontWeight: 800 }, "GIF"));
    const tile = h(Bootstrap.Nav.Link, {
      as: "div", eventKey: route, className: "col-4 col-sm-3 col-md-2 col-lg-auto"
    }, h(ReactRouterDOM.NavLink, {
      to: route, exact: true, activeClassName: "active", title: "GIFs",
      className: "btn minimal p-4 p-xl-2 d-flex d-xl-inline-block flex-column justify-content-between align-items-center"
    }, badge, h("span", null, "GIFs")));
    return [{ ...props, children: h(api.React.Fragment, null, props.children, tile) }];
  });
  const installed = Symbol.for("giffy.scene-filter.v1");
  if (!window[installed]) {
    window.fetch = listFetch(window.fetch);
    window[installed] = true;
  }
})();
