import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
// cache-busted import to ensure updated styles load in the browser
import './styles.css?v=2'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
