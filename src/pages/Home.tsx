import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Leaf, Recycle, Sparkles } from "lucide-react";

const Home = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1 pt-32 pb-16">
        {/* Hero Section */}
        <section className="container mx-auto px-4 mb-16">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center gap-3 mb-6">
              <Leaf className="w-12 h-12 text-primary" />
              <h1 className="text-5xl md:text-6xl font-bold text-foreground">
                RE:CREATE
              </h1>
            </div>
            <h2 className="text-3xl md:text-4xl font-semibold text-foreground mb-6">
              About RE:CREATE
            </h2>
            <p className="text-lg md:text-xl text-foreground/80 leading-relaxed mb-8 max-w-2xl mx-auto">
              RE:CREATE là nền tảng thời trang tuần hoàn giúp bạn tái sinh chất liệu cũ
              thành sản phẩm cá nhân hóa. You design – we reimagine.
            </p>
          </div>
        </section>

        {/* Features Section */}
        <section className="container mx-auto px-4 mb-16">
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="eco-card text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-4">
                <Recycle className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Tuần hoàn bền vững</h3>
              <p className="text-muted-foreground">
                Tái sử dụng nguyên liệu cũ, giảm thiểu lãng phí
              </p>
            </div>

            <div className="eco-card text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-4">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Cá nhân hóa độc đáo</h3>
              <p className="text-muted-foreground">
                Thiết kế theo phong cách riêng của bạn
              </p>
            </div>

            <div className="eco-card text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-4">
                <Leaf className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Thân thiện môi trường</h3>
              <p className="text-muted-foreground">
                Góp phần bảo vệ hành tinh xanh
              </p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto eco-card text-center bg-gradient-to-br from-primary/10 to-accent/10">
            <h3 className="text-2xl md:text-3xl font-semibold mb-4">
              Thiết kế túi thân thiện môi trường của bạn ngay hôm nay!
            </h3>
            <p className="text-muted-foreground mb-6 text-lg">
              Biến những món đồ cũ thành sản phẩm độc đáo với phong cách riêng
            </p>
            <Link to="/materials">
              <Button className="eco-button bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8 py-6">
                THỬ NGAY
              </Button>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Home;
