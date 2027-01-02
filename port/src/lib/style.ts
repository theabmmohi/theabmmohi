import { useSyncExternalStore } from "react"

const listeners = new Set<() => void>()
let style: "shadcn" | "neubrutalism" = localStorage.getItem("style") === "neubrutalism" ? "neubrutalism" : "shadcn"
document.documentElement.dataset.style = style

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export const setStyle = (next: typeof style) => {
  style = next
  document.documentElement.dataset.style = next
  localStorage.setItem("style", next)
  listeners.forEach(listener => listener())
}

export const useStyle = () => useSyncExternalStore(subscribe, () => style)
