import { AuthProvider } from '@/contexts/AuthContext';
import './globals.css';

export const metadata = {
    title: 'Servio - Virtual Services Marketplace',
    description: 'Connect with expert professionals for virtual services',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className="bg-gray-950 text-gray-100">
                <AuthProvider>{children}</AuthProvider>
            </body>
        </html>
    );
}
