export const metadata = {
  title: "Sorteo IG | Instagram Raffle Tool",
  description: "Herramienta de sorteos para Instagram. Detecta duplicados, pondera comentarios y elige ganadores al azar.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body style={{ margin: 0, background: "#000" }}>{children}</body>
    </html>
  );
}
