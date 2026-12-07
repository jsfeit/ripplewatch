// The one place the company's public identity lives, so the structured data on every page says the same thing.

// Square logo (512px) used as the Organization logo in structured data. Platforms and search engines want a real
// square logo, not the social share image the schema used to point at.
export const LOGO_PATH = "/brand/logo-512.png";

// Public profiles that describe the same company. Search and AI engines use these to connect mentions of Ripplewatch
// across the web into one entity, which is what helps a brand search rank. Add a link here only once the profile
// is live and says what we say about ourselves; the Organization schema on every page picks it up.
export const COMPANY_PROFILES: string[] = [
  "https://www.linkedin.com/company/ripplewatch/",
  "https://github.com/jsfeit/ripplewatch-mcp",
];
