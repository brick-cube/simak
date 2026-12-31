export type SiteSettingKey =
  | "company_name" | "contact_email" | "contact_phone" | "contact_address" | "business_hours"
  | "enquiry_recipient_email" | "facebook_url" | "linkedin_url" | "youtube_url" | "instagram_url"
  | "default_seo_title" | "default_seo_description" | "footer_text"
  | "annual_cans" | "raw_fish_capacity" | "facility_area" | "export_markets";
export type SiteSettingField = { key: SiteSettingKey; label: string; type: "text" | "email" | "url" | "textarea"; defaultValue: string };
type SiteSettingGroup = { name: string; description: string; fields: SiteSettingField[] };

export const siteSettingGroups: SiteSettingGroup[] = [
  {
    name: "Homepage figures",
    description: "Figures displayed in the homepage hero statistics.",
    fields: [
      { key: "annual_cans", label: "Cans produced per year", type: "text", defaultValue: "52M+" },
      { key: "raw_fish_capacity", label: "Annual raw fish intake capacity", type: "text", defaultValue: "15,622 MT" },
      { key: "facility_area", label: "Facility area", type: "text", defaultValue: "85,000 m²" },
      { key: "export_markets", label: "Export markets", type: "text", defaultValue: "19" },
    ],
  },
  {
    name: "Company details",
    description: "Company identity and primary contact information used across the website.",
    fields: [
      { key: "company_name", label: "Company name", type: "text", defaultValue: "International Sea Food Company (SAOC)" },
      { key: "contact_email", label: "Contact email", type: "email", defaultValue: "" },
      { key: "contact_phone", label: "Contact phone", type: "text", defaultValue: "" },
      { key: "contact_address", label: "Address", type: "textarea", defaultValue: "" },
      { key: "business_hours", label: "Business hours", type: "textarea", defaultValue: "" },
    ],
  },
  {
    name: "Enquiry routing",
    description: "The approved mailbox for contact form submissions.",
    fields: [
      { key: "enquiry_recipient_email", label: "Enquiry recipient email", type: "email", defaultValue: "" },
    ],
  },
  {
    name: "Social media",
    description: "Links shown in the website header or footer.",
    fields: [
      { key: "facebook_url", label: "Facebook URL", type: "url", defaultValue: "" },
      { key: "linkedin_url", label: "LinkedIn URL", type: "url", defaultValue: "" },
      { key: "youtube_url", label: "YouTube URL", type: "url", defaultValue: "" },
      { key: "instagram_url", label: "Instagram URL", type: "url", defaultValue: "" },
    ],
  },
  {
    name: "SEO defaults and footer",
    description: "Fallback metadata and footer copy for public pages.",
    fields: [
      { key: "default_seo_title", label: "Default SEO title", type: "text", defaultValue: "ISFC" },
      { key: "default_seo_description", label: "Default SEO description", type: "textarea", defaultValue: "" },
      { key: "footer_text", label: "Footer text", type: "textarea", defaultValue: "" },
    ],
  },
] ;

export const siteSettingFields = siteSettingGroups.flatMap((group) => group.fields);
export const siteSettingKeys: SiteSettingKey[] = siteSettingFields.map((field) => field.key);
