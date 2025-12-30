import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Check, AlertCircle, ArrowRight, Lightbulb } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useNavigate } from "react-router-dom";
import guideWrong from '../assets/guide-wrong.jpg';
import guideRight from '../assets/guide-right.jpg';

interface MaterialSlot {
  mainImage: string | null;
  fabricType: string;
  size: {
    length: string;
    width: string;
  };
  condition: string;
  defectImage: string | null;
}

export const Materials = () => {
  const { toast } = useToast();
  const navigate = useNavigate();

  // Fabric Type and Condition Options
  const FABRIC_TYPE_OPTIONS = ["Vải Jeans", "Vải Họa tiết"];
  const CONDITION_OPTIONS = ["Tốt", "Có vết bẩn", "Vết rách", "Liên hệ tư vấn", "Khác"];
  const BAD_CONDITIONS = ["Có vết bẩn", "Vết rách", "Khác"];

  // Initialize 3 empty material slots
  const [materials, setMaterials] = useState<MaterialSlot[]>([
    { mainImage: null, fabricType: "", size: { length: "", width: "" }, condition: "", defectImage: null },
    { mainImage: null, fabricType: "", size: { length: "", width: "" }, condition: "", defectImage: null },
    { mainImage: null, fabricType: "", size: { length: "", width: "" }, condition: "", defectImage: null },
  ]);

  // Consultation form states
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [isContactSent, setIsContactSent] = useState(false);

  // Instant consultation form states for each material slot
  const [consultationData, setConsultationData] = useState<{
    [key: number]: { name: string; phone: string; isSent: boolean };
  }>({});

  /**
   * Update a specific material slot field
   */
  const updateMaterial = (index: number, field: keyof MaterialSlot, value: any) => {
    setMaterials((prev) =>
      prev.map((material, i) =>
        i === index ? { ...material, [field]: value } : material
      )
    );
  };

  /**
   * Update size (length or width) for a specific slot
   */
  const updateSize = (index: number, sizeField: "length" | "width", value: string) => {
    setMaterials((prev) =>
      prev.map((material, i) =>
        i === index
          ? { ...material, size: { ...material.size, [sizeField]: value } }
          : material
      )
    );
  };

  /**
   * Handle main image upload
   */
  const handleMainImageUpload = (index: number, file: File) => {
    const imageUrl = URL.createObjectURL(file);
    updateMaterial(index, "mainImage", imageUrl);
  };

  /**
   * Handle defect image upload
   */
  const handleDefectImageUpload = (index: number, file: File) => {
    const imageUrl = URL.createObjectURL(file);
    updateMaterial(index, "defectImage", imageUrl);
  };

  /**
   * Update instant consultation data for a specific slot
   */
  const updateConsultationData = (index: number, field: "name" | "phone", value: string) => {
    setConsultationData((prev) => ({
      ...prev,
      [index]: {
        ...prev[index],
        [field]: value
      }
    }));
  };

  /**
   * Handle instant consultation submission for a slot
   */
  const handleConsultationSubmit = (index: number) => {
    setConsultationData((prev) => ({
      ...prev,
      [index]: {
        ...prev[index],
        isSent: true
      }
    }));
  };

  /**
   * Validate a single material slot
   */
  const isMaterialValid = (material: MaterialSlot): boolean => {
    const hasMainImage = !!material.mainImage;
    const hasFabricType = !!material.fabricType;
    const hasSize = !!material.size.length && !!material.size.width;
    const hasCondition = !!material.condition;

    if (!hasMainImage || !hasFabricType || !hasSize || !hasCondition) {
      return false;
    }

    // If condition is "bad", defect image is required
    if (BAD_CONDITIONS.includes(material.condition) && !material.defectImage) {
      return false;
    }

    return true;
  };

  /**
   * Check if all 3 material slots are valid
   */
  const isAllMaterialsValid = materials.every(isMaterialValid);

  /**
   * Handle Next Step button click
   */
  const handleNextStep = () => {
    if (!isAllMaterialsValid) {
      toast({
        variant: "destructive",
        title: "Lỗi xác thực",
        description: "Vui lòng điền đầy đủ thông tin cho tất cả 3 slot trước khi tiếp tục.",
      });
      return;
    }
    // Navigate to customization page with all 3 materials
    navigate("/customization", { state: { materials: materials } });
  };
  
    return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-green-50 to-white">
      <Navigation />
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-foreground mb-3">
              Thông tin vật liệu
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Upload 3 loại vải để tạo túi độc đáo của bạn. Mỗi vải sẽ tương ứng với một phần của thiết kế.
            </p>
          </div>

          {/* Fabric Classification Guide */}
          <div className="mb-12 bg-white border border-green-100 rounded-xl shadow-sm overflow-hidden">
            <div className="py-4 px-6 text-center">
              <h2 className="text-2xl font-bold text-green-800">
                Hướng dẫn phân biệt loại vải
              </h2>
            </div>
            <div className="px-6 pb-4">
              <div className="overflow-hidden border border-green-100 rounded-lg">
                <table className="w-full text-left text-sm text-foreground">
                  <thead className="bg-green-50">
                    <tr>
                      <th className="py-3 px-4 font-semibold text-green-800">Loại vải</th>
                      <th className="py-3 px-4 font-semibold text-green-800">Đặc điểm</th>
                      <th className="py-3 px-4 font-semibold text-green-800">Độ dày/Cứng</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t border-green-100">
                      <td className="py-3 px-4 align-top font-semibold text-green-900">Vải Jeans</td>
                      <td className="py-3 px-4 align-top">Vải dệt chéo, bề mặt có gân rõ, thường có màu xanh hoặc đen, độ bền cao</td>
                      <td className="py-3 px-4 align-top">Dày và cứng, chắc chắn</td>
                    </tr>
                    <tr className="border-t border-green-100 bg-green-50/40">
                      <td className="py-3 px-4 align-top font-semibold text-green-900">Vải Cotton</td>
                      <td className="py-3 px-4 align-top">Mềm mại, thoáng khí, thấm hút tốt, có thể có hoa văn hoặc trơn</td>
                      <td className="py-3 px-4 align-top">Mỏng đến trung bình, mềm</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-lg bg-green-50 border border-green-100 px-4 py-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-green-100 text-green-700">
                  <Lightbulb className="h-5 w-5" />
                </div>
                <p className="text-sm text-green-800">
                  Mẹo: Để xác định loại vải, hãy quan sát kết cấu bề mặt, độ dày và cảm nhận độ mềm khi sờ vào.
                </p>
              </div>
            </div>
          </div>

          {/* Size Guide & Consultation Section */}
          <div className="mb-12 bg-white border border-green-100 rounded-xl shadow-sm overflow-hidden">
            <div className="grid gap-8 md:grid-cols-2 p-6 lg:p-8">
              {/* Left Column: Size Information */}
              <div>
                <h3 className="text-xl font-bold text-green-800 mb-4">
                  Kích thước túi thành phẩm
                </h3>
                <div className="space-y-2 text-sm text-foreground">
                  <p>• <strong>Chiều dài:</strong> 28 cm</p>
                  <p>• <strong>Chiều rộng:</strong> 10 cm</p>
                  <p>• <strong>Chiều cao:</strong> 32 cm</p>
                </div>
                <p className="mt-4 text-sm italic text-gray-600">
                  Lưu ý: Hãy đảm bảo quần áo cũ của bạn đủ lớn cho việc tạo nên chiếc túi xinh đẹp này nhé!
                </p>
              </div>

              {/* Right Column: Consultation Form */}
              <div>
                <h3 className="text-xl font-bold text-green-800 mb-4">
                  Tư vấn kích thước
                </h3>
                <p className="text-sm text-gray-700 mb-4">
                  Bạn không chắc chắn về lượng vải? Để lại thông tin, chúng tôi sẽ tư vấn ngay.
                </p>

                {!isContactSent ? (
                  <div className="space-y-3">
                    <Input
                      placeholder="Tên của bạn"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="border-gray-300"
                    />
                    <Input
                      placeholder="Số điện thoại"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="border-gray-300"
                    />
                    <Button
                      onClick={() => setIsContactSent(true)}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold"
                    >
                      Gửi yêu cầu tư vấn
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <div className="flex justify-center mb-2">
                      <Check className="w-8 h-8 text-green-600" />
                    </div>
                    <p className="text-sm font-semibold text-green-600">
                      RE:CREATE sẽ liên hệ lại với bạn trong vòng 1 ngày làm việc.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Photo Instruction Guide */}
          <div className="mb-12 bg-white rounded-xl shadow-sm p-6 border border-green-100">
            <p className="text-green-800 font-medium italic mb-4">
              📸 Mẹo chụp ảnh: Hãy chụp cận cảnh quần áo của bạn để thấy rõ họa tiết và màu sắc. Điều này giúp bản xem trước hiển thị chân thực nhất và đảm bảo thành phẩm không khác quá nhiều so với thiết kế.
            </p>

            <div className="flex gap-6">
              {/* Left Column: Wrong Example */}
              <div className="flex-1">
                <p className="text-center font-bold text-red-600 mb-2">❌ KHÔNG NÊN</p>
                <img
                  src={guideWrong}
                  alt="Wrong example"
                  className="w-full aspect-square object-cover rounded-lg border border-red-200 opacity-80"
                />
              </div>

              {/* Right Column: Right Example */}
              <div className="flex-1">
                <p className="text-center font-bold text-green-600 mb-2">✅ NÊN LÀM</p>
                <img
                  src={guideRight}
                  alt="Right example"
                  className="w-full aspect-square object-cover rounded-lg border-2 border-green-500 shadow-md"
                />
              </div>
            </div>
          </div>

          {/* Material Cards Grid */}
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 mb-12">
            {materials.map((material, index) => {
              const isValid = isMaterialValid(material);
              const isBadCondition = BAD_CONDITIONS.includes(material.condition);

              return (
                <div
                  key={index}
                  className={`relative rounded-2xl border-2 transition-all duration-200 ${
                    isValid
                      ? "border-green-300 bg-green-50/50 shadow-lg shadow-green-100"
                      : "border-gray-200 bg-white shadow-md"
                  }`}
                >
                  {/* Slot Header */}
                  <div className="px-6 pt-6 pb-2 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="text-xl font-bold text-foreground">
                      Slot {index + 1}
                    </h3>
                    {isValid ? (
                      <div className="flex items-center gap-1 text-green-600">
                        <Check className="w-5 h-5" />
                        <span className="text-xs font-semibold">Hoàn thành</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-amber-600">
                        <AlertCircle className="w-5 h-5" />
                        <span className="text-xs font-semibold">Chưa hoàn thành</span>
                      </div>
                    )}
                  </div>

                  <div className="px-6 py-6 space-y-6">
                    {/* Main Image Upload */}
                    <div className="space-y-3">
                      <Label className="text-sm font-semibold text-foreground">
                        Ảnh vải chính *
                      </Label>
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files?.[0]) {
                              handleMainImageUpload(index, e.target.files[0]);
                            }
                          }}
                          className="hidden"
                          id={`main-image-${index}`}
                        />
                        <label
                          htmlFor={`main-image-${index}`}
                          className="block aspect-square border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-green-400 hover:bg-green-50/50 transition-colors"
                        >
                          {material.mainImage ? (
                            <img
                              src={material.mainImage}
                              alt={`Material Slot ${index + 1}`}
                              className="w-full h-full object-cover rounded-[calc(0.75rem-2px)]"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center h-full gap-2">
                              <Upload className="w-8 h-8 text-gray-400" />
                              <p className="text-xs text-gray-500 text-center px-2">
                                Nhấp để upload ảnh vải
                              </p>
                            </div>
                          )}
                        </label>
                      </div>
                      {material.mainImage && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            document.getElementById(`main-image-${index}`)?.click()
                          }
                          className="w-full"
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          Thay đổi ảnh
                        </Button>
                      )}
                    </div>

                    {/* Fabric Type */}
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-foreground">
                        Loại vải *
                      </Label>
                      <Select
                        value={material.fabricType}
                        onValueChange={(value) =>
                          updateMaterial(index, "fabricType", value)
                        }
                      >
                        <SelectTrigger className="border-gray-300 hover:border-green-400">
                          <SelectValue placeholder="Chọn loại vải" />
                        </SelectTrigger>
                        <SelectContent>
                          {FABRIC_TYPE_OPTIONS.map((option) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Size Dimensions */}
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-foreground">
                        Kích cỡ vải (cm) *
                      </Label>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs text-gray-600 mb-1 block">
                            Dài (cm)
                          </Label>
                          <Input
                            type="number"
                            placeholder="0"
                            value={material.size.length}
                            onChange={(e) =>
                              updateSize(index, "length", e.target.value)
                            }
                            min="1"
                            className="border-gray-300"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-600 mb-1 block">
                            Rộng (cm)
                          </Label>
                          <Input
                            type="number"
                            placeholder="0"
                            value={material.size.width}
                            onChange={(e) =>
                              updateSize(index, "width", e.target.value)
                            }
                            min="1"
                            className="border-gray-300"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Condition */}
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-foreground">
                        Tình trạng vải *
                      </Label>
                      <Select
                        value={material.condition}
                        onValueChange={(value) =>
                          updateMaterial(index, "condition", value)
                        }
                      >
                        <SelectTrigger className="border-gray-300 hover:border-green-400">
                          <SelectValue placeholder="Chọn tình trạng" />
                        </SelectTrigger>
                        <SelectContent>
                          {CONDITION_OPTIONS.map((option) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Instant Consultation Form - Show when "Liên hệ tư vấn" is selected */}
                    {material.condition === "Liên hệ tư vấn" && (
                      <div className="mt-3 pt-3 border-t border-amber-200 bg-amber-50/50 -mx-6 px-6 py-4 rounded-lg">
                        {!consultationData[index]?.isSent ? (
                          <div className="space-y-3">
                            <Label className="text-sm font-semibold text-amber-900">
                              📞 Để chúng tôi liên hệ với bạn:
                            </Label>
                            <Input
                              placeholder="Tên của bạn"
                              value={consultationData[index]?.name || ""}
                              onChange={(e) =>
                                updateConsultationData(index, "name", e.target.value)
                              }
                              className="border-gray-300"
                            />
                            <Input
                              placeholder="Số điện thoại"
                              value={consultationData[index]?.phone || ""}
                              onChange={(e) =>
                                updateConsultationData(index, "phone", e.target.value)
                              }
                              className="border-gray-300"
                            />
                            <Button
                              onClick={() => handleConsultationSubmit(index)}
                              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold"
                            >
                              Gửi yêu cầu
                            </Button>
                          </div>
                        ) : (
                          <div className="text-center py-3">
                            <p className="text-sm font-medium text-green-700">
                              ✅ RE:CREATE sẽ liên hệ với bạn trong vòng 1 ngày làm việc.
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Conditional Defect Image Upload */}
                    {isBadCondition && (
                      <div className="space-y-3 pt-2 border-t border-orange-200 bg-orange-50/50 -mx-6 px-6 py-4 rounded-lg">
                        <Label className="text-sm font-semibold text-orange-900">
                          📸 Ảnh chi tiết vị trí lỗi *
                        </Label>
                        <p className="text-xs text-orange-700">
                          Vì bạn chọn "{material.condition}", vui lòng upload ảnh chi tiết vị trí lỗi.
                        </p>
                        <div className="relative">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                handleDefectImageUpload(index, e.target.files[0]);
                              }
                            }}
                            className="hidden"
                            id={`defect-image-${index}`}
                          />
                          <label
                            htmlFor={`defect-image-${index}`}
                            className="block aspect-square border-2 border-dashed border-orange-300 rounded-lg cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition-colors"
                          >
                            {material.defectImage ? (
                              <img
                                src={material.defectImage}
                                alt={`Defect Detail ${index + 1}`}
                                className="w-full h-full object-cover rounded-[calc(0.5rem-2px)]"
                              />
                            ) : (
                              <div className="flex flex-col items-center justify-center h-full gap-2">
                                <Upload className="w-6 h-6 text-orange-400" />
                                <p className="text-xs text-orange-600 text-center px-2">
                                  Nhấp để upload
                                </p>
                              </div>
                            )}
                          </label>
                        </div>
                        {material.defectImage && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              document.getElementById(`defect-image-${index}`)?.click()
                            }
                            className="w-full border-orange-300 text-orange-700 hover:bg-orange-50"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Thay đổi ảnh lỗi
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Validation Message & Next Button */}
          <div className="flex flex-col items-center gap-6">
            {!isAllMaterialsValid && (
              <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg max-w-md">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                <p className="text-sm text-amber-800">
                  Vui lòng điền đầy đủ thông tin cho tất cả 3 slot để tiếp tục.
                </p>
              </div>
            )}

            <Button
              onClick={handleNextStep}
              disabled={!isAllMaterialsValid}
              size="lg"
              className={`px-8 py-6 text-lg font-semibold transition-all ${
                isAllMaterialsValid
                  ? "bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              Tiếp theo: Cá nhân hóa thiết kế
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Materials;
