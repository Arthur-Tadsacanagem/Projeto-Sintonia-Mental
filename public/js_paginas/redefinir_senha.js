// URL da API
const API_BASE_URL = 'http://localhost:3000/api';

// Aguardar o DOM carregar completamente
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Página de redefinição carregada');
    
    // Configurar toggle de senha
    configurarToggleSenha();
    
    // Configurar validação em tempo real
    configurarValidacaoSenha();
    
    // Configurar formulário
    const form = document.getElementById('novaSenhaForm');
    if (form) {
        form.addEventListener('submit', handleRedefinirSenha);
    }
    
    // Verificar se há token na URL
    const token = obterTokenDaURL();
    if (!token) {
        mostrarErro('Token não encontrado na URL. Use o link do email.');
    }
});

// Função para redefinir senha
async function handleRedefinirSenha(e) {
    e.preventDefault();
    console.log('🔄 Enviando solicitação de redefinição...');
    
    const token = obterTokenDaURL();
    const senha = document.getElementById('Senha').value;
    const confirmarSenha = document.getElementById('ConfirmarSenha').value;
    const generalError = document.getElementById('generalError');
    const senhaError = document.getElementById('senhaError');
    
    // Limpar erros anteriores
    limparErros();
    
    // Validações
    if (!token) {
        mostrarErro('Token não encontrado. Use o link do email.');
        return;
    }
    
    if (!senha || !confirmarSenha) {
        mostrarErro('Por favor, preencha todos os campos.');
        return;
    }
    
    if (senha !== confirmarSenha) {
        mostrarErro('As senhas não coincidem.');
        return;
    }
    
    // Validar força da senha com as mesmas regras do cadastro
    if (!validarForcaSenha(senha)) {
        mostrarErro('A senha não atende aos requisitos de segurança.');
        return;
    }

    // Validar sequência numérica (nova regra)
    if (temSequenciaNumerica(senha)) {
        mostrarErro('Evite usar números em sequência, como 123456 ou 654321.');
        return;
    }

    try {
        // Mostrar loading
        const submitButton = e.target.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        submitButton.textContent = 'Redefinindo...';
        submitButton.disabled = true;
        
        console.log('🔑 Token sendo usado:', token);
        
        const response = await fetch(`${API_BASE_URL}/redefinir-senha`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                token: token, 
                senha: senha 
            })
        });

        console.log('📊 Status da resposta:', response.status);
        
        // Verificar se a resposta é JSON
        const contentType = response.headers.get('content-type');
        let data;

        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            const text = await response.text();
            console.error('❌ Resposta não é JSON:', text.substring(0, 200));
            throw new Error('Resposta do servidor inesperada');
        }
        
        if (!response.ok) {
            throw new Error(data.message || `Erro ${response.status}`);
        }

        console.log('✅ Sucesso:', data);
        
        // Mostrar mensagem de sucesso
        mostrarSucesso('Senha redefinida com sucesso! Redirecionando para login...');
        
        // Redirecionar após 3 segundos
        setTimeout(() => {
            window.location.href = '/login.html';
        }, 3000);

    } catch (error) {
        console.error('❌ Erro ao redefinir senha:', error);
        mostrarErro(error.message || 'Erro ao redefinir senha. Tente novamente.');
    } finally {
        // Restaurar botão
        const submitButton = e.target.querySelector('button[type="submit"]');
        if (submitButton) {
            submitButton.textContent = 'Redefinir Senha';
            submitButton.disabled = false;
        }
    }
}

// Função para obter token da URL
function obterTokenDaURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('token');
}

// Função para validar força da senha (mesmas regras do cadastro)
function validarForcaSenha(senha) {
    const hasMinLength = senha.length >= 8;
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(senha);
    const hasUppercase = /[A-Z]/.test(senha);
    const hasNumber = /[0-9]/.test(senha);
    
    return hasMinLength && hasSpecialChar && hasUppercase && hasNumber;
}

// Função para verificar sequência numérica (nova regra do cadastro)
function temSequenciaNumerica(str) {
    const numeros = str.replace(/\D/g, '');
    for (let i = 0; i < numeros.length - 2; i++) {
        const a = parseInt(numeros[i]);
        const b = parseInt(numeros[i + 1]);
        const c = parseInt(numeros[i + 2]);
        
        // Crescente (ex: 1,2,3) ou decrescente (ex: 3,2,1)
        if ((a + 1 === b && b + 1 === c) || (a - 1 === b && b - 1 === c)) {
            return true;
        }
    }
    return false;
}

// Configurar validação em tempo real
function configurarValidacaoSenha() {
    const senhaInput = document.getElementById('Senha');
    const checklist = document.getElementById('passwordChecklist');
    
    if (senhaInput && checklist) {
        senhaInput.addEventListener('input', function() {
            const senha = this.value;
            
            // Mostra ou esconde a checklist
            if (senha.length > 0) {
                checklist.classList.add('visible');
            } else {
                checklist.classList.remove('visible');
            }
            
            // Atualizar checklist
            atualizarChecklist('checkLength', senha.length >= 8);
            atualizarChecklist('checkSpecial', /[!@#$%^&*(),.?":{}|<>]/.test(senha));
            atualizarChecklist('checkUppercase', /[A-Z]/.test(senha));
            atualizarChecklist('checkNumber', /[0-9]/.test(senha));
            
            // Verificação extra de sequência (nova regra)
            const sequenciaInvalida = temSequenciaNumerica(senha);
            if (sequenciaInvalida) {
                checklist.classList.add('erro-sequencia');
            } else {
                checklist.classList.remove('erro-sequencia');
            }
        });
    }
}

// Atualizar item do checklist
function atualizarChecklist(elementId, isValid) {
    const element = document.getElementById(elementId);
    if (element) {
        const icon = element.querySelector('.checklist-icon');
        if (icon) {
            icon.textContent = isValid ? '✓' : '✗';
            icon.className = `checklist-icon ${isValid ? 'complete' : 'incomplete'}`;
        }
    }
}

// Configurar toggle de senha
function configurarToggleSenha() {
    document.querySelectorAll('.toggle-password').forEach(icon => {
        icon.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const input = document.getElementById(targetId);
            
            if (input) {
                if (input.type === 'password') {
                    input.type = 'text';
                    this.classList.remove('fa-eye');
                    this.classList.add('fa-eye-slash');
                } else {
                    input.type = 'password';
                    this.classList.remove('fa-eye-slash');
                    this.classList.add('fa-eye');
                }
            }
        });
    });
}

// Funções de exibição de mensagens
function mostrarErro(mensagem) {
    const generalError = document.getElementById('generalError');
    if (generalError) {
        generalError.textContent = mensagem;
        generalError.style.display = 'block';
        generalError.style.color = '#721c24';
        generalError.style.backgroundColor = '#f8d7da';
        generalError.style.border = '1px solid #f5c6cb';
    } else {
        alert('❌ ' + mensagem);
    }
}

function mostrarSucesso(mensagem) {
    const generalError = document.getElementById('generalError');
    if (generalError) {
        generalError.textContent = mensagem;
        generalError.style.display = 'block';
        generalError.style.color = '#155724';
        generalError.style.backgroundColor = '#d4edda';
        generalError.style.border = '1px solid #c3e6cb';
    } else {
        alert('✅ ' + mensagem);
    }
}

function limparErros() {
    const generalError = document.getElementById('generalError');
    const senhaError = document.getElementById('senhaError');
    
    if (generalError) generalError.style.display = 'none';
    if (senhaError) senhaError.style.display = 'none';
}

// Adicionar CSS para o checklist
const estilo = document.createElement('style');
estilo.textContent = `
    .password-checklist {
        margin: 10px 0;
        padding: 10px;
        background-color: #f8f9fa;
        border-radius: 5px;
        font-size: 12px;
        display: none;
    }
    
    .password-checklist.visible {
        display: block;
    }
    
    .password-checklist.erro-sequencia {
        border: 1px solid #dc3545;
        background-color: #f8d7da;
    }
    
    .checklist-item {
        display: flex;
        align-items: center;
        margin: 5px 0;
    }
    
    .checklist-icon {
        margin-right: 8px;
        font-weight: bold;
        width: 16px;
        text-align: center;
    }
    
    .checklist-icon.complete {
        color: #28a745;
    }
    
    .checklist-icon.incomplete {
        color: #dc3545;
    }
    
    .input-with-icon {
        position: relative;
    }
    
    .toggle-password {
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        cursor: pointer;
        color: #666;
    }
    
    .error-message {
        display: none;
        padding: 10px;
        margin: 10px 0;
        border-radius: 5px;
        font-size: 14px;
    }
    
    .error {
        border-color: #dc3545 !important;
        background-color: #f8d7da !important;
    }
`;
document.head.appendChild(estilo);