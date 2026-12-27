import LegalLayout, { H2 } from '../components/legal/LegalLayout';
import { Link } from 'react-router-dom';
import { LGPD_CONFIG, TERMOS_VERSAO, TEXTOS_ATUALIZADOS_EM } from '../utils/lgpd';

// Baseado na Política de Proteção de Dados da UFDPar (Resolução CONSUNI nº 100/2024).
const Termos = () => (
  <LegalLayout titulo="Termos de Uso">
    <p className="text-xs text-gray-500">Versão {TERMOS_VERSAO} — atualizada em {TEXTOS_ATUALIZADOS_EM}</p>

    <H2>1. Sobre a plataforma</H2>
    <p>
      O MeuTerritório é uma plataforma de apoio ao diagnóstico situacional e à gestão de Unidades Básicas de
      Saúde (UBS). É um projeto acadêmico em desenvolvimento, tendo como responsável legal {LGPD_CONFIG.controlador}. Ao criar uma conta ou continuar usando o sistema,
      você declara ter lido e concordado com estes Termos e com a <Link to="/privacidade" className="text-cyan-600 underline">Política de Privacidade</Link>.
    </p>

    <H2>2. Conta e responsabilidades</H2>
    <ul className="list-disc pl-6 space-y-1">
      <li>Os dados informados no cadastro devem ser verdadeiros e atualizados.</li>
      <li>A senha é pessoal e intransferível. Você responde pelo que for feito com a sua conta.</li>
      <li>Perfis profissionais (profissional, gestor) dependem de aprovação e de registro profissional válido.</li>
    </ul>

    <H2>3. Uso adequado</H2>
    <p>
      É proibido usar a plataforma para fins ilícitos, tentar acessar dados de terceiros sem autorização,
      comprometer a segurança do sistema ou inserir informações falsas ou excessivas sobre pessoas.
    </p>

    <H2>4. Dados de saúde</H2>
    <p>
      Não registre em campos livres (observações, mensagens) dados de saúde além do estritamente necessário
      para a finalidade da funcionalidade. Dados de saúde, inclusive os de agendamento, são dados pessoais
      sensíveis.
    </p>

    <H2>5. Disponibilidade</H2>
    <p>
      A plataforma é fornecida no estado em que se encontra e pode ficar indisponível para manutenção ou por
      falhas de terceiros (hospedagem, e-mail, autenticação Google).
    </p>

    <H2>6. Encerramento da conta</H2>
    <p>
      Você pode excluir sua conta a qualquer momento em <strong>Configurações → Privacidade e dados</strong>.
      Podemos suspender contas que violem estes Termos.
    </p>

    <H2>7. Alterações</H2>
    <p>
      Estes Termos podem ser atualizados. Quando isso acontecer, pediremos um novo aceite no seu próximo acesso.
    </p>

    <H2>8. Legislação e normas aplicáveis</H2>
    <p>
      Aplicam-se a legislação brasileira, em especial a Lei nº 13.709/2018 (LGPD) e o Marco Civil da Internet
      (Lei nº 12.965/2014), e, de modo complementar, a{' '}
      <a href={LGPD_CONFIG.politicaUfdparUrl} target="_blank" rel="noreferrer" className="text-cyan-600 underline">
        Política de Proteção de Dados Pessoais da UFDPar
      </a>.
    </p>

    <H2>9. Contato</H2>
    <p>{LGPD_CONFIG.encarregadoNome} — {LGPD_CONFIG.encarregadoEmail}</p>
  </LegalLayout>
);

export default Termos;
