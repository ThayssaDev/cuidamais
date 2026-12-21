// Dados do projeto no Firebase
const firebaseConfig = {
    apiKey: "AIzaSyDKJW18Rk2H3zWqTlVZdcDxGppsz7e9mk8",
    authDomain: "cuidamais-7a454.firebaseapp.com",
    projectId: "cuidamais-7a454",
    storageBucket: "cuidamais-7a454.firebasestorage.app",
    messagingSenderId: "646315581398",
    appId: "1:646315581398:web:d9d6c9ba138affd6664e77"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Tudo o que é guardado para cada pessoa
const CHAVES = ['medicamentos', 'exames', 'vacinas', 'focos', 'checklist', 'idade'];

let usuarioAtual = null;
let modoCadastro = false;
let acabouDeEntrar = false;

const telaLogin = document.getElementById('tela-login');
const formLogin = document.getElementById('form-login');
const erroLogin = document.getElementById('login-erro');

function mostrarTelaLogin() {
    telaLogin.classList.remove('d-none');
}

function esconderTelaLogin() {
    telaLogin.classList.add('d-none');
    erroLogin.classList.add('d-none');
}

// Chamada pelo salvar() do script.js
function salvarNaNuvem(chave, valor) {
    if (!usuarioAtual) return;

    db.collection('usuarios').doc(usuarioAtual.uid)
        .set({ [chave]: valor }, { merge: true })
        .catch(erro => console.error('Erro ao salvar na nuvem:', erro));
}

// Traz os dados da nuvem para o navegador
async function sincronizar(usuario) {
    const documento = db.collection('usuarios').doc(usuario.uid);
    const resposta = await documento.get();

    if (resposta.exists) {
        const dados = resposta.data();

        CHAVES.forEach(chave => {
            if (dados[chave] !== undefined) {
                localStorage.setItem(chave, JSON.stringify(dados[chave]));
            } else {
                localStorage.removeItem(chave);
            }
        });
    } else {
        // Primeiro login: leva para a nuvem o que já estava salvo neste navegador
        const dados = {};

        CHAVES.forEach(chave => {
            const valor = localStorage.getItem(chave);
            if (valor !== null) {
                dados[chave] = JSON.parse(valor);
            }
        });

        await documento.set(dados);
    }

    recarregarTudo();
}

function primeiroNome(usuario) {
    const nome = usuario.displayName || usuario.email.split('@')[0];
    return nome.split(' ')[0];
}

// Mostra no menu quem está logada, ou o botão Entrar
function mostrarUsuario() {
    const area = document.getElementById('area-usuario');

    if (usuarioAtual) {
        const nome = primeiroNome(usuarioAtual);
        area.innerHTML = `
            <span class="avatar" aria-hidden="true">${nome[0].toUpperCase()}</span>
            <span class="fw-semibold">${nome}</span>
            <button type="button" class="btn btn-sm btn-outline-secondary" onclick="sair()">Sair</button>
        `;
    } else {
        area.innerHTML = `
            <button type="button" class="btn btn-sm btn-verde" onclick="mostrarTelaLogin()">Entrar</button>
        `;
    }
}

// Roda ao abrir o site e sempre que alguém entra ou sai
auth.onAuthStateChanged(async usuario => {
    usuarioAtual = usuario;
    mostrarUsuario();

    if (usuario) {
        esconderTelaLogin();

        try {
            await sincronizar(usuario);
        } catch (erro) {
            console.error('Erro ao buscar os dados na nuvem:', erro);
            mostrarAviso('Não foi possível carregar seus dados da nuvem');
        }

        if (acabouDeEntrar) {
            mostrarAviso(`Olá, ${primeiroNome(usuario)}! Seus dados estão salvos na nuvem ☁️`);
            acabouDeEntrar = false;
        }
    } else if (localStorage.getItem('modo') === 'convidado') {
        esconderTelaLogin();
    } else {
        mostrarTelaLogin();
    }
});

// Entrar com Google
document.getElementById('btn-google').addEventListener('click', async () => {
    try {
        acabouDeEntrar = true;
        await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
    } catch (erro) {
        mostrarErro(erro);
    }
});

// Entrar ou criar conta com e-mail e senha
formLogin.addEventListener('submit', async evento => {
    evento.preventDefault();

    const nome = document.getElementById('login-nome').value;
    const email = document.getElementById('login-email').value;
    const senha = document.getElementById('login-senha').value;

    try {
        acabouDeEntrar = true;

        if (modoCadastro) {
            const resultado = await auth.createUserWithEmailAndPassword(email, senha);
            await resultado.user.updateProfile({ displayName: nome });
            mostrarUsuario();
        } else {
            await auth.signInWithEmailAndPassword(email, senha);
        }
    } catch (erro) {
        mostrarErro(erro);
    }
});

// Alterna entre "Entrar" e "Criar conta"
document.getElementById('btn-alternar').addEventListener('click', () => {
    modoCadastro = !modoCadastro;

    document.getElementById('campo-nome').classList.toggle('d-none', !modoCadastro);
    document.getElementById('login-nome').required = modoCadastro;
    document.getElementById('btn-esqueci').classList.toggle('d-none', modoCadastro);
    document.getElementById('login-senha').autocomplete = modoCadastro ? 'new-password' : 'current-password';

    document.getElementById('titulo-login').textContent = modoCadastro ? 'Criar sua conta' : 'Entrar na sua conta';
    document.getElementById('btn-entrar').textContent = modoCadastro ? 'Criar conta' : 'Entrar';
    document.getElementById('texto-alternar').textContent = modoCadastro ? 'Já tem conta?' : 'Não tem conta?';
    document.getElementById('btn-alternar').textContent = modoCadastro ? 'Entrar' : 'Criar conta grátis';

    erroLogin.classList.add('d-none');
});

// Envia um e-mail para criar uma senha nova
document.getElementById('btn-esqueci').addEventListener('click', async () => {
    const email = document.getElementById('login-email').value;

    try {
        await auth.sendPasswordResetEmail(email);
        erroLogin.classList.add('d-none');
        mostrarAviso('Enviamos um e-mail para você criar uma senha nova 📧');
    } catch (erro) {
        mostrarErro(erro);
    }
});

// Mostra ou esconde a senha digitada
document.getElementById('btn-ver-senha').addEventListener('click', () => {
    const campo = document.getElementById('login-senha');
    const icone = document.querySelector('#btn-ver-senha i');
    const mostrar = campo.type === 'password';

    campo.type = mostrar ? 'text' : 'password';
    icone.className = mostrar ? 'bi bi-eye-slash' : 'bi bi-eye';
    document.getElementById('btn-ver-senha').setAttribute('aria-label', mostrar ? 'Esconder senha' : 'Mostrar senha');
});

// Usar o site sem conta (os dados ficam só neste navegador)
document.getElementById('btn-convidado').addEventListener('click', () => {
    localStorage.setItem('modo', 'convidado');
    esconderTelaLogin();
});

async function sair() {
    if (!confirm('Sair da sua conta?')) return;

    localStorage.removeItem('modo');
    await auth.signOut();
    usuarioAtual = null;

    // Limpa os dados deste navegador para a próxima pessoa não ver
    CHAVES.forEach(chave => localStorage.removeItem(chave));
    recarregarTudo();
}

// Traduz os erros do Firebase para mensagens simples
function mostrarErro(erro) {
    const mensagens = {
        'auth/invalid-credential': 'E-mail ou senha incorretos.',
        'auth/invalid-email': 'Esse e-mail não é válido.',
        'auth/missing-email': 'Digite seu e-mail no campo acima.',
        'auth/email-already-in-use': 'Já existe uma conta com esse e-mail. Tente entrar.',
        'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
        'auth/popup-closed-by-user': 'A janela do Google foi fechada antes de terminar.',
        'auth/unauthorized-domain': 'Este endereço ainda não foi autorizado no Firebase.',
        'auth/network-request-failed': 'Sem conexão com a internet.'
    };

    erroLogin.textContent = mensagens[erro.code] || 'Não foi possível entrar. Tente de novo.';
    erroLogin.classList.remove('d-none');
    acabouDeEntrar = false;
}
