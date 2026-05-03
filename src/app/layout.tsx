import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'WorkSpace — SaaS Dashboard',
  description: 'Your team productivity hub',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#18181b',
                color: '#fafafa',
                border: '1px solid #27272a',
                fontSize: '14px',
                fontFamily: 'DM Sans, sans-serif',
              },
              success: { iconTheme: { primary: '#22c55e', secondary: '#18181b' } },
              error:   { iconTheme: { primary: '#ef4444', secondary: '#18181b' } },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
