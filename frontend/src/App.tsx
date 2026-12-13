import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Inicio from './pages/Inicio'
import Mapa from './pages/Mapa'
import Partida from './pages/Partida'
import Ranking from './pages/Ranking'
import GestionRetos from './pages/GestionRetos'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/mapa" element={<Mapa />} />
        <Route path="/partida/:nivelId" element={<Partida />} />
        <Route path="/ranking" element={<Ranking />} />
        <Route path="/gestion" element={<GestionRetos />} />
      </Routes>
    </BrowserRouter>
  )
}