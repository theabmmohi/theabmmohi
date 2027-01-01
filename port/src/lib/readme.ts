export const readme = fetch("https://raw.githubusercontent.com/theabmmohi/theabmmohi/main/readme.md")
  .then(res => (res.ok ? res.text() : ""))
  .catch(() => "")
