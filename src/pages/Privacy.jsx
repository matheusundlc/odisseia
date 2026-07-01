import { Link } from "react-router-dom"
import styles from "./Legal.module.css"

export default function Privacy() {
  return (
    <div className={styles.page}>
      <Link to="/" className={styles.back}>← Início</Link>

      <div className={styles.container}>
        <header>
          <p className={styles.eyebrow}>Odisseia</p>
          <h1 className={styles.title}>Política de Privacidade</h1>
          <p className={styles.updated}>Última atualização: julho de 2026</p>
        </header>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>O que coletamos</p>
          <p className={styles.text}>
            Ao criar uma conta, coletamos apenas seu e-mail e a senha (armazenada de forma
            criptografada, nunca em texto puro). Também armazenamos os dados que você mesmo
            cria dentro do app — tarefas, matérias da agenda e o histórico de sessões de foco —
            associados à sua conta.
          </p>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Onde ficam armazenados</p>
          <p className={styles.text}>
            Seus dados ficam em um banco de dados gerenciado pela Supabase, com acesso
            restrito por regras de segurança (Row Level Security) que garantem que apenas
            você consegue ler ou alterar as suas próprias informações — nem mesmo entre
            usuários diferentes do mesmo app é possível ver os dados uns dos outros.
          </p>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Com quem compartilhamos</p>
          <p className={styles.text}>
            Não vendemos, alugamos ou compartilhamos seus dados com terceiros para fins de
            publicidade. Os únicos serviços envolvidos são os necessários para o
            funcionamento do app (autenticação e banco de dados via Supabase).
          </p>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Seus direitos</p>
          <p className={styles.text}>
            Você pode solicitar a exclusão da sua conta e de todos os dados associados a
            qualquer momento, entrando em contato através do e-mail informado no rodapé do
            app.
          </p>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Alterações</p>
          <p className={styles.text}>
            Esta política pode ser atualizada conforme o app evolui. Mudanças relevantes
            serão comunicadas dentro do próprio app.
          </p>
        </div>
      </div>
    </div>
  )
}
