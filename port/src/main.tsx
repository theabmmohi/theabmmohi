import { ThemeProvider as Hudai } from "next-themes"
import { createRoot } from "react-dom/client"
import { StrictMode } from "react"
import { App } from "@/app"
import "./main.css"

createRoot(document.getElementById("port")!).render(
  <StrictMode>
    <Hudai attribute="class" defaultTheme="system" enableSystem>
      <App />
    </Hudai>
  </StrictMode>
)
