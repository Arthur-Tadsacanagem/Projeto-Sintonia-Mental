// ===================================
// I. ACESSIBILIDADE: TEMA ESCURO E FONTE
// ===================================
const toggleTemaBtn = document.getElementById("toggle-tema");
if (toggleTemaBtn) {
    toggleTemaBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
    });
}

let fonteAtual = 100;
const aumentarFonteBtn = document.getElementById("aumentar-fonte");
const diminuirFonteBtn = document.getElementById("diminuir-fonte");
const root = document.documentElement;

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
// II. MÁSCARAS E FUNÇÃO DE CPF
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
// III. LÓGICA DE ETAPAS E VALIDAÇÃO PARCIAL
// ===================================
document.addEventListener("DOMContentLoaded", () => {
    const steps = document.querySelectorAll(".form-step");
    const btnNext = document.querySelectorAll(".btn-next");
    const btnPrev = document.querySelectorAll(".btn-prev");
    let currentStep = 0;

    // Função para validar a etapa atual antes de avançar
    function validarEtapaAtual() {
        let isValid = true;
        
        // Limpa erros da etapa atual
        const currentStepEl = steps[currentStep];
        currentStepEl.querySelectorAll('.error-message').forEach(el => el.textContent = '');
        currentStepEl.querySelectorAll('input, select').forEach(el => el.classList.remove('error'));

        if (currentStep === 0) {
            // Validações da Etapa 1: Dados Pessoais
            const nomeInput = document.getElementById('Nome');
            const dataNascimentoInput = document.getElementById('DataNascimento');
            const generoInput = document.getElementById('Genero');
            
            // Nome
            const nomeCompleto = nomeInput.value.trim();
            const nomePartes = nomeCompleto.split(' ').filter(part => part !== '');
            if (nomePartes.length < 2) {
                document.getElementById('nomeError').textContent = 'Por favor, insira seu nome completo.';
                nomeInput.classList.add('error');
                isValid = false;
            }

            // CPF
            if (!validarCPF(cpfInput.value)) {
                document.getElementById('cpfError').textContent = 'CPF inválido.';
                cpfInput.classList.add('error');
                isValid = false;
            }

            // Data de Nascimento
            if (dataNascimentoInput.value === '') {
                document.getElementById('dataNascimentoError').textContent = 'Insira sua data de nascimento.';
                dataNascimentoInput.classList.add('error');
                isValid = false;
            } else {
                const dataNasc = new Date(dataNascimentoInput.value);
                if (dataNasc > new Date()) {
                    document.getElementById('dataNascimentoError').textContent = 'Data não pode ser futura.';
                    dataNascimentoInput.classList.add('error');
                    isValid = false;
                }
            }

            // Gênero
            if (generoInput.value === '') {
                document.getElementById('generoError').textContent = 'Selecione seu gênero.';
                generoInput.classList.add('error');
                isValid = false;
            }
        } 
        else if (currentStep === 1) {
            // Validações da Etapa 2: Contato
            const emailInput = document.getElementById('Email');
            
            // Email
            const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!regexEmail.test(emailInput.value)) {
                document.getElementById('emailError').textContent = 'Insira um e-mail válido.';
                emailInput.classList.add('error');
                isValid = false;
            }

            // Telefone
            const telefoneNumeros = (telefoneInput.value || '').replace(/\D/g, '');
            if (telefoneNumeros.length < 10 || telefoneNumeros.length > 11) {
                document.getElementById('telefoneError').textContent = 'Telefone inválido.';
                telefoneInput.classList.add('error');
                isValid = false;
            }
        }

        return isValid;
    }

    function updateSteps() {
        steps.forEach((step, index) => {
            if (index === currentStep) {
                step.classList.add("active");
            } else {
                step.classList.remove("active");
            }
        });
    }

    // Botões "Próximo"
    btnNext.forEach((btn) => {
        btn.addEventListener("click", () => {
            if (validarEtapaAtual()) {
                if (currentStep < steps.length - 1) {
                    currentStep++;
                    updateSteps();
                }
            }
        });
    });

    // Botões "Voltar"
    btnPrev.forEach((btn) => {
        btn.addEventListener("click", () => {
            if (currentStep > 0) {
                currentStep--;
                updateSteps();
            }
        });
    });
});

// ===================================
// IV. SUBMISSÃO FINAL DO FORMULÁRIO
// ===================================
const form = document.getElementById('cadastroForm');
if (form) {
    form.addEventListener('submit', async function (event) {
        event.preventDefault();

        // Limpa mensagens e estados de erro da última etapa
        const senhaInput = document.getElementById('Senha');
        const confirmarSenhaInput = document.getElementById('ConfirmarSenha');
        const senhaError = document.getElementById('senhaError');
        const confirmarSenhaError = document.getElementById('confirmarSenhaError');
        const generalError = document.getElementById('generalError');

        senhaError.textContent = '';
        confirmarSenhaError.textContent = '';
        generalError.textContent = '';
        senhaInput.classList.remove('error');
        confirmarSenhaInput.classList.remove('error');

        let hasError = false;

        // Validação da Senha
        const regexCaractereEspecial = /[!@#$%^&*(),.?":{}|<>]/;
        const regexMaiuscula = /[A-Z]/;
        const regexNumero = /[0-9]/;

        function temSequenciaNumerica(str) {
            const numeros = (str || '').replace(/\D/g, '');
            for (let i = 0; i < numeros.length - 2; i++) {
                const a = parseInt(numeros[i]);
                const b = parseInt(numeros[i + 1]);
                const c = parseInt(numeros[i + 2]);
                if ((a + 1 === b && b + 1 === c) || (a - 1 === b && b - 1 === c)) return true;
            }
            return false;
        }

        if (senhaInput.value.length < 8 ||
            !regexCaractereEspecial.test(senhaInput.value) ||
            !regexMaiuscula.test(senhaInput.value) ||
            !regexNumero.test(senhaInput.value)) {
            senhaError.textContent = 'A senha não atende aos requisitos mínimos.';
            senhaInput.classList.add('error');
            hasError = true;
        } else if (temSequenciaNumerica(senhaInput.value)) {
            senhaError.textContent = 'Evite usar números em sequência.';
            senhaInput.classList.add('error');
            hasError = true;
        } else if (senhaInput.value !== confirmarSenhaInput.value) {
            confirmarSenhaError.textContent = 'As senhas não coincidem.';
            confirmarSenhaInput.classList.add('error');
            hasError = true;
        }

        if (hasError) return;

        // reCAPTCHA
        const recaptchaToken = document.querySelector('[name="g-recaptcha-response"]') ?
            document.querySelector('[name="g-recaptcha-response"]').value : null;

        if (!recaptchaToken) {
            generalError.textContent = 'Por favor, complete a verificação "Não sou um robô" (reCAPTCHA).';
            if (typeof grecaptcha !== 'undefined') grecaptcha.reset();
            return;
        }

        // Prepara os dados se tudo estiver OK
        const formData = {
            nome: document.getElementById('Nome').value.trim(),
            cpf: document.getElementById('CPF').value.replace(/\D/g, ''),
            data_nascimento: document.getElementById('DataNascimento').value,
            genero: document.getElementById('Genero').value,
            login: document.getElementById('Email').value.trim(),
            telefone: document.getElementById('Telefone').value.replace(/\D/g, ''),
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
                generalError.textContent = error.message || 'CPF já cadastrado.';
            } else if (error && error.error === 'email-exists') {
                generalError.textContent = error.message || 'E-mail já cadastrado.';
            } else if (error && (error.error === 'captcha-failed' || error.error === 'missing-captcha')) {
                generalError.textContent = 'Falha no reCAPTCHA. Tente novamente.';
                if (typeof grecaptcha !== 'undefined') grecaptcha.reset();
            } else {
                generalError.textContent = (error && error.message) ? error.message : 'Erro ao cadastrar. Tente novamente.';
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

        function temSequenciaNumericaLocal(str) {
            const nums = (str || '').replace(/\D/g, '');
            for (let i = 0; i < nums.length - 2; i++) {
                const a = parseInt(nums[i]);
                const b = parseInt(nums[i + 1]);
                const c = parseInt(nums[i + 2]);
                if ((a + 1 === b && b + 1 === c) || (a - 1 === b && b - 1 === c)) return true;
            }
            return false;
        }

        updateCheck(checkLength, senha.length >= 8);
        updateCheck(checkSpecial, /[!@#$%^&*(),.?":{}|<>]/.test(senha));
        updateCheck(checkUppercase, /[A-Z]/.test(senha));
        updateCheck(checkNumber, /[0-9]/.test(senha));

        if (temSequenciaNumericaLocal(senha)) {
            checklist.classList.add('erro-sequencia');
        } else {
            checklist.classList.remove('erro-sequencia');
        }
    });
}