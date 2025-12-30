import { toast } from "@/hooks/use-toast";

export const materialService = {
  contactUser: (phone: string) => {
    // Simulate API call to notify company representative
    console.log(`📞 Contacting user at ${phone} for consultation...`);
    
    toast({
      title: "Yêu cầu tư vấn đã được ghi nhận",
      description: "Doanh nghiệp sẽ liên hệ bạn sớm nhất.",
    });
    
    return { success: true, message: "Doanh nghiệp sẽ liên hệ bạn sớm nhất." };
  },
};
