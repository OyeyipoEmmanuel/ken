import Link from "next/link";
import { ConnectButton } from "@/components/wallet/ConnectButton";

const navItems = [
  ["How it works", "/#how-it-works"],
  ["Create", "/create"],
  ["Dashboard", "/dashboard"],
  ["Pool", "/pool"],
  ["Commitment", "/commitment/1"],
  ["Witness", "/witness/1"],
];

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-bone/15 bg-void/92 backdrop-blur">
      <div className="mx-auto flex min-h-20 w-full max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link href="/" className="shrink-0 font-display text-3xl font-bold text-bone">
          Ken
        </Link>
        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-4 text-sm font-semibold lg:flex">
          {navItems.map(([label, href]) => (
            <Link key={href} href={href} className="whitespace-nowrap text-bone/65 hover:text-acid">
              {label}
            </Link>
          ))}
        </nav>
        <ConnectButton />
      </div>
      <nav className="mx-auto flex w-full max-w-6xl gap-4 overflow-x-auto px-5 pb-3 text-sm font-semibold sm:px-8 lg:hidden">
        {navItems.map(([label, href]) => (
          <Link key={href} href={href} className="shrink-0 whitespace-nowrap text-bone/65 hover:text-acid">
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
