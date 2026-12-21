// Mostra só a aba escolhida e destaca o item do menu
function abrirAba(id) {
    document.querySelectorAll('.aba').forEach(aba => {
        aba.classList.toggle('d-none', aba.id !== id);
    });

    document.querySelectorAll('.navbar .nav-link').forEach(item => {
        item.classList.toggle('active', item.dataset.aba === id);
    });

    // Fecha o menu no celular depois do clique
    const menu = document.getElementById('menu');
    if (menu.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(menu).hide();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (id === 'dengue') {
        iniciarMapa();
    }
}

// Todo elemento com data-aba muda o endereço (ex.: #vacinas), o que cria um histórico
document.querySelectorAll('[data-aba]').forEach(botao => {
    botao.addEventListener('click', evento => {
        evento.preventDefault();
        location.hash = botao.dataset.aba;
    });
});

// Abre a aba que está no endereço; funciona com o voltar e o avançar do navegador
function abrirAbaDoEndereco() {
    const id = location.hash.slice(1);
    const existe = document.getElementById(id)?.classList.contains('aba');
    abrirAba(existe ? id : 'inicio');
}

window.addEventListener('hashchange', abrirAbaDoEndereco);

// Salva e lê listas no navegador
function salvar(chave, lista) {
    localStorage.setItem(chave, JSON.stringify(lista));

    // Se a pessoa estiver logada, também guarda na nuvem (função do login.js)
    if (typeof salvarNaNuvem === 'function') {
        salvarNaNuvem(chave, lista);
    }
}

function carregar(chave) {
    return JSON.parse(localStorage.getItem(chave)) || [];
}

// Mensagem rápida no canto da tela
function mostrarAviso(texto) {
    document.getElementById('aviso-texto').textContent = texto;
    bootstrap.Toast.getOrCreateInstance(document.getElementById('aviso')).show();
}

// Medicamentos
let medicamentos = carregar('medicamentos');
const formMedicamento = document.getElementById('form-medicamento');
const listaMedicamentos = document.getElementById('lista-medicamentos');

function mostrarMedicamentos() {
    medicamentos.sort((a, b) => a.hora.localeCompare(b.hora));

    listaMedicamentos.innerHTML = medicamentos.map((medicamento, indice) => `
        <li class="list-group-item d-flex align-items-center gap-3 px-0 ${medicamento.tomado ? 'opacity-50' : ''}">
            <span class="hora">${medicamento.hora}</span>
            <div class="flex-grow-1">
                <div class="fw-semibold ${medicamento.tomado ? 'text-decoration-line-through' : ''}">${medicamento.nome}</div>
                <small class="text-secondary">${medicamento.dose}</small>
            </div>
            <button class="btn btn-sm btn-outline-success" onclick="marcarTomado(${indice})">
                ${medicamento.tomado ? 'Desfazer' : '✓ Tomei'}
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="removerMedicamento(${indice})" aria-label="Remover">✕</button>
        </li>
    `).join('');

    document.getElementById('vazio-medicamentos').classList.toggle('d-none', medicamentos.length > 0);
}

formMedicamento.addEventListener('submit', evento => {
    evento.preventDefault();

    medicamentos.push({
        nome: document.getElementById('medicamento-nome').value,
        dose: document.getElementById('medicamento-dose').value,
        hora: document.getElementById('medicamento-hora').value,
        tomado: false
    });

    salvar('medicamentos', medicamentos);
    formMedicamento.reset();
    mostrarMedicamentos();
    mostrarAviso('Lembrete criado ⏰');
});

function marcarTomado(indice) {
    medicamentos[indice].tomado = !medicamentos[indice].tomado;
    salvar('medicamentos', medicamentos);
    mostrarMedicamentos();
}

function removerMedicamento(indice) {
    medicamentos.splice(indice, 1);
    salvar('medicamentos', medicamentos);
    mostrarMedicamentos();
}

document.getElementById('btn-notificacao').addEventListener('click', async () => {
    const permissao = await Notification.requestPermission();
    mostrarAviso(permissao === 'granted' ? 'Notificações ativadas 🔔' : 'Notificações bloqueadas');
});

// A cada 30 segundos, confere se chegou a hora de algum medicamento
let ultimoAviso = '';

setInterval(() => {
    const agora = new Date().toTimeString().slice(0, 5);

    medicamentos.forEach(medicamento => {
        const chave = medicamento.nome + agora;

        if (medicamento.hora === agora && !medicamento.tomado && ultimoAviso !== chave) {
            ultimoAviso = chave;
            const texto = `Hora do medicamento: ${medicamento.nome} (${medicamento.dose})`;
            mostrarAviso('💊 ' + texto);

            if (Notification.permission === 'granted') {
                new Notification('Cuida+', { body: texto });
            }
        }
    });
}, 30000);

mostrarMedicamentos();

// Exames
let exames = carregar('exames');
const formExame = document.getElementById('form-exame');
const listaExames = document.getElementById('lista-exames');
// O formato sueco (sv-SE) já devolve a data como AAAA-MM-DD, o mesmo do campo de data
const hoje = new Date().toLocaleDateString('sv-SE');

document.getElementById('exame-data').min = hoje;

function formatarData(data) {
    return data.split('-').reverse().join('/');
}

function mostrarExames() {
    exames.sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));

    listaExames.innerHTML = exames.map((exame, indice) => {
        const realizado = exame.data < hoje;

        return `
            <li class="list-group-item px-0 py-3">
                <div class="d-flex justify-content-between align-items-start gap-3">
                    <div>
                        <div class="fw-semibold">${exame.tipo}</div>
                        <small class="text-secondary d-block">
                            <i class="bi bi-calendar-event" aria-hidden="true"></i> ${formatarData(exame.data)} às ${exame.hora}
                        </small>
                        <small class="text-secondary d-block">
                            <i class="bi bi-geo-alt" aria-hidden="true"></i> ${exame.unidade}
                        </small>
                        <small class="text-secondary d-block">Protocolo: ${exame.protocolo}</small>
                    </div>
                    <div class="text-end">
                        <span class="badge ${realizado ? 'text-bg-secondary' : 'text-bg-success'} mb-2">
                            ${realizado ? 'Realizado' : 'Agendado'}
                        </span>
                        ${realizado ? '' : `<button class="btn btn-sm btn-outline-danger d-block" onclick="cancelarExame(${indice})">Cancelar</button>`}
                    </div>
                </div>
            </li>
        `;
    }).join('');

    document.getElementById('vazio-exames').classList.toggle('d-none', exames.length > 0);
}

formExame.addEventListener('submit', evento => {
    evento.preventDefault();

    exames.push({
        tipo: document.getElementById('exame-tipo').value,
        unidade: document.getElementById('exame-unidade').value,
        data: document.getElementById('exame-data').value,
        hora: document.getElementById('exame-hora').value,
        protocolo: 'CM' + Date.now().toString().slice(-6)
    });

    salvar('exames', exames);
    formExame.reset();
    mostrarExames();
    mostrarAviso('Exame agendado! Leve documento com foto e o pedido médico 📋');
});

function cancelarExame(indice) {
    if (!confirm('Cancelar este agendamento?')) return;

    exames.splice(indice, 1);
    salvar('exames', exames);
    mostrarExames();
    mostrarAviso('Agendamento cancelado');
}

mostrarExames();

// Vacinas (idade mínima e máxima em meses)
const calendario = [
    { nome: 'BCG', quando: 'Ao nascer', min: 0 },
    { nome: 'Hepatite B', quando: 'Ao nascer', min: 0 },
    { nome: 'Pentavalente (3 doses)', quando: '2, 4 e 6 meses', min: 2 },
    { nome: 'Poliomielite VIP (3 doses)', quando: '2, 4 e 6 meses', min: 2 },
    { nome: 'Rotavírus (2 doses)', quando: '2 e 4 meses', min: 2 },
    { nome: 'Pneumocócica 10', quando: '2 e 4 meses, reforço aos 12', min: 2 },
    { nome: 'Meningocócica C', quando: '3 e 5 meses, reforço aos 12', min: 3 },
    { nome: 'Febre Amarela', quando: '9 meses, reforço aos 4 anos', min: 9 },
    { nome: 'Tríplice Viral', quando: '12 meses', min: 12 },
    { nome: 'Hepatite A', quando: '15 meses', min: 15 },
    { nome: 'DTP (reforços)', quando: '15 meses e 4 anos', min: 15 },
    { nome: 'Varicela', quando: '15 meses e 4 anos', min: 15 },
    { nome: 'HPV', quando: '9 a 14 anos', min: 108, max: 179 },
    { nome: 'Meningocócica ACWY', quando: '11 a 14 anos', min: 132, max: 179 },
    { nome: 'dT (difteria e tétano)', quando: 'Reforço a cada 10 anos', min: 84 },
    { nome: 'Influenza (gripe)', quando: 'Todo ano, nas campanhas', min: 6 },
    { nome: 'Covid-19', quando: 'Conforme a campanha vigente', min: 6 }
];

let vacinasTomadas = carregar('vacinas');
let idadeEmMeses = Number(localStorage.getItem('idade'));

document.getElementById('form-idade').addEventListener('submit', evento => {
    evento.preventDefault();

    const valor = Number(document.getElementById('idade-valor').value);
    const unidade = document.getElementById('idade-unidade').value;
    idadeEmMeses = unidade === 'anos' ? valor * 12 : valor;

    salvar('idade', idadeEmMeses);
    mostrarVacinas();
});

function mostrarVacinas() {
    const indicadas = calendario.filter(vacina =>
        idadeEmMeses >= vacina.min && (!vacina.max || idadeEmMeses <= vacina.max)
    );

    document.getElementById('lista-vacinas').innerHTML = indicadas.map((vacina, indice) => `
        <div class="col-md-6 col-lg-4">
            <label class="vacina card p-3 h-100 d-flex flex-row gap-3" for="vacina-${indice}">
                <input type="checkbox" class="form-check-input mt-1" id="vacina-${indice}"
                    ${vacinasTomadas.includes(vacina.nome) ? 'checked' : ''}
                    onchange="alternarVacina('${vacina.nome}')">
                <span>
                    <strong class="d-block">${vacina.nome}</strong>
                    <small class="text-secondary">${vacina.quando}</small>
                </span>
            </label>
        </div>
    `).join('');

    const tomadas = indicadas.filter(vacina => vacinasTomadas.includes(vacina.nome)).length;
    const porcentagem = indicadas.length ? Math.round(tomadas / indicadas.length * 100) : 0;

    document.getElementById('progresso-vacinas').classList.remove('d-none');
    document.getElementById('vacinas-tomadas').textContent = tomadas;
    document.getElementById('vacinas-total').textContent = indicadas.length;
    document.getElementById('barra-vacinas').style.width = porcentagem + '%';
}

function alternarVacina(nome) {
    if (vacinasTomadas.includes(nome)) {
        vacinasTomadas = vacinasTomadas.filter(item => item !== nome);
    } else {
        vacinasTomadas.push(nome);
    }

    salvar('vacinas', vacinasTomadas);
    mostrarVacinas();
}

if (localStorage.getItem('idade') !== null) {
    mostrarVacinas();
}

// Alerta Dengue
const CENTRO_RIO = [-22.9068, -43.1729];
let mapa = null;
let posicaoClicada = null;
let marcadorTemporario = null;
let focos = carregar('focos');
const marcadores = {};
const formFoco = document.getElementById('form-foco');

function iniciarMapa() {
    // O mapa só é criado uma vez; depois só ajusta o tamanho
    if (mapa) {
        setTimeout(() => mapa.invalidateSize(), 200);
        return;
    }

    mapa = L.map('mapa').setView(CENTRO_RIO, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
    }).addTo(mapa);

    focos.forEach(adicionarMarcador);

    mapa.on('click', evento => {
        posicaoClicada = evento.latlng;

        // Mostra na hora onde a pessoa clicou, antes de salvar
        if (marcadorTemporario) {
            marcadorTemporario.setLatLng(posicaoClicada);
        } else {
            marcadorTemporario = L.circleMarker(posicaoClicada, {
                radius: 12,
                color: '#1f2a37',
                weight: 3,
                dashArray: '4 4',
                fillColor: '#f59e0b',
                fillOpacity: 0.5
            }).addTo(mapa);
        }

        formFoco.classList.remove('d-none');
        document.getElementById('foco-descricao').focus();
    });

    // Recalcula o tamanho e centraliza depois que a aba aparece
    setTimeout(() => {
        mapa.invalidateSize();
        mapa.setView(CENTRO_RIO, 13);
    }, 200);
}

function adicionarMarcador(foco) {
    // Focos antigos não tinham id; ganham um agora para poderem ser removidos
    if (!foco.id) {
        foco.id = Date.now() + Math.random();
    }

    marcadores[foco.id] = L.circleMarker([foco.lat, foco.lng], {
        radius: 10,
        color: '#b91c1c',
        fillColor: '#dc2626',
        fillOpacity: 0.6
    }).addTo(mapa).bindPopup(`
        <strong>Foco de mosquito</strong><br>
        ${foco.descricao}<br>
        <small>${foco.data}</small><br>
        <button class="btn btn-sm btn-outline-danger mt-2" onclick="removerFoco(${foco.id})">Remover foco</button>
    `);
}

function removerFoco(id) {
    if (!confirm('Remover este foco do mapa?')) return;

    marcadores[id].remove();
    delete marcadores[id];

    focos = focos.filter(foco => foco.id !== id);
    salvar('focos', focos);
    atualizarTotalFocos();
    mostrarAviso('Foco removido');
}

formFoco.addEventListener('submit', evento => {
    evento.preventDefault();

    if (!posicaoClicada) {
        mostrarAviso('Clique no mapa para escolher o local do foco');
        return;
    }

    const foco = {
        id: Date.now(),
        lat: posicaoClicada.lat,
        lng: posicaoClicada.lng,
        descricao: document.getElementById('foco-descricao').value,
        data: new Date().toLocaleDateString('pt-BR')
    };

    focos.push(foco);
    salvar('focos', focos);
    adicionarMarcador(foco);

    // Tira a marcação provisória, porque agora o foco já está salvo
    marcadorTemporario.remove();
    marcadorTemporario = null;
    posicaoClicada = null;

    formFoco.reset();
    formFoco.classList.add('d-none');
    atualizarTotalFocos();
    mostrarAviso('Foco registrado. Obrigada por ajudar o seu bairro!');
});

function atualizarTotalFocos() {
    document.getElementById('total-focos').textContent = focos.length;
}

// Checklist da semana
const caixas = document.querySelectorAll('#checklist input');
const checklistSalvo = carregar('checklist');

caixas.forEach((caixa, indice) => {
    caixa.checked = checklistSalvo[indice] || false;
    caixa.addEventListener('change', () => {
        atualizarChecklist();

        if ([...caixas].every(item => item.checked)) {
            mostrarAviso('Casa protegida esta semana! 🎉');
        }
    });
});

function atualizarChecklist() {
    const marcados = [...caixas].map(caixa => caixa.checked);
    salvar('checklist', marcados);

    const porcentagem = marcados.filter(Boolean).length / marcados.length * 100;
    document.getElementById('barra-checklist').style.width = porcentagem + '%';
}

atualizarTotalFocos();
atualizarChecklist();

// Carrossel: todos os slides com a altura do maior, para o card não mudar de tamanho
function igualarSlides() {
    const itens = document.querySelectorAll('#carrosselOndeIr .carousel-item');
    const conteudos = document.querySelectorAll('#carrosselOndeIr .slide-conteudo');
    let maior = 0;

    conteudos.forEach(conteudo => conteudo.style.minHeight = '');

    itens.forEach(item => {
        item.style.display = 'block';
        maior = Math.max(maior, item.offsetHeight);
        item.style.display = '';
    });

    if (maior > 0) {
        conteudos.forEach(conteudo => conteudo.style.minHeight = maior + 'px');
    }
}

document.fonts.ready.then(igualarSlides);
window.addEventListener('resize', igualarSlides);

// Lê de novo todos os dados e redesenha as abas (usado ao entrar e sair da conta)
function recarregarTudo() {
    medicamentos = carregar('medicamentos');
    mostrarMedicamentos();

    exames = carregar('exames');
    mostrarExames();

    vacinasTomadas = carregar('vacinas');
    idadeEmMeses = Number(localStorage.getItem('idade'));

    if (localStorage.getItem('idade') !== null) {
        mostrarVacinas();
    } else {
        document.getElementById('lista-vacinas').innerHTML = '';
        document.getElementById('progresso-vacinas').classList.add('d-none');
    }

    focos = carregar('focos');

    if (mapa) {
        Object.keys(marcadores).forEach(id => {
            marcadores[id].remove();
            delete marcadores[id];
        });
        focos.forEach(adicionarMarcador);
    }

    atualizarTotalFocos();

    const checklist = carregar('checklist');
    caixas.forEach((caixa, indice) => caixa.checked = checklist[indice] || false);
    atualizarChecklist();
}

abrirAbaDoEndereco();
