/** Executa um callback NUI no resource atual; Theme continua vindo do VRP. */
export default async function fetchNui(method, data = {}) {
  try {
    const parent =
      typeof GetParentResourceName === "function"
        ? GetParentResourceName()
        : "nui-fallback";
    const resource = method === "Theme" ? "vrp" : parent;
    const response = await fetch(`https://${resource}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify(data),
    });
    const result = await response.json();
    return result || false;
  } catch {
    return false;
  }
}
