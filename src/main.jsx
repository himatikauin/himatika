import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import './design.token.css'
import './refinement.css'
import './public-editorial.css'
import './public-layout-fixes.css'
import './department-layout.css'
import './event-summary.css'
import './card-thumbnail-overlay.css'
import App from './App.jsx'
import './revisions.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter><App /></BrowserRouter>
  </StrictMode>,
)
