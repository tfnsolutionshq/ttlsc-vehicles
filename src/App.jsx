import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import LandingPage from './Pages/LandingPage'
import Login from './Pages/login'
import TwoFactor from './Components/Authentication/2fa'
import DashboardPage from './Pages/DashboardPage'
import VehicleOwnersPage from './Pages/VehicleOwnersPage'
import VehicleOwnerDetailsPage from './Pages/VehicleOwnerDetailsPage'
import RegisterVehicleOwnerPage from './Pages/RegisterVehicleOwnerPage'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/signin" element={<Login />} />
        <Route path="/2fa" element={<TwoFactor />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/vehicle-owners" element={<VehicleOwnersPage />} />
        <Route path="/vehicle-owners/register" element={<RegisterVehicleOwnerPage />} />
        <Route path="/vehicle-owners/:id" element={<VehicleOwnerDetailsPage />} />
      </Routes>
    </Router>
  )
}

export default App
