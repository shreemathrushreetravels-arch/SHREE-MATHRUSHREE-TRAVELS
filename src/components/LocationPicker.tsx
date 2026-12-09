
import { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { supabase } from "../lib/supabase";

export type SelectedLocation = {
  label: string;
  latitude: number;
  longitude: number;
  accuracy: string | null;
  layer: string | null;
};

type LocationPickerProps = {
  title: string;
  onConfirm: (location: SelectedLocation) => void;
};

type GeocodedLocation = SelectedLocation & {
  id: number;
  confidence: number | null;
};

const markerIcon = L.divIcon({
  className: "location-pin",
  html: '<div class="location-pin-inner"></div>',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

function MapClickHandler({
  onSelect,
}: {
  onSelect: (latitude: number, longitude: number) => void;
}) {
  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

function MapRecenter({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}) {
  const map = useMap();

  useEffect(() => {
    map.setView([latitude, longitude], 15);
  }, [latitude, longitude, map]);

  return null;
}

export default function LocationPicker({
  title,
  onConfirm,
}: LocationPickerProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeocodedLocation[]>([]);
  const [selected, setSelected] = useState<GeocodedLocation | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const reverseRequestId = useRef(0);

  async function searchLocation() {
    const address = query.trim();

    if (address.length < 3) {
      setError("Enter at least 3 characters.");
      return;
    }

    reverseRequestId.current++;

    setLoading(true);
    setResolving(false);
    setError("");
    setResults([]);
    setSelected(null);
    setConfirmed(false);

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke("geocode-location", {
          body: { address },
        });

      if (functionError) throw functionError;

      if (!data?.locations?.length) {
        setError("No matching locations found.");
        return;
      }

      const locations: GeocodedLocation[] = data.locations.map(
        (item: {
          id: number;
          label: string;
          latitude: number;
          longitude: number;
          confidence: number | null;
          accuracy: string | null;
          layer: string | null;
        }) => ({
          id: item.id,
          label: item.label,
          latitude: item.latitude,
          longitude: item.longitude,
          confidence: item.confidence,
          accuracy: item.accuracy,
          layer: item.layer,
        })
      );

      setResults(locations);
      setSelected(locations[0]);
      setQuery(locations[0].label);
    } catch (err) {
      console.error("Location search failed:", err);
      setError("Location search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function selectMapPoint(latitude: number, longitude: number) {
    const requestId = ++reverseRequestId.current;

    setResolving(true);
    setConfirmed(false);
    setError("");

    setSelected({
      id: 0,
      label: "Finding address...",
      latitude,
      longitude,
      confidence: null,
      accuracy: "user_selected",
      layer: null,
    });

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke("geocode-location", {
          body: {
            action: "reverse",
            latitude,
            longitude,
          },
        });

      if (functionError) throw functionError;

      if (requestId !== reverseRequestId.current) return;

      if (!data?.location?.label) {
        throw new Error("No address returned.");
      }

      setSelected({
        id: 0,
        label: data.location.label,
        latitude: data.location.latitude,
        longitude: data.location.longitude,
        confidence: null,
        accuracy: data.location.accuracy ?? "user_selected",
        layer: data.location.layer ?? null,
      });

      setQuery(data.location.label);
    } catch (err) {
      console.error("Reverse geocoding failed:", err);

      if (requestId !== reverseRequestId.current) return;

      setSelected({
        id: 0,
        label: "Address unavailable - selected map coordinates",
        latitude,
        longitude,
        confidence: null,
        accuracy: "user_selected",
        layer: null,
      });

      setError(
        "Could not retrieve the address. You can still confirm the map coordinates."
      );
    } finally {
      if (requestId === reverseRequestId.current) {
        setResolving(false);
      }
    }
  }

  function confirmLocation() {
    if (!selected || resolving) return;

    onConfirm(selected);
    setConfirmed(true);
    setError("");
  }

  return (
    <section className={`location-picker ${expanded ? "expanded" : ""}`}>
      <div className="location-picker-heading">
        <h3>{title}</h3>

        <button
          type="button"
          className="map-expand-button"
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "Minimise map" : "Expand map"}
        </button>
      </div>

      <div className="location-search">
        <input
          type="text"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setConfirmed(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void searchLocation();
            }
          }}
          placeholder="Search town, village, landmark or address"
        />

        <button
          type="button"
          onClick={() => void searchLocation()}
          disabled={loading}
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {error && <p className="location-error">{error}</p>}

      {resolving && (
        <p className="location-map-hint">
          Finding the address of your selected location...
        </p>
      )}

      <div className="location-map">
        <MapContainer
          center={[13.006873, 76.098393]}
          zoom={12}
          scrollWheelZoom
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {selected && (
            <>
              <MapRecenter
                latitude={selected.latitude}
                longitude={selected.longitude}
              />

              <Marker
                position={[selected.latitude, selected.longitude]}
                icon={markerIcon}
                draggable
                eventHandlers={{
                  dragend(event) {
                    const point = event.target.getLatLng();
                    void selectMapPoint(point.lat, point.lng);
                  },
                }}
              />
            </>
          )}

          {results
            .filter((item) => item.id !== selected?.id)
            .map((item) => (
              <Marker
                key={item.id}
                position={[item.latitude, item.longitude]}
                eventHandlers={{
                  click() {
                    reverseRequestId.current++;
                    setResolving(false);
                    setSelected(item);
                    setQuery(item.label);
                    setConfirmed(false);
                    setError("");
                  },
                }}
              />
            ))}

          <MapClickHandler
            onSelect={(latitude, longitude) =>
              void selectMapPoint(latitude, longitude)
            }
          />
        </MapContainer>
      </div>

      <p className="location-map-hint">
        Search for a place, click the map, or drag the pin to adjust your exact
        location.
      </p>

      {selected && (
        <div className="location-selection">
          <span>{selected.label}</span>

          <button
            type="button"
            onClick={confirmLocation}
            disabled={resolving}
          >
            {resolving
              ? "Finding address..."
              : confirmed
                ? "Location confirmed"
                : "Confirm location"}
          </button>

          {confirmed && (
            <p role="status">
              Location successfully selected.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
