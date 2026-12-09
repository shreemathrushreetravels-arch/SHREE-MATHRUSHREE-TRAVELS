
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

function validCoordinate(value: unknown): value is [number, number] {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    typeof value[0] === "number" &&
    typeof value[1] === "number" &&
    Number.isFinite(value[0]) &&
    Number.isFinite(value[1]) &&
    value[0] >= -180 &&
    value[0] <= 180 &&
    value[1] >= -90 &&
    value[1] <= 90
  );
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
      return response({ error: "Routing service is not configured." }, 500);
    }

    const body = await req.json();
    const { pickup, destination } = body;

    if (!validCoordinate(pickup) || !validCoordinate(destination)) {
      return response({ error: "Valid pickup and destination coordinates are required." }, 400);
    }

    let orsResponse: Response;

    try {
      orsResponse = await fetch(
        "https://api.heigit.org/openrouteservice/v2/directions/driving-car/json",
        {
          method: "POST",
          headers: {
            Authorization: apiKey,
            "Content-Type": "application/json",
          },
          signal: AbortSignal.timeout(15000),
          body: JSON.stringify({
            coordinates: [pickup, destination],
            alternative_routes: {
              target_count: 3,
              weight_factor: 1.6,
              share_factor: 0.6,
            },
            instructions: false,
            units: "km",
          }),
        }
      );
    } catch (error) {
      console.error("Routing provider request failed:", error);
      return response({ error: "Routing provider timed out or could not be reached." }, 504);
    }

    const result = await orsResponse.json().catch(() => null);

    if (!orsResponse.ok) {
      console.error("OpenRouteService error:", result);

      return response(
        {
          error: "Unable to calculate routes.",
          provider_status: orsResponse.status,
          provider_message: result?.error?.message ?? result?.message ?? null,
        },
        orsResponse.status === 429 ? 429 : 502
      );
    }

    const routes = (result?.routes ?? []).map(
      (
        route: {
          summary: { distance: number; duration: number };
          geometry: string;
        },
        index: number
      ) => ({
        id: index + 1,
        distance_km: route.summary.distance,
        duration_minutes: Math.ceil(route.summary.duration / 60),
        geometry: route.geometry,
      })
    );

    if (routes.length === 0) {
      return response({ error: "No routes were found." }, 404);
    }

    return response({ routes });
  } catch (error) {
    console.error("Route calculation failed:", error);
    return response({ error: "Route calculation failed." }, 500);
  }
});
