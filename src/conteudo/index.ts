// Base de conteúdo do protótipo: lê catalogo.json, confere o formato e entrega os dados tipados.
// Para mudar guias, áreas ou o bulário, edite catalogo.json e suba o campo "versao".
import bruto from './catalogo.json';

export type Especie = 'Todas' | 'Cães' | 'Gatos';
export type Secao = {titulo: string; texto: string};
export type Guia = {id: string; titulo: string; especie: Especie; area: string; termos: string; bulaRelacionada?: string; secoes: Secao[]};
export type Monografia = {id: string; titulo: string; resumo: string; secoes: Secao[]};
export type Catalogo = {
  versao: string;
  atualizadoEm: string;
  revisao: {situacao: string; revisor: string | null};
  areas: string[];
  guias: Guia[];
  bulario: Monografia[];
};

const especies = ['Todas', 'Cães', 'Gatos'];
const texto = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';
const objeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

export function conferir(dados: unknown): string[] {
  const erros: string[] = [];
  if (!objeto(dados)) return ['O arquivo precisa ser um objeto JSON.'];
  if (!texto(dados.versao) || !/^\d+\.\d+\.\d+$/.test(dados.versao)) erros.push('"versao" precisa ter o formato 1.2.3.');
  if (!texto(dados.atualizadoEm) || !/^\d{4}-\d{2}-\d{2}$/.test(dados.atualizadoEm)) erros.push('"atualizadoEm" precisa ser uma data AAAA-MM-DD.');
  if (!objeto(dados.revisao) || !texto(dados.revisao.situacao) || !(dados.revisao.revisor === null || texto(dados.revisao.revisor)))
    erros.push('"revisao" precisa de "situacao" (texto) e "revisor" (texto ou null).');
  if (!Array.isArray(dados.areas) || !dados.areas.length || !dados.areas.every(texto)) erros.push('"areas" precisa ser uma lista de nomes.');
  if (!Array.isArray(dados.guias)) erros.push('"guias" precisa ser uma lista.');
  if (!Array.isArray(dados.bulario)) erros.push('"bulario" precisa ser uma lista.');

  const secoes = (onde: string, v: unknown) => {
    if (!Array.isArray(v) || !v.length) return erros.push(`${onde}: "secoes" precisa ter ao menos uma seção.`);
    v.forEach((s, i) => {
      if (!objeto(s) || !texto(s.titulo) || !texto(s.texto)) erros.push(`${onde}: a seção ${i + 1} precisa de "titulo" e "texto".`);
    });
  };
  const ids = (onde: string, itens: unknown[]) => {
    const vistos = new Set<string>();
    itens.forEach((item, i) => {
      const id = objeto(item) ? item.id : undefined;
      if (!texto(id) || !/^[a-z0-9-]+$/.test(id)) erros.push(`${onde}: o item ${i + 1} precisa de "id" com letras minúsculas, números e hífen.`);
      else if (vistos.has(id)) erros.push(`${onde}: o id "${id}" está repetido.`);
      else vistos.add(id);
    });
    return vistos;
  };

  const bulas = ids('bulario', lista(dados.bulario));
  lista(dados.bulario).forEach((item, i) => {
    if (!objeto(item)) return;
    const onde = `bulario "${texto(item.id) ? item.id : i + 1}"`;
    if (!texto(item.titulo) || !texto(item.resumo)) erros.push(`${onde}: faltam "titulo" ou "resumo".`);
    secoes(onde, item.secoes);
  });

  ids('guias', lista(dados.guias));
  lista(dados.guias).forEach((item, i) => {
    if (!objeto(item)) return;
    const onde = `guia "${texto(item.id) ? item.id : i + 1}"`;
    if (!texto(item.titulo)) erros.push(`${onde}: falta "titulo".`);
    if (typeof item.termos !== 'string') erros.push(`${onde}: "termos" precisa ser um texto (pode ser vazio).`);
    if (!especies.includes(item.especie as string)) erros.push(`${onde}: "especie" precisa ser ${especies.join(', ')}.`);
    if (!lista(dados.areas).includes(item.area)) erros.push(`${onde}: a área "${String(item.area)}" não está em "areas".`);
    if (item.bulaRelacionada !== undefined && !bulas.has(item.bulaRelacionada as string)) erros.push(`${onde}: "bulaRelacionada" aponta para um id que não existe no bulário.`);
    secoes(onde, item.secoes);
  });
  return erros;
}

const vazio: Catalogo = {versao: '0.0.0', atualizadoEm: '', revisao: {situacao: 'inválido', revisor: null}, areas: [], guias: [], bulario: []};

export const erros = conferir(bruto);
export const catalogo: Catalogo = erros.length ? vazio : (bruto as Catalogo);
