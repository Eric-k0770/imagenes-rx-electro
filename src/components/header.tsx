
"use client";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import Image from "next/image";

const navLinks = [
    { href: "/mri-analysis", label: "Análisis de RMN Y TAC", disabled: true },
    { href: "/advanced-analysis", label: "Análisis de Imágenes Radiológicas" },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="bg-card border-b sticky top-0 z-50">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-end gap-2">
          <span className="text-xl font-bold text-primary font-headline">MedVisión</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-2">
          {navLinks.map((link) => (
            <Button 
              asChild={!link.disabled} 
              variant="ghost" 
              key={link.href} 
              className={cn(pathname === link.href && "bg-secondary", link.disabled && "opacity-50 cursor-not-allowed")}
              disabled={link.disabled}
            >
              {link.disabled ? (
                <span>{link.label}</span>
              ) : (
                <Link href={link.href}>{link.label}</Link>
              )}
            </Button>
          ))}
        </nav>

        {/* Mobile Navigation */}
        <div className="md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Abrir menú</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {/* Add home link for mobile convenience */}
              <DropdownMenuItem asChild>
                  <Link href="/">Inicio</Link>
              </DropdownMenuItem>
              {navLinks.map((link) => (
                <DropdownMenuItem key={link.href} asChild={!link.disabled} disabled={link.disabled} className={cn(link.disabled && "opacity-50 focus:bg-transparent")}>
                  {link.disabled ? (
                    <span>{link.label}</span>
                  ) : (
                    <Link href={link.href}>{link.label}</Link>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
