import LegalLayout, { H2 } from '../components/legal/LegalLayout';
import { LGPD_CONFIG, TERMOS_VERSAO, TEXTOS_ATUALIZADOS_EM } from '../utils/lgpd';

// RASCUNHO: revisar com o jurídico/orientador antes de publicar.
// Prazos e bases legais entre [colchetes] precisam ser confirmados.
const Privacidade = () => (
  <LegalLayout titulo="Política de Privacidade">
    <p className="text-xs text-gray-500">Versão {TERMOS_VERSAO} — atualizada em {TEXTOS_ATUALIZADOS_EM}</p>

    <H2>1. Quem somos (controlador)</H2>
    <p>
      {LGPD_CONFIG.controlador}. Encarregado pelo tratamento de dados (DPO): {LGPD_CONFIG.encarregadoNome},
      {' '}{LGPD_CONFIG.encarregadoEmail}.
    </p>

    <H2>2. Dados que coletamos</H2>
    <ul className="list-disc pl-6 space-y-1">
      <li><strong>Cadastro:</strong> nome, e-mail, CPF (quando informado) e senha (armazenada apenas como hash).</li>
      <li><strong>Login com Google:</strong> nome e e-mail da sua conta Google.</li>
      <li><strong>Perfil profissional:</strong> cargo e registro profissional.</li>
      <li><strong>Uso da plataforma:</strong> agendamentos, mensagens de suporte e informações registradas por você.</li>
      <li><strong>Segurança:</strong> data, endereço IP e resultado das tentativas de login.</li>
      <li><strong>Consentimento:</strong> versão e data em que você aceitou estes textos.</li>
    </ul>

    <H2>3. Para que usamos (finalidades e bases legais)</H2>
    <ul className="list-disc pl-6 space-y-1">
      <li>Criar e manter sua conta e autenticar o acesso — execução de contrato / procedimentos preliminares (art. 7º, V).</li>
      <li>Validar perfis profissionais — [legítimo interesse / cumprimento de obrigação: CONFIRMAR].</li>
      <li>Agendamentos e gestão de UBS — [base legal e tratamento de dados sensíveis (art. 11): CONFIRMAR].</li>
      <li>Segurança e prevenção a fraudes (bloqueio por tentativas de login) — legítimo interesse (art. 7º, IX).</li>
      <li>Registrar seu aceite — cumprimento de obrigação legal e exercício regular de direitos.</li>
    </ul>

    <H2>4. Com quem compartilhamos</H2>
    <ul className="list-disc pl-6 space-y-1">
      <li>Google (login com Google).</li>
      <li>Provedor de envio de e-mail (recuperação de senha e avisos) — [Brevo/SMTP/Resend: CONFIRMAR o usado em produção].</li>
      <li>Render (hospedagem e banco de dados) — pode envolver transferência internacional de dados.</li>
      <li>Gestores e profissionais da UBS, nos limites das funcionalidades que você usa.</li>
    </ul>
    <p>Não vendemos seus dados.</p>

    <H2>5. Por quanto tempo guardamos</H2>
    <ul className="list-disc pl-6 space-y-1">
      <li>Dados da conta: enquanto a conta estiver ativa.</li>
      <li>Após a exclusão: dados pessoais são removidos/anonimizados imediatamente.</li>
      <li>Registros de acesso (IP e data): [6 a 12 meses — CONFIRMAR; mínimo de 6 meses pelo Marco Civil da Internet, art. 15].</li>
      <li>Agendamentos e registros de atendimento: mantidos de forma anonimizada — [prazo: CONFIRMAR].</li>
    </ul>

    <H2>6. Seus direitos (art. 18 da LGPD)</H2>
    <p>
      Você pode confirmar o tratamento, acessar, corrigir, portar e eliminar seus dados, e revogar o
      consentimento. Em <strong>Configurações → Privacidade e dados</strong> você pode baixar uma cópia dos seus
      dados e excluir sua conta. Outros pedidos: {LGPD_CONFIG.encarregadoEmail}. Você também pode reclamar à
      Autoridade Nacional de Proteção de Dados (ANPD).
    </p>

    <H2>7. Segurança</H2>
    <p>
      Senhas são armazenadas com hash, o acesso usa HTTPS e tokens com validade limitada, e há bloqueio
      temporário após tentativas de login malsucedidas.
    </p>

    <H2>8. Alterações</H2>
    <p>Quando esta política mudar de forma relevante, pediremos um novo aceite no seu próximo acesso.</p>
  </LegalLayout>
);

export default Privacidade;
