import { useState } from "react";
import { MapPin, Clock } from "lucide-react";

interface Station {
  id: string;
  name: string;
  fullName: string;
  address: string;
  hours: string;
}

const stations: Station[] = [
  {
    id: "ueh",
    name: "UEH",
    fullName: "UEH (Đại học Kinh tế TP.HCM)",
    address: "279 Nguyễn Tri Phương, Phường 5, Quận 10, Hồ Chí Minh",
    hours: "08:00 - 17:00"
  },
  {
    id: "vlu",
    name: "VLU",
    fullName: "VLU (Đại học Văn Lang)",
    address: "45 Nguyễn Khắc Nhu, Phường Cầu Ông Lãnh, Quận 1, Hồ Chí Minh",
    hours: "08:00 - 17:00"
  },
  {
    id: "sgu",
    name: "SGU",
    fullName: "SGU (Đại học Sài Gòn)",
    address: "273 An Dương Vương, Phường 3, Quận 5, Hồ Chí Minh",
    hours: "08:00 - 17:00"
  }
];

export const DropOffStations = () => {
  const [activeStationId, setActiveStationId] = useState("ueh");
  
  const activeStation = stations.find(s => s.id === activeStationId) || stations[0];
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(activeStation.address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-green-100 p-6 mt-8">
      <h2 className="text-2xl font-bold text-foreground mb-6">
        📍 Trạm thu nhận quần áo
      </h2>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Left Column: Tabs & Station Info */}
        <div className="space-y-4">
          {/* Station Tabs */}
          <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
            {stations.map((station) => (
              <button
                key={station.id}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveStationId(station.id);
                }}
                className={`px-4 py-3 rounded-lg font-medium transition-all text-left ${
                  activeStationId === station.id
                    ? "bg-green-600 text-white shadow-md"
                    : "bg-gray-100 text-foreground hover:bg-gray-200"
                }`}
              >
                {station.name}
              </button>
            ))}
          </div>

          {/* Station Details */}
          <div className="bg-green-50 rounded-lg border border-green-200 p-4 mt-4">
            <h3 className="font-bold text-foreground mb-3">
              {activeStation.fullName}
            </h3>

            {/* Address */}
            <div className="flex gap-3 mb-4">
              <MapPin className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-foreground">
                {activeStation.address}
              </p>
            </div>

            {/* Opening Hours */}
            <div className="flex gap-3">
              <Clock className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-gray-600">Giờ mở cửa</p>
                <p className="text-sm font-medium text-foreground">
                  {activeStation.hours}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Map */}
        <div className="rounded-lg overflow-hidden border border-green-200 shadow-sm">
          <iframe
            key={activeStation.id}
            title={`Map of ${activeStation.fullName}`}
            src={mapEmbedUrl}
            width="100%"
            height="300"
            style={{ border: 0 }}
            allowFullScreen={true}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      </div>

      {/* Important Note */}
      <p className="italic text-sm text-gray-600 mt-6 pt-4 border-t border-gray-200">
        ⚠️ Lưu ý: RE:CREATE sẽ liên hệ và hướng dẫn bạn quy cách đóng gói cũng như cách thức gửi đồ đến trạm một cách chi tiết.
      </p>
    </div>
  );
};

export default DropOffStations;
