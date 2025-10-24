import './globals.css';

export const metadata = { title: 'Techies Lead Validator • ChatGPT API', description: 'Validate leads with OpenAI via secure backend.' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
