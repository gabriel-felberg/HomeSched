"use client";

import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type Point = [number, number];

delete (L.Icon.Default.prototype as L.Icon.Default & { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png"
});

function Recenter({ center }: { center: Point }) {
  const map = useMap();
  useEffect(() => { map.setView(center, Math.max(map.getZoom(), 14)); }, [center, map]);
  return null;
}

function ClickToChoose({ onChoose }: { onChoose: (point: Point) => void }) {
  useMapEvents({ click: ({ latlng }) => onChoose([latlng.lat, latlng.lng]) });
  return null;
}

export default function LocationPickerMap({ center, point, onChoose }: { center: Point; point: Point | null; onChoose: (point: Point) => void }) {
  return <MapContainer center={center} zoom={point ? 16 : 4} scrollWheelZoom style={{ height: "100%", width: "100%" }}>
    <Recenter center={center} />
    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    <ClickToChoose onChoose={onChoose} />
    {point && <Marker position={point} draggable eventHandlers={{ dragend: (event) => {
      const marker = event.target as L.Marker;
      onChoose([marker.getLatLng().lat, marker.getLatLng().lng]);
    } }} />}
  </MapContainer>;
}
