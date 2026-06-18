import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { ActivityProvider } from './context/ActivityContext.jsx'
import './index.css'
import App from './routes/App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <ActivityProvider>
          <App />
        </ActivityProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
