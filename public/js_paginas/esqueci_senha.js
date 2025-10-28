// URL CORRETA para a API
const API_BASE_URL = 'http://localhost:3000/api';

// Aguardar o DOM carregar completamente
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOM carregado - Iniciando configuração...');
    
    // Verificar e configurar formulário de recuperação
    const recuperarForm = document.getElementById('recuperarForm');
    if (recuperarForm) {
        console.log('✅ Formulário de recuperação encontrado');
        recuperarForm.addEventListener('submit', handleRecuperarSenha);
    } else {
        console.error('❌ Formulário de recuperação NÃO encontrado');
    }
});

// Função para recuperar senha
async function handleRecuperarSenha(e) {
    e.preventDefault();
    console.log('📧 Iniciando recuperação de senha...');
    
    const emailInput = document.getElementById('Email');
    const generalError = document.getElementById('generalError');
    
    if (!emailInput) {
        alert('Erro: Campo de email não encontrado.');
        return;
    }
    
    const email = emailInput.value.trim();
    
    if (!email) {
        alert('Por favor, insira seu e-mail.');
        return;
    }

    try {
        console.log('📤 Enviando para:', `${API_BASE_URL}/recuperar-senha`);
        
        // Mostrar loading
        const submitButton = e.target.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        submitButton.textContent = 'Enviando...';
        submitButton.disabled = true;
        
        const response = await fetch(`${API_BASE_URL}/recuperar-senha`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: email })
        });

        console.log('📊 Status:', response.status);
        console.log('🔗 URL chamada:', response.url);
        
        // Obter a resposta como texto primeiro
        const responseText = await response.text();
        console.log('📨 Resposta bruta:', responseText.substring(0, 500));
        
        let data;
        
        // Tentar parsear como JSON
        try {
            data = JSON.parse(responseText);
        } catch (parseError) {
            console.error('❌ Não é JSON válido:', parseError);
            
            // Se não for JSON, verificar se é página de erro
            if (responseText.includes('<!DOCTYPE') || responseText.includes('<html')) {
                throw new Error('Servidor retornou página HTML em vez de JSON. A rota pode não existir.');
            } else {
                throw new Error(`Resposta inesperada: ${responseText.substring(0, 100)}`);
            }
        }
        
        if (!response.ok) {
            throw new Error(data.message || `Erro ${response.status}`);
        }

        console.log('✅ Sucesso:', data);
        
        // Mostrar mensagem de sucesso
        if (generalError) {
            generalError.textContent = data.message || 'Link de recuperação enviado com sucesso!';
            generalError.style.color = '#155724';
            generalError.style.backgroundColor = '#d4edda';
            generalError.style.border = '1px solid #c3e6cb';
            generalError.style.padding = '10px';
            generalError.style.borderRadius = '5px';
            generalError.style.display = 'block';
        } else {
            alert('✅ ' + (data.message || 'Link de recuperação enviado com sucesso!'));
        }
        
        // Limpar campo
        emailInput.value = '';

    } catch (error) {
        console.error('❌ Erro completo:', error);
        
        let mensagemErro = error.message;
        
        // Mensagens mais amigáveis
        if (error.message.includes('página HTML')) {
            mensagemErro = 'Erro de configuração do servidor. A rota de recuperação de senha não está funcionando.';
        } else if (error.message.includes('Failed to fetch')) {
            mensagemErro = 'Não foi possível conectar ao servidor. Verifique se o servidor está rodando.';
        }
        
        if (generalError) {
            generalError.textContent = mensagemErro;
            generalError.style.color = '#721c24';
            generalError.style.backgroundColor = '#f8d7da';
            generalError.style.border = '1px solid #f5c6cb';
            generalError.style.padding = '10px';
            generalError.style.borderRadius = '5px';
            generalError.style.display = 'block';
        } else {
            alert('❌ ' + mensagemErro);
        }
    } finally {
        // Restaurar botão
        const submitButton = e.target.querySelector('button[type="submit"]');
        if (submitButton) {
            submitButton.textContent = 'Enviar link de recuperação';
            submitButton.disabled = false;
        }
    }
}

// Teste automático da API ao carregar a página
async function testarConexaoAPI() {
    try {
        console.log('🧪 Testando conexão com a API...');
        const response = await fetch(`${API_BASE_URL}/recuperar-senha`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'teste@exemplo.com' })
        });
        
        const text = await response.text();
        console.log('🧪 Resultado do teste:', {
            status: response.status,
            isJSON: text.startsWith('{') || text.startsWith('['),
            preview: text.substring(0, 200)
        });
        
    } catch (error) {
        console.error('🧪 Erro no teste:', error.message);
    }
}

// Executar teste após 2 segundos
setTimeout(testarConexaoAPI, 2000);