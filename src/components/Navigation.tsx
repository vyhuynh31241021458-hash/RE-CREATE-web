import { Link, useLocation, useNavigate } from "react-router-dom";
import { Leaf, Menu, User, Package, LogOut } from "lucide-react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { databaseService } from "@/services/mockDatabase";

const Navigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const navItems = [
    { path: "/", label: "Trang chủ" },
    { path: "/materials", label: "Thông tin nguyên liệu" },
    { path: "/customization", label: "Cá nhân hóa thiết kế" },
    { path: "/register", label: "Thông tin nhận hàng" },
  ];

  const handleLogout = () => {
    databaseService.clearUserProfile();
    navigate("/register");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card eco-shadow">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-2 text-primary hover:opacity-80 transition-opacity">
            <Leaf className="w-8 h-8" />
            <span className="font-bold text-xl">RE:CREATE</span>
          </Link>
          
          <ul className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`font-medium transition-colors hover:text-primary ${
                    location.pathname === item.path
                      ? "text-primary"
                      : "text-foreground/70"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Hamburger Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="hover:bg-primary/10">
                <Menu className="w-6 h-6 text-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-card border-2 border-border z-50">
              <DropdownMenuItem onClick={() => navigate("/register")} className="cursor-pointer">
                <User className="w-4 h-4 mr-2" />
                Thông tin cá nhân
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive">
                <LogOut className="w-4 h-4 mr-2" />
                Thoát
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
