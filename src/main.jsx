import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { VehicleOwnersProvider } from './context/VehicleOwnersContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <VehicleOwnersProvider>
      <App />
    </VehicleOwnersProvider>
  </StrictMode>,
)
