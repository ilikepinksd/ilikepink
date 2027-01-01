import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import * as pdfjs from 'pdfjs-dist';
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {config} from './config';
import './style.css';
pdfjs.GlobalWorkerOptions.workerSrc=worker;
const asset = path => import.meta.env.BASE_URL+path;
const icon=(name,size=21)=>{
 const paths={book:<><path d="M12 7c-3-3-7-3-10-2v14c3-1 7-1 10 2 3-3 7-3 10-2V5c-3-1-7-1-10 2Z"/><path d="M12 7v14"/></>,upload:<><path d="M12 16V3m-5 5 5-5 5 5M3 16v5h18v-5"/></>,left:<path d="m15 18-6-6 6-6"/>,right:<path d="m9 18 6-6-6-6"/>,full:<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>,clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,close:<path d="m6 6 12 12M18 6 6 18"/>};
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
};
function Countdown() {
  const target = new Date(config.targetDate);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const remaining = Math.max(
    0, Math.floor((target.getTime() - now) / 1000)
  );

  const vals = [
    Math.floor(remaining / 86400),
    Math.floor(remaining / 3600) % 24,
    Math.floor(remaining / 60) % 60,
    remaining % 60
  ];

  return (
    <section className="countdown" id="countdown">
      <div className="count-info">
        <h2>Până la lansare</h2>
        <p>1 iunie 2027 · ora 12:00</p>
      </div>

      <div className="count-digits">
        {vals.map((n, i) => (
          <div className="time" key={i}>
            <strong>{String(n).padStart(2, '0')}</strong>
            <span>
              {['Zile', 'Ore', 'Minute', 'Secunde'][i]}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
function Reader(){
 const [source,setSource]=useState(()=>({url:asset(config.pdf)})),[filename,setFilename]=useState(config.bookTitle);
 const [doc,setDoc]=useState(null),[count,setCount]=useState(0),[page,setPage]=useState(1),[image,setImage]=useState(null),[turn,setTurn]=useState(null),[busy,setBusy]=useState(true),[error,setError]=useState(''),[full,setFull]=useState(false);
 const cache=useRef(new Map()),generation=useRef(0),lock=useRef(true),touch=useRef(null),input=useRef(null),timers=useRef([]),reader=useRef(null);
 async function renderPage(pdf,n,memo){if(memo.has(n))return memo.get(n);const p=await pdf.getPage(n);const raw=p.getViewport({scale:1});const scale=Math.min(2.5,1450/Math.max(raw.width,raw.height));const vp=p.getViewport({scale});const c=document.createElement('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;const result={src:c.toDataURL('image/png'),ratio:raw.width/raw.height};memo.set(n,result);if(memo.size>8)memo.delete(memo.keys().next().value);return result}
 useEffect(()=>{const id=++generation.current;lock.current=true;setBusy(true);setError('');setDoc(null);setImage(null);setCount(0);setPage(1);setTurn(null);cache.current=new Map();const memo=cache.current;timers.current.forEach(clearTimeout);timers.current=[];const task=pdfjs.getDocument(source);
 (async()=>{try{const p=await task.promise;const img=await renderPage(p,1,memo);if(id!==generation.current)return;setDoc(p);setCount(p.numPages);setImage(img);setBusy(false);lock.current=false;if(p.numPages>1)renderPage(p,2,memo).catch(()=>{})}catch(e){if(id===generation.current){setError('PDF-ul nu a putut fi deschis. Încearcă un fișier PDF valid, fără parolă.');setBusy(false);lock.current=false}}})();
 return()=>{generation.current++;timers.current.forEach(clearTimeout);task.destroy().catch(()=>{})}},[source]);
 async function go(delta){const next=page+delta;if(lock.current||!doc||next<1||next>count)return;lock.current=true;setBusy(true);setError('');const id=generation.current,memo=cache.current;try{const nextImg=await renderPage(doc,next,memo);if(id!==generation.current)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced){setImage(nextImg);setPage(next);setBusy(false);lock.current=false;return}
 setTurn({from:image,to:nextImg,dir:delta});if(delta>0)setImage(nextImg);
 const timer=setTimeout(()=>{if(id!==generation.current)return;setTurn(null);setImage(nextImg);setPage(next);setBusy(false);lock.current=false;for(const n of [next-1,next+1])if(n>=1&&n<=count)renderPage(doc,n,memo).catch(()=>{})},720);timers.current.push(timer);
 }catch(e){if(id===generation.current){setError('Pagina nu a putut fi afișată. Încearcă din nou.');setBusy(false);lock.current=false}}}
 function choose(e){const f=e.target.files?.[0];if(!f)return;if(!/\.pdf$/i.test(f.name)&&f.type!=='application/pdf'){setError('Selectează un fișier PDF.');return} const old=source.url;if(old?.startsWith('blob:'))URL.revokeObjectURL(old);setFilename(f.name.replace(/\.pdf$/i,''));setSource({url:URL.createObjectURL(f)});e.target.value=''}
 function reset(){if(source.url?.startsWith('blob:'))URL.revokeObjectURL(source.url);setFilename(config.bookTitle);setSource({url:asset(config.pdf)})}
 useEffect(()=>{function key(e){if(/INPUT|TEXTAREA|BUTTON|SELECT/.test(document.activeElement?.tagName))return;if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1);if(e.key==='Escape')setFull(false)}window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[page,doc,image,count]);
 useEffect(()=>{if(!full)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous}},[full])
 return <section className="reader-section" id="carte"><div className="section-heading"><div><h2>{filename}</h2></div></div>
 <div ref={reader} className={'reader '+(full?'expanded':'')}><div className="reader-top"><span>{icon('book',19)} <span className="reader-title">{filename}</span></span><button className="icon-btn" title={full?'Închide ecran complet':'Ecran complet'} aria-label={full?'Închide ecran complet':'Ecran complet'} onClick={()=>setFull(v=>!v)}>{icon(full?'close':'full')}</button></div>
 <div className="reader-main"><button className="side-nav" aria-label="Pagina anterioară" disabled={busy||page<=1} onClick={()=>go(-1)}>{icon('left',28)}</button>
 <div className="book-container" style={{'--ratio':0.714}} onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}} onTouchEnd={e=>{if(!touch.current)return;let dx=e.changedTouches[0].clientX-touch.current.x,dy=e.changedTouches[0].clientY-touch.current.y;touch.current=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)go(dx<0?1:-1)}}>
 {image?<><img className="book-page" src={image.src} alt={'Pagina '+page} draggable="false"/>{turn&&<div className={'turn-sheet '+(turn.dir>0?'forward':'backward')} key={page+'-'+turn.dir}><img src={turn.dir>0?turn.from.src:turn.to.src} alt="" draggable="false"/><div className="page-shade"/></div>}</>:<div className="reader-placeholder">{error?'PDF indisponibil':'Se încarcă PDF-ul…'}</div>}</div>
 <button className="side-nav" aria-label="Pagina următoare" disabled={busy||page>=count} onClick={()=>go(1)}>{icon('right',28)}</button></div>
 <div className="reader-controls"><button className="nav-btn" disabled={busy||page<=1} onClick={()=>go(-1)}>{icon('left',18)} Previous</button><div className="page-position" aria-live="polite"><strong>{count?page:'–'} / {count||'–'}</strong><div className="progress"><div style={{width:count?page/count*100+'%':'0%'}}/></div></div><button className="nav-btn next" disabled={busy||page>=count} onClick={()=>go(1)}>Next {icon('right',18)}</button></div>
 {error&&<p role="alert" className="reader-error">{error}</p>}</div><p className="hint">Glisează pagina sau folosește Next și Previous.</p></section>
}
function Gallery(){const [selected,setSelected]=useState(null);useEffect(()=>{if(selected===null)return;const esc=e=>{if(e.key==='Escape')setSelected(null)};window.addEventListener('keydown',esc);return()=>window.removeEventListener('keydown',esc)},[selected]);return <section className="gallery-section" id="galerie"><div className="section-heading"><div><div className="eyebrow">ILIKEPINK</div><h2>Galerie</h2></div></div><div className="gallery-grid">{config.gallery.map((g,i)=><button className="gallery-card" key={g.src} onClick={()=>setSelected(i)}><img src={asset(g.src)} alt={g.title}/><div><strong>{g.title}</strong><span>{g.description}</span></div></button>)}</div>{selected!==null&&<div className="lightbox" role="dialog" aria-modal="true" aria-label={config.gallery[selected].title} onClick={()=>setSelected(null)}><div onClick={e=>e.stopPropagation()}><button autoFocus className="icon-btn" aria-label="Închide" onClick={()=>setSelected(null)}>{icon('close')}</button><img src={asset(config.gallery[selected].src)} alt={config.gallery[selected].title}/><h3>{config.gallery[selected].title}</h3></div></div>}</section>}
function App(){return <><header className="simple-header"><a className="brand" href="#acasa"><img className="brand-image" src={asset('images/logo.png')} alt="ILIKEPINK"/></a></header><main id="acasa"><div className="pink-banner"><img src={asset('images/banner.png')} alt="PINK – Aventuri & Distracții, Dușmanii și Bam Bam"/></div><Reader/><section className="coming-section" aria-labelledby="coming-title"><h2 id="coming-title">Dușmanii 2</h2><div className="mystery-cover"><img src={asset('images/coperta.jpg')} alt="" aria-hidden="true"/><div className="mystery-overlay"><span className="mystery-question" aria-hidden="true">?</span><strong>În curând</strong></div></div><Countdown/></section><section className="juice-section"><div className="juice-art"><img src={asset('images/bam-bam.png')} alt="Bam Bam – ambalaj suc de struguri, ediție limitată"/></div><div className="juice-info"><p className="juice-label">Ediție limitată</p><h2>BAM BAM</h2><p>Suc de struguri · 200 ml</p></div></section></main><footer><span>© {new Date().getFullYear()} ILIKEPINK</span></footer></>}
createRoot(document.getElementById('root')).render(<App/>);
