// ===================================
// I. ACESSIBILIDADE: TEMA ESCURO
// ===================================
const toggleTemaBtn = document.getElementById("toggle-tema");
toggleTemaBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
});

// ===================================
// II. ACESSIBILIDADE: CONTROLE DE FONTE
// ===================================
let fontSize = 16;
const aumentarFonteBtn = document.getElementById("aumentar-fonte");
const diminuirFonteBtn = document.getElementById("diminuir-fonte");

function ajustarFonte(tamanho) {
    document.querySelectorAll('body, input, button, h1').forEach(el => {
        el.style.fontSize = `${tamanho}px`;
    });
}

aumentarFonteBtn.addEventListener("click", () => {
    fontSize += 2;
    ajustarFonte(fontSize);
});

diminuirFonteBtn.addEventListener("click", () => {
    if (fontSize > 12) {
        fontSize -= 2;
        ajustarFonte(fontSize);
    }
});

// ===================================
// III. MÁSCARA E VALIDAÇÃO DE CPF
// ===================================
function validarCPF(cpf) {
    cpf = cpf.replace(/[^\d]+/g, '');
    if (cpf.length != 11 || /^(\d)\1+$/.test(cpf)) return false;

    let soma = 0, resto;
    for (let i = 1; i <= 9; i++) soma += parseInt(cpf.substring(i - 1, i)) * (11 - i);
    resto = (soma * 10) % 11;
    if (resto == 10 || resto == 11) resto = 0;
    if (resto != parseInt(cpf.substring(9, 10))) return false;

    soma = 0;
    for (let i = 1; i <= 10; i++) soma += parseInt(cpf.substring(i - 1, i)) * (12 - i);
    resto = (soma * 10) % 11;
    if (resto == 10 || resto == 11) resto = 0;
    if (resto != parseInt(cpf.substring(10, 11))) return false;

    return true;
}

const cpfInput = document.getElementById('CPF');
cpfInput.addEventListener('input', () => {
    let cpf = cpfInput.value.replace(/\D/g, '');
    if (cpf.length > 11) cpf = cpf.slice(0, 11);
    cpf = cpf.replace(/(\d{3})(\d)/, '$1.$2');
    cpf = cpf.replace(/(\d{3})(\d)/, '$1.$2');
    cpf = cpf.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    cpfInput.value = cpf;
});

// ==========================================================
// IV. VALIDAÇÃO E SUBMISSÃO DO FORMULÁRIO
// ==========================================================
document.querySelector('form').addEventListener('submit', async function (event) {
    event.preventDefault();

    const nome = document.getElementById('Nome');
    const cpf = document.getElementById('CPF');
    const email = document.getElementById('Email');
    const senha = document.getElementById('Senha');
    const confirmarSenha = document.getElementById('ConfirmarSenha');

    const nomeError = document.getElementById('nomeError');
    const cpfError = document.getElementById('cpfError');
    const emailError = document.getElementById('emailError');
    const senhaError = document.getElementById('senhaError');
    const confirmarSenhaError = document.getElementById('confirmarSenhaError');
    const generalError = document.getElementById('generalError');

    nomeError.textContent = '';
    cpfError.textContent = '';
    emailError.textContent = '';
    senhaError.textContent = '';
    confirmarSenhaError.textContent = '';
    generalError.textContent = '';

    nome.classList.remove('error');
    cpf.classList.remove('error');
    email.classList.remove('error');
    senha.classList.remove('error');
    confirmarSenha.classList.remove('error');

    let hasError = false;

    const nomeValor = nome.value.trim();
    if (nomeValor === '' || nomeValor.split(' ').length < 2) {
        nomeError.textContent = 'Digite nome e sobrenome.';
        nome.classList.add('error');
        hasError = true;
    }

    if (!validarCPF(cpf.value)) {
        cpfError.textContent = 'CPF inválido.';
        cpf.classList.add('error');
        hasError = true;
    }

    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regexEmail.test(email.value)) {
        emailError.textContent = 'E-mail inválido.';
        email.classList.add('error');
        hasError = true;
    }

    const regexCaractereEspecial = /[!@#$%^&*(),.?":{}|<>]/;
    const regexMaiuscula = /[A-Z]/;
    const regexNumero = /[0-9]/;

    if (senha.value !== confirmarSenha.value) {
        confirmarSenhaError.textContent = 'As senhas não coincidem.';
        confirmarSenha.classList.add('error');
        hasError = true;
    } function temSequenciaNumerica(str) {
        const numeros = str.replace(/\D/g, '');
        for (let i = 0; i < numeros.length - 2; i++) {
            const a = parseInt(numeros[i]);
            const b = parseInt(numeros[i + 1]);
            const c = parseInt(numeros[i + 2]);
            if ((a + 1 === b && b + 1 === c) || (a - 1 === b && b - 1 === c)) {
                return true;
            }
        }
        return false;
    }

    // Validação da senha no envio
    if (senha.value !== confirmarSenha.value) {
        confirmarSenhaError.textContent = 'As senhas não coincidem.';
        confirmarSenha.classList.add('error');
        hasError = true;
    } else if (
        senha.value.length < 8 ||
        !regexCaractereEspecial.test(senha.value) ||
        !regexMaiuscula.test(senha.value) ||
        !regexNumero.test(senha.value)
    ) {
        senhaError.textContent = 'A senha deve ter 8+ caracteres, 1 maiúscula, 1 número e 1 especial.';
        senha.classList.add('error');
        hasError = true;
    } else if (temSequenciaNumerica(senha.value)) {
        senhaError.textContent = 'Evite usar números em sequência, como 123456 ou 654321.';
        senha.classList.add('error');
        hasError = true;
    }
    if (hasError) return;

    const recaptchaToken = document.querySelector('[name="g-recaptcha-response"]')?.value || null;
    if (!recaptchaToken) {
        generalError.textContent = 'Complete o reCAPTCHA.';
        if (typeof grecaptcha !== 'undefined') grecaptcha.reset();
        return;
    }

    const formData = {
        nome: nomeValor,
        cpf: cpf.value.replace(/\D/g, ''),
        login: email.value.trim(),
        senha: senha.value,
        confirmarSenha: confirmarSenha.value,
        recaptcha: recaptchaToken
    };

    try {
        const response = await fetch('/cadastrar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const result = await response.json();
        if (!response.ok) throw result;

        alert('Cadastro realizado com sucesso!');
        window.location.href = result.redirect || '/login.html';
    } catch (error) {
        console.error('Erro no cadastro:', error);
        generalError.textContent = error.message || 'Erro ao cadastrar.';
    }
});

// ===================================
// V. VISUALIZAÇÃO DE SENHA
// ===================================
document.addEventListener('click', function (event) {
    if (event.target.classList.contains('toggle-password') ||
        event.target.parentElement.classList.contains('toggle-password')) {
        const icon = event.target.closest('.toggle-password');
        const targetId = icon.getAttribute('data-target');
        const input = document.getElementById(targetId);

        if (input) {
            const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
            input.setAttribute('type', type);
            icon.classList.toggle('fa-eye');
            icon.classList.toggle('fa-eye-slash');
        }
    }
});

// ===================================
// VI. CHECKLIST DE SENHA (DINÂMICO)
// ===================================
const senhaInput = document.getElementById('Senha');
const checklist = document.querySelector('.password-checklist');
const checkLength = document.getElementById('checkLength');
const checkSpecial = document.getElementById('checkSpecial');
const checkUppercase = document.getElementById('checkUppercase');
const checkNumber = document.getElementById('checkNumber');

function updateCheck(element, condition) {
    const icon = element.querySelector('.checklist-icon');
    if (condition) {
        icon.classList.remove('incomplete');
        icon.classList.add('complete');
        icon.textContent = '✓';
    } else {
        icon.classList.remove('complete');
        icon.classList.add('incomplete');
        icon.textContent = '✗';
    }
}

if (senhaInput && checklist) {
    senhaInput.addEventListener('input', () => {
        const senha = senhaInput.value;

        // Mostra ou esconde a checklist
        if (senha.length > 0) {
            checklist.classList.add('visible');
        } else {
            checklist.classList.remove('visible');
        }

        // Função para verificar sequência numérica (ex: 123456 ou 654321)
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

        // Atualiza os requisitos
        updateCheck(checkLength, senha.length >= 8);
        updateCheck(checkSpecial, /[!@#$%^&*(),.?":{}|<>]/.test(senha));
        updateCheck(checkUppercase, /[A-Z]/.test(senha));
        updateCheck(checkNumber, /[0-9]/.test(senha));

        // Verificação extra de sequência
        const sequenciaInvalida = temSequenciaNumerica(senha);
        if (sequenciaInvalida) {
            checklist.classList.add('erro-sequencia');
        } else {
            checklist.classList.remove('erro-sequencia');
        }
    });
}
