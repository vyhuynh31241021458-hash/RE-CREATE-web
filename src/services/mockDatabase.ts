export interface UserProfile {
  name: string;
  phone: string;
  address?: string;
  orderCode?: string;
}

export interface Material {
  id: string;
  timestamp: string;
  fabricType: string;
  size: string;
  condition: string;
  otherDescription?: string;
  imageUrl?: string;
}

export interface Design {
  id: string;
  timestamp: string;
  templateId: number;
  embroideryText?: string;
  hasTextEmbroidery: boolean;
  hasFlowerEmbroidery: boolean;
  flowerCount?: number;
  petalColor?: string;
  pistilColor?: string;
  aiGeneratedImageUrl?: string;
  // Manual Specification fields
  jeansPhoto?: string;
  patternFabric1?: string;
  patternFabric2?: string;
  blueZoneMaterial?: string;
  redZoneMaterial?: string;
  whiteZoneMaterial?: string;
}

export interface UploadedMaterials {
  jeansPhoto?: string;
  patternFabric1?: string;
  patternFabric2?: string;
}

interface MockDatabase {
  userProfile: UserProfile | null;
  materials: Material[];
  designs: Design[];
  uploadedMaterials: UploadedMaterials | null;
}

const STORAGE_KEY = "recreate_database";

// Initialize from localStorage or create empty database
const initDatabase = (): MockDatabase => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  return {
    userProfile: null,
    materials: [],
    designs: [],
    uploadedMaterials: null,
  };
};

let mockDatabase: MockDatabase = initDatabase();

// Save to localStorage whenever data changes
const saveDatabase = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(mockDatabase));
};

export const databaseService = {
  // User Profile
  saveUserProfile: (profile: UserProfile) => {
    mockDatabase.userProfile = profile;
    saveDatabase();
  },

  getUserProfile: () => mockDatabase.userProfile,

  clearUserProfile: () => {
    mockDatabase.userProfile = null;
    saveDatabase();
  },

  // Materials
  saveMaterial: (material: Omit<Material, "id" | "timestamp">) => {
    const newMaterial: Material = {
      ...material,
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    mockDatabase.materials.push(newMaterial);
    saveDatabase();
    return newMaterial;
  },

  getAllMaterials: () => mockDatabase.materials,

  getMaterialsCount: () => mockDatabase.materials.length,

  // Designs
  saveDesign: (design: Omit<Design, "id" | "timestamp">) => {
    const newDesign: Design = {
      ...design,
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    mockDatabase.designs.push(newDesign);
    saveDatabase();
    return newDesign;
  },

  getAllDesigns: () => mockDatabase.designs,

  // Uploaded Materials
  saveUploadedMaterials: (materials: UploadedMaterials) => {
    mockDatabase.uploadedMaterials = materials;
    saveDatabase();
  },

  getUploadedMaterials: () => mockDatabase.uploadedMaterials,

  // Clear all data
  clearAllData: () => {
    mockDatabase = {
      userProfile: null,
      materials: [],
      designs: [],
      uploadedMaterials: null,
    };
    saveDatabase();
  },

  // Export data for admin use
  exportToJSON: () => {
    return JSON.stringify(mockDatabase, null, 2);
  },

  // Get all customer orders with full details
  getAllOrders: () => {
    const orders: Array<{
      orderCode?: string;
      name: string;
      phone: string;
      address?: string;
      designs: Design[];
      materials: Material[];
    }> = [];

    if (mockDatabase.userProfile) {
      orders.push({
        orderCode: mockDatabase.userProfile.orderCode,
        name: mockDatabase.userProfile.name,
        phone: mockDatabase.userProfile.phone,
        address: mockDatabase.userProfile.address,
        designs: mockDatabase.designs,
        materials: mockDatabase.materials,
      });
    }

    return orders;
  },
};
