// ===================================
// I. ACESSIBILIDADE: TEMA ESCURO
// ===================================
const toggleTemaBtn = document.getElementById("toggle-tema");
if (toggleTemaBtn) {
    toggleTemaBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
    });
}

// ===================================
// II. ACESSIBILIDADE: CONTROLE DE FONTE
// ===================================
let fontSize = 16;
const aumentarFonteBtn = document.getElementById("aumentar-fonte");
const diminuirFonteBtn = document.getElementById("diminuir-fonte");
const root = document.documentElement;

let fonteAtual = 100;
if (aumentarFonteBtn) {
    aumentarFonteBtn.onclick = () => {
        if (fonteAtual < 150) {
            fonteAtual += 10;
            root.style.fontSize = fonteAtual + "%";
        }
    };
}
if (diminuirFonteBtn) {
    diminuirFonteBtn.onclick = () => {
        if (fonteAtual > 80) {
            fonteAtual -= 10;
            root.style.fontSize = fonteAtual + "%";
        }
    };
}

// ===================================
// III. MÁSCARAS E VALIDAÇÃO DE CPF / TELEFONE
// ===================================
const telefoneInput = document.getElementById('Telefone');
if (telefoneInput) {
    telefoneInput.addEventListener('input', () => {
        let telefone = telefoneInput.value.replace(/\D/g, '');
        if (telefone.length > 11) telefone = telefone.slice(0, 11);

        if (telefone.length > 2) {
            telefone = telefone.replace(/^(\d{2})/, '($1) ');
        }
        if (telefone.length > 10) {
            telefone = telefone.replace(/(\d{5})(\d)/, '$1-$2');
        } else if (telefone.length > 6) {
            telefone = telefone.replace(/(\d{4})(\d)/, '$1-$2');
        }

        telefoneInput.value = telefone;
    });
}

const cpfInput = document.getElementById('CPF');
if (cpfInput) {
    cpfInput.addEventListener('input', () => {
        let cpf = cpfInput.value.replace(/\D/g, '');
        if (cpf.length > 11) cpf = cpf.slice(0, 11);
        cpf = cpf.replace(/(\d{3})(\d)/, '$1.$2');
        cpf = cpf.replace(/(\d{3})(\d)/, '$1.$2');
        cpf = cpf.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        cpfInput.value = cpf;
    });
}

function validarCPF(cpf) {
    cpf = (cpf || '').toString().replace(/[^\d]+/g, '');
    if (cpf === '') return false;
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;

    let add = 0;
    for (let i = 0; i < 9; i++) add += parseInt(cpf.charAt(i)) * (10 - i);
    let rev = 11 - (add % 11);
    if (rev === 10 || rev === 11) rev = 0;
    if (rev !== parseInt(cpf.charAt(9))) return false;

    add = 0;
    for (let i = 0; i < 10; i++) add += parseInt(cpf.charAt(i)) * (11 - i);
    rev = 11 - (add % 11);
    if (rev === 10 || rev === 11) rev = 0;
    if (rev !== parseInt(cpf.charAt(10))) return false;

    return true;
}

// ===================================
// IV. VALIDAÇÃO E SUBMISSÃO DO FORMULÁRIO (COM RECAPTCHA)
// ===================================
const form = document.querySelector('form');
if (form) {
    form.addEventListener('submit', async function (event) {
        event.preventDefault();

        // Limpa mensagens e estados
        document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
        document.querySelectorAll('input, select').forEach(el => el.classList.remove('error'));

        // Elements
        const nomeInput = document.getElementById('Nome');
        const cpfInputEl = document.getElementById('CPF');
        const dataNascimentoInput = document.getElementById('DataNascimento');
        const generoInput = document.getElementById('Genero');
        const emailInput = document.getElementById('Email');
        const telefoneInputEl = document.getElementById('Telefone');
        const senhaInput = document.getElementById('Senha');
        const confirmarSenhaInput = document.getElementById('ConfirmarSenha');

        const nomeError = document.getElementById('nomeError');
        const cpfError = document.getElementById('cpfError');
        const dataNascimentoError = document.getElementById('dataNascimentoError');
        const generoError = document.getElementById('generoError');
        const emailError = document.getElementById('emailError');
        const telefoneError = document.getElementById('telefoneError');
        const senhaError = document.getElementById('senhaError');
        const confirmarSenhaError = document.getElementById('confirmarSenhaError');
        const generalError = document.getElementById('generalError');

        let hasError = false;

        // Nome completo
        const nomeCompleto = nomeInput.value.trim();
        const nomePartes = nomeCompleto.split(' ').filter(part => part !== '');
        if (nomePartes.length < 2) {
            nomeError.textContent = 'Por favor, insira seu nome completo (nome e sobrenome).';
            nomeInput.classList.add('error');
            hasError = true;
        } else if (nomeCompleto.length < 3) {
            nomeError.textContent = 'Nome completo muito curto.';
            nomeInput.classList.add('error');
            hasError = true;
        }

        // CPF
        if (!validarCPF(cpfInputEl.value)) {
            cpfError.textContent = 'CPF inválido.';
            cpfInputEl.classList.add('error');
            hasError = true;
        }

        // Data de nascimento
        if (dataNascimentoInput.value === '') {
            dataNascimentoError.textContent = 'Por favor, insira sua data de nascimento.';
            dataNascimentoInput.classList.add('error');
            hasError = true;
        } else {
            const dataNasc = new Date(dataNascimentoInput.value);
            const hoje = new Date();
            if (dataNasc > hoje) {
                dataNascimentoError.textContent = 'Data de nascimento não pode ser futura.';
                dataNascimentoInput.classList.add('error');
                hasError = true;
            }
        }

        // Gênero
        if (generoInput.value === '') {
            generoError.textContent = 'Por favor, selecione seu gênero.';
            generoInput.classList.add('error');
            hasError = true;
        }

        // Email
        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regexEmail.test(emailInput.value)) {
            emailError.textContent = 'Por favor, insira um e-mail válido.';
            emailInput.classList.add('error');
            hasError = true;
        }

        // Telefone
        const telefoneNumeros = (telefoneInputEl.value || '').replace(/\D/g, '');
        if (telefoneNumeros.length < 10 || telefoneNumeros.length > 11) {
            telefoneError.textContent = 'Telefone inválido. Ex: (DD) 9XXXX-XXXX ou (DD) XXXX-XXXX.';
            telefoneInputEl.classList.add('error');
            hasError = true;
        }

        // Senha: regras
        const regexCaractereEspecial = /[!@#$%^&*(),.?":{}|<>]/;
        const regexMaiuscula = /[A-Z]/;
        const regexNumero = /[0-9]/;

        function temSequenciaNumerica(str) {
            const numeros = (str || '').replace(/\D/g, '');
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

        if (senhaInput.value.length < 8 ||
            !regexCaractereEspecial.test(senhaInput.value) ||
            !regexMaiuscula.test(senhaInput.value) ||
            !regexNumero.test(senhaInput.value)) {
            senhaError.textContent = 'A senha deve ter no mínimo 8 caracteres e conter pelo menos 1 caractere especial, 1 letra maiúscula e 1 número.';
            senhaInput.classList.add('error');
            hasError = true;
        } else if (temSequenciaNumerica(senhaInput.value)) {
            senhaError.textContent = 'Evite usar números em sequência, como 123456 ou 654321.';
            senhaInput.classList.add('error');
            hasError = true;
        } else if (senhaInput.value !== confirmarSenhaInput.value) {
            confirmarSenhaError.textContent = 'As senhas não coincidem.';
            confirmarSenhaInput.classList.add('error');
            hasError = true;
        }

        if (hasError) {
            return;
        }

        // reCAPTCHA
        const recaptchaToken = document.querySelector('[name="g-recaptcha-response"]') ?
            document.querySelector('[name="g-recaptcha-response"]').value : null;

        if (!recaptchaToken) {
            generalError.textContent = 'Por favor, complete a verificação "Não sou um robô" (reCAPTCHA).';
            if (typeof grecaptcha !== 'undefined') grecaptcha.reset();
            return;
        }

        // Preparar payload
        const formData = {
            nome: nomeCompleto,
            cpf: cpfInputEl.value.replace(/\D/g, ''),
            data_nascimento: dataNascimentoInput.value,
            genero: generoInput.value,
            login: emailInput.value.trim(),
            telefone: telefoneNumeros,
            senha: senhaInput.value,
            confirmarSenha: confirmarSenhaInput.value,
            recaptcha: recaptchaToken
        };

        try {
            const response = await fetch('/cadastrar-paciente', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const result = await response.json();
            if (!response.ok) throw result;

            if (result.success) {
                alert('Cadastro realizado com sucesso! Redirecionando para o login...');
                window.location.href = result.redirect || '/login-paciente.html';
            }
        } catch (error) {
            console.error('Erro na requisição:', error);
            if (error && error.error === 'cpf-exists') {
                const cpfErrorElem = document.getElementById('cpfError');
                if (cpfErrorElem) {
                    cpfErrorElem.textContent = error.message || 'CPF já cadastrado.';
                    cpfInputEl.classList.add('error');
                }
            } else if (error && error.error === 'email-exists') {
                const emailErrorElem = document.getElementById('emailError');
                if (emailErrorElem) {
                    emailErrorElem.textContent = error.message || 'E-mail já cadastrado.';
                    document.getElementById('Email').classList.add('error');
                }
            } else if (error && (error.error === 'captcha-failed' || error.error === 'missing-captcha')) {
                generalError.textContent = 'Falha na verificação de segurança (reCAPTCHA). Por favor, tente novamente.';
                if (typeof grecaptcha !== 'undefined') grecaptcha.reset();
            } else {
                generalError.textContent = (error && error.message) ? error.message : 'Erro ao cadastrar. Por favor, tente novamente.';
            }
        }
    });
}

// ===================================
// V. VISUALIZAÇÃO DE SENHA (TOGGLE)
// ===================================
document.addEventListener('click', function (event) {
    const icon = event.target.closest('.toggle-password');
    if (icon) {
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
const senhaInputEl = document.getElementById('Senha');
const checklist = document.querySelector('.password-checklist');
const checkLength = document.getElementById('checkLength');
const checkSpecial = document.getElementById('checkSpecial');
const checkUppercase = document.getElementById('checkUppercase');
const checkNumber = document.getElementById('checkNumber');

function updateCheck(element, condition) {
    if (!element) return;
    const icon = element.querySelector('.checklist-icon');
    if (!icon) return;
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

if (senhaInputEl && checklist) {
    senhaInputEl.addEventListener('input', () => {
        const senha = senhaInputEl.value || '';

        if (senha.length > 0) checklist.classList.add('visible');
        else checklist.classList.remove('visible');

        // Verifica sequência numérica
        function temSequenciaNumericaLocal(str) {
            const nums = (str || '').replace(/\D/g, '');
            for (let i = 0; i < nums.length - 2; i++) {
                const a = parseInt(nums[i]);
                const b = parseInt(nums[i + 1]);
                const c = parseInt(nums[i + 2]);
                if ((a + 1 === b && b + 1 === c) || (a - 1 === b && b - 1 === c)) {
                    return true;
                }
            }
            return false;
        }

        updateCheck(checkLength, senha.length >= 8);
        updateCheck(checkSpecial, /[!@#$%^&*(),.?":{}|<>]/.test(senha));
        updateCheck(checkUppercase, /[A-Z]/.test(senha));
        updateCheck(checkNumber, /[0-9]/.test(senha));

        // Marca checklist visual se sequência inválida (aplica classe de erro)
        if (temSequenciaNumericaLocal(senha)) {
            checklist.classList.add('erro-sequencia');
        } else {
            checklist.classList.remove('erro-sequencia');
        }
    });
}