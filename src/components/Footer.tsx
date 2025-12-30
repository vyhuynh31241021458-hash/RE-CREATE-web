import { Instagram, Facebook } from "lucide-react";
const Footer = () => {
  const links = ["Giới thiệu", "Hợp tác RE:CREATE", "Hỗ trợ khách hàng", "Gửi phản ánh", "Câu hỏi thường gặp", "Tìm kiếm cửa hàng"];
  return <footer className="bg-secondary/50 border-t border-border mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-foreground/70 hover:text-primary transition-colors" aria-label="Instagram">
              <Instagram className="w-6 h-6" />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-foreground/70 hover:text-primary transition-colors" aria-label="Facebook">
              <Facebook className="w-6 h-6" />
            </a>
            <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="text-foreground/70 hover:text-primary transition-colors" aria-label="TikTok">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
              </svg>
            </a>
          </div>

          <div className="flex flex-wrap justify-center gap-4 text-sm text-foreground/70">
            {links.map((link, index) => <span key={link}>
                <a href="#" className="hover:text-primary transition-colors">
                  {link}
                </a>
                {index < links.length - 1 && <span className="mx-2 text-border">·</span>}
              </span>)}
          </div>
        </div>

        <div className="text-center mt-6 text-sm text-muted-foreground">© 2025 RE:CREATE. Thời trang tuần hoàn bền vững.</div>
      </div>
    </footer>;
};
export default Footer;