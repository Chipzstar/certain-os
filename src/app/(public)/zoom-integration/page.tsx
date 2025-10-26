import type { Metadata } from "next";
import { ZoomIntegrationGuide } from "./zoom-integration-guide";

export const metadata: Metadata = {
  title: "Zoom Integration Guide | CertainOS",
  description: "Complete guide for integrating Zoom with CertainOS - learn how to add, use, and remove the Zoom integration",
  keywords: ["Zoom", "integration", "guide", "CertainOS", "meetings", "calendar"],
};

export default function ZoomIntegrationPage() {
  return <ZoomIntegrationGuide />;
}

