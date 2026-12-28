export type Track = {
  id: string;
  youtubeId: string;
  title: string;
  subtitle: string;
  mood: string;
  image: string;
  alt: string;
  youtubeUrl: string;
  accent: string;
};

export const ARTIST = {
  name: "Tusharr Medade",
  role: "Vocalist, Musician & Producer",
  tagline: "One artist. Unlimited reach.",
  heroPortrait:
    "https://horizons-cdn.hostinger.com/057faa22-ec06-4eec-95f5-3f59fc087d36/b603b24b343e3f2388d1f14e04dd5078.png",
  silhouettePhoto:
    "https://horizons-cdn.hostinger.com/057faa22-ec06-4eec-95f5-3f59fc087d36/ae68e212d40ff54f4b27ac1b54d01af5.jpg",
  yugaMark:
    "https://horizons-cdn.hostinger.com/057faa22-ec06-4eec-95f5-3f59fc087d36/3903ce49a33dbac5b05b37a9f062a465.png",
  cinematicVisual:
    "https://images.unsplash.com/photo-1684136767763-4fe846c753e2?w=1344&h=768&fit=crop&q=80",
  spotifyEmbedUrl:
    "https://open.spotify.com/embed/artist/239ly1nbPrejM38qzDZBgg?utm_source=generator&theme=0",
};

export const TRACKS: Track[] = [
  {
    id: "mein-adhura",
    youtubeId: "ntOtcyvxxMo",
    title: "Mein Adhura",
    subtitle: "Emotional Hindi Sad Song · Official Lyric Video",
    mood: "Sad Hindi",
    image: "https://i.ytimg.com/vi/ntOtcyvxxMo/hqdefault.jpg",
    alt: "Mein Adhura official lyric video cover artwork by Tusharr Medade",
    youtubeUrl: "https://www.youtube.com/watch?v=ntOtcyvxxMo",
    accent: "#e12d45",
  },
  {
    id: "koi-khaas-nahi",
    youtubeId: "Yr1PqEEPRII",
    title: "Koi Khaas Nahi",
    subtitle: "Sad Hindi Song · Official Lyric Video",
    mood: "Reflective",
    image: "https://i.ytimg.com/vi/Yr1PqEEPRII/hqdefault.jpg",
    alt: "Koi Khaas Nahi official lyric video cover artwork by Tusharr Medade",
    youtubeUrl: "https://www.youtube.com/watch?v=Yr1PqEEPRII",
    accent: "#7c3aed",
  },
  {
    id: "tu-mere-pass-nahi",
    youtubeId: "HtR_B0Rm6Jc",
    title: "Tu Mere Pass Nahi",
    subtitle: "Emotional Release · Official Lyric Video",
    mood: "Heartbreak",
    image: "https://i.ytimg.com/vi/HtR_B0Rm6Jc/hqdefault.jpg",
    alt: "Tu Mere Pass Nahi official lyric video cover artwork by Tusharr Medade",
    youtubeUrl: "https://www.youtube.com/watch?v=HtR_B0Rm6Jc",
    accent: "#0ea5e9",
  },
  {
    id: "intense",
    youtubeId: "xN-uVlg6RJc",
    title: "Intense",
    subtitle: "Late Night Romantic Song",
    mood: "Late Night",
    image: "https://i.ytimg.com/vi/xN-uVlg6RJc/hqdefault.jpg",
    alt: "Intense late night romantic song cover artwork by Tusharr Medade",
    youtubeUrl: "https://www.youtube.com/watch?v=xN-uVlg6RJc",
    accent: "#f43f5e",
  },
  {
    id: "main-tera-ho-gaya",
    youtubeId: "l_K9MBXSMfI",
    title: "Main Tera Ho Gaya",
    subtitle: "Emotional Hindi Romantic Song · Official Lyric Video",
    mood: "Romantic",
    image: "https://i.ytimg.com/vi/l_K9MBXSMfI/hqdefault.jpg",
    alt: "Main Tera Ho Gaya official lyric video cover artwork by Tusharr Medade",
    youtubeUrl: "https://www.youtube.com/watch?v=l_K9MBXSMfI",
    accent: "#f59e0b",
  },
];

export const PLATFORMS = [
  {
    name: "Spotify",
    note: "Stream the full catalogue",
    href: "https://open.spotify.com/artist/239ly1nbPrejM38qzDZBgg",
    icon: "Music",
  },
  {
    name: "JioSaavn",
    note: "Listen across South Asia",
    href: "https://www.jiosaavn.com/artist/tusharr-medade-songs/lhEdLQDazeE_",
    icon: "Radio",
  },
  {
    name: "Gaana",
    note: "Find every release",
    href: "https://gaana.com/artist/tusharr-medade",
    icon: "Headphones",
  },
  {
    name: "YouTube",
    note: "The official channel",
    href: "https://youtube.com/channel/UC5O1yNTfKDc_6OfcvMp6uvg/",
    icon: "PlayCircle",
  },
  {
    name: "YouTube Music",
    note: "Albums & lyric videos",
    href: "https://youtube.com/channel/UC5O1yNTfKDc_6OfcvMp6uvg/",
    icon: "Disc",
  },
  {
    name: "SoundCloud",
    note: "Discover releases",
    href: "https://soundcloud.com/tusharrmedade",
    icon: "Waves",
  },
  {
    name: "Amazon Music",
    note: "Popular songs",
    href: "https://music.amazon.com/browse/tracks/artist/B0GWJZ25B4/popular-songs",
    icon: "Volume2",
  },
];

export const YUGA_SERIES = [
  {
    name: "TYP Originals",
    role: "Sacred Devotional Series",
    description:
      "Original devotional compositions blending ancient Sanskrit invocation with sweeping cinematic orchestration and ambient sound design.",
    imageSrc:
      "https://images.unsplash.com/photo-1684136767763-4fe846c753e2?w=1344&h=768&fit=crop&q=80",
    imageAlt: "Warm devotional light representing TYP Originals",
    links: [
      {
        text: "Listen on Spotify",
        href: "https://open.spotify.com/artist/239ly1nbPrejM38qzDZBgg",
      },
    ],
  },
  {
    name: "TYP Reimagined",
    role: "Shiva Chants & Krishna Bhajans",
    description:
      "Timeless chants and epic retellings from the Mahabharata and Ramayan reimagined with modern textures and soulful vocals.",
    imageSrc:
      "https://horizons-cdn.hostinger.com/057faa22-ec06-4eec-95f5-3f59fc087d36/ae68e212d40ff54f4b27ac1b54d01af5.jpg",
    imageAlt: "Tusharr Medade red-lit vocal silhouette for TYP Reimagined",
    links: [
      {
        text: "YouTube Music",
        href: "https://youtube.com/channel/UC5O1yNTfKDc_6OfcvMp6uvg/",
      },
    ],
  },
  {
    name: "Mantram & Stotram",
    role: "Kalabhairava Ashtakam & Sacred Mantras",
    description:
      "Deep meditative mantras and powerful Sanskrit stotrams crafted for prayer, yoga, stillness, and inner resonance.",
    imageSrc:
      "https://horizons-cdn.hostinger.com/057faa22-ec06-4eec-95f5-3f59fc087d36/b603b24b343e3f2388d1f14e04dd5078.png",
    imageAlt: "Tusharr Medade portrait representing Mantram & Stotram",
    links: [
      {
        text: "Stream on JioSaavn",
        href: "https://www.jiosaavn.com/artist/tusharr-medade-songs/lhEdLQDazeE_",
      },
    ],
  },
];
