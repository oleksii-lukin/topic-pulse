import Link from "next/link";
import { UserButton } from "@clerk/nextjs";

export function Navbar() {
  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-8 py-4 border-b bg-background/80 backdrop-blur-md">
      <div className="flex items-center gap-8">
        <Link href="/" className="text-xl font-bold tracking-tight">
          Topic-Pulse
        </Link>
        <div className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link href="/dashboard" className="hover:text-primary transition-colors">
            Dashboard
          </Link>
          <Link href="/timetable" className="hover:text-primary transition-colors">
            Timetable
          </Link>
          <Link href="/profile" className="hover:text-primary transition-colors">
            Profile
          </Link>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <UserButton />
      </div>
    </nav>
  );
}
