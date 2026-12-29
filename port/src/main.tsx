import { createRoot } from "react-dom/client"
import { StrictMode } from "react"
import { App } from "@/app"
import "./main.css"

createRoot(document.getElementById("port")!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
