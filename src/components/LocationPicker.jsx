import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const customIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function LocationMarker({ position, setPosition, onChange }) {
  const map = useMapEvents({
    click(e) {
      const newPos = [e.latlng.lat, e.latlng.lng];
      setPosition(newPos);
      if (onChange) onChange(newPos);
    },
  });

  useEffect(() => {
    if (position && position[0] && position[1]) {
      map.flyTo(position, map.getZoom());
    }
  }, [position, map]);

  return position && position[0] ? (
    <Marker position={position} icon={customIcon} />
  ) : null;
}

export default function LocationPicker({ value, onChange, label }) {
  const [position, setPosition] = useState(value || [-6.2, 106.816666]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (value && value.length === 2 && value[0] !== null) {
      setPosition(value);
    }
  }, [value]);

  const handleUseMyLocation = () => {
    setLoading(true);
    if (!navigator.geolocation) {
      alert("Geolocation tidak didukung oleh browser Anda");
      setLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newPos = [pos.coords.latitude, pos.coords.longitude];
        setPosition(newPos);
        if (onChange) onChange(newPos);
        setLoading(false);
      },
      () => {
        alert("Gagal mengambil lokasi. Pastikan izin lokasi diaktifkan.");
        setLoading(false);
      },
    );
  };

  return (
    <div className="w-full min-w-0 flex flex-col gap-3 relative z-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
        <label className="text-sm font-bold text-slate-800 break-words flex-1 leading-snug">
          {label || "Pilih lokasi tepat di peta"}
        </label>
        <button
          type="button"
          onClick={handleUseMyLocation}
          disabled={loading}
          className="w-full sm:w-auto shrink-0 px-4 py-3 sm:py-2.5 bg-blue-500 hover:bg-blue-600 active:scale-95 transition-all duration-200 text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm disabled:opacity-70 cursor-pointer">
          {loading ? (
            <svg
              className="animate-spin h-4 w-4 text-white shrink-0"
              fill="none"
              viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          )}
          Gunakan Lokasi Saya
        </button>
      </div>

      <div className="w-full h-62.5 sm:h-87.5 rounded-2xl overflow-hidden border-2 border-slate-200 shadow-inner relative z-0">
        <MapContainer
          center={position}
          zoom={13}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%", zIndex: 0 }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker
            position={position}
            setPosition={setPosition}
            onChange={onChange}
          />
        </MapContainer>
      </div>
    </div>
  );
}
