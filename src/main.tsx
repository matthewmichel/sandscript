import React from 'react'
import ReactDOM from 'react-dom/client'
import { YouVersionProvider } from '@youversion/platform-react-ui'
import App from './App.tsx'
import './index.css'

const appKey = import.meta.env.VITE_YOUVERSION_APP_KEY as string

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <YouVersionProvider appKey={appKey} theme="system">
      <App />
    </YouVersionProvider>
  </React.StrictMode>,
)
