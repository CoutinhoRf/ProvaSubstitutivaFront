import { createRoot } from 'react-dom/client'
import { Auth0Provider } from '@auth0/auth0-react'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <Auth0Provider
    domain={import.meta.env.VITE_AUTH0_DOMAIN || 'dev-bpbgrel3zl2chj7s.us.auth0.com'} 
    clientId={import.meta.env.VITE_AUTH0_CLIENT_ID || 'lWFWbWJEMrJjJ6CXI4SWQGhYb1iYT7Wa'}
    authorizationParams={{
      audience: import.meta.env.VITE_AUTH0_AUDIENCE || 'https://dev-bpbgrel3zl2chj7s.us.auth0.com/api/v2/',
      scope: 'openid profile email',
      redirect_uri: window.location.origin,
    }}
  >
    <App />
  </Auth0Provider>,
)
