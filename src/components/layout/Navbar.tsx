import { useState } from "react";
import { Moon, Sun, Plus, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";

export const Navbar = () => {
  const [isDark, setIsDark] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle("dark");
  };

  const navItems = [
    { href: "/", label: "🏠 Dashboard", emoji: "🏠" },
    { href: "/trips", label: "🗺️ My Trips", emoji: "🗺️" },
    { href: "/profile", label: "⚙️ Settings", emoji: "⚙️" },
  ];

  return (
    <nav className="sticky top-0 z-50 glass-card border-b border-border/50 px-4 py-3">
      <div className="container mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2 group">
          <span className="text-2xl group-hover:scale-110 transition-transform duration-300">✈️</span>
          <span className="text-xl font-bold bg-gradient-to-r from-primary to-teal bg-clip-text text-transparent">
            TripMate
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-6">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center space-x-2 px-3 py-2 rounded-full transition-all duration-300 hover:bg-secondary/50 ${
                location.pathname === item.href
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="text-sm">{item.emoji}</span>
              <span>{item.label.split(" ").slice(1).join(" ")}</span>
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-3">
          <Link to="/add-trip">
            <Button className="btn-travel hidden sm:flex items-center space-x-2">
              <Plus size={16} />
              <span>Add Trip</span>
            </Button>
          </Link>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="rounded-full hover:bg-secondary/50"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </Button>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden rounded-full"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="md:hidden mt-4 pb-4 border-t border-border/30">
          <div className="flex flex-col space-y-2 pt-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  location.pathname === item.href
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/30"
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="text-lg">{item.emoji}</span>
                <span>{item.label.split(" ").slice(1).join(" ")}</span>
              </Link>
            ))}
            <Link to="/add-trip" className="px-4 py-2">
              <Button className="btn-travel w-full">
                <Plus size={16} className="mr-2" />
                Add New Trip
              </Button>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};