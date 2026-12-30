import React, {useEffect, useState} from 'react';
import {Callout, Closing, FileButton, FileCard, Header, Link, NavLink, Route, Routes, useLocation} from './ui';
import motif from './motif.png';
import {isNumberMap, isStringList, isTextMap, useStored} from './storage';

const species = ['Todas','Cães','Gatos'] as const;
type Species = typeof species[number];
const topics = [
 {id:'triagem', title:'Triagem de cães', species:'Cães', area:'Emergência', tags:'avaliação inicial'},
 {id:'hidratacao', title:'Hidratação de gatos', species:'Gatos', area:'Fluidoterapia', tags:'fluidos manutenção hidratação'},
 {id:'monitoramento', title:'Monitoramento na fluidoterapia', species:'Todas', area:'Fluidoterapia', tags:'hidratação avaliação'},
 {id:'preoperatorio', title:'Organização pré-operatória', species:'Todas', area:'Cirurgia', tags:'anestesia checklist'}
] as const;
const sections = [
 {title:'Visão geral',text:'Este espaço apresenta o objetivo e o escopo do guia. O texto é fictício e não descreve uma conduta.'},
 {title:'Avaliação',text:'Neste exemplo, os campos de avaliação aparecem agrupados em uma seção que pode ser aberta durante a leitura.'},
 {title:'Acompanhamento',text:'O acompanhamento ganharia um bloco próprio, com links para outros guias e ferramentas.'},
 {title:'Autoria e referências',text:'Em uma versão clínica, entram a fonte, a versão e a revisão veterinária. Nenhum conteúdo clínico foi publicado neste exemplo.'}
];
const calcs=[{id:'volume', title:'Taxa de infusão', desc:'Demonstração de volume e tempo'}, {id:'deficit',title:'Déficit de desidratação',desc:'Demonstração com um caso fictício'}] as const;
const searchIndex = [
 ...topics.map(x=>({title:x.title,type:'Guia',terms:x.tags, to:'/guia/'+x.id,species:x.species})),
 ...calcs.map(x=>({title:x.title,type:'Calculadora',terms:x.desc+' fluidoterapia',to:'/calcular/'+x.id,species:'Todas'})),
 {title:'Composto fictício A',type:'Bula ilustrativa',terms:'bulário medicamento',to:'/bula',species:'Todas'},
 {title:'Fluxograma de navegação',type:'Fluxograma fictício',terms:'triagem fluxo decisão',to:'/fluxo',species:'Todas'}
];
const canon=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
const match=(s:string,q:string)=>canon(q.trim()).split(/\s+/).every(word=>canon(s).includes(word));
const okSpecies=(a:string,b:Species)=>b==='Todas'||a==='Todas'||a===b;
const areas=['Emergência','Fluidoterapia','Cirurgia'];
const areaPath=(area:string)=>'/categoria/'+String(areas.indexOf(area));
const intro='Explore a navegação de um app veterinário para cães e gatos.';

function Glyph({id}:{id:string}){
 const paths:Record<string,string>={home:'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z',calc:'M5 3h14v18H5z M8 7h8 M8 11h1m6 0h1m-8 4h1m6 0h1m-8 3h1m6 0h1',grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',search:'M15.5 15.5 21 21 M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0',book:'M4 4h12a4 4 0 0 1 4 4v12H7a3 3 0 0 1 0-6h13 M4 17V4',pulse:'M2 12h5l3-7 4 14 3-7h5',drop:'M12 2c-2 4-7 8-7 13a7 7 0 0 0 14 0c0-5-5-9-7-13z',star:'m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z',flow:'M10 3h4v4h-4z M12 7v5m-6 4v-4h12v4 M4 16h4v5H4z M16 16h4v5h-4z'};
 return <svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[id]||paths.book}/></svg>;
}
function Entry({to, icon='book', title, meta, tile=false}:{to:string,icon?:string,title:string,meta?:string,tile?:boolean}){
 return <Link className={tile?'vet-tile':'vet-entry'} to={to}><span className={'vet-icon vet-icon-'+icon}><Glyph id={icon}/></span><span><strong className="file-hover-underline">{title}</strong>{meta&&<small>{meta}</small>}</span>{!tile&&<span className="vet-arrow" aria-hidden="true">›</span>}</Link>;
}
function Field({label,value,set,placeholder}:{label:string,value:string,set:(v:string)=>void,placeholder?:string}){
 return <label className="vet-field"><span>{label}</span><input type="search" value={value} onChange={e=>set(e.target.value)} placeholder={placeholder} autoComplete="off"/></label>;
}
function Back({to,label}:{to:string,label:string}){return <Link className="vet-back" to={to}>← {label}</Link>}
function TopicEntries({items}:{items:readonly typeof topics[number][]}){return <div className="vet-list">{items.map(x=><Entry key={x.id} to={'/guia/'+x.id} title={x.title} meta={x.species==='Todas'?'Cães e gatos':x.species}/>)}</div>}
function Filter({value,set}:{value:Species,set:(s:Species)=>void}){return <div className="vet-chips" role="group" aria-label="Espécie">{species.map(x=><FileButton key={x} variant="secondary" pill selected={value===x} aria-pressed={value===x} onClick={()=>set(x)}>{x}</FileButton>)}</div>}
function Home({filter,set,recent}:{filter:Species,set:(s:Species)=>void,recent:string[]}){
 const seen=recent.map(id=>topics.find(t=>t.id===id)).filter(x=>x!==undefined).filter(x=>okSpecies(x.species,filter));
 return <><div className="vet-hero"><div><span className="vet-kicker">CONSULTA VETERINÁRIA</span><h2>Biblioteca de bolso</h2><p>Guias e ferramentas em um só lugar.</p><Link className="vet-hero-link" to="/buscar"><Glyph id="search"/> Buscar na biblioteca</Link></div><img src={motif} alt=""/></div>
  <section><h2>Atalhos</h2><div className="vet-grid"><Entry tile title="Emergência" icon="pulse" to={areaPath('Emergência')}/><Entry tile title="Fluidoterapia" icon="drop" to={areaPath('Fluidoterapia')}/><Entry tile title="Bulário de exemplo" icon="book" to="/bulario"/><Entry tile title="Favoritos e notas" icon="star" to="/salvos"/></div></section>
  <section><h2>{seen.length?'Acessados recentemente':'Experimente um guia'}</h2><Filter value={filter} set={set}/><TopicEntries items={seen.length?seen:topics.filter(x=>okSpecies(x.species,filter)).slice(0,3)}/></section></>;
}
function Hub(){return <section><h2>Mais</h2><p>Explore o catálogo por área ou espécie.</p><div className="vet-accordion">
 <details name="hub" open><summary>Áreas clínicas</summary><div className="vet-grid">{areas.map((area,i)=><Entry tile key={area} to={areaPath(area)} title={area} icon={['pulse','drop','book'][i]}/>)}</div></details>
 <details name="hub"><summary>Biblioteca por espécie</summary><div className="vet-grid"><Entry tile title="Cães" to="/categoria/caes"/><Entry tile title="Gatos" to="/categoria/gatos"/></div></details>
 <details name="hub"><summary>Ferramentas de apoio</summary><div className="vet-grid"><Entry tile title="Fluxograma de exemplo" icon="flow" to="/fluxo"/><Entry tile title="Bulário de exemplo" to="/bulario"/><Entry tile title="Calculadoras" icon="calc" to="/calculadoras"/><Entry tile title="Favoritos e notas" icon="star" to="/salvos"/></div></details>
 <details name="hub"><summary>Próximas etapas</summary><div className="vet-list"><Entry title="Prescrição digital e IA" to="/futuro"/></div></details></div></section>}
function Category({id}:{id:string}){
 const [q,set]=useState('');
 const area=areas[Number(id)], pet=id==='caes'?'Cães':id==='gatos'?'Gatos':null;
 const rows = topics.filter(x=>(area?x.area===area:pet?okSpecies(x.species,pet):false)&&match(x.title+' '+x.tags,q));
 return <section><Back to="/mais" label="Mais"/><h2>{area||pet||'Categoria'}</h2><Field label="Buscar nesta categoria" value={q} set={set} placeholder="Digite um termo"/><details open className="vet-category"><summary>Guias ilustrativos · {rows.length}</summary>{rows.length?<TopicEntries items={rows}/>:<p role="status">Nenhum guia encontrado.</p>}</details></section>;
}
function Search(){
 const [q,set]=useState('');const [filter,setFilter]=useState<Species>('Todas');
 const results=searchIndex.filter(x=>okSpecies(x.species,filter)&&match(x.title+' '+x.terms+' '+x.type,q));
 return <section><h2>Busca</h2><Field label="Buscar em todo o catálogo" value={q} set={set} placeholder="Ex.: hidratacao"/><Filter value={filter} set={setFilter}/><p className="vet-muted" role="status">{q.trim()?`${results.length} ${results.length===1?'resultado':'resultados'}`:'Sugestões para explorar'}</p><div className="vet-list">{results.map(x=><Entry key={x.to} to={x.to} title={x.title} meta={x.type}/>)}</div>{!results.length&&<p>Tente outro termo ou mude o filtro de espécie.</p>}</section>;
}
function Marked({text,q}:{text:string,q:string}){
 if(!q.trim())return <>{text}</>;
 const name=canon(text), target=canon(q.trim());const at=name.indexOf(target);
 return at<0?<>{text}</>:<>{text.slice(0,at)}<mark>{text.slice(at,at+target.length)}</mark>{text.slice(at+target.length)}</>;
}
function Guide({item, fav, toggle, note, save, rate, rating, visit}:{item:typeof topics[number], fav:boolean,toggle:()=>void,note:string,save:(s:string)=>void,rate:(n:number)=>void,rating:number,visit:(id:string)=>void}){
 const [q,set]=useState(''); const [draft,setDraft]=useState(note);
 useEffect(()=>visit(item.id),[item.id]);
 const shown=sections.filter(s=>!q.trim()||canon(s.text+' '+s.title).includes(canon(q.trim())));
 return <section><Back to={areaPath(item.area)} label={item.area}/><p className="vet-kicker">GUIA ILUSTRATIVO · {item.species==='Todas'?'CÃES E GATOS':item.species.toLocaleUpperCase('pt-BR')}</p><h2>{item.title}</h2>
 <div className="vet-chips"><FileButton pill variant="secondary" selected={fav} aria-pressed={fav} onClick={toggle}>{fav?'★ Favoritado':'☆ Favoritar'}</FileButton></div>
 <Field label="Buscar no guia" value={q} set={set} placeholder="Ex.: avaliação"/>
 <div key={q.trim()} className="vet-accordion">{shown.map((s,i)=><details key={s.title} open={Boolean(q.trim())||i===0}><summary><Marked text={s.title} q={q}/></summary><p><Marked text={s.text} q={q}/></p></details>)}{!shown.length&&<p role="status">Nenhum trecho encontrado.</p>}</div>
 <p className="vet-reference">Exemplo de vínculo: Composto fictício A <Link className="vet-badge" to="/bula" aria-label="Abrir bula fictícia do Composto A">BULA</Link></p>
 <div className="vet-list"><Entry to="/calculadoras" icon="calc" title="Ver calculadoras"/><Entry to="/fluxo" icon="flow" title="Abrir fluxograma de exemplo"/></div>
 <div className="vet-rating" role="group" aria-label="Avaliação de demonstração"><span>Avaliar guia</span>{[1,2,3,4,5].map(n=><button className="vet-star" key={n} type="button" aria-label={`${n} ${n===1?'estrela':'estrelas'}`} aria-pressed={rating===n} onClick={()=>rate(n)}>{n<=rating?'★':'☆'}</button>)}</div>
 <label className="vet-field"><span>Nota de teste</span><textarea value={draft} onChange={e=>setDraft(e.target.value)} maxLength={240} placeholder="Não insira dados de pacientes."/></label><FileButton variant="secondary" onClick={()=>save(draft.trim())}>{draft.trim()?'Guardar neste aparelho':'Limpar nota'}</FileButton>{note&&note===draft.trim()&&<p role="status" className="vet-muted">Nota guardada neste aparelho.</p>}</section>;
}
function Saved({favs,notes,hasData,clear}:{favs:string[],notes:Record<string,string>,hasData:boolean,clear:()=>void}){
 const [q,set]=useState('');const favorite=topics.filter(x=>favs.includes(x.id)&&match(x.title,q));const noted=topics.filter(x=>notes[x.id]&&match(x.title+' '+notes[x.id],q));
 return <section><h2>Favoritos e notas</h2><p>Favoritos, notas e avaliações ficam guardados só neste aparelho, sem conta nem envio para servidor.</p><Field label="Buscar nos itens salvos" value={q} set={set}/><h3>Favoritos</h3>{favorite.length?<TopicEntries items={favorite}/>:<p>Nenhum favorito {q?'encontrado':'ainda'}.</p>}<h3>Notas</h3><div className="vet-list">{noted.length?noted.map(x=><Entry to={'/guia/'+x.id} key={x.id} title={x.title} meta={notes[x.id]}/>):<p>Nenhuma nota {q?'encontrada':'ainda'}.</p>}</div>{hasData&&<><h3>Dados neste aparelho</h3><FileButton variant="secondary" onClick={()=>{if(window.confirm('Apagar favoritos, notas, avaliações e histórico deste aparelho?'))clear();}}>Apagar tudo</FileButton></>}</section>;
}
function Calculators(){return <section><h2>Calculadoras</h2><p>Teste o formato com exemplos fechados, sem dados de pacientes.</p><div className="vet-list">{calcs.map(x=><Entry key={x.id} to={'/calcular/'+x.id} icon="calc" title={x.title} meta={x.desc}/>)}</div><h3>Fora desta versão</h3><p>Manutenção, gotejamento, energia, ânion gap e dose por peso. A versão clínica depende da conferência das fontes, das unidades e de revisão veterinária.</p></section>}
function Calc({id}:{id:string}){
 const c=calcs.find(x=>x.id===id),v=id==='volume';const [pick,setPick]=useState<number|null>(null);
 const samples=v?[{a:'120 mL',b:'4 h',n:120/4},{a:'180 mL',b:'6 h',n:180/6},{a:'150 mL',b:'3 h',n:150/3}]:[{a:'5 kg',b:'4%',n:5*4*10},{a:'10 kg',b:'5%',n:10*5*10}];
 return <section><Back to="/calculadoras" label="Calculadoras"/><h2>{c?.title||'Calculadora'}</h2><Callout title="Simulação, não use em atendimento" tone="warning">Escolha um exemplo fictício. Esta calculadora não aceita valores livres nem gera prescrições.</Callout><h3>Exemplos de teste</h3><div className="vet-chips" role="group" aria-label="Exemplos de teste">{samples.map((x,i)=><FileButton key={i} pill variant="secondary" selected={pick===i} aria-pressed={pick===i} onClick={()=>setPick(i)}>Exemplo {i+1}</FileButton>)}</div>
 {pick===null?<p className="vet-muted" role="status">Selecione um exemplo para visualizar o resultado simulado.</p>:<div className="vet-result" aria-live="polite"><p>{v?'Volume':'Peso'}: {samples[pick].a} · {v?'Tempo':'Percentual fictício'}: {samples[pick].b}</p><strong>{samples[pick].n} {v?'mL/h':'mL'}</strong><small>Resultado fictício, sem orientação clínica.</small></div>}
 <details className="vet-category"><summary>Como esta tela foi simulada</summary><p>{v?'No exemplo, a divisão do volume pelo tempo mostra onde apareceria a taxa.':'No exemplo, a multiplicação de peso, percentual e fator 10 mostra onde apareceria o volume.'} Sem estimativa clínica, ajuste ou recomendação.</p></details></section>;
}
function Bulario(){const [q,set]=useState('');return <section><Back to="/mais" label="Mais"/><h2>Bulário de exemplo</h2><Field label="Buscar no bulário fictício" value={q} set={set}/><div className="vet-list">{match('Composto fictício A',q)?<Entry to="/bula" title="Composto fictício A" meta="Monografia de demonstração"/>:<p role="status">Nenhum item de demonstração encontrado.</p>}</div></section>}
function Bula(){return <section><Back to="/bulario" label="Bulário"/><p className="vet-kicker">MONOGRAFIA ILUSTRATIVA</p><h2>Composto fictício A</h2><Callout title="Exemplo de interface" tone="warning">Este composto não é um medicamento real. A tela não inclui indicação ou dose.</Callout><div className="vet-accordion">{['Identificação','Apresentações','Espécies e cuidados'].map((s,i)=><details key={s} open={i===0}><summary>{s}</summary><p>Espaço reservado para conteúdo veterinário revisado.</p></details>)}</div></section>}
function Flow(){const [step,set]=useState(0);const [info,show]=useState(false);return <section><Back to="/mais" label="Mais"/><h2>Fluxograma de exemplo</h2><p>Percurso fictício para testar os nós, sem decisões clínicas.</p><div className="vet-chips"><FileButton variant="secondary" selected={!info} aria-pressed={!info} onClick={()=>show(false)}>Fluxograma</FileButton><FileButton variant="secondary" selected={info} aria-pressed={info} onClick={()=>show(true)}>Informações</FileButton></div>{info?<p>Abra uma etapa para ver a próxima. Use Reiniciar para voltar ao começo.</p>:<div className="vet-steps"><FileButton variant={step===0?'primary':'secondary'} onClick={()=>set(1)}>1. Abrir exemplo</FileButton>{step>=1&&<><span aria-hidden="true">↓</span><FileButton variant={step===1?'primary':'secondary'} onClick={()=>set(2)}>2. Ver opções</FileButton></>}{step>=2&&<><span aria-hidden="true">↓</span><div className="vet-chips"><FileButton variant="secondary" onClick={()=>set(3)}>Caminho A</FileButton><FileButton variant="secondary" onClick={()=>set(4)}>Caminho B</FileButton></div></>}{step>=3&&<p role="status">Você concluiu o caminho {step===3?'A':'B'}.</p>}{step>0&&<FileButton variant="ghost" onClick={()=>set(0)}>Reiniciar</FileButton>}</div>}</section>}
function Future(){return <section><Back to="/mais" label="Mais"/><h2>Próximas etapas</h2><div className="vet-accordion"><details open><summary>Prescrição digital</summary><p>Planejada para fase futura, com validação legal e clínica. Este protótipo não cria prescrições nem registra pacientes.</p></details><details><summary>IA e interações medicamentosas</summary><p>Não disponíveis. O protótipo não gera orientação nem consulta bases de medicamentos.</p></details><details><summary>Aplicativo instalável</summary><p>Esta versão web pode ser instalada na tela inicial e abre sem internet depois da primeira visita. O aplicativo nativo, a base local versionada e a sincronização entre aparelhos não estão implementados.</p></details></div></section>}
export function App(){
 const [filter,setFilter]=useState<Species>('Todas'); const [favs,setFavs]=useStored<string[]>('favoritos',[],isStringList);const [recent,setRecent]=useStored<string[]>('recentes',[],isStringList);const [ratings,setRatings]=useStored<Record<string,number>>('avaliacoes',{},isNumberMap);const [notes,setNotes]=useStored<Record<string,string>>('notas',{},isTextMap);
 const hasData=favs.length>0||recent.length>0||Object.keys(ratings).length>0||Object.values(notes).some(Boolean);const clear=()=>{setFavs([]);setRecent([]);setRatings({});setNotes({});};
 const location=useLocation();const content=React.useRef<HTMLDivElement>(null);const lastPath=React.useRef(location.pathname);
 useEffect(()=>{if(lastPath.current!==location.pathname){lastPath.current=location.pathname;content.current?.scrollTo(0,0);content.current?.focus({preventScroll:true});}},[location.pathname]);
 return <FileCard width="fluid" lang="pt-BR"><Header title="VetBook" fact="Protótipo navegável · v0.2" intro={intro}/><div className="vet-shell"><p className="vet-notice">DEMONSTRAÇÃO <span>·</span> Conteúdo fictício. Não use em atendimento.</p>
 <div className="vet-view" ref={content} tabIndex={-1}><Routes>
 <Route path="/" element={<Home filter={filter} set={setFilter} recent={recent}/>}/><Route path="/mais" element={<Hub/>}/><Route path="/buscar" element={<Search/>}/><Route path="/calculadoras" element={<Calculators/>}/>{["0","1","2","caes","gatos"].map(id=><Route key={id} path={"/categoria/"+id} element={<Category key={id} id={id}/>}/>)}{calcs.map(c=><Route key={c.id} path={"/calcular/"+c.id} element={<Calc key={c.id} id={c.id}/>}/>)}<Route path="/bulario" element={<Bulario/>}/><Route path="/bula" element={<Bula/>}/><Route path="/fluxo" element={<Flow/>}/><Route path="/futuro" element={<Future/>}/><Route path="/salvos" element={<Saved favs={favs} notes={notes} hasData={hasData} clear={clear}/>}/>
 {topics.map(x=><Route key={x.id} path={'/guia/'+x.id} element={<Guide key={x.id} item={x} fav={favs.includes(x.id)} toggle={()=>setFavs(old=>old.includes(x.id)?old.filter(i=>i!==x.id):[...old,x.id])} note={notes[x.id]||''} save={note=>setNotes(old=>({...old,[x.id]:note}))} rate={n=>setRatings(old=>({...old,[x.id]:n}))} rating={ratings[x.id]||0} visit={id=>setRecent(old=>[id,...old.filter(x=>x!==id)].slice(0,3))}/>}/>)}
 <Route path="*" element={<p>Tela não encontrada. <Link to="/">Voltar ao início</Link></p>}/></Routes></div>
 <nav className="vet-nav" aria-label="Navegação do protótipo"><div>{[{to:'/',icon:'home',label:'Início'},{to:'/calculadoras',icon:'calc',label:'Calculadoras'},{to:'/mais',icon:'grid',label:'Mais'}].map(x=><NavLink key={x.to} end to={x.to}><Glyph id={x.icon}/><span>{x.label}</span></NavLink>)}</div><NavLink className="vet-fab" to="/buscar" aria-label="Busca"><Glyph id="search"/></NavLink></nav>
 </div><Closing>Versão web de demonstração. Sem conta ou emissão de receitas. Seus favoritos e notas ficam só neste aparelho.</Closing></FileCard>;
}
