import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import DropOffStations from "@/components/DropOffStations";
import { UserPlus, Package, CheckCircle, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { databaseService } from "@/services/mockDatabase";

const Register = () => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [orderCode, setOrderCode] = useState("");
  const [hasFreeShipping, setHasFreeShipping] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const freeShippingDistricts = ["quận 8", "quận 10", "tân bình", "tân phú"];

  // Generate unique order code with random 8 digits
  useEffect(() => {
    const randomDigits = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
    const code = `RC${randomDigits}`;
    setOrderCode(code);
  }, []);

  // Check free shipping based on address
  useEffect(() => {
    const addressLower = address.toLowerCase();
    const isFree = freeShippingDistricts.some(district => addressLower.includes(district));
    setHasFreeShipping(isFree);
  }, [address]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!name.trim()) {
      toast({
        title: "Vui lòng nhập họ và tên",
        variant: "destructive",
      });
      return;
    }
    
    if (!phone.trim()) {
      toast({
        title: "Vui lòng nhập số điện thoại",
        variant: "destructive",
      });
      return;
    }
    
    if (!address.trim()) {
      toast({
        title: "Vui lòng nhập địa chỉ giao hàng",
        variant: "destructive",
      });
      return;
    }
    
    // Save user profile with order to mock database
    databaseService.saveUserProfile({ name, phone, address, orderCode });
    
    // Set submitted state to show success screen
    setIsSubmitted(true);
    
    toast({
      title: "Đặt hàng thành công! 🌿",
      description: `Mã đơn hàng: ${orderCode}${hasFreeShipping ? " - Miễn phí vận chuyển!" : ""}`,
      duration: 3000,
    });
  };

  const handleBackHome = () => {
    navigate("/");
  };

  // Success View
  if (isSubmitted) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <main className="flex-1 pt-32 pb-16 flex items-center">
          <div className="container mx-auto px-4">
            <div className="max-w-md mx-auto text-center">
              {/* Success Icon */}
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-6 animate-bounce">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>

              {/* Success Message */}
              <h1 className="text-4xl font-bold text-foreground mb-4">
                Đặt hàng thành công!
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Cảm ơn bạn đã lựa chọn sản phẩm thời trang tuần hoàn của chúng tôi.
              </p>

              {/* Order Details Card */}
              <div className="eco-card space-y-6 mb-8">
                <div className="bg-primary/10 border-2 border-primary rounded-[20px] p-4">
                  <p className="text-xs text-muted-foreground mb-1">Mã đơn hàng</p>
                  <p className="font-bold text-2xl text-primary">{orderCode}</p>
                </div>

                <div className="space-y-4 text-left">
                  <div className="border-b pb-4">
                    <p className="text-sm text-muted-foreground mb-1">Họ và tên</p>
                    <p className="font-medium text-foreground">{name}</p>
                  </div>
                  
                  <div className="border-b pb-4">
                    <p className="text-sm text-muted-foreground mb-1">Số điện thoại</p>
                    <p className="font-medium text-foreground">{phone}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Địa chỉ giao hàng</p>
                    <p className="font-medium text-foreground">{address}</p>
                  </div>
                </div>

                {hasFreeShipping && (
                  <div className="bg-green-50 border-2 border-green-300 rounded-[20px] p-4">
                    <p className="text-sm font-medium text-green-700">
                      ✓ Miễn phí vận chuyển cho khu vực của bạn!
                    </p>
                  </div>
                )}
              </div>

              {/* Confirmation Message */}
              <p className="text-center text-green-700 font-medium mt-4">
                RE:CREATE sẽ liên hệ lại với bạn trong vòng 1 ngày làm việc để xác nhận đơn hàng và bản thiết kế.
              </p>

              {/* Drop-off Stations Component */}
              <DropOffStations />

              {/* Back to Home Button */}
              <Button
                onClick={handleBackHome}
                className="w-full eco-button bg-primary text-primary-foreground hover:bg-primary/90 text-lg py-6"
              >
                <Home className="w-5 h-5 mr-2" />
                Quay lại trang chủ
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Form View
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1 pt-32 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-4">
                <UserPlus className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-4xl font-bold text-foreground mb-2">Đăng Ký</h1>
              <p className="text-muted-foreground">Tham gia cộng đồng thời trang tuần hoàn</p>
            </div>

            <form onSubmit={handleSubmit} className="eco-card space-y-6">
              {/* Order Code Display */}
              <div className="bg-primary/10 border-2 border-primary rounded-[20px] p-4 flex items-center gap-3">
                <Package className="w-6 h-6 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Mã đơn hàng</p>
                  <p className="font-bold text-foreground">{orderCode}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name" className="text-foreground font-medium">
                  Họ và tên
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Nhập họ và tên của bạn"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="eco-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-foreground font-medium">
                  Số điện thoại
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Nhập số điện thoại của bạn"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="eco-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address" className="text-foreground font-medium">
                  Địa chỉ giao hàng
                </Label>
                <Input
                  id="address"
                  type="text"
                  placeholder="Nhập địa chỉ của bạn"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="eco-input"
                />
                {hasFreeShipping && (
                  <p className="text-sm text-primary font-medium">
                    ✓ Miễn phí vận chuyển cho khu vực của bạn!
                  </p>
                )}
              </div>

              {/* Free Shipping Districts */}
              <div className="bg-accent/20 rounded-[20px] p-4">
                <p className="text-sm font-medium text-foreground mb-2">
                  Khu vực miễn phí vận chuyển:
                </p>
                <p className="text-xs text-muted-foreground">
                  Quận 8, Quận 10, Tân Bình, Tân Phú
                </p>
              </div>

              {/* Drop-off Stations Component - Visible before order submission */}
              <div className="w-full">
                <DropOffStations />
              </div>

              <Button
                type="submit"
                className="w-full eco-button bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Đặt hàng
              </Button>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Register;
