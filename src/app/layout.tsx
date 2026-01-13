import type { Metadata } from "next";
import "./globals.css";
import { CarritoProvider } from "@/context/CarritoContext";
import Navbar from "@/components/Navbar";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "Toyota Parts Pro - Repuestos Originales Toyota",
  description: "Encuentra los mejores repuestos originales y compatibles para tu Toyota. Envío rápido, garantía incluida y precios competitivos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">
        <CarritoProvider>
          <Navbar />
          {children}
          <Toaster />
        </CarritoProvider>
      </body>
    </html>
  );
}