import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import ChickenRunGame from './games/ChickenRun/ChickenRunGame'
import { Gamepad2 } from 'lucide-react'

function App() {
  return (
    <div className="bg-dark text-white min-h-screen">
      <nav className="border-b border-white/10 px-6 py-4 flex items-center justify-between sticky top-0 bg-dark/80 backdrop-blur-md z-10">
        <a href="/" className="flex items-center gap-3">
          <div className="bg-accent p-2 rounded-lg">
            <Gamepad2 className="text-white w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Nexus Arcade</h1>
        </a>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/play/chicken-run" element={<ChickenRunGame />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
