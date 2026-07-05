/**
 * Automatically detects the issue category based on keyword matching in the title and description.
 *
 * @param {string} title
 * @param {string} description
 * @returns {'infrastructure' | 'sanitation' | 'lighting' | 'noise' | 'other'}
 */
export function detectCategory(title, description) {
  const combined = `${title || ""} ${description || ""}`.toLowerCase();

  // 1. Infrastructure: pothole, road, drainage
  if (
    combined.includes("pothole") ||
    combined.includes("road") ||
    combined.includes("drainage")
  ) {
    return "infrastructure";
  }

  // 2. Sanitation: garbage, waste, dustbin
  if (
    combined.includes("garbage") ||
    combined.includes("waste") ||
    combined.includes("dustbin")
  ) {
    return "sanitation";
  }

  // 3. Lighting: street light, electric pole, light
  if (
    combined.includes("street light") ||
    combined.includes("electric pole") ||
    combined.includes("light")
  ) {
    return "lighting";
  }

  // 4. Noise: loud music, horn
  if (
    combined.includes("loud music") ||
    combined.includes("horn")
  ) {
    return "noise";
  }

  // 5. Other
  return "other";
}
