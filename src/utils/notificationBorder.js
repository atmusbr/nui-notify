/** Usa borda nativa para cores; reserva a máscara apenas para gradientes. */
export default function notificationBorder(border) {
  const solid = typeof border === "string"
    && !/gradient\s*\(/i.test(border)
    && CSS.supports("color", border);
  return {
    "--border-color": solid ? border : "transparent",
    "--border-image": solid ? "none" : border,
  };
}
