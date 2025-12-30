import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Sparkles, X } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import layout1 from '../assets/layout-1.png';
import layout2 from '../assets/layout-2.png';
import layout3 from '../assets/layout-3.png';

interface Material {
  mainImage: string | null;
  fabricType: string;
  size: {
    length: string;
    width: string;
  };
  condition: string;
  defectImage: string | null;
}

type ZoneType = 'red' | 'blue' | 'white';

interface ZoneAssignments {
  red: number | null;   // Index of material assigned to red zone
  blue: number | null;  // Index of material assigned to blue zone
  white: number | null; // Index of material assigned to white zone
}

interface MaterialImageMap {
  [key: number]: HTMLImageElement | null;
}

interface Decoration {
  text: string;
  flowerCount: number;
  flowerColor: string;
  pistilColor: string;
  flowerPosMode: 'distributed' | 'clustered';
  flowerColorMode: 'same' | 'different';
  flowerColors: string[];
  flowerPistilColors: string[];
}

// Color mapping for Vietnamese color names to hex values
const colorMap: { [key: string]: string } = {
  'Đỏ': '#FF0000',
  'Vàng': '#FFD700',
  'Trắng': '#FFFFFF',
  'Tím': '#800080',
  'Hồng': '#FF69B4',
  'Xanh': '#0000FF'
};

const colorNamesList = ['Đỏ', 'Vàng', 'Trắng', 'Tím', 'Hồng', 'Xanh'];

const Customization = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [selectedLayout, setSelectedLayout] = useState<string>(layout1);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [materialImages, setMaterialImages] = useState<MaterialImageMap>({});
  const [zoneAssignments, setZoneAssignments] = useState<ZoneAssignments>({
    red: null,
    blue: null,
    white: null
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [pendingZoneAssignment, setPendingZoneAssignment] = useState<{ materialIndex: number; zone: ZoneType } | null>(null);
  const [isTextEnabled, setIsTextEnabled] = useState(false);
  const [isFlowerEnabled, setIsFlowerEnabled] = useState(false);
  const [flowerPosition, setFlowerPosition] = useState<'top-left' | 'bottom-right'>('top-left');
  const [decoration, setDecoration] = useState<Decoration>({
    text: '',
    flowerCount: 1,
    flowerColor: 'Hồng',
    pistilColor: 'Vàng',
    flowerPosMode: 'distributed',
    flowerColorMode: 'same',
    flowerColors: ['Hồng', 'Vàng', 'Đỏ', 'Tím', 'Xanh', 'Trắng'],
    flowerPistilColors: ['Vàng', 'Đỏ', 'Hồng', 'Trắng', 'Tím', 'Xanh']
  });

  const layouts = [
    { src: layout1, name: "Thiết kế 1" },
    { src: layout2, name: "Thiết kế 2" },
    { src: layout3, name: "Thiết kế 3" }
  ];

  const targetColors = {
    red: { r: 255, g: 0, b: 0, name: 'Vùng Đỏ', displayName: 'Vùng màu đỏ' },
    blue: { r: 0, g: 0, b: 255, name: 'Vùng Xanh', displayName: 'Vùng màu xanh' },
    white: { r: 255, g: 255, b: 255, name: 'Vùng Trắng', displayName: 'Vùng màu trắng' }
  };

  // Load materials from location state
  useEffect(() => {
    try {
      if (location.state && Array.isArray(location.state.materials)) {
        const loadedMaterials = location.state.materials as Material[];
        setMaterials(loadedMaterials);
        
        // Load all material images
        const imgMap: MaterialImageMap = {};
        loadedMaterials.forEach((material, index) => {
          if (material && material.mainImage) {
            const img = new Image();
            img.src = material.mainImage;
            img.onload = () => {
              setMaterialImages(prev => ({ ...prev, [index]: img }));
            };
            img.onerror = () => {
              console.error(`Failed to load material image at index ${index}`);
            };
          }
        });
      }
    } catch (error) {
      console.error("Error loading materials:", error);
    }
  }, [location.state, toast]);

  // Draw selected layout on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const img = new Image();
    img.src = selectedLayout;
    
    img.onload = () => {
      canvas.width = 500;
      canvas.height = 500;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
  }, [selectedLayout]);

  const colorDistance = (r: number, g: number, b: number, target: { r: number, g: number, b: number }) => {
    const dr = r - target.r;
    const dg = g - target.g;
    const db = b - target.b;
    return dr * dr + dg * dg + db * db;
  };

  // Classify pixel into a zone, tuned to avoid light-blue anti-aliasing being treated as white
  const classifyPixel = (r: number, g: number, b: number, a: number): ZoneType | null => {
    if (a === 0) return null;

    const distances: Record<ZoneType, number> = {
      red: colorDistance(r, g, b, targetColors.red),
      blue: colorDistance(r, g, b, targetColors.blue),
      white: colorDistance(r, g, b, targetColors.white)
    };

    const entries = Object.entries(distances) as [ZoneType, number][];
    entries.sort(([, d1], [, d2]) => d1 - d2);
    const [nearestZone, nearestDistance] = entries[0];
    const secondDistance = entries[1]?.[1] ?? Number.POSITIVE_INFINITY;

    const maxChannel = Math.max(r, g, b);
    const minChannel = Math.min(r, g, b);
    const chroma = maxChannel - minChannel;
    const brightness = (r + g + b) / 3;

    if (nearestZone === 'white') {
      if (brightness < 245) return null; // keep white only for true highlights
      if (chroma > 12) return null; // avoid colored anti-aliasing counted as white
      if (nearestDistance > 400) return null; // stricter tolerance for white
      if (secondDistance - nearestDistance < 500) return null; // require clear separation from blue/red
    }

    if (nearestZone === 'blue') {
      if (nearestDistance > 6000) return null; // keep blue fairly strict
      if (b - Math.max(r, g) < 25) return null; // ensure blue dominance to avoid picking pale pixels
    }

    if (nearestZone === 'red') {
      if (nearestDistance > 6000) return null;
      if (r - Math.max(g, b) < 25) return null;
    }

    return nearestZone;
  };

  // Apply texture to all zones based on zone assignments
  const applyTexture = async () => {
    // Check if any zone has a material assigned
    const hasAssignments = zoneAssignments.red !== null || zoneAssignments.blue !== null || zoneAssignments.white !== null;
    
    if (!hasAssignments) {
      toast({ 
        title: "No Zones Assigned!", 
        description: "Please assign materials to at least one zone.",
        variant: "destructive"
      });
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    setIsProcessing(true);

    try {
      // Get canvas image data
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imageData.data;

      // Create a map of zone color keys to their assigned material images
      const zoneToImage: { [key in ZoneType]: HTMLImageElement | null } = {
        red: zoneAssignments.red !== null ? materialImages[zoneAssignments.red] || null : null,
        blue: zoneAssignments.blue !== null ? materialImages[zoneAssignments.blue] || null : null,
        white: zoneAssignments.white !== null ? materialImages[zoneAssignments.white] || null : null
      };

      let totalPixelsChanged = 0;

      const pixelCount = pixels.length / 4;
      const zoneMask: (ZoneType | null)[] = new Array(pixelCount);

      for (let i = 0, pixelIndex = 0; i < pixels.length; i += 4, pixelIndex++) {
        zoneMask[pixelIndex] = classifyPixel(pixels[i], pixels[i + 1], pixels[i + 2], pixels[i + 3]);
      }

      // Process each zone using the precomputed mask to avoid cross-bleed
      for (const [zoneKey, fabricPattern] of Object.entries(zoneToImage)) {
        if (!fabricPattern) continue;

        const zone = zoneKey as ZoneType;
        const target = targetColors[zone];

        const fabricCanvas = document.createElement('canvas');
        fabricCanvas.width = fabricPattern.width;
        fabricCanvas.height = fabricPattern.height;
        const fabricCtx = fabricCanvas.getContext('2d');
        if (!fabricCtx) continue;

        fabricCtx.drawImage(fabricPattern, 0, 0);
        const fabricData = fabricCtx.getImageData(0, 0, fabricCanvas.width, fabricCanvas.height);
        const fabricPixels = fabricData.data;

        let pixelsChanged = 0;

        for (let pixelIndex = 0; pixelIndex < pixelCount; pixelIndex++) {
          if (zoneMask[pixelIndex] !== zone) continue;

          const i = pixelIndex * 4;
          const x = pixelIndex % canvas.width;
          const y = Math.floor(pixelIndex / canvas.width);

          const fabricX = x % fabricCanvas.width;
          const fabricY = y % fabricCanvas.height;
          const fabricIndex = (fabricY * fabricCanvas.width + fabricX) * 4;

          pixels[i] = fabricPixels[fabricIndex];
          pixels[i + 1] = fabricPixels[fabricIndex + 1];
          pixels[i + 2] = fabricPixels[fabricIndex + 2];
          // Preserve alpha from layout

          pixelsChanged++;
        }

        totalPixelsChanged += pixelsChanged;
        if (pixelsChanged > 0) {
          toast({ 
            title: `${target.name} Zone Applied!`, 
            description: `${pixelsChanged} pixels replaced with Slot ${(zoneAssignments[zone as ZoneType] || 0) + 1}.`
          });
        }
      }

      // Put modified image data back
      ctx.putImageData(imageData, 0, 0);

      if (totalPixelsChanged > 0) {
        toast({ 
          title: "Thành công!", 
          description: `Đã áp dụng vải vào các vùng (${totalPixelsChanged} pixel được thay thế).`
        });
      }

    } catch (error) {
      toast({ 
        title: "Lỗi!", 
        description: "Không thể áp dụng vải vào vùng.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Draw text decoration on canvas
  const drawTextDecoration = (ctx: CanvasRenderingContext2D) => {
    if (!isTextEnabled || !decoration.text) return;

    const canvas = ctx.canvas;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    ctx.save();
    ctx.font = "bold 36px 'Georgia', serif";
    ctx.fillStyle = "#000000";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;

    ctx.fillText(decoration.text, centerX, centerY);
    ctx.restore();
  };

  // Draw flower decoration on canvas
  const drawFlowerDecoration = (ctx: CanvasRenderingContext2D) => {
    if (!isFlowerEnabled) return;

    const canvas = ctx.canvas;
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    // Anchor positions based on user selection
    const POS_TOP_LEFT = { x: canvasWidth * 0.3, y: canvasHeight * 0.4 };
    const POS_BOTTOM_RIGHT = { x: canvasWidth * 0.7, y: canvasHeight * 0.75 };

    // Select anchor point based on flowerPosition state
    const anchorPoint = flowerPosition === 'top-left' ? POS_TOP_LEFT : POS_BOTTOM_RIGHT;

    const flowerRadius = 8;
    const petalRadius = 5;
    const clusterOffset = 20;

    ctx.save();

    for (let i = 0; i < decoration.flowerCount; i++) {
      let flowerX: number, flowerY: number;

      // Position Logic - all flowers centered around selected anchor point
      if (decoration.flowerCount === 1) {
        flowerX = anchorPoint.x;
        flowerY = anchorPoint.y;
      } else {
        if (decoration.flowerPosMode === 'clustered') {
          // Stack flowers at anchor point with offset
          flowerX = anchorPoint.x + i * clusterOffset;
          flowerY = anchorPoint.y + i * clusterOffset;
        } else {
          // flowerPosMode === 'distributed': spread around anchor point
          flowerX = anchorPoint.x + (i % 2 === 0 ? i * clusterOffset : -i * clusterOffset);
          flowerY = anchorPoint.y + (i % 3 === 0 ? i * clusterOffset : -i * clusterOffset);
        }
      }

      // Color Logic
      let petalColor: string;
      let pistilHexColor: string;
      
      if (decoration.flowerColorMode === 'different' && i < decoration.flowerColors.length) {
        petalColor = colorMap[decoration.flowerColors[i]] || '#FF69B4';
        pistilHexColor = colorMap[decoration.flowerPistilColors[i]] || '#FFD700';
      } else {
        petalColor = colorMap[decoration.flowerColor] || '#FF69B4';
        pistilHexColor = colorMap[decoration.pistilColor] || '#FFD700';
      }

      // Draw petals
      ctx.fillStyle = petalColor;
      for (let j = 0; j < 5; j++) {
        const petalAngle = (j / 5) * Math.PI * 2;
        const petalX = flowerX + Math.cos(petalAngle) * flowerRadius;
        const petalY = flowerY + Math.sin(petalAngle) * flowerRadius;

        ctx.beginPath();
        ctx.arc(petalX, petalY, petalRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw pistil (center)
      ctx.fillStyle = pistilHexColor;
      ctx.beginPath();
      ctx.arc(flowerX, flowerY, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  // Apply textures and decorations
  const applyDesign = async () => {
    // Check if any zone has a material assigned
    const hasAssignments = zoneAssignments.red !== null || zoneAssignments.blue !== null || zoneAssignments.white !== null;
    
    if (!hasAssignments) {
      toast({ 
        title: "Chưa chọn vải!", 
        description: "Vui lòng chọn vải cho ít nhất một vùng.",
        variant: "destructive"
      });
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    setIsProcessing(true);

    try {
      // Step 1: Redraw layout to reset canvas
      const layoutImg = new Image();
      layoutImg.src = selectedLayout;
      
      await new Promise((resolve) => {
        layoutImg.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(layoutImg, 0, 0, canvas.width, canvas.height);
          resolve(null);
        };
      });

      // Step 2: Get canvas image data for texture application
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imageData.data;

      // Create a map of zone color keys to their assigned material images
      const zoneToImage: { [key in ZoneType]: HTMLImageElement | null } = {
        red: zoneAssignments.red !== null ? materialImages[zoneAssignments.red] || null : null,
        blue: zoneAssignments.blue !== null ? materialImages[zoneAssignments.blue] || null : null,
        white: zoneAssignments.white !== null ? materialImages[zoneAssignments.white] || null : null
      };

      let totalPixelsChanged = 0;

      const pixelCount = pixels.length / 4;
      const zoneMask: (ZoneType | null)[] = new Array(pixelCount);

      for (let i = 0, pixelIndex = 0; i < pixels.length; i += 4, pixelIndex++) {
        zoneMask[pixelIndex] = classifyPixel(pixels[i], pixels[i + 1], pixels[i + 2], pixels[i + 3]);
      }

      // Process each zone using the precomputed mask
      for (const [zoneKey, fabricPattern] of Object.entries(zoneToImage)) {
        if (!fabricPattern) continue;

        const zone = zoneKey as ZoneType;

        const fabricCanvas = document.createElement('canvas');
        fabricCanvas.width = fabricPattern.width;
        fabricCanvas.height = fabricPattern.height;
        const fabricCtx = fabricCanvas.getContext('2d');
        if (!fabricCtx) continue;

        fabricCtx.drawImage(fabricPattern, 0, 0);
        const fabricData = fabricCtx.getImageData(0, 0, fabricCanvas.width, fabricCanvas.height);
        const fabricPixels = fabricData.data;

        let pixelsChanged = 0;

        for (let pixelIndex = 0; pixelIndex < pixelCount; pixelIndex++) {
          if (zoneMask[pixelIndex] !== zone) continue;

          const i = pixelIndex * 4;
          const x = pixelIndex % canvas.width;
          const y = Math.floor(pixelIndex / canvas.width);

          const fabricX = x % fabricCanvas.width;
          const fabricY = y % fabricCanvas.height;
          const fabricIndex = (fabricY * fabricCanvas.width + fabricX) * 4;

          pixels[i] = fabricPixels[fabricIndex];
          pixels[i + 1] = fabricPixels[fabricIndex + 1];
          pixels[i + 2] = fabricPixels[fabricIndex + 2];

          pixelsChanged++;
        }

        totalPixelsChanged += pixelsChanged;
      }

      // Put modified image data back
      ctx.putImageData(imageData, 0, 0);

      // Step 3: Draw decorations on top (sequential: text first, then flowers)
      // Text rendering disabled - text is collected but not shown on preview
      // if (isTextEnabled) {
      //   drawTextDecoration(ctx);
      // }
      if (isFlowerEnabled) {
        drawFlowerDecoration(ctx);
      }

      if (totalPixelsChanged > 0) {
        toast({ 
          title: "Thành công!", 
          description: `Đã cập nhật thiết kế (${totalPixelsChanged} pixel được thay thế).`
        });
      }

    } catch (error) {
      toast({ 
        title: "Lỗi!", 
        description: "Không thể cập nhật thiết kế.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle zone assignment with conflict detection
  const handleZoneAssignment = (materialIndex: number, zone: ZoneType) => {
    if (materialIndex < 0 || materialIndex >= materials.length) {
      toast({
        title: "Vật liệu không hợp lệ",
        description: "Vật liệu được chọn không khả dụng.",
        variant: "destructive"
      });
      return;
    }

    const currentAssignment = zoneAssignments[zone];
    const zoneColor = targetColors[zone];
    
    // If zone already has a different material assigned, ask for confirmation
    if (currentAssignment !== null && currentAssignment !== materialIndex) {
      setPendingZoneAssignment({ materialIndex, zone });
      toast({
        title: "Xác nhận thay thế",
        description: `${zoneColor.displayName} hiện đang sử dụng Slot ${(currentAssignment) + 1}. Thay thế bằng Slot ${materialIndex + 1}?`
      });
      return;
    }

    // Toggle assignment if clicking same material
    if (currentAssignment === materialIndex) {
      setZoneAssignments(prev => ({ ...prev, [zone]: null }));
      toast({
        title: "Đã hủy gán",
        description: `Đã xóa Slot ${materialIndex + 1} khỏi ${zoneColor.displayName}.`
      });
    } else {
      setZoneAssignments(prev => ({ ...prev, [zone]: materialIndex }));
      toast({
        title: "Đã gán!",
        description: `Slot ${materialIndex + 1} đã được gán cho ${zoneColor.displayName}.`
      });
    }
  };

  // Confirm replacement (when user agrees to replace existing assignment)
  const confirmReplacement = () => {
    if (pendingZoneAssignment) {
      const { materialIndex, zone } = pendingZoneAssignment;
      setZoneAssignments(prev => ({ ...prev, [zone]: materialIndex }));
      toast({
        title: "Đã thay thế!",
        description: `Slot ${materialIndex + 1} được gán cho vùng.`
      });
      setPendingZoneAssignment(null);
    }
  };

  // Cancel replacement
  const cancelReplacement = () => {
    setPendingZoneAssignment(null);
  };

  const handleFinish = () => {
    // Check if at least one zone is assigned
    if (!zoneAssignments.red && !zoneAssignments.blue && !zoneAssignments.white) {
      toast({
        title: "Chưa chọn vải",
        description: "Vui lòng gán vải cho ít nhất một vùng trước khi hoàn thành.",
        variant: "destructive"
      });
      return;
    }

    toast({ 
      title: "Thiết kế hoàn thành!", 
      description: "Túi tái chế của bạn đã được tạo thành công." 
    });
    setTimeout(() => {
      navigate("/register");
    }, 1500);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1 pt-32 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-foreground mb-2">
                Thiết kế Túi Tái Chế
              </h1>
              <p className="text-muted-foreground">
                Chọn kiểu dáng, gán vải cho các vùng, và trang trí thiết kế của bạn
              </p>
            </div>

            <div className="grid lg:grid-cols-[280px,1fr,380px] gap-6">
              {/* Left Sidebar - Layout Picker */}
              <div className="eco-card">
                <h2 className="text-xl font-semibold mb-4">1. Chọn kiểu dáng</h2>
                <div className="space-y-3">
                  {layouts.map((layout, index) => (
                    <div
                      key={index}
                      onClick={() => setSelectedLayout(layout.src)}
                      className={`cursor-pointer rounded-lg overflow-hidden border-2 transition-all hover:scale-105 ${
                        selectedLayout === layout.src 
                          ? 'border-primary ring-2 ring-primary ring-offset-2' 
                          : 'border-gray-200 hover:border-primary/50'
                      }`}
                    >
                      <img 
                        src={layout.src} 
                        alt={layout.name}
                        className="w-full h-auto"
                      />
                      <div className="p-2 bg-background text-center">
                        <p className="text-sm font-medium">{layout.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Center Column - Main Canvas */}
              <div className="eco-card">
                <h2 className="text-xl font-semibold mb-4">Bản xem trước</h2>
                <div className="flex items-center justify-center bg-gray-50 rounded-lg p-4">
                  <canvas
                    ref={canvasRef}
                    className="max-w-full border-2 border-dashed border-primary/30 rounded-lg shadow-lg"
                    style={{ width: '500px', height: '500px' }}
                  />
                </div>
                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800 font-medium">
                    <strong>Trạng thái vùng:</strong>
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    Vùng màu đỏ: {zoneAssignments.red !== null ? `Slot ${zoneAssignments.red + 1}` : 'Chưa chọn'} | 
                    Vùng màu xanh: {zoneAssignments.blue !== null ? `Slot ${zoneAssignments.blue + 1}` : 'Chưa chọn'} | 
                    Vùng màu trắng: {zoneAssignments.white !== null ? `Slot ${zoneAssignments.white + 1}` : 'Chưa chọn'}
                  </p>
                </div>
                <Button
                  onClick={applyDesign}
                  disabled={isProcessing}
                  className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Cập nhật thiết kế
                </Button>
              </div>

              {/* Right Sidebar - Design Tools */}
              <div className="eco-card overflow-y-auto max-h-[900px]">
                {materials.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">Chưa có nguyên liệu nào</p>
                    <p className="text-xs text-muted-foreground mb-4">Vui lòng quay lại trang chọn vải</p>
                    <Button
                      onClick={() => navigate("/materials")}
                      variant="outline"
                      className="w-full"
                    >
                      Quay lại chọn vải
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Section 2: Material Selection */}
                    <div>
                      <h3 className="text-lg font-semibold mb-4">2. Nguyên liệu của bạn</h3>
                      <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
                        {materials.map((material, index) => (
                          <div
                            key={index}
                            className="border-2 border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow"
                          >
                            <p className="text-sm font-bold text-foreground mb-2">Slot {index + 1}</p>
                            {material.mainImage && (
                              <img
                                src={material.mainImage}
                                alt={`Material Slot ${index + 1}`}
                                className="w-full h-20 object-cover rounded border border-gray-200 mb-2"
                              />
                            )}
                            <p className="text-xs text-muted-foreground mb-2">
                              Loại: {material.fabricType}
                            </p>

                            <div className="space-y-2">
                              <Button
                                onClick={() => handleZoneAssignment(index, 'red')}
                                size="sm"
                                className={`w-full text-xs ${
                                  zoneAssignments.red === index
                                    ? 'bg-red-600 hover:bg-red-700 text-white'
                                    : 'bg-red-100 hover:bg-red-200 text-red-800'
                                }`}
                              >
                                <span className="w-2 h-2 bg-red-500 rounded-full mr-1.5"></span>
                                Vùng màu đỏ {zoneAssignments.red === index && '✓'}
                              </Button>

                              <Button
                                onClick={() => handleZoneAssignment(index, 'blue')}
                                size="sm"
                                className={`w-full text-xs ${
                                  zoneAssignments.blue === index
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                    : 'bg-blue-100 hover:bg-blue-200 text-blue-800'
                                }`}
                              >
                                <span className="w-2 h-2 bg-blue-500 rounded-full mr-1.5"></span>
                                Vùng màu xanh {zoneAssignments.blue === index && '✓'}
                              </Button>

                              <Button
                                onClick={() => handleZoneAssignment(index, 'white')}
                                size="sm"
                                className={`w-full text-xs ${
                                  zoneAssignments.white === index
                                    ? 'bg-gray-600 hover:bg-gray-700 text-white'
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-800 border border-gray-300'
                                }`}
                              >
                                <span className="w-2 h-2 bg-white rounded-full border border-gray-400 mr-1.5"></span>
                                Vùng màu trắng {zoneAssignments.white === index && '✓'}
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Section 3: Decoration Method */}
                    <div className="border-t pt-6">
                      <h3 className="text-lg font-semibold mb-4">3. Phương thức trang trí</h3>

                      {/* Text Decoration */}
                      <div className="mb-4 p-4 border border-gray-200 rounded-lg">
                        <label className="flex items-center cursor-pointer mb-3">
                          <input
                            type="checkbox"
                            checked={isTextEnabled}
                            onChange={(e) => {
                              setIsTextEnabled(e.target.checked);
                            }}
                            className="w-4 h-4 rounded"
                          />
                          <span className="ml-2 font-medium text-sm">Thêu chữ</span>
                        </label>

                        {isTextEnabled && (
                          <div>
                            <Label className="text-xs mb-2 block">Nhập nội dung:</Label>
                            <Input
                              type="text"
                              placeholder="Nhập text để thêu..."
                              value={decoration.text}
                              onChange={(e) => {
                                setDecoration(prev => ({
                                  ...prev,
                                  text: e.target.value.substring(0, 20)
                                }));
                              }}
                              maxLength={20}
                              className="text-sm"
                            />
                            <p className="text-xs text-muted-foreground mt-2">
                              {decoration.text.length}/20 ký tự
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Flower Decoration */}
                      <div className="mb-4 p-4 border border-gray-200 rounded-lg">
                        <label className="flex items-center cursor-pointer mb-3">
                          <input
                            type="checkbox"
                            checked={isFlowerEnabled}
                            onChange={(e) => {
                              setIsFlowerEnabled(e.target.checked);
                            }}
                            className="w-4 h-4 rounded"
                          />
                          <span className="ml-2 font-medium text-sm">Thêu hoa</span>
                        </label>

                        {isFlowerEnabled && (
                          <div className="space-y-3">
                            {/* Position Selector */}
                            <div>
                              <Label className="text-xs mb-2 block font-semibold">Vị trí thêu:</Label>
                              <div className="space-y-2">
                                <label className="flex items-center text-xs cursor-pointer">
                                  <input
                                    type="radio"
                                    name="flowerPosition"
                                    checked={flowerPosition === 'top-left'}
                                    onChange={() => setFlowerPosition('top-left')}
                                    className="w-4 h-4"
                                  />
                                  <span className="ml-2">Góc trái trên</span>
                                </label>
                                <label className="flex items-center text-xs cursor-pointer">
                                  <input
                                    type="radio"
                                    name="flowerPosition"
                                    checked={flowerPosition === 'bottom-right'}
                                    onChange={() => setFlowerPosition('bottom-right')}
                                    className="w-4 h-4"
                                  />
                                  <span className="ml-2">Góc phải dưới</span>
                                </label>
                              </div>
                            </div>

                            <div>
                              <Label className="text-xs mb-2 block">Số lượng hoa:</Label>
                              <Input
                                type="number"
                                min="1"
                                max="12"
                                value={decoration.flowerCount}
                                onChange={(e) => {
                                  const count = Math.min(12, Math.max(1, parseInt(e.target.value) || 1));
                                  setDecoration(prev => ({
                                    ...prev,
                                    flowerCount: count,
                                    flowerColors: Array(count).fill(0).map((_, i) => prev.flowerColors[i] || 'Hồng'),
                                    flowerPistilColors: Array(count).fill(0).map((_, i) => prev.flowerPistilColors[i] || 'Vàng')
                                  }));
                                }}
                                className="text-sm"
                              />
                            </div>

                            {/* Conditional: Show position and color options if flowerCount >= 2 */}
                            {decoration.flowerCount >= 2 && (
                              <>
                                {/* Position Mode */}
                                <div>
                                  <Label className="text-xs mb-2 block font-semibold">Tùy chọn vị trí:</Label>
                                  <div className="space-y-2">
                                    <label className="flex items-center text-xs cursor-pointer">
                                      <input
                                        type="radio"
                                        name="flowerPosMode"
                                        checked={decoration.flowerPosMode === 'distributed'}
                                        onChange={() => {
                                          setDecoration(prev => ({
                                            ...prev,
                                            flowerPosMode: 'distributed'
                                          }));
                                        }}
                                        className="w-4 h-4"
                                      />
                                      <span className="ml-2">Khác vị trí</span>
                                    </label>
                                    <label className="flex items-center text-xs cursor-pointer">
                                      <input
                                        type="radio"
                                        name="flowerPosMode"
                                        checked={decoration.flowerPosMode === 'clustered'}
                                        onChange={() => {
                                          setDecoration(prev => ({
                                            ...prev,
                                            flowerPosMode: 'clustered'
                                          }));
                                        }}
                                        className="w-4 h-4"
                                      />
                                      <span className="ml-2">Cùng 1 vị trí</span>
                                    </label>
                                  </div>
                                </div>

                                {/* Color Mode */}
                                <div>
                                  <Label className="text-xs mb-2 block font-semibold">Tùy chọn màu sắc:</Label>
                                  <div className="space-y-2">
                                    <label className="flex items-center text-xs cursor-pointer">
                                      <input
                                        type="radio"
                                        name="flowerColorMode"
                                        checked={decoration.flowerColorMode === 'same'}
                                        onChange={() => {
                                          setDecoration(prev => ({
                                            ...prev,
                                            flowerColorMode: 'same'
                                          }));
                                        }}
                                        className="w-4 h-4"
                                      />
                                      <span className="ml-2">Màu giống nhau</span>
                                    </label>
                                    <label className="flex items-center text-xs cursor-pointer">
                                      <input
                                        type="radio"
                                        name="flowerColorMode"
                                        checked={decoration.flowerColorMode === 'different'}
                                        onChange={() => {
                                          setDecoration(prev => ({
                                            ...prev,
                                            flowerColorMode: 'different'
                                          }));
                                        }}
                                        className="w-4 h-4"
                                      />
                                      <span className="ml-2">Tùy chỉnh từng bông</span>
                                    </label>
                                  </div>
                                </div>
                              </>
                            )}

                            {/* Color Pickers */}
                            {decoration.flowerColorMode === 'same' || decoration.flowerCount < 2 ? (
                              <>
                                <div>
                                  <Label className="text-xs mb-2 block">Màu cánh:</Label>
                                  <select
                                    value={decoration.flowerColor}
                                    onChange={(e) => {
                                      setDecoration(prev => ({
                                        ...prev,
                                        flowerColor: e.target.value
                                      }));
                                    }}
                                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded bg-white"
                                  >
                                    {colorNamesList.map((color) => (
                                      <option key={color} value={color}>
                                        {color}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <div>
                                  <Label className="text-xs mb-2 block">Màu nhụy:</Label>
                                  <select
                                    value={decoration.pistilColor}
                                    onChange={(e) => {
                                      setDecoration(prev => ({
                                        ...prev,
                                        pistilColor: e.target.value
                                      }));
                                    }}
                                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded bg-white"
                                  >
                                    {colorNamesList.map((color) => (
                                      <option key={color} value={color}>
                                        {color}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </>
                            ) : (
                              <div className="space-y-2">
                                <Label className="text-xs font-semibold mb-3">Màu cho từng bông:</Label>
                                {Array.from({ length: decoration.flowerCount }).map((_, i) => (
                                  <div key={i} className="p-3 bg-gray-50 rounded border border-gray-200 space-y-2">
                                    <p className="text-xs font-bold text-gray-700 mb-2">Bông hoa {i + 1}</p>
                                    
                                    <div>
                                      <label className="text-xs text-muted-foreground mb-1 block">
                                        Màu cánh:
                                      </label>
                                      <select
                                        value={decoration.flowerColors[i] || 'Hồng'}
                                        onChange={(e) => {
                                          setDecoration(prev => {
                                            const newColors = [...prev.flowerColors];
                                            newColors[i] = e.target.value;
                                            return {
                                              ...prev,
                                              flowerColors: newColors
                                            };
                                          });
                                        }}
                                        className="w-full px-3 py-2 text-xs border border-gray-300 rounded bg-white"
                                      >
                                        {colorNamesList.map((color) => (
                                          <option key={color} value={color}>
                                            {color}
                                          </option>
                                        ))}
                                      </select>
                                    </div>

                                    <div>
                                      <label className="text-xs text-muted-foreground mb-1 block">
                                        Màu nhụy:
                                      </label>
                                      <select
                                        value={decoration.flowerPistilColors[i] || 'Vàng'}
                                        onChange={(e) => {
                                          setDecoration(prev => {
                                            const newPistilColors = [...prev.flowerPistilColors];
                                            newPistilColors[i] = e.target.value;
                                            return {
                                              ...prev,
                                              flowerPistilColors: newPistilColors
                                            };
                                          });
                                        }}
                                        className="w-full px-3 py-2 text-xs border border-gray-300 rounded bg-white"
                                      >
                                        {colorNamesList.map((color) => (
                                          <option key={color} value={color}>
                                            {color}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                        <p className="text-xs text-amber-800 italic">
                          <strong>Lưu ý:</strong> Nội dung thêu chữ sẽ không hiển thị trên bản xem trước. Hình bông hoa chỉ mang tính chất minh họa vị trí, không phản ánh chính xác hình thêu thực tế.
                        </p>
                      </div>
                    </div>

                    {isProcessing && (
                      <div className="text-center py-2 px-4 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-700 animate-pulse">
                          Đang xử lý...
                        </p>
                      </div>
                    )}

                    {/* Finish Button */}
                    <div className="pt-4 border-t mt-6">
                      <Button
                        onClick={handleFinish}
                        className="w-full eco-button bg-primary text-primary-foreground hover:bg-primary/90"
                      >
                        <Sparkles className="w-4 h-4 mr-2" />
                        Hoàn thành thiết kế
                      </Button>
                      <Button
                        onClick={() => navigate("/materials")}
                        variant="outline"
                        className="w-full mt-2"
                      >
                        Quay lại chọn vải
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Confirmation Overlay for Zone Replacement */}
      {pendingZoneAssignment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm shadow-xl">
            <h3 className="text-lg font-bold mb-2">Xác nhận thay thế</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {targetColors[pendingZoneAssignment.zone].displayName} hiện đang sử dụng Slot {(zoneAssignments[pendingZoneAssignment.zone]) + 1}. Thay thế bằng Slot {pendingZoneAssignment.materialIndex + 1}?
            </p>
            <div className="flex gap-3">
              <Button
                onClick={confirmReplacement}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              >
                Thay thế
              </Button>
              <Button
                onClick={cancelReplacement}
                variant="outline"
                className="flex-1"
              >
                Hủy
              </Button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Customization;
