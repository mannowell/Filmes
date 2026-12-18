/* utils.js — funções puras partilhadas por script.js e lista.js.
   Sem DOM, sem rede: testável com node --test. */
function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getClasseNota(nota) {
    nota = parseFloat(nota);
    if (isNaN(nota)) return 'rating-poor';
    if (nota >= 8) return 'rating-excellent';
    if (nota >= 6) return 'rating-good';
    if (nota >= 4) return 'rating-average';
    return 'rating-poor';
}

function formatarNota(nota) {
    const n = parseFloat(nota);
    return isNaN(n) ? 'N/A' : n.toFixed(1);
}

function anoDe(dataLancamento) {
    return dataLancamento ? String(dataLancamento).substring(0, 4) : 'N/A';
}

function mediaNotas(filmes) {
    const notas = (filmes || []).map(f => parseFloat(f.rating)).filter(n => !isNaN(n));
    if (!notas.length) return 0;
    return notas.reduce((a, b) => a + b, 0) / notas.length;
}

function categoriasDe(filmes) {
    const set = new Set();
    (filmes || []).forEach(filme => {
        String(filme.category || '').split(',').forEach(cat => {
            const limpa = cat.trim();
            if (limpa) set.add(limpa);
        });
    });
    return [...set].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

function ordenarFilmes(filmes, criterio) {
    const copia = [...(filmes || [])];
    switch (criterio) {
        case 'nota':
            return copia.sort((a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0));
        case 'recente':
            return copia.sort((a, b) => String(b.release_date || '').localeCompare(String(a.release_date || '')));
        case 'antigo':
            return copia.sort((a, b) => String(a.release_date || '').localeCompare(String(b.release_date || '')));
        default:
            return copia.sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), 'pt-BR'));
    }
}

function csvEscape(valor) {
    const s = String(valor == null ? '' : valor);
    return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function filmesParaCSV(filmes) {
    const cabecalho = 'titulo;ano;nota;categorias';
    const linhas = (filmes || []).map(f => [
        csvEscape(f.title),
        anoDe(f.release_date),
        formatarNota(f.rating),
        csvEscape(f.category)
    ].join(';'));
    return [cabecalho, ...linhas].join('\n');
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { escapeHtml, getClasseNota, formatarNota, anoDe, mediaNotas, categoriasDe, ordenarFilmes, csvEscape, filmesParaCSV };
}
