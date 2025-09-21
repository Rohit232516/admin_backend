"use client";

import { GoogleMap, useJsApiLoader, Marker, Polygon, InfoWindow } from "@react-google-maps/api";
import { useEffect, useState } from "react";

const containerStyle = {
  width: "100%",
  height: "600px",
};

// Center on Jharkhand
const center = {
  lat: 23.6102,
  lng: 85.2799,
};

// Jharkhand border coordinates
const jharkhandCoords = [
  { lat: 25.196, lng: 87.034 }, // NE
  { lat: 25.0, lng: 84.0 },     // NW
  { lat: 22.0, lng: 84.0 },     // SW
  { lat: 21.95, lng: 87.0 },    // SE
  { lat: 25.196, lng: 87.034 }, // back to start
];

// Map category to marker color
const categoryColors: Record<string, string> = {
  pothole: "red",
  streetlight: "yellow",
  drainage: "blue",
  waste: "brown",
  graffiti: "purple",
  broken_sidewalk: "orange",
};

type Report = {
  id: number;
  latitude: number;
  longitude: number;
  category: string;
  description: string;
  status: string;
};

export default function AdminMap() {
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
    libraries: ["places"],
  });

  // Fetch all reports on load
  useEffect(() => {
    fetch("/api/reports")
      .then((res) => res.json())
      .then((data) => setReports(data))
      .catch((err) => console.error(err));
  }, []);

  if (!isLoaded) return <div>Loading map...</div>;

  return (
    <div>
      <h1>Admin Dashboard - Jharkhand Reports Map</h1>
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={7}
      >
        {/* Jharkhand border */}
        <Polygon
          paths={jharkhandCoords}
          options={{ fillOpacity: 0, strokeColor: "red", strokeOpacity: 0.9, strokeWeight: 3 }}
        />

        {/* Reports markers */}
        {reports.map((report) => (
          <Marker
            key={report.id}
            position={{ lat: Number(report.latitude), lng: Number(report.longitude) }}
            label={report.category}
            icon={{
              url: `http://maps.google.com/mapfiles/ms/icons/${categoryColors[report.category]}-dot.png`,
            }}
            onClick={() => setSelectedReport(report)}
          />
        ))}

        {/* InfoWindow for selected report */}
        {selectedReport && (
          <InfoWindow
            position={{ lat: Number(selectedReport.latitude), lng: Number(selectedReport.longitude) }}
            onCloseClick={() => setSelectedReport(null)}
          >
            <div>
              <h3>{selectedReport.category}</h3>
              <p>{selectedReport.description}</p>

              {selectedReport.status !== "resolved" && (
                <button
                  style={{
                    marginTop: "5px",
                    padding: "5px 10px",
                    backgroundColor: "green",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                  onClick={async () => {
                    // Update status in DB
                    await fetch(`/api/reports/${selectedReport.id}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ status: "resolved" }),
                    });

                    // Remove marker from map
                    setReports((prev) =>
                      prev.filter((r) => r.id !== selectedReport.id)
                    );
                    setSelectedReport(null);
                  }}
                >
                  Done
                </button>
              )}
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
}
