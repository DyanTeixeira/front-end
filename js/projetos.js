const githubUsername = 'DyanTeixeira';

function formatarNomeProjeto(nome) {
    return nome
        .replace(/[-_]/g, ' ') 
        .split(' ')
        .map(palavra => palavra.charAt(0).toUpperCase() + palavra.slice(1).toLowerCase())
        .join(' ');
}

async function buscarReadme(nomeRepo) {
    try {
        const response = await fetch(`https://api.github.com/repos/${githubUsername}/${nomeRepo}/readme`, {
            headers: { 'Accept': 'application/vnd.github.v3.raw' } 
        });
        
        if (response.ok) {
            const readmeText = await response.text();
            const linhas = readmeText.split('\n');
            const linhasComTexto = linhas.filter(linha => {
                const l = linha.trim();
                return l.length > 0 && !l.startsWith('#') && !l.startsWith('!');
            });
            
            if (linhasComTexto.length > 0) {
                let textoLimpo = linhasComTexto[0].replace(/[*`>]/g, '').trim();
                if (textoLimpo.length < 50 && linhasComTexto.length > 1) {
                    const proximaLinha = linhasComTexto[1].replace(/[*`>]/g, '').trim();
                    textoLimpo += ' ' + proximaLinha;
                }
                return textoLimpo.length > 140 ? textoLimpo.substring(0, 140) + '...' : textoLimpo;
            }
        }
        return null;
    } catch (error) {
        return null;
    }
}

async function carregarProjetosDoGithub() {
    const gridElement = document.querySelector('.projects-grid');
    if (!gridElement) return;

    // 1. VERIFICA O CACHE: Tenta pegar os projetos salvos no navegador
    const dadosSalvos = sessionStorage.getItem('meusProjetosGithub');
    
    if (dadosSalvos) {
        // Se os dados já existem no cache, usa eles sem chamar o GitHub!
        renderizarProjetos(JSON.parse(dadosSalvos), gridElement);
        return;
    }

    // 2. SE NÃO TEM CACHE: Faz a requisição na API
    try {
        const response = await fetch(`https://api.github.com/users/${githubUsername}/repos?sort=updated&direction=desc`);
        
        if (!response.ok) {
            if (response.status === 403) throw new Error("Limite de requisições do GitHub atingido. Tente novamente mais tarde.");
            throw new Error("Erro na API do GitHub");
        }

        const repos = await response.json();
        const meusProjetos = repos.filter(repo => !repo.fork).slice(0, 6);
        
        // Prepara uma lista final para salvar
        const projetosFinais = [];

        for (const repo of meusProjetos) {
            let descricao = await buscarReadme(repo.name);
            
            if (!descricao) {
                descricao = (repo.description && repo.description.trim() !== '') 
                    ? repo.description 
                    : 'Projeto desenvolvido durante os meus estudos.';
            }

            projetosFinais.push({
                nome: repo.name,
                descricao: descricao,
                linguagem: repo.language ? repo.language : 'GitHub',
                url: repo.html_url
            });
        }

        // Salva os dados prontos no navegador para não ter que buscar de novo nessa sessão
        sessionStorage.setItem('meusProjetosGithub', JSON.stringify(projetosFinais));
        
        // Exibe na tela
        renderizarProjetos(projetosFinais, gridElement);

    } catch (error) {
        console.error('Erro:', error);
        gridElement.innerHTML = `<p style="color: red; text-align: center;">${error.message}</p>`;
    }
}

// Função separada apenas para criar o HTML
function renderizarProjetos(projetos, gridElement) {
    gridElement.innerHTML = ''; 
    const cores = ['cyan', 'purple', 'gold'];

    projetos.forEach((projeto, index) => {
        const corDaVez = cores[index % cores.length];
        const nomeFormatado = formatarNomeProjeto(projeto.nome);

        const cartaoHTML = `
            <div class="project-wrapper ${corDaVez}">
                <div class="project-card">
                    <div>
                        <h2 class="project-title">${nomeFormatado}</h2>
                        <p class="project-desc">${projeto.descricao}</p>
                    </div>
                    <div class="footer-card">
                        <div class="tags">
                            <span class="tag">${projeto.linguagem}</span>
                        </div>
                        <a href="${projeto.url}" target="_blank" class="github-link">Ver no GitHub ➜</a>
                    </div>
                </div>
            </div>
        `;
        gridElement.innerHTML += cartaoHTML;
    });
}

document.addEventListener('DOMContentLoaded', carregarProjetosDoGithub);