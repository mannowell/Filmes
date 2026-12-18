import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { escapeHtml, getClasseNota, formatarNota, anoDe, mediaNotas, categoriasDe, ordenarFilmes, csvEscape, filmesParaCSV } = require('../utils.js');

test('escapeHtml neutraliza HTML', () => {
  assert.equal(escapeHtml('<script>"x"</script>'), '&lt;script&gt;&quot;x&quot;&lt;/script&gt;');
  assert.equal(escapeHtml(null), '');
});

test('getClasseNota por faixas, inválido é poor', () => {
  assert.equal(getClasseNota(8.5), 'rating-excellent');
  assert.equal(getClasseNota(6), 'rating-good');
  assert.equal(getClasseNota(4.2), 'rating-average');
  assert.equal(getClasseNota(2), 'rating-poor');
  assert.equal(getClasseNota('abc'), 'rating-poor');
});

test('formatarNota e anoDe honestos sem dados', () => {
  assert.equal(formatarNota(7.26), '7.3');
  assert.equal(formatarNota(undefined), 'N/A');
  assert.equal(anoDe('2024-05-01'), '2024');
  assert.equal(anoDe(''), 'N/A');
});

test('mediaNotas ignora notas inválidas e lista vazia é 0', () => {
  assert.equal(mediaNotas([{rating:8},{rating:6},{rating:'x'}]), 7);
  assert.equal(mediaNotas([]), 0);
});

test('categoriasDe separa, limpa e ordena', () => {
  assert.deepEqual(
    categoriasDe([{category:'Drama, Ação'},{category:'Ação'},{category:''}]),
    ['Ação','Drama']);
});

test('ordenarFilmes não muta o original', () => {
  const filmes=[{title:'B',rating:9,release_date:'2020-01-01'},{title:'A',rating:5,release_date:'2024-01-01'}];
  assert.equal(ordenarFilmes(filmes,'nota')[0].title,'B');
  assert.equal(ordenarFilmes(filmes,'recente')[0].title,'A');
  assert.equal(ordenarFilmes(filmes,'titulo')[0].title,'A');
  assert.equal(filmes[0].title,'B');
});

test('CSV escapa separadores e aspas', () => {
  assert.equal(csvEscape('a;b'), '"a;b"');
  const csv=filmesParaCSV([{title:'Um; Filme',release_date:'2024-01-01',rating:8,category:'Drama'}]);
  assert.match(csv, /"Um; Filme";2024;8\.0;Drama/);
});
