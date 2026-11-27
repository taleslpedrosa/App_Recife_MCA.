// Módulo de Galeria e Carrossel Editorial de POIs (0, 1 ou N fotos)
// Projeto: Recife: Museu a Céu Aberto (MCA)

const CarouselModule = {
    fotos: [],
    metas: [],
    tituloPoi: 'Ponto histórico',
    indiceAtual: 0,
    touchStartX: null,

    converterUrl(url) {
        if (typeof converterUrlGoogleDrive === 'function') {
            return converterUrlGoogleDrive(url);
        }
        return url;
    },

    sanitizarUrl(url) {
        if (typeof sanitizarUrlImagem === 'function') {
            return sanitizarUrlImagem(url);
        }
        if (typeof url !== 'string') return null;
        const limpa = url.trim();
        if (/^https?:\/\//i.test(limpa) || /^(\.?\/|img\/|vendor\/)/i.test(limpa)) {
            return limpa;
        }
        return null;
    },

    extrairFotosEMetas(poiOuLista) {
        if (!poiOuLista) {
            return { titulo: 'Ponto histórico', fotos: [], metas: [] };
        }

        if (Array.isArray(poiOuLista)) {
            const lista = poiOuLista
                .map(u => this.sanitizarUrl(this.converterUrl(u)))
                .filter(Boolean);
            return {
                titulo: 'Ponto histórico',
                fotos: lista,
                metas: lista.map(url => ({ url, legenda: '', credito: '' }))
            };
        }

        const titulo = poiOuLista.titulo || poiOuLista.titulo_pt || 'Ponto histórico';
        const rawImagens = Array.isArray(poiOuLista.imagem)
            ? poiOuLista.imagem
            : (typeof poiOuLista.imagem === 'string' && poiOuLista.imagem.trim() ? [poiOuLista.imagem] : []);

        const metasOriginais = Array.isArray(poiOuLista.imagemMeta) ? poiOuLista.imagemMeta : [];
        const fotos = [];
        const metas = [];

        rawImagens.forEach((rawUrl, idx) => {
            const urlFinal = this.sanitizarUrl(this.converterUrl(rawUrl));
            if (urlFinal && !fotos.includes(urlFinal)) {
                fotos.push(urlFinal);
                const meta = metasOriginais[idx] || {};
                metas.push({
                    url: urlFinal,
                    legenda: typeof meta.legenda === 'string' ? meta.legenda.trim() : '',
                    credito: typeof meta.credito === 'string' ? meta.credito.trim() : ''
                });
            }
        });

        return { titulo, fotos, metas };
    },

    preparar(poiOuLista) {
        const extraido = this.extrairFotosEMetas(poiOuLista);
        this.tituloPoi = extraido.titulo;
        this.fotos = extraido.fotos;
        this.metas = extraido.metas;
        this.indiceAtual = 0;
    },

    renderizar(container, poiOuLista) {
        this.container = container || document.getElementById('img-atual');
        if (!this.container) return;

        if (poiOuLista !== undefined) {
            this.preparar(poiOuLista);
        }

        this.vincularInteracoes(this.container);
        this.atualizarDom();
    },

    vincularInteracoes(container) {
        if (!container) return;

        container.setAttribute('tabindex', '0');
        container.setAttribute('role', 'region');
        container.setAttribute('aria-label', `Galeria de fotos: ${this.tituloPoi}`);

        container.ontouchstart = (e) => {
            if (e.touches && e.touches.length === 1) {
                this.touchStartX = e.touches[0].clientX;
            }
        };

        container.ontouchend = (e) => {
            if (this.touchStartX === null || !e.changedTouches || e.changedTouches.length === 0) return;
            const deltaX = e.changedTouches[0].clientX - this.touchStartX;
            this.touchStartX = null;
            if (this.fotos.length <= 1) return;
            if (deltaX <= -40) {
                this.proximo();
            } else if (deltaX >= 40) {
                this.anterior();
            }
        };

        container.onkeydown = (e) => {
            if (this.fotos.length <= 1) return;
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                this.proximo();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                this.anterior();
            }
        };
    },

    criarPlaceholderEditorial(mensagem) {
        const box = document.createElement('div');
        box.className = 'w-full h-full flex flex-col items-center justify-center bg-paper-raised text-ink-muted px-6 text-center select-none';

        const icon = document.createElement('span');
        icon.className = 'material-symbols-outlined text-[32px] text-ink-muted/70 mb-1.5';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = 'account_balance';

        const txt = document.createElement('span');
        txt.className = 'text-xs font-medium text-ink-secondary';
        txt.textContent = mensagem || 'Registro fotográfico em catalogação';

        box.appendChild(icon);
        box.appendChild(txt);
        return box;
    },

    atualizarDom() {
        const container = this.container || document.getElementById('img-atual');
        if (!container) return;

        container.innerHTML = '';

        // 0 fotos: estado vazio instantâneo sem requisição de imagem
        if (this.fotos.length === 0) {
            container.appendChild(this.criarPlaceholderEditorial('Sem fotografia disponível neste ponto do acervo'));
            return;
        }

        const total = this.fotos.length;
        if (this.indiceAtual >= total || this.indiceAtual < 0) {
            this.indiceAtual = 0;
        }

        const fotoAtual = this.fotos[this.indiceAtual];
        const metaAtual = this.metas[this.indiceAtual] || {};

        const img = document.createElement('img');
        img.src = fotoAtual;
        img.alt = total > 1
            ? `${this.tituloPoi} - fotografia ${this.indiceAtual + 1} de ${total}`
            : this.tituloPoi;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.className = 'carousel-img w-full h-full object-cover transition-opacity duration-200';
        img.onerror = () => {
            img.replaceWith(this.criarPlaceholderEditorial('Fotografia indisponível offline'));
        };
        container.appendChild(img);

        // Legenda/crédito editorial quando existir nos metadados
        const textoLegenda = [metaAtual.legenda, metaAtual.credito].filter(Boolean).join(' · ');
        if (textoLegenda) {
            const caption = document.createElement('figcaption');
            caption.className = 'carousel-caption';
            caption.textContent = textoLegenda;
            container.appendChild(caption);
        }

        // Regra de negócio: se houver apenas 1 foto, não exibe setas, contador ou bolinhas
        if (total === 1) {
            return;
        }

        // Contador discreto (ex: 1 / 4)
        const counter = document.createElement('span');
        counter.className = 'carousel-counter';
        counter.setAttribute('aria-live', 'polite');
        counter.textContent = `${this.indiceAtual + 1} / ${total}`;
        container.appendChild(counter);

        // Botões Anterior / Próxima
        const btnPrev = document.createElement('button');
        btnPrev.type = 'button';
        btnPrev.className = 'carousel-btn prev';
        btnPrev.setAttribute('aria-label', 'Foto anterior');
        btnPrev.onclick = (e) => {
            e.stopPropagation();
            this.anterior();
        };
        btnPrev.innerHTML = '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_left</span>';

        const btnNext = document.createElement('button');
        btnNext.type = 'button';
        btnNext.className = 'carousel-btn next';
        btnNext.setAttribute('aria-label', 'Próxima foto');
        btnNext.onclick = (e) => {
            e.stopPropagation();
            this.proximo();
        };
        btnNext.innerHTML = '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_right</span>';

        container.appendChild(btnPrev);
        container.appendChild(btnNext);

        // Indicadores clicáveis com área tátil adequada
        const dotsWrap = document.createElement('div');
        dotsWrap.className = 'carousel-indicators';
        dotsWrap.setAttribute('role', 'tablist');
        dotsWrap.setAttribute('aria-label', 'Selecionar fotografia');

        this.fotos.forEach((_, idx) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = `dot ${idx === this.indiceAtual ? 'active' : ''}`;
            dot.setAttribute('role', 'tab');
            dot.setAttribute('aria-selected', idx === this.indiceAtual ? 'true' : 'false');
            dot.setAttribute('aria-label', `Foto ${idx + 1} de ${total}`);
            dot.onclick = (e) => {
                e.stopPropagation();
                this.irParaFoto(idx);
            };
            dotsWrap.appendChild(dot);
        });

        container.appendChild(dotsWrap);
    },

    mover(delta) {
        if (this.fotos.length <= 1) return;
        this.indiceAtual = (this.indiceAtual + delta + this.fotos.length) % this.fotos.length;
        this.atualizarDom();
    },

    anterior() {
        this.mover(-1);
    },

    proximo() {
        this.mover(1);
    },

    irParaFoto(idx) {
        const num = parseInt(idx, 10);
        if (isNaN(num) || num < 0 || num >= this.fotos.length) return;
        this.indiceAtual = num;
        this.atualizarDom();
    }
};

window.CarouselModule = CarouselModule;
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CarouselModule;
}
