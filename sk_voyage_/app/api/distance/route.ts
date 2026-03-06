import { NextRequest, NextResponse } from "next/server";

// Disable caching
export const revalidate = 0;
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const origins = searchParams.get("origins");
  const destinations = searchParams.get("destinations");

  if (!origins || !destinations) {
    return NextResponse.json(
      { error: "Missing origins or destinations" },
      { status: 400 }
    );
  }

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Google API key not configured" },
      { status: 500 }
    );
  }

  try {
    // Using Routes API (new) - Compute Routes
    const url = `https://routes.googleapis.com/directions/v2:computeRoutes`;

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline"
      },
      body: JSON.stringify({
        origin: {
          address: origins
        },
        destination: {
          address: destinations
        },
        travelMode: "DRIVE"
      })
    });

    const data = await res.json();

    console.log("Routes API Response:", JSON.stringify(data, null, 2));

    if (data.error) {
      console.error("Routes API Error:", data.error);
      return NextResponse.json({
        error: data.error.message,
        rows: [{ elements: [{ status: "ERROR", duration: { text: "N/A" }, distance: { text: "N/A" } }] }]
      });
    }

    if (data.routes && data.routes.length > 0) {
      const route = data.routes[0];
      const durationSeconds = parseInt(route.duration.replace("s", ""));
      const distanceMeters = route.distanceMeters;

      // Format duration
      const hours = Math.floor(durationSeconds / 3600);
      const minutes = Math.floor((durationSeconds % 3600) / 60);
      let durationText = "";
      if (hours > 0) {
        durationText = `${hours} hr ${minutes} min`;
      } else {
        durationText = `${minutes} min`;
      }

      // Format distance
      const distanceKm = (distanceMeters / 1000).toFixed(1);
      const distanceText = `${distanceKm} km`;

      // Return in similar format to Distance Matrix API for compatibility
      return NextResponse.json({
        status: "OK",
        rows: [{
          elements: [{
            status: "OK",
            duration: { text: durationText, value: durationSeconds },
            distance: { text: distanceText, value: distanceMeters }
          }]
        }]
      });
    }

    return NextResponse.json({
      error: "No routes found",
      rows: [{ elements: [{ status: "ZERO_RESULTS", duration: { text: "N/A" }, distance: { text: "N/A" } }] }]
    });

  } catch (error) {
    console.error("Fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch distance data" },
      { status: 500 }
    );
  }
}
