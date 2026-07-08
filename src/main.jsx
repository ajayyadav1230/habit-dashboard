import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)

// Enable Service Worker only in production (avoid caching localhost development links)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const isLocalhost = Boolean(
      window.location.hostname === "localhost" ||
      window.location.hostname === "[::1]" ||
      window.location.hostname.match(/^127(?:\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}$/)
    );

    if (isLocalhost) {
      // Unregister any active service workers in development to clear caching issues
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const reg of registrations) {
          reg.unregister();
        }
      });
      console.log("Service Worker bypassed in development (localhost). Caching disabled.");
    } else {
      navigator.serviceWorker.register("/sw.js")
        .then(reg => {
          console.log("Service Worker registered successfully:", reg.scope);
          // Request notifications permission on load
          if ("Notification" in window && Notification.permission === "default") {
            Notification.requestPermission();
          }

          // Auto-reload the page when a new service worker version is activated
          reg.addEventListener("updatefound", () => {
            const newWorker = reg.installing;
            if (newWorker) {
              newWorker.addEventListener("statechange", () => {
                if (newWorker.state === "activated") {
                  console.log("New version activated, reloading...");
                  window.location.reload();
                }
              });
            }
          });
        })
        .catch(err => console.error("Service Worker registration failed:", err));
    }
  });
}
