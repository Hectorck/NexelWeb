import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Carrito" },
  robots: { index: false, follow: false },
};

export default function DemoCarritoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
