import { Outlet } from "react-router-dom"
import Sidebar from "./Sidebar.jsx"
import LanguageSwitcher from "./LanguageSwitcher.jsx"

export default function Layout() {
  return (
    <div className="app">
      <LanguageSwitcher />
      <Sidebar />
      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}
