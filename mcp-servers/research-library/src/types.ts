export interface LibraryResource {
  resource_id: string;
  title: string;
  author: string;
  type: "Book" | "Journal" | "Digital Asset" | "Article";
  subject: string;
  publication_year: number;
  availability: {
    total_copies: number;
    available_copies: number;
    is_digital: boolean;
    digital_access_link?: string;
  };
  location?: string; // For physical items
}

export interface ResourceAvailability {
  resource_id: string;
  is_available: boolean;
  next_available_date?: string;
  hold_count: number;
}

export interface SearchLibraryResourcesParams {
  query?: string;
  type?: string;
  subject?: string;
}

export interface GetResourceAvailabilityParams {
  resource_id: string;
}
