import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "~/components/ui/button";

export const metadata: Metadata = {
  title: "CertainOS - AI-Powered Sales Intelligence Platform",
  description: "Transform your sales process with AI-powered insights, automation, and analytics",
};

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />
      
      {/* Header */}
      <header className="relative z-10 border-b border-white/20 bg-white/10 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-3">
              <div className="flex items-center justify-center rounded-xl backdrop-blur-sm shadow-sm">
                <Image src="/logo.svg" alt="CertainOS" width={48} height={48} />
              </div>
              <div className="flex items-center space-x-2">
                <Image
                  src="/logo_text.png"
                  alt="CertainOS"
                  width={120}
                  height={32}
                  className="hidden sm:block"
                />
              </div>
            </Link>
            
            <div className="flex items-center space-x-4">
              <Button variant="ghost" asChild>
                <Link href="/sign-in">Sign In</Link>
              </Button>
              <Button asChild>
                <Link href="/sign-up">Get Started</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10">
        {children}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/20 bg-white/10 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <Image src="/logo.svg" alt="CertainOS" width={32} height={32} />
                <span className="text-lg font-semibold text-slate-900">CertainOS</span>
              </div>
              <p className="text-sm text-slate-600 max-w-md">
                AI-powered sales intelligence platform that transforms your sales process with automation, insights, and analytics.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-slate-900 mb-3">Product</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><Link href="/zoom-integration" className="hover:text-slate-900 transition-colors">Zoom Integration</Link></li>
                <li><Link href="/features" className="hover:text-slate-900 transition-colors">Features</Link></li>
                <li><Link href="/pricing" className="hover:text-slate-900 transition-colors">Pricing</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-slate-900 mb-3">Support</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><Link href="/help" className="hover:text-slate-900 transition-colors">Help Center</Link></li>
                <li><Link href="/contact" className="hover:text-slate-900 transition-colors">Contact Us</Link></li>
                <li><Link href="/docs" className="hover:text-slate-900 transition-colors">Documentation</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-white/20 mt-8 pt-6">
            <p className="text-center text-sm text-slate-600">
              © 2025 CertainOS. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

