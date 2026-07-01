import Hero from "./Hero.jsx"
import JourneySection from "./JourneySection.jsx"
import FocusSection from "./FocusSection.jsx"
import QuickNavigation from "../Navigation/QuickNavigation.jsx"
import MissionSection from "../Mission/MissionSection.jsx"
import MissionControlSection from "../MissionControl/MissionControlSection.jsx"
import Footer from "../Footer.jsx"

export default function HomePage() {
  return (
    <div>
      <QuickNavigation />
      <Hero />
      <JourneySection />
      <MissionSection />
      <FocusSection />
      <MissionControlSection />
      <Footer />
    </div>
  )
}
