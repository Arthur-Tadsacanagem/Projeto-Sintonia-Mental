import express from 'express';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { Pool } from 'pg';

const router = express.Router();

// Configuração do PostgreSQL
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'postgres',
  password: '13022023',
  port: 5432,

});

// ✅ CORREÇÃO: Use SENHA DE APP do Google
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: 'prfm1989@gmail.com',
    pass: 'jrlc rcsq qjsx fqhj' // ← SUBSTITUA POR ISSO
  }
});

// ✅ ROTA: POST /api/recuperar-senha
router.post('/recuperar-senha', async (req, res) => {
  console.log('🎯 ROTA /api/recuperar-senha CHAMADA!');
  console.log('📧 Email recebido:', req.body.email);

  const { email } = req.body;

  try {
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'E-mail é obrigatório.'
      });
    }

    // Buscar usuário
    const userQuery = await pool.query(
      `SELECT u.id, u.nome 
       FROM credenciais c
       JOIN usuarios u ON u.id = c.usuario_id 
       WHERE c.login = $1`, 
      [email]
    );

    console.log('👤 Resultado da busca:', userQuery.rows);

    // Criar tabela de tokens se não existir
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tokens_redefinicao (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
        token TEXT UNIQUE NOT NULL,
        expiracao TIMESTAMP NOT NULL,
        usado BOOLEAN DEFAULT FALSE,
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    if (userQuery.rows.length > 0) {
      const userId = userQuery.rows[0].id;
      const userName = userQuery.rows[0].nome;
      const token = crypto.randomBytes(32).toString('hex');
      const expiracao = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

      console.log('🔑 Criando token para usuário:', userId, userName);

      // Inserir token no banco
      await pool.query(
        'INSERT INTO tokens_redefinicao (user_id, token, expiracao) VALUES ($1, $2, $3)',
        [userId, token, expiracao]
      );

      const link = `http://localhost:3001/redefinir_senha.html?token=${token}`;
      
      console.log('📤 Enviando email para:', email);
      
      try {
        // Enviar email
        await transporter.sendMail({
          from: `"Suporte Sintonia Mental" <prfm1989@gmail.com>`,
          to: email,
          subject: 'Redefinição de Senha - Sintonia Mental',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
              <h2 style="color: #4CAF50; text-align: center;">Redefinição de Senha</h2>
              <p>Olá <strong>${userName}</strong>,</p>
              <p>Recebemos uma solicitação para redefinir sua senha no <strong>Sintonia Mental</strong>.</p>
              <p>Clique no botão abaixo para redefinir sua senha:</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${link}" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                  Redefinir Senha
                </a>
              </div>
              <p>Ou copie e cole este link no seu navegador:</p>
              <p style="word-break: break-all; background-color: #f5f5f5; padding: 10px; border-radius: 5px;">${link}</p>
              <p><strong>Este link é válido por 1 hora.</strong></p>
              <p>Se você não solicitou esta redefinição, ignore este e-mail.</p>
              <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
              <p style="color: #666; font-size: 12px; text-align: center;">
                Sintonia Mental - Sua saúde mental em primeiro lugar
              </p>
            </div>
          `
        });

        console.log('✅ Email enviado com sucesso para:', email);
        
      } catch (emailError) {
        console.error('❌ Erro ao enviar email:', emailError);
        throw new Error('Falha ao enviar email. Tente novamente mais tarde.');
      }
    } else {
      console.log('📭 Email não encontrado no sistema:', email);
    }

    // Sempre retornar sucesso (por segurança)
    res.json({
      success: true,
      message: 'Se o e-mail existir em nosso sistema, um link de redefinição foi enviado.'
    });

  } catch (error) {
    console.error('❌ Erro na rota /recuperar-senha:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor: ' + error.message
    });
  }
});

// ... (restante do código permanece igual)
// ✅ ROTA: POST /api/redefinir-senha
router.post('/redefinir-senha', async (req, res) => {
  console.log('🎯 ROTA /api/redefinir-senha CHAMADA!');
  const { token, senha } = req.body;

  try {
    if (!token || !senha) {
      return res.status(400).json({
        success: false,
        message: 'Token e nova senha são obrigatórios.'
      });
    }

    // 1. Encontrar o token, verificar validade e se não foi usado
    const tokenResult = await pool.query(
      `SELECT * FROM tokens_redefinicao 
       WHERE token = $1 AND expiracao > NOW() AND usado = FALSE`,
      [token]
    );

    if (tokenResult.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Token inválido, expirado ou já usado. Solicite uma nova redefinição.'
      });
    }

    const { user_id } = tokenResult.rows[0];

    // 2. Hash da nova senha
    const senhaHash = await bcrypt.hash(senha, 10);

    // 3. Atualizar a senha do usuário
    // A senha do psicólogo está na tabela 'credenciais'
    await pool.query(
      `UPDATE credenciais SET senha = $1 WHERE usuario_id = $2`,
      [senhaHash, user_id]
    );

    // 4. Marcar o token como usado
    await pool.query(
      'UPDATE tokens_redefinicao SET usado = TRUE WHERE token = $1',
      [token]
    );

    console.log(`✅ Senha do usuário ${user_id} redefinida com sucesso!`);
    
    res.json({
      success: true,
      message: 'Senha redefinida com sucesso! Você pode fazer login agora.'
    });

  } catch (error) {
    console.error('❌ Erro na rota /redefinir-senha:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor ao redefinir senha.'
    });
  }
});

export default router;