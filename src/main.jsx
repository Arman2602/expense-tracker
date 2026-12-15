import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { TransactionProvider } from './context/TransactionContext.jsx'
import { SearchProvider } from './context/SearchContext.jsx'
import { BudgetProvider } from './context/BudgetContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
  <AuthProvider>
    <SearchProvider>
      <TransactionProvider>
        <BudgetProvider>
          <App />
        </BudgetProvider>
      </TransactionProvider>
    </SearchProvider>
    </AuthProvider>
  </BrowserRouter>,
)
