// import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css'

export default function LandingPage() {
    // const { setIsGuest } = useApp();
    const navigate = useNavigate();


    return (
        <div className='landing_page'>
            <header>
                <h1>ProtoGuild</h1>

                {/* <button onClick={() => setIsGuest(true)}>Visitar o fórum</button> */}
                <button onClick={() => navigate('/c/general')}>Visitar o fórum</button>
            </header>

            {/* Seção adicionada: Apresentação direta e propósito */}
            <section className='intro'>
                <h2>Um pequeno espaço para quem gosta de criar de verdade</h2>
                <p>
                    O ProtoGuild é um fórum privado com teto de até 100 membros. A ideia é fugir do barulho das redes sociais tradicionais e manter um grupo fechado e próximo, focado em tirar ideias do papel e trocar feedback real.
                </p>
            </section>

            <section>
                <h2>Fórum privado de arte</h2>

                <span>Foco no desenvolvimento de projetos envolvendo:</span>

                <ul>
                    <li>Ilustração</li>
                    <li>Animação</li>
                    <li>Jogos</li>
                    <li>Programas</li>
                    <li>Escultura e modelagem</li>
                    <li>Música</li>
                    <li>Edição audiovisual</li>
                </ul>
            </section>

            <section>
                <h2>Como funciona</h2>

                <ul>
                    <li>Layout similar ao Discord pela familiaridade do público-alvo</li>
                    <li>Cada canal possui posts correspondentes ao tema</li>
                    <li>Cada post é um artigo próprio que pode conter comentários dentro dele</li>
                    <li>O conteúdo dos posts é totalmente público tanto para membros quanto para visitantes (servindo também como vitrine para seus projetos)</li>
                    <li>Membros (pagantes) podem criar e editar posts</li>
                </ul>
            </section>

            {/* Seção adaptada: Organização transparente do roadmap sem poluir a lista principal */}
            <section className='roadmap'>
                <h2>Status do Desenvolvimento</h2>
                <p>A plataforma está sendo construída de forma independente. Veja o que já está ativo e o que vem a seguir:</p>

                <h2>Em breve para membros:</h2>
                <ul>
                    <li>Exportação de posts como arquivos Markdown ou PDF</li>
                    <li>Chamadas de áudio integradas</li>
                    <li>Compartilhamento de tela via streaming</li>
                </ul>
            </section>

            <section>
                <h2>Preços</h2>

                <ul>
                    <li>Pagamento mensal: 31 dias corridos a partir do pagamento PIX via AbacatePay, vinculado ao e-mail de cadastro — R$x,yz</li>
                    <li>Pagamento anual: 366 dias corridos a partir do pagamento PIX via AbacatePay, vinculado ao e-mail de cadastro — R$xx,yz</li>
                </ul>
            </section>

            {/* Seção adicionada: FAQ direto e sem enrolação */}
            <section className='faq'>
                <h2>Perguntas frequentes</h2>

                <div>
                    <h3>Por que limitar em 100 membros?</h3>
                    <p>Para garantir que o fórum continue sendo um ambiente próximo onde todo mundo se conhece e colabora, em vez de virar mais um servidor lotado onde ninguém conversa.</p>
                </div>

                <div>
                    <h3>Visitantes pagam alguma coisa?</h3>
                    <p>Não. Visitantes podem ler todos os posts públicos livremente. A assinatura é apenas para quem quer criar posts, comentar e participar ativamente da comunidade.</p>
                </div>

                <div>
                    <h3>Como funciona o acesso após o pagamento?</h3>
                    <p>O pagamento é feito via PIX pela AbacatePay. O acesso é liberado e vinculado diretamente ao e-mail que você utilizar no cadastro.</p>
                </div>
            </section>
        </div>
    );
}