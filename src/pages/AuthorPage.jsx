import { Helmet } from "react-helmet-async";
import styles from "./AuthorPage.module.css";

function AuthorPage() {
  return (
    <div className={styles.authorPage}>
      <Helmet>
        <title>Про автора | MovieRate</title>
        <meta
          name="description"
          content="Познайомтеся з розробником MovieRate - сучасного веб-додатку для любителів кіно."
        />
      </Helmet>

      <div className={styles.container}>
        {/* Hero Section */}
        <section className={styles.hero}>
          <div className={styles.avatarContainer}>
            <img
              src="/api/placeholder/200/200"
              alt="Фото розробника"
              className={styles.avatar}
            />
            <div className={styles.statusBadge}>
              <span className={styles.statusDot}></span>
              Активний розробник
            </div>
          </div>

          <div className={styles.intro}>
            <h1 className={styles.name}>Ростислав Мушинський</h1>
            <p className={styles.title}>Full-Stack React Developer</p>
            <p className={styles.bio}>
              Студент другого курсу, захоплений веб-розробкою та створенням
              сучасних користувацьких інтерфейсів. Спеціалізуюся на React,
              Node.js та сучасних веб-технологіях.
            </p>
          </div>
        </section>

        {/* About Project Section */}
        <section className={styles.projectSection}>
          <h2 className={styles.sectionTitle}>Про проект MovieRate</h2>
          <div className={styles.projectInfo}>
            <div className={styles.projectCard}>
              <div className={styles.cardIcon}>🎬</div>
              <h3>Концепція</h3>
              <p>
                MovieRate - це сучасний веб-додаток для любителів кіно,
                створений як самостійна робота з використанням React та сучасних
                веб-технологій.
              </p>
            </div>

            <div className={styles.projectCard}>
              <div className={styles.cardIcon}>⚛️</div>
              <h3>Технології</h3>
              <p>
                React Router, Context API, CSS Modules, TMDb API інтеграція,
                Responsive Design, Glassmorphism UI.
              </p>
            </div>

            <div className={styles.projectCard}>
              <div className={styles.cardIcon}>✨</div>
              <h3>Особливості</h3>
              <p>
                Автентифікація користувачів, управління улюбленими фільмами,
                пошук та фільтрація, адаптивний дизайн.
              </p>
            </div>
          </div>
        </section>

        {/* Skills Section */}
        <section className={styles.skillsSection}>
          <h2 className={styles.sectionTitle}>Навички та технології</h2>
          <div className={styles.skillsGrid}>
            <div className={styles.skillCategory}>
              <h3>Frontend</h3>
              <div className={styles.skillTags}>
                <span className={styles.skillTag}>React</span>
                <span className={styles.skillTag}>JavaScript</span>
                <span className={styles.skillTag}>CSS3</span>
                <span className={styles.skillTag}>HTML5</span>
                <span className={styles.skillTag}>React Router</span>
              </div>
            </div>

            <div className={styles.skillCategory}>
              <h3>Дизайн</h3>
              <div className={styles.skillTags}>
                <span className={styles.skillTag}>UI/UX Design</span>
                <span className={styles.skillTag}>Responsive Design</span>
                <span className={styles.skillTag}>CSS Animations</span>
                <span className={styles.skillTag}>Glassmorphism</span>
              </div>
            </div>

            <div className={styles.skillCategory}>
              <h3>Інструменти</h3>
              <div className={styles.skillTags}>
                <span className={styles.skillTag}>Vite</span>
                <span className={styles.skillTag}>Git</span>
                <span className={styles.skillTag}>VS Code</span>
                <span className={styles.skillTag}>Figma</span>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section className={styles.contactSection}>
          <h2 className={styles.sectionTitle}>Контакти</h2>
          <div className={styles.contactInfo}>
            <a
              href="mailto:rostislav.mushynskyi@example.com"
              className={styles.contactLink}
            >
              📧 rostislav.mushynskyi@example.com
            </a>
            <a
              href="https://github.com/rostyslavMushynskyi"
              className={styles.contactLink}
            >
              💻 GitHub
            </a>
            <a
              href="https://linkedin.com/in/rostislav-mushynskyi"
              className={styles.contactLink}
            >
              💼 LinkedIn
            </a>
          </div>
        </section>

        {/* Footer */}
        <footer className={styles.authorFooter}>
          <p>
            © 2024 Ростислав Мушинський. Створено з ❤️ для курсу веб-розробки.
          </p>
          <p className={styles.timestamp}>
            Останнє оновлення: {new Date().toLocaleDateString("uk-UA")}
          </p>
        </footer>
      </div>
    </div>
  );
}

export default AuthorPage;
