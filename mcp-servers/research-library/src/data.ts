import { LibraryResource } from "./types.js";

export const libraryResources: LibraryResource[] = [
  {
    resource_id: "LIB-001",
    title: "Introduction to Artificial Intelligence",
    author: "Stuart Russell, Peter Norvig",
    type: "Book",
    subject: "Computer Science",
    publication_year: 2020,
    availability: {
      total_copies: 10,
      available_copies: 3,
      is_digital: false
    },
    location: "Shelf 3A-102"
  },
  {
    resource_id: "LIB-002",
    title: "Deep Learning",
    author: "Ian Goodfellow, Yoshua Bengio, Aaron Courville",
    type: "Book",
    subject: "Computer Science",
    publication_year: 2016,
    availability: {
      total_copies: 5,
      available_copies: 0,
      is_digital: true,
      digital_access_link: "https://library.university.edu/ebooks/deep-learning"
    }
  },
  {
    resource_id: "LIB-003",
    title: "The Future of Clinical Trials",
    author: "Dr. Jane Smith",
    type: "Journal",
    subject: "Medicine",
    publication_year: 2023,
    availability: {
      total_copies: 1,
      available_copies: 1,
      is_digital: true,
      digital_access_link: "https://library.university.edu/journals/clinical-trials-2023"
    }
  },
  {
    resource_id: "LIB-004",
    title: "Modern History of Europe",
    author: "John Merriman",
    type: "Book",
    subject: "History",
    publication_year: 2019,
    availability: {
      total_copies: 8,
      available_copies: 6,
      is_digital: false
    },
    location: "Shelf 2B-050"
  },
  {
    resource_id: "LIB-005",
    title: "Quantum Computing for Everyone",
    author: "Chris Bernhardt",
    type: "Book",
    subject: "Physics",
    publication_year: 2019,
    availability: {
      total_copies: 4,
      available_copies: 2,
      is_digital: true,
      digital_access_link: "https://library.university.edu/ebooks/quantum-computing"
    }
  },
  {
    resource_id: "LIB-006",
    title: "Advanced Algorithms",
    author: "Thomas H. Cormen",
    type: "Book",
    subject: "Computer Science",
    publication_year: 2022,
    availability: {
      total_copies: 15,
      available_copies: 12,
      is_digital: false
    },
    location: "Shelf 3A-200"
  },
  {
    resource_id: "LIB-007",
    title: "Ethics in AI",
    author: "Mark Coeckelbergh",
    type: "Book",
    subject: "Philosophy",
    publication_year: 2020,
    availability: {
      total_copies: 6,
      available_copies: 1,
      is_digital: true,
      digital_access_link: "https://library.university.edu/ebooks/ethics-in-ai"
    }
  }
];
