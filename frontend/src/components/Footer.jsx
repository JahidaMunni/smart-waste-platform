import Link from "next/link";
import { Recycle, Mail, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 md:grid-cols-4 sm:px-6">
        <div>
          <Link href="/" className="flex items-center gap-2 text-white font-bold text-xl">
            <Recycle className="h-6 w-6 text-emerald-400" />
            <span>EcoCollect</span>
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Smart waste collection and recycling platform helping households and businesses keep communities clean and sustainable.
          </p>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/" className="hover:text-emerald-400">Home</Link></li>
            <li><Link href="/about" className="hover:text-emerald-400">About Us</Link></li>
            <li><Link href="/services" className="hover:text-emerald-400">Services</Link></li>
            <li><Link href="/waste-categories" className="hover:text-emerald-400">Waste Categories</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3">Waste Categories</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/waste-categories" className="hover:text-emerald-400">Plastic</Link></li>
            <li><Link href="/waste-categories" className="hover:text-emerald-400">Paper & Cardboard</Link></li>
            <li><Link href="/waste-categories" className="hover:text-emerald-400">Glass & Metal</Link></li>
            <li><Link href="/waste-categories" className="hover:text-emerald-400">Organic Waste</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3">Contact Us</h4>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-emerald-400" /> support@ecocollect.com</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-emerald-400" /> +880 1700-000000</li>
          </ul>
          <div className="mt-4 flex gap-3 text-xs text-slate-400">
            <a href="#" className="hover:text-white">Facebook</a>
            <a href="#" className="hover:text-white">X</a>
            <a href="#" className="hover:text-white">LinkedIn</a>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-400">
        © 2026  EcoCollect. All rights reserved. |{" "}
        <Link href="/privacy" className="hover:text-white">Privacy Policy</Link> ·{" "}
        <Link href="/terms" className="hover:text-white">Terms & Conditions</Link>
      </div>
    </footer>
  );
}
