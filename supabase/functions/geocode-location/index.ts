
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function response(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return response({ error: "Method not allowed." }, 405);
  }

  try {
    const apiKey = Deno.env.get("OPENROUTESERVICE_API_KEY");

    if (!apiKey) {
      return response(
        { error: "Geocoding service is not configured." },
        500
      );
    }

    const body = await req.json();

    // REVERSE GEOCODING: Coordinates -> Address
    if (body.action === "reverse") {
      const latitude = Number(body.latitude);
      const longitude = Number(body.longitude);

      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        return response(
          { error: "Valid latitude and longitude are required." },
          400
        );
      }

      const url = new URL(
        "https://api.heigit.org/pelias/v1/reverse"
      );

      url.searchParams.set("point.lat", String(latitude));
      url.searchParams.set("point.lon", String(longitude));
      url.searchParams.set("size", "1");
      url.searchParams.set("boundary.country", "IND");

      const reverseResponse = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: apiKey,
        },
        signal: AbortSignal.timeout(15000),
      });

      const result = await reverseResponse.json().catch(() => null);

      if (!reverseResponse.ok) {
        console.error("Reverse geocoding provider error:", result);

        return response(
          { error: "Unable to identify this location." },
          reverseResponse.status === 429 ? 429 : 502
        );
      }

      const feature = result?.features?.[0];

      if (!feature?.properties) {
        return response(
          { error: "No address found for these coordinates." },
          404
        );
      }

      return response({
        location: {
          label:
            feature.properties.label ??
            feature.properties.name ??
            "Selected map location",
          latitude,
          longitude,
          accuracy: feature.properties.accuracy ?? null,
          layer: feature.properties.layer ?? null,
        },
      });
    }

    // FORWARD GEOCODING: Address -> Coordinates
    const address =
      typeof body.address === "string" ? body.address.trim() : "";

    if (address.length < 3 || address.length > 200) {
      return response(
        { error: "Enter a location between 3 and 200 characters." },
        400
      );
    }

    const url = new URL(
      "https://api.heigit.org/pelias/v1/search"
    );

    url.searchParams.set("text", address);
    url.searchParams.set("size", "5");
    url.searchParams.set("boundary.country", "IND");

    const geocodeResponse = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: apiKey,
      },
      signal: AbortSignal.timeout(15000),
    });

    const result = await geocodeResponse.json().catch(() => null);

    if (!geocodeResponse.ok) {
      console.error("Geocoding provider error:", result);

      return response(
        {
          error: "Unable to find this location.",
          provider_status: geocodeResponse.status,
        },
        geocodeResponse.status === 429 ? 429 : 502
      );
    }

    const locations = (result?.features ?? [])
      .filter((feature: any) => {
        const coordinates = feature?.geometry?.coordinates;

        return (
          Array.isArray(coordinates) &&
          coordinates.length === 2 &&
          Number.isFinite(coordinates[0]) &&
          Number.isFinite(coordinates[1]) &&
          feature?.properties?.country_a === "IND"
        );
      })
      .map((feature: any, index: number) => ({
        id: index + 1,
        label:
          feature.properties.label ??
          feature.properties.name ??
          address,
        longitude: feature.geometry.coordinates[0],
        latitude: feature.geometry.coordinates[1],
        confidence: feature.properties.confidence ?? null,
        accuracy: feature.properties.accuracy ?? null,
        layer: feature.properties.layer ?? null,
      }));

    if (locations.length === 0) {
      return response(
        { error: "No matching Indian locations were found." },
        404
      );
    }

    return response({ locations });
  } catch (error) {
    console.error("Geocoding failed:", error);

    return response(
      { error: "Geocoding request failed." },
      500
    );
  }
});
