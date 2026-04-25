/**
 * Centralized mock data constants for the Topic-Pulse platform.
 * Use these for demonstrating UI components before backend data is fully integrated.
 */

export const MOCK_AVATAR_URL = "https://fz0tko56wj.ufs.sh/f/mnOwr6N4b1mvd5We9xYAHrtTNW5SmsiZdX6Fve3EjR0zBQUn";

export const MOCK_PARTICIPANTS = [
  {
    name: "Alex (You)",
    level: "B2 UPPER",
    avatar: MOCK_AVATAR_URL,
    isSelf: true,
    micOn: true,
  },
  {
    name: "Elena",
    level: "C1 NATIVE",
    avatar: MOCK_AVATAR_URL,
    micOn: true,
  },
  {
    name: "Marcus",
    level: "B1 INTERMEDIATE",
    avatar: MOCK_AVATAR_URL,
    micOn: false,
  },
  {
    name: "Sophie",
    level: "A2 ELEMENTARY",
    avatar: MOCK_AVATAR_URL,
    micOn: true,
  },
];

export const COMMON_LANGUAGES = [
  { id: "en", name: "English", flag: "🇬🇧" },
  { id: "uk", name: "Ukrainian", flag: "🇺🇦" },
  { id: "de", name: "German", flag: "🇩🇪" },
  { id: "fr", name: "French", flag: "🇫🇷" },
  { id: "es", name: "Spanish", flag: "🇪🇸" },
  { id: "it", name: "Italian", flag: "🇮🇹" },
  { id: "pl", name: "Polish", flag: "🇵🇱" },
  { id: "tr", name: "Turkish", flag: "🇹🇷" },
  { id: "zh", name: "Chinese", flag: "🇨🇳" },
  { id: "ja", name: "Japanese", flag: "🇯🇵" },
];
