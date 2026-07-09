document.addEventListener('DOMContentLoaded', () => {
    
    // Captura os elementos do formulário
    const form = document.querySelector('form');
    const nomeInput = document.getElementById('nome');
    const emailInput = document.getElementById('email');
    const telefoneInput = document.getElementById('telefone');
    const mensagemInput = document.getElementById('mensagem');
    const charCount = document.querySelector('.char-count');
    const maxLength = 500;

    // ----------------------------------------------------------------
    // 1. RECUPERAR DADOS SALVOS (Mantém os dados se mudar de página)
    // ----------------------------------------------------------------
    if (localStorage.getItem('contatoNome')) nomeInput.value = localStorage.getItem('contatoNome');
    if (localStorage.getItem('contatoEmail')) emailInput.value = localStorage.getItem('contatoEmail');
    if (localStorage.getItem('contatoTelefone')) telefoneInput.value = localStorage.getItem('contatoTelefone');
    
    if (localStorage.getItem('contatoMensagem')) {
        mensagemInput.value = localStorage.getItem('contatoMensagem');
        charCount.textContent = `${mensagemInput.value.length}/${maxLength}`;
    }

    // ----------------------------------------------------------------
    // 2. SALVAR DADOS ENQUANTO DIGITA (Atualiza o localStorage)
    // ----------------------------------------------------------------
    nomeInput.addEventListener('input', () => localStorage.setItem('contatoNome', nomeInput.value));
    emailInput.addEventListener('input', () => localStorage.setItem('contatoEmail', emailInput.value));

    // ----------------------------------------------------------------
    // 3. MÁSCARA DE TELEFONE E SALVAMENTO
    // ----------------------------------------------------------------
    telefoneInput.addEventListener('input', function (e) {
        let value = e.target.value.replace(/\D/g, ''); 
        
        let formattedValue = value.replace(/^(\d{2})(\d)/g, '($1) $2');
        formattedValue = formattedValue.replace(/(\d)(\d{4})$/, '$1-$2');
        
        e.target.value = formattedValue.substring(0, 15);
        
        // Salva o telefone formatado
        localStorage.setItem('contatoTelefone', e.target.value);
    });

    // ----------------------------------------------------------------
    // 4. CONTADOR DE CARACTERES E SALVAMENTO DA MENSAGEM
    // ----------------------------------------------------------------
    mensagemInput.addEventListener('input', () => {
        let currentLength = mensagemInput.value.length;
        
        if (currentLength > maxLength) {
            mensagemInput.value = mensagemInput.value.substring(0, maxLength);
            currentLength = maxLength;
        }
        
        charCount.textContent = `${currentLength}/${maxLength}`;
        
        // Salva a mensagem
        localStorage.setItem('contatoMensagem', mensagemInput.value);
    });

    // ----------------------------------------------------------------
    // 5. ENVIO E ALERTA (Com verificação de segurança)
    // ----------------------------------------------------------------
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault(); 
            
            // Exibe o alerta
          mostrarPopup('Mensagem enviada com sucesso! Entraremos em contato em breve.');
            
            // Limpa o formulário na tela
            form.reset();
            charCount.textContent = `0/${maxLength}`;
            
            // Limpa o localStorage para que o formulário não volte preenchido na próxima vez
            localStorage.removeItem('contatoNome');
            localStorage.removeItem('contatoEmail');
            localStorage.removeItem('contatoTelefone');
            localStorage.removeItem('contatoMensagem');
        });
    } else {
        console.error('ERRO: Formulário não encontrado no HTML. Verifique se a tag <form> existe e não tem erros de sintaxe ao redor dela.');
    }
});
function mostrarPopup(texto){

document.getElementById(
'popup-text'
).innerText=texto;

document.getElementById(
'popup'
).style.display='flex';

}

function fecharPopup(){

document.getElementById(
'popup'
).style.display='none';

}