import { StrictMode } from 'react'
//React StrictMode is a special tool in React that helps developers find mistakes in their code while developing the application.  
import { createRoot } from 'react-dom/client'
// This imports the function that connects React to the webpage.

import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)


