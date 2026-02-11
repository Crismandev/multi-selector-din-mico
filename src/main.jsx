import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Architecture: Guest (React) injected into Host (WordPress)
// We look for a specific div with ID 'react-product-selector-root'
const rootElement = document.getElementById('react-product-selector-root')

if (rootElement) {
    // Extract configuration from data attributes
    const productId = rootElement.dataset.productId

    // Check for injected image (Data Attribute OR URL Param)
    const urlParams = new URLSearchParams(window.location.search);
    const initialImage = rootElement.dataset.initialImage || urlParams.get('template') || null;

    // Mount the app
    ReactDOM.createRoot(rootElement).render(
        <React.StrictMode>
            <App productId={productId} initialImage={initialImage} />
        </React.StrictMode>,
    )

    console.log(`[Product Selector] Mounted for product: ${productId} | Template: ${initialImage ? 'Yes' : 'No'}`)
} else {
    // If the mount point is missing, we fail silently or warn only in dev
    if (import.meta.env.DEV) {
        console.warn('[Product Selector] Root element #react-product-selector-root not found')
    }
}
