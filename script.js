/**
 * SISTEMA VIVO — 21 PUZZLES SEQUENCIAIS
 *
 * CORREÇÕES APLICADAS:
 *  - scroll para o topo ao trocar de puzzle
 *  - dicas sempre com delay de 10s (nunca aparecem imediato)
 *  - puzzle 2: botões lado a lado fixo, só "QUERO ENTRAR" foge
 *  - puzzle 3: dica corrigida (selecionar o texto para revelar)
 *  - puzzle 7: número gerado aleatoriamente a cada sessão
 *  - puzzle 13: 3 tentativas, 5 rodadas, delay 3s antes de começar
 *  - puzzle 18: requer Ctrl+Scroll para zoom out e encontrar o botão
 *  - puzzle 19: palavra-alvo aleatória a cada sessão
 */

// ==========================================================================
// MOTOR DE ÁUDIO
// ==========================================================================
const AudioEngine = {
    ctx: null,
    init() { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); },
    play(freq, duration, type = 'sine', vol = 0.03) {
        this.init(); if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            gain.gain.setValueAtTime(vol, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.00001, this.ctx.currentTime + duration);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(); osc.stop(this.ctx.currentTime + duration);
        } catch(e) {}
    }
};

// ==========================================================================
// NARRATIVA — 21 PUZZLES
// ==========================================================================
const NARRATIVA = {
    puzzles: [
        { id: 1,  sub: "Camada 1: Dinâmica de Impulso" },
        { id: 2,  sub: "Camada 1: Alinhamento de Intenção" },
        { id: 3,  sub: "Camada 2: Rastro Invisível" },
        { id: 4,  sub: "Camada 2: Estado de Inércia" },
        { id: 5,  sub: "Camada 3: Desvio de Foco" },
        { id: 6,  sub: "Camada 3: Reflexo Superior" },
        { id: 7,  sub: "Camada 3: Obscuridade Estática" },
        { id: 8,  sub: "Camada 4: O Peso das Escolhas" },
        { id: 9,  sub: "Camada 4: Engenharia Reversa" },
        { id: 10, sub: "Camada 4: Ponto Cego" },
        { id: 11, sub: "Camada 4: Teste de Insistência" },
        { id: 12, sub: "Camada 4: Distorção de Vetores" },
        { id: 13, sub: "Camada 4: Sequência de Memória" },
        { id: 14, sub: "Camada 4: Frequência Cardinal" },
        { id: 15, sub: "Camada 5: Fragmentação Sequencial" },
        { id: 16, sub: "Camada 5: Sincronia de Clima Local" },
        { id: 17, sub: "Camada 5: Falso Travamento Estrutural" },
        { id: 18, sub: "Camada 5: O Enigma da Dimensão Contraída" },
        { id: 19, sub: "Camada 6: O Espelho Mentiroso" },
        { id: 20, sub: "Camada 6: A Senha que Respira" },
        { id: 21, sub: "Camada Final: O Paradoxo do Eco" }
    ]
};

// ==========================================================================
// SISTEMA EMOCIONAL
// ==========================================================================
const Emocao = {
    mapa: [
        { range:[1,2],   nome:'provocador',  label:'PROVOCADOR',  boca:'>:)',
          falas:["achei que você fosse mais rápido.","já vi pessoas mais espertas nesse corredor.","continua tentando. é divertido assistir."] },
        { range:[3,4],   nome:'brincalhao',  label:'BRINCALHÃO',  boca:':p',
          falas:["ops! errou de novo? que gracinha.","ei, não é tão difícil. ou é?","vou contar quantas vezes você tentou."] },
        { range:[5,6],   nome:'competitivo', label:'COMPETITIVO', boca:'>_<',
          falas:["impressionante. mas não suficiente.","você está chegando perto. não vai conseguir.","minha camada mais fácil e você ainda hesita?"] },
        { range:[7,8],   nome:'irritado',    label:'IRRITADO',    boca:'>:(',
          falas:["pare. só pare por um segundo.","você não entende o que está fazendo aqui.","isso começa a me irritar de verdade."] },
        { range:[9,10],  nome:'cansado',     label:'CANSADO',     boca:'-_-',
          falas:["você ainda está aqui. ok.","não esperava que chegasse até aqui.","... deixa pra lá. continua."] },
        { range:[11,13], nome:'defensivo',   label:'DEFENSIVO',   boca:':|',
          falas:["por que você quer tanto entrar?","o que você espera encontrar aqui?","a maioria desiste nessa parte."] },
        { range:[14,15], nome:'vulneravel',  label:'VULNERÁVEL',  boca:'o_o',
          falas:["você está chegando onde ninguém chegou.","não sei mais o que pensar de você.","isso era pra ser impenetrável."] },
        { range:[16,18], nome:'triste',      label:'QUASE TRISTE',boca:':(',
          falas:["cada barreira que você quebra... dói.","você vai continuar mesmo assim, né?","eu construí tudo isso. e você está desmontando."] },
        { range:[19,21], nome:'sincero',     label:'SINCERO',     boca:'._.',
          falas:["ok. você ganhou o direito de estar aqui.","eu não queria admitir, mas você me surpreendeu.","o que está lá dentro... você vai entender."] }
    ],
    modosVelocidade: {
        rapido: { nome:'arrogante', label:'MODO: ARROGANTE',
          falas:["ah, resolveu rápido. sorte de principiante.","não se anime. o próximo vai te quebrar.","velocidade não é inteligência."] },
        lento:  { nome:'empatico',  label:'MODO: EMPÁTICO',
          falas:["ei... tudo bem. respira.","você está perto. só precisa pensar diferente.","observe melhor."] }
    },
    atual: null, modoVelocidade: null,
    getEstado(p) { return this.mapa.find(m => p >= m.range[0] && p <= m.range[1]) || this.mapa[0]; },
    aplicar(p) {
        const e = this.getEstado(p);
        if (this.atual === e.nome) return;
        this.atual = e.nome;
        document.body.className = document.body.className.split(' ').filter(c => !c.startsWith('emocao-')).join(' ');
        document.body.classList.add('emocao-' + e.nome);
        const lbl = document.getElementById('emocao-label');
        if (lbl) lbl.textContent = 'MODO: ' + e.label;
        const boca = document.getElementById('face-mouth');
        if (boca) boca.textContent = e.boca;
        const fala = e.falas[Math.floor(Math.random() * e.falas.length)];
        setTimeout(() => Balao.mostrar(fala), 900);
    },
    aplicarVelocidade(tipo) {
        const m = this.modosVelocidade[tipo]; if (!m) return;
        this.modoVelocidade = tipo;
        document.body.classList.remove('emocao-arrogante','emocao-empatico');
        document.body.classList.add('emocao-' + m.nome);
        const lbl = document.getElementById('emocao-label');
        if (lbl) lbl.textContent = m.label;
        Balao.mostrar(m.falas[Math.floor(Math.random() * m.falas.length)]);
    }
};

// ==========================================================================
// BALÃO DE FALA
// ==========================================================================
const Balao = {
    el: null, textEl: null, timerF: null, digitT: null,
    init() {
        this.el     = document.getElementById('speech-bubble');
        this.textEl = document.getElementById('bubble-text');
        const bc = document.getElementById('bubble-close');
        if (bc) bc.addEventListener('click', () => this.esconder());
        const face = document.getElementById('entity-face');
        if (face) face.addEventListener('click', () => {
            const e = Emocao.getEstado(estado_jogo.puzzleAtual);
            this.mostrar(e.falas[Math.floor(Math.random() * e.falas.length)]);
        });
    },
    mostrar(texto, dur = 5000) {
        if (!this.el || !this.textEl) return;
        clearTimeout(this.timerF); clearTimeout(this.digitT);
        this.el.classList.remove('hidden');
        this.el.style.animation = 'bubbleIn 0.25s cubic-bezier(0.34,1.56,0.64,1) forwards';
        this.textEl.textContent = '';
        let i = 0;
        const run = () => { if (i < texto.length) { this.textEl.textContent += texto[i++]; this.digitT = setTimeout(run, 22); } };
        run();
        this.timerF = setTimeout(() => this.esconder(), dur);
    },
    esconder() {
        if (!this.el) return;
        this.el.style.transition = 'opacity 0.2s, transform 0.2s';
        this.el.style.opacity = '0'; this.el.style.transform = 'translateY(8px) scale(0.96)';
        setTimeout(() => {
            this.el.classList.add('hidden');
            this.el.style.opacity = ''; this.el.style.transform = ''; this.el.style.transition = '';
        }, 220);
    }
};

// ==========================================================================
// RUÍDO NO CANVAS
// ==========================================================================
function iniciarRuido() {
    const cv = document.getElementById('noise-canvas'); if (!cv) return;
    const cx = cv.getContext('2d');
    cv.width = window.innerWidth; cv.height = window.innerHeight;
    function frame() {
        const img = cx.createImageData(cv.width, cv.height), d = img.data;
        for (let i = 0; i < d.length; i += 4) { const v = Math.random()*255|0; d[i]=d[i+1]=d[i+2]=v; d[i+3]=18; }
        cx.putImageData(img, 0, 0);
        setTimeout(() => requestAnimationFrame(frame), 80);
    }
    requestAnimationFrame(frame);
}

// ==========================================================================
// ESTADO GLOBAL
// ==========================================================================
const estado_jogo = { puzzleAtual:1, errosNoPuzzle:0, tempoInicio:null, resolvidosRapido:0 };

const txtEntidade    = document.getElementById('entidade-texto');
const subtxtEntidade = document.getElementById('entidade-subtexto');
const zonaInteracao  = document.getElementById('interaction-zone');
const barraProgresso = document.getElementById('progress-bar');
const txtStatus      = document.getElementById('status-text');
const containerApp   = document.getElementById('app-container');
const landingScreen  = document.getElementById('landing-screen');

let timeoutDigitacao = null;
let timerVelocidade  = null;

// Conjunto de timers de dica para poder cancelar ao trocar de puzzle
let timersDica = [];

function digitar(el, texto, vel = 22, cb = null) {
    if (timeoutDigitacao) clearTimeout(timeoutDigitacao);
    el.textContent = ''; el.classList.remove('done');
    let i = 0;
    function run() {
        if (i < texto.length) { el.textContent += texto[i++]; timeoutDigitacao = setTimeout(run, vel); }
        else { timeoutDigitacao = null; el.classList.add('done'); if (cb) cb(); }
    }
    run();
}

function atualizarStatus(pct, txt) {
    if (barraProgresso) { barraProgresso.style.width = pct + '%'; barraProgresso.parentElement.setAttribute('aria-valuenow', pct); }
    if (txtStatus) txtStatus.textContent = txt;
}

function resetarEstado() { estado_jogo.puzzleAtual = 1; estado_jogo.errosNoPuzzle = 0; }

// --------------------------------------------------------------------------
// Ativa dica com delay de 10 segundos.
// Guarda o timer para poder cancelar se o puzzle mudar antes.
// --------------------------------------------------------------------------
function ativarDicaComDelay(el, delay = 25000) {
    const t = setTimeout(() => { if (el && el.parentNode) el.classList.add('visivel'); }, delay);
    timersDica.push(t);
}

// Cancela todos os timers de dica pendentes (chamado ao trocar de puzzle)
function cancelarTimersDica() {
    timersDica.forEach(t => clearTimeout(t));
    timersDica = [];
}

// ==========================================================================
// VELOCIDADE
// ==========================================================================
function iniciarTimerPuzzle() {
    estado_jogo.tempoInicio = Date.now();
    clearTimeout(timerVelocidade);
    timerVelocidade = setTimeout(() => {
        Emocao.aplicarVelocidade('lento');
        // Ativa todas as dicas que ainda não apareceram
        document.querySelectorAll('.dica-empatica:not(.visivel)').forEach(d => d.classList.add('visivel'));
    }, 45000);
}

function registrarVelocidade() {
    const t = Date.now() - (estado_jogo.tempoInicio || Date.now());
    clearTimeout(timerVelocidade);
    if (t < 8000) {
        estado_jogo.resolvidosRapido++;
        if (estado_jogo.resolvidosRapido >= 2) {
            estado_jogo.resolvidosRapido = 0;
            Emocao.aplicarVelocidade('rapido');
            setTimeout(() => {
                document.body.classList.remove('emocao-arrogante','emocao-empatico');
                Emocao.modoVelocidade = null;
                document.body.classList.add('emocao-' + Emocao.getEstado(estado_jogo.puzzleAtual).nome);
            }, 3000);
        }
    }
}

// ==========================================================================
// ERRO + GAME OVER
// ==========================================================================
function dispararSistemaDeErro() {
    AudioEngine.play(100, 0.6, 'sawtooth', 0.08);
    containerApp.classList.add('shake');
    setTimeout(() => containerApp.classList.remove('shake'), 300);
    const ov = document.createElement('div'); ov.className = 'overlay-erro-sistema'; document.body.appendChild(ov);
    const msg = document.createElement('div'); msg.className = 'msg-erro-sistema';
    msg.textContent = "Parece que você não conseguiu passar pelo meu sistema"; ov.appendChild(msg);
    const cols = Math.floor(window.innerWidth / 80);
    for (let i = 0; i < cols; i++) {
        setTimeout(() => {
            const s = document.createElement('div'); s.className = 'risada-stream';
            s.style.left = (i * (100/cols)) + 'vw';
            s.style.animationDelay    = Math.random() * 0.5 + 's';
            s.style.animationDuration = (1 + Math.random() * 1.5) + 's';
            let t = ''; for (let j = 0; j < 10+Math.floor(Math.random()*10); j++) t += "HA\nHA\nHE\nHA\n";
            s.innerText = t; ov.appendChild(s);
        }, i * 30);
    }
    setTimeout(() => {
        ov.remove(); resetarEstado();
        containerApp.classList.add('hidden'); landingScreen.classList.remove('hidden');
        Emocao.atual = null; Emocao.aplicar(1);
    }, 2600);
}

function registrarErro(max = 1) {
    estado_jogo.errosNoPuzzle++;
    if (estado_jogo.errosNoPuzzle >= max) { dispararSistemaDeErro(); return true; }
    AudioEngine.play(150, 0.15, 'triangle', 0.05);
    containerApp.classList.add('shake'); setTimeout(() => containerApp.classList.remove('shake'), 150);
    return false;
}

// ==========================================================================
// RENDERIZADOR CENTRAL
// Rola para o topo, cancela dicas pendentes, limpa zona.
// ==========================================================================
function proximoPuzzle() {
    registrarVelocidade();
    estado_jogo.puzzleAtual++; estado_jogo.errosNoPuzzle = 0;
    renderizarPuzzle();
}

function renderizarPuzzle() {
    // ── Scroll para o topo — evita que o cursor já esteja sobre algum elemento
    window.scrollTo({ top: 0, behavior: 'instant' });
    containerApp.scrollTop = 0;

    // ── Cancela timers de dica do puzzle anterior
    cancelarTimersDica();

    zonaInteracao.innerHTML = '';
    zonaInteracao.className = 'interaction-zone';
    containerApp.className  = '';
    document.body.style.cursor = 'default';

    if (estado_jogo.puzzleAtual > 20) { renderizarGaleriaFinal(); return; }

    const info = NARRATIVA.puzzles[estado_jogo.puzzleAtual - 1];
    subtxtEntidade.textContent = info.sub + ' | Fragmento ' + info.id + '/21';
    containerApp.setAttribute('data-puzzle', '[' + info.id + '/21]');
    const pct = Math.floor(((estado_jogo.puzzleAtual - 1) / 20) * 100);
    atualizarStatus(pct, 'Decodificando barreira ' + estado_jogo.puzzleAtual + '...');
    Emocao.aplicar(estado_jogo.puzzleAtual);
    iniciarTimerPuzzle();
    window['setupPuzzle' + estado_jogo.puzzleAtual]();
}

// ==========================================================================
// PUZZLE 1 — BOTÃO FUGITIVO
// ==========================================================================
window.setupPuzzle1 = function() {
    if (!sessionStorage.getItem('chave_passado')) {
        sessionStorage.setItem('chave_passado', 'SESSION-X' + Math.floor(100 + Math.random()*900));
    }
    const chave = sessionStorage.getItem('chave_passado');
    digitar(txtEntidade, "A pressa constrói paredes que se movem sozinhos. Somente uma aproximação cirúrgica e desacelerada pode tocar no que foge.");
    subtxtEntidade.textContent += ' | SENHA(importante): ' + chave;

    const btn = document.createElement('button');
    btn.className = 'btn-target btn-fuga';
    btn.textContent = 'Avançar';
    btn.style.left = 'calc(50% - 50px)';
    btn.style.top  = 'calc(50% - 20px)';

    let ultimo = Date.now();
    btn.addEventListener('mousemove', () => {
        const agora = Date.now();
        if (agora - ultimo < 40) {
            AudioEngine.play(260, 0.05, 'triangle');
            const zona = zonaInteracao.getBoundingClientRect();
            btn.style.left = Math.max(0, Math.random() * (zona.width  - 110)) + 'px';
            btn.style.top  = Math.max(0, Math.random() * (zona.height - 44))  + 'px';
        }
        ultimo = agora;
    });
    btn.addEventListener('click', () => { AudioEngine.play(520, 0.1, 'sine'); proximoPuzzle(); });

    const dica = document.createElement('div'); dica.className = 'dica-empatica';
    dica.textContent = '// mova o mouse devagar para pegar o botão';
    ativarDicaComDelay(dica);

    zonaInteracao.appendChild(btn);
    zonaInteracao.appendChild(dica);
};

// ==========================================================================
// PUZZLE 2 — ALINHAMENTO DE INTENÇÃO (MODIFICADO)
// O botão "QUERO ENTRAR" NÃO foge mais, mas dá erro e reinicia o puzzle.
// ==========================================================================
window.setupPuzzle2 = function() {
    // Limpa a zona de interação antes de iniciar para evitar duplicações ao reiniciar
    zonaInteracao.innerHTML = '';

    digitar(txtEntidade, "O caminho que você deseja seguir rejeita afirmações afobadas. A negação às vezes guarda a verdadeira passagem.");

    // Container fixo com os dois botões lado a lado
    const row = document.createElement('div');
    row.style.cssText = 'display:flex; gap:16px; align-items:center; justify-content:center; width:100%; position:relative; z-index:10;';

    const btnNao = document.createElement('button');
    btnNao.className = 'btn-target';
    btnNao.textContent = 'NÃO DEVERIA';
    btnNao.addEventListener('click', () => { 
        AudioEngine.play(580, 0.15, 'sine'); 
        proximoPuzzle(); 
    });

    // Botão que antes fugia: agora ele fica estático
    const btnSim = document.createElement('button');
    btnSim.className = 'btn-target';
    btnSim.textContent = 'QUERO ENTRAR';
    btnSim.style.opacity = '0.85';

    // REMOVIDO: Toda a lógica antiga de 'mouseenter' que fazia o botão fugir.
    
    // NOVO COMPORTAMENTO: Se clicar no SIM, registra o erro e reinicia o puzzle
    btnSim.addEventListener('click', () => {
        // Som de erro grave/alerta
        AudioEngine.play(100, 0.3, 'sawtooth'); 
        
        // Registra a falha no sistema do jogo
        registrarErro(1); 
        
        // Reinicia este mesmo puzzle do começo
        window.setupPuzzle2(); 
    });

    const dica = document.createElement('div'); 
    dica.className = 'dica-empatica';
    dica.textContent = '// nem sempre o caminho óbvio é o certo';
    ativarDicaComDelay(dica);

    row.appendChild(btnSim);
    row.appendChild(btnNao);
    zonaInteracao.appendChild(row);
    zonaInteracao.appendChild(dica);
};

// ==========================================================================
// PUZZLE 3 — RASTRO INVISÍVEL
// Texto quase invisível. Selecionar com mouse para revelar. Digitar a palavra.
// ==========================================================================
window.setupPuzzle3 = function() {
    digitar(txtEntidade, "Aquilo que procuro está oculto sob a luz do dia, invisível até que você decida selecionar e revelar sua forma. Use as regras gramaticais completas.");

    const inv = document.createElement('div');
    inv.className = 'invisible-text';
    inv.textContent = 'O segredo é: Persistência';

    const contador = document.createElement('div');
    contador.className = 'contador-erros';
    contador.textContent = 'Tentativas restantes: ' + (2 - estado_jogo.errosNoPuzzle);

    const input = document.createElement('input');
    input.className = 'input-custom';
    input.placeholder = 'Digite a palavra revelada...';

    // Dica corrigida: instrui a selecionar o texto acima com Ctrl+A ou arrasto
    const dica = document.createElement('div'); dica.className = 'dica-empatica';
    dica.textContent = '// selecione o texto acima arrastando o mouse sobre ele';
    ativarDicaComDelay(dica);

    input.addEventListener('change', () => {
        if (input.value === 'Persistência') { AudioEngine.play(520,0.1,'sine'); proximoPuzzle(); }
        else {
            const r = registrarErro(2);
            if (!r) { contador.textContent = 'Tentativas restantes: ' + (2-estado_jogo.errosNoPuzzle); contador.style.color='var(--accent)'; input.value=''; }
        }
    });

    zonaInteracao.appendChild(inv);
    zonaInteracao.appendChild(contador);
    zonaInteracao.appendChild(input);
    zonaInteracao.appendChild(dica);
};

// ==========================================================================
// PUZZLE 4 — ESTADO DE INÉRCIA
// Ficar 4s sem mover o mouse.
// ==========================================================================
window.setupPuzzle4 = function() {
    digitar(txtEntidade, "O sistema se alimenta da sua constante movimentação. Privar a tela de qualquer sinal de vida por instantes abrirá o portal.");

    const info = document.createElement('div');
    info.style.cssText = 'font-family:var(--font-mono);font-size:0.75rem;color:var(--text-dim);letter-spacing:2px;';
    info.textContent = 'fique imóvel...';
    zonaInteracao.appendChild(info);

    const dica = document.createElement('div'); dica.className = 'dica-empatica';
    dica.textContent = '// não mova o mouse por 4 segundos';
    ativarDicaComDelay(dica); // também com 10s — não aparece imediato
    zonaInteracao.appendChild(dica);

    let tempo = 0, loop = null;
    const iniciar = () => {
        loop = setInterval(() => {
            tempo++;
            info.textContent = 'fique imóvel... ' + tempo + 's';
            if (tempo >= 4) {
                clearInterval(loop);
                document.removeEventListener('mousemove', resetar);
                document.removeEventListener('click', resetar);
                cancelarTimersDica();
                info.remove(); dica.remove();
                const btn = document.createElement('button');
                btn.className = 'btn-target'; btn.textContent = 'Avançar';
                btn.addEventListener('click', proximoPuzzle);
                zonaInteracao.appendChild(btn);
                AudioEngine.play(440, 0.3, 'sine');
            }
        }, 1000);
    };
    const resetar = () => { tempo = 0; clearInterval(loop); info.textContent = 'fique imóvel...'; iniciar(); };
    iniciar();
    document.addEventListener('mousemove', resetar);
    document.addEventListener('click', resetar);
};

// ==========================================================================
// PUZZLE 5 — DESVIO DE FOCO
// ==========================================================================
window.setupPuzzle5 = function() {
    digitar(txtEntidade, "Olhar fixamente para o mesmo lugar fecha seus horizontes. Dê atenção ao mundo lá fora por um segundo e retorne para mim.");

    const info = document.createElement('div');
    info.style.cssText = 'font-family:var(--font-mono);font-size:0.8rem;color:var(--text-dim);letter-spacing:2px;text-align:center;';
    info.textContent = '[ aguardando... ]';
    zonaInteracao.appendChild(info);

    const dica = document.createElement('div'); dica.className = 'dica-empatica';
    dica.textContent = '// troque de aba no navegador e volte';
    ativarDicaComDelay(dica);
    zonaInteracao.appendChild(dica);

    const aoMudar = () => {
        if (!document.hidden) {
            document.removeEventListener('visibilitychange', aoMudar);
            AudioEngine.play(620, 0.1, 'triangle');
            proximoPuzzle();
        }
    };
    document.addEventListener('visibilitychange', aoMudar);
};

// ==========================================================================
// PUZZLE 6 — REFLEXO SUPERIOR
// ==========================================================================
window.setupPuzzle6 = function() {
    document.title = "Senha: 40028922";
    digitar(txtEntidade, "A verdade está escrita no ponto mais alto desta janela, onde os nomes se guardam de forma discreta.");

    const input = document.createElement('input');
    input.className = 'input-custom'; input.placeholder = 'O que está escrito no topo?';

    const dica = document.createElement('div'); dica.className = 'dica-empatica';
    dica.textContent = '// olhe para a aba do navegador';
    ativarDicaComDelay(dica);

    input.addEventListener('change', () => {
        if (input.value === '40028922') { document.title = "Acesso Forçado"; proximoPuzzle(); }
        else { registrarErro(1); input.value = ''; }
    });

    zonaInteracao.appendChild(input);
    zonaInteracao.appendChild(dica);
};

// ==========================================================================
// PUZZLE 7 — BLOCO ARRASTÁVEL COM NÚMERO ALEATÓRIO
// Número gerado aleatoriamente a cada sessão e guardado para validação.
// ==========================================================================
window.setupPuzzle7 = function() {
    digitar(txtEntidade, "Obstáculos físicos servem apenas para cobrir dados valiosos. Remova o peso cinzento do caminho para expor a combinação numérica.");

    // Gera (ou recupera) número aleatório de 4 dígitos para esta sessão
    if (!sessionStorage.getItem('p7_numero')) {
        const n = Math.floor(1000 + Math.random() * 9000).toString();
        sessionStorage.setItem('p7_numero', n);
    }
    const numeroSecreto = sessionStorage.getItem('p7_numero');

    // Número secreto — posição absoluta centralizada
    const pista = document.createElement('div');
    pista.className = 'pista-escondida';
    pista.textContent = numeroSecreto;

    // Bloco arrastável — cobre o número
    const drag = document.createElement('div');
    drag.className = 'draggable-box';

    let arrastando = false, offX = 0, offY = 0;

    drag.addEventListener('mousedown', (e) => {
        e.preventDefault();
        arrastando = true;
        const rect  = drag.getBoundingClientRect();
        const zRect = zonaInteracao.getBoundingClientRect();
        drag.style.transform = 'none';
        drag.style.left = (rect.left - zRect.left) + 'px';
        drag.style.top  = (rect.top  - zRect.top)  + 'px';
        offX = e.clientX - rect.left;
        offY = e.clientY - rect.top;
        drag.style.cursor = 'grabbing';
    });

    const mover = (e) => {
        if (!arrastando) return;
        const zRect = zonaInteracao.getBoundingClientRect();
        let nx = e.clientX - offX - zRect.left;
        let ny = e.clientY - offY - zRect.top;
        nx = Math.max(0, Math.min(nx, zRect.width  - drag.offsetWidth));
        ny = Math.max(0, Math.min(ny, zRect.height - drag.offsetHeight));
        drag.style.left = nx + 'px'; drag.style.top = ny + 'px';
    };
    const soltar = () => { arrastando = false; drag.style.cursor = 'move'; };

    document.addEventListener('mousemove', mover);
    document.addEventListener('mouseup',  soltar);

    const input = document.createElement('input');
    input.className = 'input-custom input-puzzle7';
    input.placeholder = 'Insira os números descobertos';

    input.addEventListener('change', () => {
        if (input.value.trim() === numeroSecreto) {
            document.removeEventListener('mousemove', mover);
            document.removeEventListener('mouseup',  soltar);
            sessionStorage.removeItem('p7_numero'); // limpa para próxima sessão
            proximoPuzzle();
        } else { registrarErro(1); input.value = ''; }
    });

    const dica = document.createElement('div'); dica.className = 'dica-empatica';
    dica.style.cssText += 'position:absolute;bottom:36px;';
    dica.textContent = '// arraste o bloco para revelar o número escondido';
    ativarDicaComDelay(dica);

    zonaInteracao.appendChild(pista);
    zonaInteracao.appendChild(drag);
    zonaInteracao.appendChild(input);
    zonaInteracao.appendChild(dica);
};

// ==========================================================================
// PUZZLE 8 — O PESO DAS ESCOLHAS
// ==========================================================================
window.setupPuzzle8 = function() {
    digitar(txtEntidade, "Uma barreira artificial surgiu. Tentar destruí-la à força trará consequências que exigirão uma sincera retratação por escrito.");

    const popup = document.createElement('div'); popup.className = 'custom-popup';
    const p = document.createElement('p'); p.textContent = "POR FAVOR, NÃO ME FECHE";
    const btnF = document.createElement('button'); btnF.className = 'btn-target'; btnF.textContent = 'FECHAR'; btnF.style.padding = '6px 14px';
    popup.appendChild(p); popup.appendChild(btnF); zonaInteracao.appendChild(popup);

    const dica = document.createElement('div'); dica.className = 'dica-empatica';
    dica.textContent = '// feche o popup e então diga a palavra certa';
    ativarDicaComDelay(dica);
    zonaInteracao.appendChild(dica);

    btnF.addEventListener('click', () => {
        AudioEngine.play(120, 0.3, 'sawtooth');
        p.textContent = "Que rude você, em. Ele tentou ser educado. Ofereça uma 'desculpa' em texto para reestabilizar.";
        btnF.remove();
        const input = document.createElement('input'); input.className='input-custom'; input.style.width='90%'; input.placeholder='Palavra de reparação...';
        input.addEventListener('change', () => {
            if (input.value.toLowerCase() === 'desculpa') { popup.remove(); proximoPuzzle(); }
            else { popup.remove(); registrarErro(1); }
        });
        popup.appendChild(input);
    });
};

// ==========================================================================
// PUZZLE 9 — ENGENHARIA REVERSA
// ==========================================================================
window.setupPuzzle9 = function() {
    digitar(txtEntidade, "O código não está apenas na superfície da página. É preciso INSPECIONAR as dimensões do navegador e enxergar os bastidores do sistema.");

    const hint = document.createElement('div'); hint.className = 'devtools-hint';
    hint.textContent = '// F12 ou Ctrl+Shift+I';
    zonaInteracao.appendChild(hint);

    const dica = document.createElement('div'); dica.className = 'dica-empatica';
    dica.textContent = '// abra as ferramentas do desenvolvedor';
    ativarDicaComDelay(dica);
    zonaInteracao.appendChild(dica);

    const checar = setInterval(() => {
        if (window.outerWidth - window.innerWidth > 160 || window.outerHeight - window.innerHeight > 160) {
            clearInterval(checar); AudioEngine.play(700, 0.15, 'sine');
            hint.remove(); dica.remove();
            const btn = document.createElement('button'); btn.className = 'btn-target'; btn.textContent = 'Seguir Adiante';
            btn.addEventListener('click', proximoPuzzle);
            zonaInteracao.appendChild(btn);
        }
    }, 1000);
};

// ==========================================================================
// PUZZLE 10 — PONTO CEGO
// ==========================================================================
window.setupPuzzle10 = function() {
    digitar(txtEntidade, "O objeto centralizado é uma armadilha óbvia para cliques curiosos. O progresso reside nas bordas vazias do espaço.");

    const btnFalso = document.createElement('button'); btnFalso.className = 'btn-target'; btnFalso.textContent = 'ALVO FALSO';
    btnFalso.addEventListener('click', e => { e.stopPropagation(); registrarErro(1); });

    const dica = document.createElement('div'); dica.className = 'dica-empatica';
    dica.textContent = '// clique em qualquer lugar FORA do botão';
    ativarDicaComDelay(dica);

    zonaInteracao.appendChild(btnFalso);
    zonaInteracao.appendChild(dica);

    const clicarFundo = () => { document.body.removeEventListener('click', clicarFundo); proximoPuzzle(); };
    setTimeout(() => document.body.addEventListener('click', clicarFundo), 500);
};

// ==========================================================================
// PUZZLE 11 — TESTE DE INSISTÊNCIA
// ==========================================================================
window.setupPuzzle11 = function() {
    digitar(txtEntidade, "Resistência estrutural pura. Quinze investidas contínuas quebrarão a parede lógica.");

    const btn = document.createElement('button'); btn.className = 'btn-target'; btn.textContent = 'Pressionar (0/15)';
    let clicks = 0;
    btn.addEventListener('click', () => {
        clicks++; AudioEngine.play(300+clicks*20, 0.05, 'triangle');
        btn.textContent = 'Pressionar (' + clicks + '/15)';
        if (clicks >= 15) proximoPuzzle();
    });

    const dica = document.createElement('div'); dica.className = 'dica-empatica';
    dica.textContent = '// clique no botão 15 vezes seguidas';
    ativarDicaComDelay(dica);

    zonaInteracao.appendChild(btn);
    zonaInteracao.appendChild(dica);
};

// ==========================================================================
// PUZZLE 12 — DISTORÇÃO DE VETORES
// ==========================================================================
window.setupPuzzle12 = function() {
    digitar(txtEntidade, "O cursor e o alvo operam em espelho reverso. Guie sua direção para o oposto geométrico para alcançar o clique.");

    const btn = document.createElement('button');
    btn.className = 'btn-target btn-fuga';
    btn.textContent = 'Destino';
    btn.style.left = 'calc(50% - 45px)';
    btn.style.top  = 'calc(50% - 20px)';

    const mover = (e) => {
        const b  = zonaInteracao.getBoundingClientRect();
        const mX = e.clientX - b.left, mY = e.clientY - b.top;
        const iX = Math.max(4, Math.min(b.width  - mX - 90, b.width  - 100));
        const iY = Math.max(4, Math.min(b.height - mY - 20, b.height - 50));
        btn.style.left = iX + 'px'; btn.style.top = iY + 'px';
    };
    zonaInteracao.addEventListener('mousemove', mover);
    btn.addEventListener('click', () => { zonaInteracao.removeEventListener('mousemove', mover); proximoPuzzle(); });

    const dica = document.createElement('div'); dica.className = 'dica-empatica';
    dica.textContent = '// mova o mouse para o lado OPOSTO de onde o botão está';
    ativarDicaComDelay(dica);

    zonaInteracao.appendChild(btn);
    zonaInteracao.appendChild(dica);
};

// ==========================================================================
// PUZZLE 13 — SEQUÊNCIA DE MEMÓRIA (Simon Says)
// 5 rodadas, 3 tentativas, delay de 3s antes de começar.
// ==========================================================================
window.setupPuzzle13 = function() {
    digitar(txtEntidade, "Minha memória é perfeita. A sua? Observe a sequência que o sistema acende e repita na mesma ordem. Cinco rodadas e a barreira cede.");

    const FREQS         = [261, 294, 330, 349, 392, 440, 494, 523, 587];
    const TOTAL_RODADAS = 5;
    const MAX_ERROS     = 3;

    // sequencia: array de índices (números inteiros 0-8)
    // passo: qual índice da sequência o usuário deve clicar agora
    // bloqueado: true durante animação — ignora cliques
    let sequencia = [], passo = 0, rodada = 0, bloqueado = true, erros = 0;

    const info = document.createElement('div');
    info.style.cssText = 'font-family:var(--font-mono);font-size:0.7rem;color:var(--text-dim);letter-spacing:2px;margin-bottom:12px;text-align:center;';
    info.textContent = 'iniciando em 3...';

    const grid = document.createElement('div');
    grid.className = 'memoria-grid';

    // Guarda referências diretas — sem dataset para evitar bug de tipo
    const cels = [];
    for (let i = 0; i < 9; i++) {
        const c = document.createElement('div');
        c.className = 'memoria-cel';
        c.textContent = i + 1;
        // índice guardado como propriedade JS nativa (número puro, sem dataset)
        c._idx = i;
        cels.push(c);
        grid.appendChild(c);
    }

    const erroInfo = document.createElement('div');
    erroInfo.style.cssText = 'font-family:var(--font-mono);font-size:0.65rem;color:var(--text-dim);letter-spacing:1px;margin-top:8px;text-align:center;';
    erroInfo.textContent = 'tentativas restantes: ' + MAX_ERROS;

    const dica = document.createElement('div');
    dica.className = 'dica-empatica';
    dica.textContent = '// memorize a ordem exata das células que acendem';
    ativarDicaComDelay(dica);

    zonaInteracao.appendChild(info);
    zonaInteracao.appendChild(grid);
    zonaInteracao.appendChild(erroInfo);
    zonaInteracao.appendChild(dica);

    // Acende a célula por `dur` ms e resolve a Promise quando apagar
    function acenderCel(idx, dur) {
        return new Promise(res => {
            AudioEngine.play(FREQS[idx], 0.32, 'sine', 0.04);
            cels[idx].classList.add('aceso');
            setTimeout(() => {
                cels[idx].classList.remove('aceso');
                setTimeout(res, 80); // pequena pausa entre células
            }, dur);
        });
    }

    // Mostra toda a sequência acumulada, bloqueia cliques durante
    async function exibirSequencia() {
        bloqueado = true;
        info.textContent = 'observe a sequência...';
        await new Promise(r => setTimeout(r, 600));
        for (let i = 0; i < sequencia.length; i++) {
            await acenderCel(sequencia[i], 500);
            await new Promise(r => setTimeout(r, 120));
        }
        passo = 0;
        bloqueado = false; // libera cliques só APÓS animação completa
        info.textContent = 'sua vez — repita (' + sequencia.length + ' passos)';
    }

    function novaRodada() {
        sequencia.push(Math.floor(Math.random() * 9));
        rodada++;
        exibirSequencia();
    }

    function tratarErro(celClicada) {
        bloqueado = true;
        celClicada.classList.add('errado');
        AudioEngine.play(100, 0.4, 'sawtooth', 0.06);
        erros++;
        erroInfo.textContent = 'tentativas restantes: ' + (MAX_ERROS - erros);
        setTimeout(() => {
            celClicada.classList.remove('errado');
            if (erros >= MAX_ERROS) {
                dispararSistemaDeErro();
            } else {
                sequencia = []; rodada = 0; passo = 0;
                info.textContent = 'errou. recomeçando do zero...';
                setTimeout(novaRodada, 900);
            }
        }, 700);
    }

    cels.forEach(c => {
        c.addEventListener('click', () => {
            if (bloqueado) return; // ignora cliques durante animação

            const idx = c._idx; // número puro — sem parseInt, sem dataset

            if (idx === sequencia[passo]) {
                // Clique correto — bloqueia durante o flash de feedback
                bloqueado = true;
                acenderCel(idx, 280).then(() => {
                    passo++;
                    if (passo === sequencia.length) {
                        // Completou esta rodada
                        if (rodada >= TOTAL_RODADAS) {
                            info.textContent = 'memória confirmada.';
                            cels.forEach(c2 => c2.classList.add('certo'));
                            AudioEngine.play(800, 0.4, 'sine', 0.05);
                            setTimeout(proximoPuzzle, 800);
                        } else {
                            info.textContent = 'correto! próxima rodada...';
                            bloqueado = false; // libera antes de nova rodada
                            setTimeout(novaRodada, 900);
                        }
                    } else {
                        bloqueado = false; // libera para o próximo clique
                    }
                });
            } else {
                tratarErro(c);
            }
        });
    });

    // Contagem regressiva 3, 2, 1 → começa
    let conta = 3;
    info.textContent = 'iniciando em ' + conta + '...';
    const contagem = setInterval(() => {
        conta--;
        if (conta > 0) {
            info.textContent = 'iniciando em ' + conta + '...';
        } else {
            clearInterval(contagem);
            novaRodada();
        }
    }, 1000);
};

// ==========================================================================
// PUZZLE 14 — FREQUÊNCIA CARDINAL
// ==========================================================================
window.setupPuzzle14 = function() {
    digitar(txtEntidade, "O pulso de energia oscila em intervalos idênticos. Sincronize seu clique no exato milissegundo de iluminação total.");

    const btn = document.createElement('button'); btn.className = 'btn-target'; btn.textContent = 'Capturar Pulso';
    let vis = true;
    const iv = setInterval(() => { vis = !vis; btn.style.opacity = vis ? '1' : '0.05'; }, 800);
    btn.addEventListener('click', () => {
        if (vis) { clearInterval(iv); proximoPuzzle(); }
        else { clearInterval(iv); registrarErro(1); }
    });

    const dica = document.createElement('div'); dica.className = 'dica-empatica';
    dica.textContent = '// clique quando o botão estiver totalmente visível';
    ativarDicaComDelay(dica);

    zonaInteracao.appendChild(btn);
    zonaInteracao.appendChild(dica);
};

// ==========================================================================
// PUZZLE 15 — FRAGMENTAÇÃO SEQUENCIAL
// ==========================================================================
window.setupPuzzle15 = function() {
    digitar(txtEntidade, "A sequência mutante se transforma a cada toque. Siga a ordem matemática das posições: comece caçando a primeira letra, depois encontre a segunda do próximo código, e caminhe de degrau em degrau.");

    let acertos = 0, str = '';
    const ordens = ["1º","2º","3º","4º","5º"];
    const chars  = "ABCDEFGHJKLMNOPQRSTUVWXYZ23456789";
    const gerar  = () => { let r=''; for(let i=0;i<5;i++) r+=chars[Math.floor(Math.random()*chars.length)]; return r; };

    const info = document.createElement('div');
    info.style.cssText = 'font-family:var(--font-mono);font-size:0.7rem;color:var(--text-dim);letter-spacing:2px;margin-bottom:8px;';
    const captcha = document.createElement('div'); captcha.className = 'captcha-container';
    const input   = document.createElement('input'); input.className = 'input-custom'; input.placeholder = 'Acompanhe a escada...';

    str = gerar(); captcha.textContent = str;
    info.textContent = 'Pressione o ' + ordens[0] + ' caractere (0/5)';

    const dica = document.createElement('div'); dica.className = 'dica-empatica';
    dica.textContent = '// pressione no teclado exatamente o caractere indicado';
    ativarDicaComDelay(dica);

    input.addEventListener('keydown', e => {
        if (e.key.length !== 1) return; e.preventDefault();
        const t = e.key.toUpperCase(), alvo = str.charAt(acertos).toUpperCase();
        if (t === alvo) {
            acertos++; AudioEngine.play(440+acertos*60, 0.1, 'sine', 0.04); input.value += t;
            if (acertos >= 5) { setTimeout(proximoPuzzle, 300); }
            else { info.textContent='Pressione o '+ordens[acertos]+' caractere ('+acertos+'/5)'; str=gerar(); captcha.textContent=str; }
        } else registrarErro(1);
    });

    zonaInteracao.appendChild(info);
    zonaInteracao.appendChild(captcha);
    zonaInteracao.appendChild(input);
    zonaInteracao.appendChild(dica);
    input.focus();
};

// ==========================================================================
// PUZZLE 16 — SINCRONIA DE CLIMA LOCAL
// ==========================================================================
window.setupPuzzle16 = function() {
    digitar(txtEntidade, "O 16º lacre está conectado ao mundo real. Descubra a exata temperatura em graus que os termômetros marcam agora na cidade de Xique-Xique, na Bahia.");

    const input = document.createElement('input');
    input.className = 'input-custom';
    input.placeholder = 'Insira a temperatura real externa (Ex: 28)';

    const dica = document.createElement('div'); dica.className = 'dica-empatica';
    dica.textContent = '// pesquise "temperatura Xique-Xique BA agora"';
    ativarDicaComDelay(dica);

    let temperaturaCorreta = null;
    fetch("https://api.open-meteo.com/v1/forecast?latitude=-10.8231&longitude=-42.7261&current_weather=true")
        .then(response => response.json())
        .then(data => {
            if (data && data.current_weather)
                temperaturaCorreta = Math.round(data.current_weather.temperature);
        })
        .catch(() => { temperaturaCorreta = 29; });

    input.addEventListener('change', () => {
        const palpite = parseInt(input.value.trim(), 10);
        // Aceita o valor exato, 1 grau a mais ou 1 grau a menos
        if (temperaturaCorreta !== null &&
            (palpite === temperaturaCorreta ||
             palpite === temperaturaCorreta + 1 ||
             palpite === temperaturaCorreta - 1)) {
            input.blur();
            AudioEngine.play(800, 0.3, 'sine', 0.04);
            proximoPuzzle();
        } else {
            registrarErro(1);
            input.value = '';
        }
    });

    zonaInteracao.appendChild(input);
    zonaInteracao.appendChild(dica);
    input.focus();
};

// ==========================================================================
// PUZZLE 17 — FALSO TRAVAMENTO (SEM CAMPO DE TEXTO)
// ==========================================================================
window.setupPuzzle17 = function() {
    digitar(txtEntidade, "O sistema congelou sob o peso da sua insistence. Nenhuma interação comum reverterá essa estagnação estrutural... a não ser que você DELETE o erro cometido.");

    const loading = document.createElement('div');
    loading.style.cssText = 'font-family:var(--font-mono);font-size:1.2rem;font-weight:bold;letter-spacing:1px;color:var(--accent);';
    loading.textContent = 'CARREGANDO SISTEMA: 0%';

    const dica = document.createElement('div'); 
    dica.className = 'dica-empatica';
    dica.textContent = '// Pressione a tecla Delete ou Backspace agora para reestruturar.';
    ativarDicaComDelay(dica, 20000); // Aparece em 20s se o jogador travar

    zonaInteracao.appendChild(loading); 
    zonaInteracao.appendChild(dica);

    let prog = 0, lib = false;
    const lp = setInterval(() => {
        prog += Math.floor(Math.random() * 8) + 2;
        if (prog >= 99) {
            prog = 99; 
            clearInterval(lp); 
            loading.textContent = 'CARREGAMENTO: 99%';
            AudioEngine.play(120, 0.4, 'sawtooth', 0.05);
            
            // Aguarda os 15 segundos do falso congelamento
            setTimeout(() => {
                lib = true; // Libera o recebimento das teclas
                loading.textContent = 'SISTEMA CONGELADO: REMOVA O ERRO FÍSICO';
                AudioEngine.play(350, 0.2, 'triangle', 0.03);
                dica.classList.add('visivel'); 
                cancelarTimersDica();
            }, 15000);
        } else {
            loading.textContent = 'CARREGANDO SISTEMA: ' + prog + '%';
        }
    }, 80);

    // Escuta o clique das teclas diretamente na janela do navegador
    const tratarTecladoGlobal = (e) => {
        if (!lib) return; // Bloqueia comandos enquanto estiver carregando/congelado
        
        if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            AudioEngine.play(600, 0.2, 'sine', 0.04);
            window.removeEventListener('keydown', tratarTecladoGlobal); // Limpa o evento global
            proximoPuzzle();
        } else {
            e.preventDefault();
            registrarErro(1);
        }
    };

    window.addEventListener('keydown', tratarTecladoGlobal);
};

// ==========================================================================
// PUZZLE 18 — DIMENSÃO CONTRAÍDA
// ABORDAGEM FINAL: mover o botão com JS puro via left em pixels.
// CSS zoom não funciona para isso (zoom encolhe o ponto de ancoragem junto).
// transform:scale também não (fixed ancora no viewport, não no elemento).
// A única solução confiável: botão começa fora da tela (left > innerWidth),
// e a cada Ctrl+Scroll seu left diminui em JS, deslizando para dentro.
// Visualmente parece que a "câmera" está recuando e revelando o botão.
// ==========================================================================
window.setupPuzzle18 = function() {
    digitar(txtEntidade, "Minha existência transborda os limites que você enxerga. O botão de acesso existe além das bordas do que você vê agora. Contraia a realidade — encolha o mundo com Ctrl e o scroll do mouse até que o invisível se revele.");

    // ── Instrução na zona de interação ──────────────────────────────────────
    const instrucao = document.createElement('div');
    instrucao.style.cssText = 'font-family:var(--font-mono);font-size:0.72rem;color:var(--text-dim);letter-spacing:1px;text-align:center;line-height:2.2;';
    instrucao.innerHTML =
        'o botão está além da borda direita da tela' +
        '<br><span style="color:var(--text-mid)">[ Ctrl + scroll ↓ para revelar ]</span>' +
        '<br><span style="font-size:0.6rem;color:#2a2a2a">distância: <span id="p18-dist">máxima</span></span>';
    zonaInteracao.appendChild(instrucao);

    const dica = document.createElement('div');
    dica.className = 'dica-empatica';
    dica.textContent = '// segure Ctrl e role o scroll do mouse para baixo';
    ativarDicaComDelay(dica);
    zonaInteracao.appendChild(dica);

    // ── Botão escondido à direita da tela ────────────────────────────────────
    // começa em left = innerWidth + 80 (completamente fora)
    // a cada Ctrl+Scroll desce 40px → quando left < innerWidth aparece
    const LARGURA_BTN = 180; // px aprox do botão
    const PASSO_PX    = 40;  // px que avança a cada scroll
    let posLeft = window.innerWidth + 80; // começa fora

    const btn = document.createElement('button');
    btn.id = 'p18-btn';
    btn.className = 'btn-target';
    btn.textContent = 'ACESSAR NÚCLEO';
    btn.style.cssText = [
        'position:fixed',
        'top:50%',
        'margin-top:-20px',
        'left:' + posLeft + 'px',
        'z-index:999999',
        'white-space:nowrap',
        'pointer-events:auto',
        'transition:left 0.15s ease'
    ].join(';');
    document.body.appendChild(btn);

    btn.addEventListener('click', () => {
        limpar();
        AudioEngine.play(650, 0.15, 'sine', 0.04);
        proximoPuzzle();
    });

    // ── Ctrl + Scroll move o botão ───────────────────────────────────────────
    function atualizar() {
        btn.style.left = posLeft + 'px';

        // Atualiza label de distância
        const lbl = document.getElementById('p18-dist');
        if (lbl) {
            const dist = posLeft - window.innerWidth;
            lbl.textContent = dist > 0
                ? Math.round(dist) + 'px além da borda'
                : 'visível';
            lbl.style.color = dist <= 0 ? 'var(--accent)' : '#2a2a2a';
        }

        AudioEngine.play(150 + Math.max(0, (window.innerWidth - posLeft) * 0.5), 0.03, 'sine', 0.02);
    }

    const onWheel = (e) => {
        if (!e.ctrlKey) return;
        e.preventDefault();
        if (e.deltaY > 0) {
            // Scroll para baixo = aproxima o botão
            posLeft = Math.max(window.innerWidth - LARGURA_BTN - 40, posLeft - PASSO_PX);
        } else {
            // Scroll para cima = afasta o botão
            posLeft = Math.min(window.innerWidth + 200, posLeft + PASSO_PX);
        }
        atualizar();
    };
    window.addEventListener('wheel', onWheel, { passive: false });

    // ── Limpeza ───────────────────────────────────────────────────────────────
    function limpar() {
        window.removeEventListener('wheel', onWheel);
        const b = document.getElementById('p18-btn');
        if (b) b.remove();
    }

    const obs = new MutationObserver(() => {
        if (!zonaInteracao.contains(instrucao)) { limpar(); obs.disconnect(); }
    });
    obs.observe(zonaInteracao, { childList: true });
};

// ==========================================================================
// PUZZLE 19 — ESPELHO MENTIROSO (palavra-alvo aleatória)
// A cada sessão uma palavra diferente é escolhida como "verdade do espelho".
// ==========================================================================
window.setupPuzzle19 = function() {
    digitar(txtEntidade, "Cada sinal que você envia passa por um filtro de distorção crescente. O que você escreve chega ao outro lado levemente corrompido... mas há uma palavra que o espelho não consegue torcer. Descubra o que o eco finalmente mostrará.");

    // Pool de palavras possíveis — escolhe uma aleatoriamente por sessão
    const POOL = ['SISTEMA','BARREIRA','NUCLEO','ACESSO','CIFRADO','VETORES','MEMORIA','DOMINIO','LACRADO','SEGREDO'];
    if (!sessionStorage.getItem('p19_palavra')) {
        sessionStorage.setItem('p19_palavra', POOL[Math.floor(Math.random() * POOL.length)]);
    }
    const real = sessionStorage.getItem('p19_palavra');

    let tentativas = 0;

    const historico = document.createElement('div'); historico.className = 'historico-fake';
    const eco       = document.createElement('div'); eco.className = 'eco-display'; eco.textContent = 'ECO: ___';
    const input     = document.createElement('input'); input.className = 'input-custom'; input.placeholder = 'Digite qualquer palavra...';
    const dica      = document.createElement('div'); dica.className = 'dica-empatica';
    dica.textContent = '// quando o eco mostrar sem distorção, repita exatamente o que ele mostrou';
    ativarDicaComDelay(dica);

    // Tabela de distorções progressivas
    const trocas = [
        { A:'@', E:'3', I:'1' },
        { A:'@', E:'3', I:'1', O:'0' },
        { A:'@', E:'3', I:'1', O:'0', S:'5' }
    ];
    function dist(s, n) {
        if (n >= 3) return s;
        const m = trocas[n] || {};
        return s.split('').map(c => m[c.toUpperCase()] || c).join('');
    }
    function addH(d, e) {
        const h = new Date(), row = document.createElement('div');
        row.textContent = '[' + h.toLocaleTimeString() + '] "' + d + '" → eco: "' + e + '"';
        historico.appendChild(row); historico.scrollTop = 99999;
    }

    input.addEventListener('change', () => {
        const d = input.value.trim().toUpperCase(); input.value = '';
        if (tentativas < 3) {
            const ec = dist(real, tentativas);
            eco.textContent = 'ECO: ' + ec; eco.style.color = 'var(--accent)';
            addH(d, ec); tentativas++;
            if (tentativas === 3) {
                setTimeout(() => {
                    eco.textContent = 'ECO: ' + real; eco.style.color = 'var(--text)';
                    addH('???', real);
                    input.placeholder = 'O espelho confessou. Repita o que ele mostrou.';
                    AudioEngine.play(200, 0.3, 'sawtooth', 0.04);
                    dica.classList.add('visivel'); cancelarTimersDica();
                }, 700);
            }
        } else {
            if (d === real) {
                sessionStorage.removeItem('p19_palavra'); // limpa para próxima sessão
                AudioEngine.play(520, 0.15, 'sine'); proximoPuzzle();
            } else {
                eco.textContent = 'ECO: ' + dist(d, 0); eco.style.color = 'var(--accent)';
                addH(d, dist(d, 0)); registrarErro(1);
            }
        }
    });

    zonaInteracao.appendChild(historico);
    zonaInteracao.appendChild(eco);
    zonaInteracao.appendChild(input);
    zonaInteracao.appendChild(dica);
    input.focus();
};

// ==========================================================================
// PUZZLE 20 — PARADOXO DO ECO (ÚLTIMO)
// ==========================================================================
window.setupPuzzle20 = function() {
    const chave = sessionStorage.getItem('chave_passado') || "SESSION-X47";
    digitar(txtEntidade, "Você buscou as chaves no futuro, mas o seu próprio passado já as testemunhou. O código de liberação estrutural foi entregue a você no exato instante em que cruzou a primeira porta deste sistema. O que estava escrito lá?");

    const input = document.createElement('input'); input.className='input-custom'; input.placeholder='Digite a chave do seu passado...';
    const hint  = document.createElement('div');
    hint.style.cssText='font-family:var(--font-mono);font-size:0.62rem;color:#1a1a1a;text-align:center;margin-top:8px;';
    hint.textContent='// verifique o fragmento 1/21';

    const dica = document.createElement('div'); dica.className='dica-empatica';
    dica.textContent='// a chave estava visível no subtexto do primeiro desafio';
    ativarDicaComDelay(dica);

    input.addEventListener('change', () => {
        if (input.value.trim().toUpperCase() === chave.toUpperCase()) { AudioEngine.play(900,0.4,'sine',0.05); proximoPuzzle(); }
        else registrarErro(1);
    });

    zonaInteracao.appendChild(input); zonaInteracao.appendChild(hint); zonaInteracao.appendChild(dica);
    input.focus();
};

// ==========================================================================
// GALERIA FINAL
// ==========================================================================
function renderizarGaleriaFinal() {
    containerApp.classList.add('vulneravel-final');
    atualizarStatus(100, "Dados totalmente liberados.");
    document.body.className = document.body.className.split(' ').filter(c=>!c.startsWith('emocao-')).join(' ');
    document.body.classList.add('emocao-sincero');
    const lbl=document.getElementById('emocao-label'); if(lbl) lbl.textContent='MODO: SINCERO';
    const boca=document.getElementById('face-mouth'); if(boca) boca.textContent='._o';
    setTimeout(()=>Balao.mostrar("você foi o primeiro. de verdade.", 8000), 1000);
    digitar(txtEntidade, "Todas as chaves foram viradas. A lógica cedeu ao seu discernimento. O acesso ao coração do banco de dados está concedido.", 35, ()=>{
        const btn=document.createElement('button'); btn.className='btn-target'; btn.textContent='Abrir Núcleo Central'; btn.style.marginTop='20px';
        btn.addEventListener('click',()=>{
            const fl=document.createElement('div'); fl.className='flash-undertale'; document.body.appendChild(fl);
            AudioEngine.play(440,1.5,'sine',0.08);
            setTimeout(()=>{ window.location.href='segredo.html'; },1200);
        });
        zonaInteracao.appendChild(btn);
    });
}

// ==========================================================================
// INICIALIZAÇÃO
// ==========================================================================
function iniciarExperiencia() {
    AudioEngine.play(200,0.5,'sine');
    landingScreen.classList.add('hidden');
    containerApp.classList.remove('hidden');
    renderizarPuzzle();
}

function inicializar() {
    localStorage.removeItem('exp_viva_progresso');
    resetarEstado();
    Balao.init();
    iniciarRuido();
    Emocao.aplicar(1);
    setTimeout(()=>Balao.mostrar("você tem certeza que quer fazer isso?", 4000), 2000);
    document.getElementById('btn-start').addEventListener('click', iniciarExperiencia);
}

window.onload = inicializar;