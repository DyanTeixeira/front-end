const githubUsername = 'kiridin'; 

async function carregarDadosDoGithub() {
    try {
        // Seleciona todos os elementos do seu HTML
        const avatarElement = document.querySelector('.avatar');
        const nomeElement = document.querySelector('h1');
        const subtituloElement = document.querySelector('h2');
        const introElement = document.querySelector('.intro');
        
        // 1. VERIFICA O CACHE: Tenta pegar o perfil salvo no navegador
        const perfilSalvo = sessionStorage.getItem('meuPerfilGithub');
        let data;

        if (perfilSalvo) {
            // Se já acessou a página hoje e salvou, usa os dados do cache
            data = JSON.parse(perfilSalvo);
        } else {
            // 2. SE NÃO TEM CACHE: Faz a busca na API
            const response = await fetch(`https://api.github.com/users/${githubUsername}`);
            
            if (!response.ok) {
                throw new Error('Não foi possível acessar a API do GitHub');
            }

            data = await response.json();
            
            // Salva os dados no cache para não gastar requisições nos próximos F5
            sessionStorage.setItem('meuPerfilGithub', JSON.stringify(data));
        }

        // 3. Atualiza a Foto
        if (avatarElement && data.avatar_url) {
            avatarElement.src = data.avatar_url;
            avatarElement.alt = `Foto de perfil de ${data.name || githubUsername}`;
            avatarElement.style.transition = 'opacity 0.5s ease-in';
            avatarElement.style.opacity = '1';
        }

        // 4. Atualiza o Nome (h1)
        if (nomeElement && data.name) {
            nomeElement.textContent = data.name;
        }

        // 5. Atualiza o Subtítulo (h2) usando o campo 'Company' do GitHub
        if (subtituloElement && data.company) {
            subtituloElement.textContent = data.company;
        }

        // 6. Atualiza a Introdução (.intro) usando o campo 'Bio' do GitHub
        if (introElement && data.bio) {
            introElement.textContent = data.bio;
        }

    } catch (error) {
        console.error('Erro ao buscar dados do GitHub:', error);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    carregarDadosDoGithub();
});