import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: '700',
  variable: '--font-mono',
  display: 'swap',
});

export const metadata = {
  title: 'Em construção — TabNews',
  description:
    'Estamos neste exato momento reconstruindo o TabNews, um lugar da internet para quem trabalha com tecnologia e precisa consumir conteúdos com valor concreto.',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
