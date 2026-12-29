import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AiChatbot from "@/components/AiChatbot";

export const metadata = {
  title: "EcoCollect — Smart Waste Collection & Recycling",
  description: "Smart waste collection, sorting, and recycling platform for households and businesses.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <AiChatbot />
        </AuthProvider>
      </body>
    </html>
  );
}
