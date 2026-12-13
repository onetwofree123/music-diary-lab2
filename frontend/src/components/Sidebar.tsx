import { NavLink } from 'react-router-dom'

function Sidebar({
  userName,
  onLogout,
}: {
  userName: string
  onLogout: () => void
}) {
  return (
    <aside className="sidebar">
      <header className="sidebar-header">
        <div className="logo">
          <span className="logo-mark" aria-hidden="true">♪</span>
          <span className="logo-text">Music Diary</span>
        </div>
      </header>

      <nav className="sidebar-nav" aria-label="Навигация по сайту">
        <NavLink className="nav-link" to="/" end>Главная</NavLink>
        <NavLink className="nav-link" to="/tracks/add">Пополнить каталог</NavLink>
        <NavLink className="nav-link" to="/collection">Моя коллекция</NavLink>
        <NavLink className="nav-link" to="/diary">Дневник</NavLink>
        <NavLink className="nav-link" to="/memories">Воспоминания</NavLink>
        <NavLink className="nav-link" to="/profile">Профиль</NavLink>
      </nav>
      <div className="sidebar-account">
        <span title={userName}>{userName}</span>
        <button className="sidebar-logout" type="button" onClick={onLogout}>
          Выйти
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
