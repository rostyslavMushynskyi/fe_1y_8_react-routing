import { useAuth } from "../contexts/AuthContext";
import styles from "./Navbar.module.css";
import NavbarLink from "./NavbarLink";

function Navbar() {
  const { isAuthenticated, user, loading } = useAuth();

  return (
    <nav className={styles.navbar}>
      <div className={styles.leftSection}>
        <NavbarLink to="/">Головна</NavbarLink>
        <NavbarLink to="/movies">Фільми</NavbarLink>
        {isAuthenticated && <NavbarLink to="/favorites">Улюблені</NavbarLink>}
      </div>

      <div className={styles.rightSection}>
        {loading ? (
          <div className={styles.loading}>...</div>
        ) : isAuthenticated ? (
          <>
            <span className={styles.welcome}>
              Привіт,{" "}
              <span className={styles.username}>
                {user?.username || user?.name || "User"}
              </span>
              !
            </span>

            <NavbarLink to="/profile">Профіль</NavbarLink>
          </>
        ) : (
          <NavbarLink to="/login">Вхід</NavbarLink>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
