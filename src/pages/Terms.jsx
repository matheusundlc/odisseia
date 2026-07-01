import { Link } from "react-router-dom"
import styles from "./Legal.module.css"

export default function Terms() {
  return (
    <div className={styles.page}>
      <Link to="/" className={styles.back}>← Início</Link>

      <div className={styles.container}>
        <header>
          <p className={styles.eyebrow}>Odisseia</p>
          <h1 className={styles.title}>Termos de Uso</h1>
          <p className={styles.updated}>Última atualização: julho de 2026</p>
        </header>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Sobre o serviço</p>
          <p className={styles.text}>
            Odisseia é uma ferramenta pessoal de organização de estudos — agenda semanal,
            missões diárias e sessões de foco cronometradas. É um projeto independente,
            oferecido gratuitamente, sem garantias formais de disponibilidade contínua.
          </p>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Sua conta</p>
          <p className={styles.text}>
            Você é responsável por manter sua senha em sigilo e por qualquer atividade
            realizada através da sua conta. Use um e-mail e senha que só você conheça.
          </p>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Uso aceitável</p>
          <p className={styles.text}>
            Não é permitido usar o app para fins ilegais, tentar acessar dados de outros
            usuários, ou sobrecarregar deliberadamente a infraestrutura do serviço.
          </p>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Disponibilidade</p>
          <p className={styles.text}>
            Por rodar em infraestrutura gratuita, o serviço pode ficar temporariamente
            indisponível (por exemplo, após longos períodos sem uso). Fazemos o possível
            para manter tudo funcionando, mas não há garantia contratual de uptime.
          </p>
        </div>

        <div className={styles.section}>
          <p className={styles.sectionTitle}>Alterações</p>
          <p className={styles.text}>
            Estes termos podem ser atualizados conforme o app evolui. O uso continuado do
            app após uma atualização representa a aceitação dos novos termos.
          </p>
        </div>
      </div>
    </div>
  )
}
