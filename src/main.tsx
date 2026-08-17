import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";

// Tailwind (utility-first styles used across the app)
import "./index.css";

// Bootstrap is installed and available if/when you need its components
// or grid system. Uncomment the line below to enable it globally.
// import "bootstrap/dist/css/bootstrap.min.css";

import { AppProvider } from "./context/AppContext";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppProvider>
        <App />
      </AppProvider>
    </BrowserRouter>
  </React.StrictMode>
);
