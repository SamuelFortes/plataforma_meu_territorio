import LegalLayout, { H2 } from '../components/legal/LegalLayout';
import { LGPD_CONFIG, TERMOS_VERSAO, TEXTOS_ATUALIZADOS_EM } from '../utils/lgpd';

// Baseada na Política de Proteção de Dados da UFDPar (Resolução CONSUNI nº 100/2024).
// Prazos dos registros: ver backend/app/utils/audit.py.
const Privacidade = () => (
  <LegalLayout titulo="Política de Privacidade">
    <p className="text-xs text-gray-500">Versão {TERMOS_VERSAO} — atualizada em {TEXTOS_ATUALIZADOS_EM}</p>

    <H2>1. Quem somos (responsável e controlador)</H2>
    <p>
      O MeuTerritório é um projeto acadêmico em desenvolvimento. O responsável legal pela plataforma e
      controlador dos dados é {LGPD_CONFIG.controlador}, orientador do projeto. Encarregado pelo tratamento de dados (DPO):
      {' '}{LGPD_CONFIG.encarregadoNome}, {LGPD_CONFIG.encarregadoEmail}. De modo complementar, observamos a{' '}
      <a href={LGPD_CONFIG.politicaUfdparUrl} target="_blank" rel="noreferrer" className="text-cyan-600 underline">
        Política de Proteção de Dados Pessoais da UFDPar
      </a>{' '}
      (Resolução CONSUNI nº 100/2024).
    </p>

    <H2>2. Dados que coletamos</H2>
    <ul className="list-disc pl-6 space-y-1">
      <li><strong>Cadastro:</strong> nome, e-mail, CPF (quando informado) e senha (armazenada apenas como hash).</li>
      <li><strong>Login com Google:</strong> nome e e-mail da sua conta Google.</li>
      <li><strong>Perfil profissional:</strong> cargo e registro profissional.</li>
      <li><strong>Agendamentos (dados pessoais sensíveis):</strong> data, especialidade, situação e observações do atendimento.</li>
      <li><strong>Uso da plataforma:</strong> mensagens de suporte e demais informações registradas por você.</li>
      <li><strong>Segurança e auditoria:</strong> data e hora, endereço IP, navegador e a operação realizada.</li>
      <li><strong>Consentimento:</strong> versão e data em que você aceitou estes textos.</li>
    </ul>
    <p>
      A sessão é mantida no armazenamento local do seu navegador. Não usamos cookies de publicidade ou de
      rastreamento de terceiros.
    </p>

    <H2>3. Para que usamos (finalidades e bases legais)</H2>
    <ul className="list-disc pl-6 space-y-1">
      <li>Criar e manter sua conta, autenticar o acesso e prestar os serviços — execução de contrato ou de procedimentos preliminares (art. 7º, V).</li>
      <li>Validar perfis profissionais — execução de contrato e legítimo interesse (art. 7º, V e IX).</li>
      <li>Segurança, prevenção a fraudes e registro de operações — legítimo interesse (art. 7º, IX) e cumprimento de obrigação legal (art. 7º, II).</li>
      <li>Registrar seu aceite — exercício regular de direitos (art. 7º, VI).</li>
    </ul>
    <p>
      <strong>Dados sensíveis:</strong> os dados de agendamento dizem respeito à sua saúde e são tratados como
      dados pessoais sensíveis, para a tutela da saúde em procedimentos realizados por profissionais de saúde e
      serviços de saúde (art. 11, II, "f"). O acesso a eles é restrito ao que as funcionalidades exigem.
    </p>

    <H2>4. Com quem compartilhamos</H2>
    <ul className="list-disc pl-6 space-y-1">
      <li>Google (login com Google).</li>
      <li>Brevo (envio de e-mails, como recuperação de senha).</li>
      <li>Render (hospedagem da aplicação) e Supabase (banco de dados).</li>
      <li>Gestores e profissionais da UBS, nos limites das funcionalidades que você usa.</li>
    </ul>
    <p>
      Alguns desses fornecedores podem tratar dados fora do Brasil (transferência internacional, art. 33 da LGPD).
      Não vendemos seus dados.
    </p>

    <H2>5. Por quanto tempo guardamos</H2>
    <ul className="list-disc pl-6 space-y-1">
      <li>Dados da conta: enquanto a conta estiver ativa.</li>
      <li>Após a exclusão: os dados que identificam você são removidos ou anonimizados imediatamente.</li>
      <li>Registros de acesso e de auditoria: até 12 meses. Se o volume exceder o limite técnico, os mais antigos podem ser apagados antes, preservado o mínimo de 6 meses (Marco Civil da Internet, art. 15).</li>
      <li>Agendamentos: mantidos enquanto necessários ao serviço e, após a exclusão da conta, sem vínculo com a sua identidade.</li>
    </ul>

    <H2>6. Seus direitos (art. 18 da LGPD)</H2>
    <p>
      Você pode confirmar o tratamento, acessar, corrigir, portar e eliminar seus dados, e se opor ao
      tratamento. Em <strong>Configurações → Privacidade e dados</strong> você pode baixar uma cópia dos seus
      dados e excluir sua conta. Outros pedidos: {LGPD_CONFIG.encarregadoEmail}. Você também pode reclamar à
      Autoridade Nacional de Proteção de Dados (ANPD).
    </p>

    <H2>7. Segurança e incidentes</H2>
    <p>
      Senhas são armazenadas com hash, o acesso usa HTTPS e tokens com validade limitada, há bloqueio
      temporário após tentativas de login malsucedidas, e os registros de auditoria são acessíveis apenas a
      administradores e desenvolvedores. Incidentes que possam causar risco ou dano relevante serão comunicados
      aos titulares e à ANPD nos prazos legais.
    </p>

    <H2>8. Alterações</H2>
    <p>Quando esta política mudar de forma relevante, pediremos um novo aceite no seu próximo acesso.</p>
  </LegalLayout>
);

export default Privacidade;
