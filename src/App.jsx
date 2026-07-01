import { Routes, Route } from "react-router-dom"
import HomePage from "./components/Home/HomePage.jsx"
import LayoutPage from "./components/Layout/LayoutPage.jsx"
import Auth from "./pages/Auth.jsx"
import Dashboard from "./pages/Dashboard.jsx"
import Agenda from "./pages/Agenda.jsx"
import Pomodoro from "./pages/Pomodoro.jsx"
import Tasks from "./pages/Tasks.jsx"
import Privacy from "./pages/Privacy.jsx"
import Terms from "./pages/Terms.jsx"
import UniverseBackground from "./components/Universe/UniverseBackground.jsx"
import AudioToggle from "./components/AudioToggle.jsx"

function App() {
  return (
    <>
      <UniverseBackground />
      <AudioToggle />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/privacidade" element={<Privacy />} />
        <Route path="/termos" element={<Terms />} />
        <Route element={<LayoutPage />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/agenda" element={<Agenda />} />
          <Route path="/pomodoro" element={<Pomodoro />} />
          <Route path="/tasks" element={<Tasks />} />
        </Route>
      </Routes>
    </>
  )
}

export default App
