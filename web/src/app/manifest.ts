import type { MetadataRoute } from "next";

// Lets people "Add to Home Screen" so the app opens full screen like a native app.
// Add 192px and 512px icons in public/ and list them here before a real launch.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Budget Finder",
    short_name: "Budget",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f7f7",
    theme_color: "#e21b70",
  };
}
