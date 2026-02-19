import './globals.css';
import { AppProvider } from '@/lib/store';
import NextAuthProvider from '@/components/NextAuthProvider';

export const metadata = {
  title: 'InterviewAI - AI-Powered Interview Practice Platform',
  description: 'Master your next interview with AI-powered practice sessions, real-time feedback, and personalized coaching.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <NextAuthProvider>
          <AppProvider>
            <div className="page-wrapper">{children}</div>
          </AppProvider>
        </NextAuthProvider>
      </body>
    </html>
  );
}

