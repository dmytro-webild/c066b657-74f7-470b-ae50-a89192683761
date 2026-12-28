export type TrackSource = "youtube" | "spotify";

export type Track = {
  id: string;
  source: TrackSource;
  title: string;
  subtitle: string;
  mood: string;
  image: string;
  alt: string;
  accent: string;
  duration?: string;
  year?: string;
  releaseType?: "Lyric Video" | "Single" | "Extended Single";
  youtubeId?: string;
  youtubeUrl?: string;
  spotifyUrl?: string;
  spotifyEmbedUrl?: string;
};

export const ARTIST = {
  name: "Tusharr Medade",
  role: "Vocalist, Musician & Producer",
  tagline: "One artist. Unlimited reach.",
  heroPortrait:
    "https://horizons-cdn.hostinger.com/057faa22-ec06-4eec-95f5-3f59fc087d36/b603b24b343e3f2388d1f14e04dd5078.png",
  silhouettePhoto:
    "https://storage.googleapis.com/webild/users/user_3NXkwdrgq0kHwQnTwBFQvWcoSg4/uploaded-1798442543017-z44o7idt.jpg",
  yugaMark:
    "https://horizons-cdn.hostinger.com/057faa22-ec06-4eec-95f5-3f59fc087d36/3903ce49a33dbac5b05b37a9f062a465.png",
  cinematicVisual:
    "https://storage.googleapis.com/webild/users/user_3NXkwdrgq0kHwQnTwBFQvWcoSg4/uploaded-1798442543017-z44o7idt.jpg",
  spotifyArtistUrl:
    "https://open.spotify.com/artist/239ly1nbPrejM38qzDZBgg",
  spotifyEmbedUrl:
    "https://open.spotify.com/embed/artist/239ly1nbPrejM38qzDZBgg?utm_source=generator&theme=0",
  youtubeChannelUrl:
    "https://youtube.com/channel/UC5O1yNTfKDc_6OfcvMp6uvg/",
  youtubeMusicUrl:
    "https://music.youtube.com/channel/UCFsSZ4RFNbz--S_YwoKA6BA",
};

export const TRACKS: Track[] = [
  {
    id: "mein-adhura",
    source: "youtube",
    youtubeId: "ntOtcyvxxMo",
    title: "Mein Adhura",
    subtitle: "Emotional Hindi Sad Song · Official Lyric Video",
    mood: "Sad Hindi",
    releaseType: "Lyric Video",
    image: "https://i.ytimg.com/vi/ntOtcyvxxMo/hqdefault.jpg",
    alt: "Mein Adhura official lyric video cover artwork by Tusharr Medade",
    youtubeUrl: "https://www.youtube.com/watch?v=ntOtcyvxxMo",
    accent: "#e12d45",
  },
  {
    id: "main-ravan-hoon",
    source: "spotify",
    title: "Main Ravan Hoon",
    subtitle: "Spotify Single · 5:13",
    mood: "Dark Anthem",
    releaseType: "Single",
    duration: "5:13",
    year: "2026",
    image:
      "https://i.scdn.co/image/ab67616d00001e023632151b869465ee5c818da1",
    alt: "Main Ravan Hoon Spotify single cover artwork by Tusharr Medade",
    spotifyUrl: "https://open.spotify.com/track/0mkdqtFUswl9jCAP6iX2GH",
    spotifyEmbedUrl:
      "https://open.spotify.com/embed/track/0mkdqtFUswl9jCAP6iX2GH?utm_source=generator&theme=0",
    accent: "#b91c1c",
  },
  {
    id: "koi-khaas-nahi",
    source: "youtube",
    youtubeId: "Yr1PqEEPRII",
    title: "Koi Khaas Nahi",
    subtitle: "Sad Hindi Song · Official Lyric Video",
    mood: "Reflective",
    releaseType: "Lyric Video",
    image: "https://i.ytimg.com/vi/Yr1PqEEPRII/hqdefault.jpg",
    alt: "Koi Khaas Nahi official lyric video cover artwork by Tusharr Medade",
    youtubeUrl: "https://www.youtube.com/watch?v=Yr1PqEEPRII",
    accent: "#7c3aed",
  },
  {
    id: "jahaan-tum-ho",
    source: "spotify",
    title: "Jahaan Tum Ho",
    subtitle: "Spotify Single · 3:12",
    mood: "Romantic",
    releaseType: "Single",
    duration: "3:12",
    year: "2026",
    image:
      "https://i.scdn.co/image/ab67616d00001e0203bcb03dcd1b3a5091b6a209",
    alt: "Jahaan Tum Ho Spotify single cover artwork by Tusharr Medade",
    spotifyUrl: "https://open.spotify.com/track/36RsDXtBjYVq7dyVTI7auF",
    spotifyEmbedUrl:
      "https://open.spotify.com/embed/track/36RsDXtBjYVq7dyVTI7auF?utm_source=generator&theme=0",
    accent: "#9333ea",
  },
  {
    id: "tu-mere-pass-nahi",
    source: "youtube",
    youtubeId: "HtR_B0Rm6Jc",
    title: "Tu Mere Pass Nahi",
    subtitle: "Emotional Release · Official Lyric Video",
    mood: "Heartbreak",
    releaseType: "Lyric Video",
    image: "https://i.ytimg.com/vi/HtR_B0Rm6Jc/hqdefault.jpg",
    alt: "Tu Mere Pass Nahi official lyric video cover artwork by Tusharr Medade",
    youtubeUrl: "https://www.youtube.com/watch?v=HtR_B0Rm6Jc",
    accent: "#0ea5e9",
  },
  {
    id: "raasta-mil-gaya",
    source: "spotify",
    title: "Raasta - Mil Gaya (Extended)",
    subtitle: "Latest Spotify Single · 3:38",
    mood: "Journey",
    releaseType: "Extended Single",
    duration: "3:38",
    year: "2026",
    image:
      "https://i.scdn.co/image/ab67616d00001e02d9835c7dfe04a4b2085df3b9",
    alt: "Raasta Mil Gaya Extended Spotify single cover artwork by Tusharr Medade",
    spotifyUrl: "https://open.spotify.com/album/35v2UygeNFzlvAJw9EWrxY",
    spotifyEmbedUrl:
      "https://open.spotify.com/embed/album/35v2UygeNFzlvAJw9EWrxY?utm_source=generator&theme=0",
    accent: "#0f766e",
  },
  {
    id: "intense",
    source: "youtube",
    youtubeId: "xN-uVlg6RJc",
    title: "Intense",
    subtitle: "Late Night Romantic Song · Official Video",
    mood: "Late Night",
    releaseType: "Lyric Video",
    duration: "3:26",
    year: "2026",
    image: "https://i.ytimg.com/vi/xN-uVlg6RJc/hqdefault.jpg",
    alt: "Intense late night romantic song cover artwork by Tusharr Medade",
    youtubeUrl: "https://www.youtube.com/watch?v=xN-uVlg6RJc",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#f43f5e",
  },
  {
    id: "intense-spotify",
    source: "spotify",
    title: "Intense (Audio)",
    subtitle: "Spotify Single · 3:26",
    mood: "Late Night",
    releaseType: "Single",
    duration: "3:26",
    year: "2026",
    image:
      "https://i.scdn.co/image/ab67616d00001e0206003679dfc89b3085503511",
    alt: "Intense Spotify audio single cover artwork by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#be123c",
  },
  {
    id: "main-tera-ho-gaya",
    source: "youtube",
    youtubeId: "l_K9MBXSMfI",
    title: "Main Tera Ho Gaya",
    subtitle: "Emotional Hindi Romantic Song · Official Lyric Video",
    mood: "Romantic",
    releaseType: "Lyric Video",
    duration: "4:42",
    year: "2026",
    image: "https://i.ytimg.com/vi/l_K9MBXSMfI/hqdefault.jpg",
    alt: "Main Tera Ho Gaya official lyric video cover artwork by Tusharr Medade",
    youtubeUrl: "https://www.youtube.com/watch?v=l_K9MBXSMfI",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#f59e0b",
  },
  {
    id: "mein-tera-ho-gaya-spotify",
    source: "spotify",
    title: "Mein Tera Ho Gaya (Audio)",
    subtitle: "Spotify Single · 4:42",
    mood: "Romantic",
    releaseType: "Single",
    duration: "4:42",
    year: "2026",
    image:
      "https://i.scdn.co/image/ab67616d00001e0248559e8ec06c12d4a06515fa",
    alt: "Mein Tera Ho Gaya Spotify single cover artwork by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#d97706",
  },
  {
    id: "safar",
    source: "spotify",
    title: "Safar",
    subtitle: "Spotify Top Track · 3:44",
    mood: "Cinematic",
    releaseType: "Single",
    duration: "3:44",
    year: "2026",
    image:
      "https://i.scdn.co/image/ab67616d00001e02faa77d72e6d4ce3fdacb30f6",
    alt: "Safar Spotify release cover artwork by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#dc2626",
  },
  {
    id: "rudra",
    source: "spotify",
    title: "Rudra",
    subtitle: "Spotify Top Track · 4:16",
    mood: "Devotional",
    releaseType: "Single",
    duration: "4:16",
    year: "2026",
    image:
      "https://i.scdn.co/image/ab67616d00001e02db947edbb23638d883d2b2b2",
    alt: "Rudra Spotify release cover artwork by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#ea580c",
  },
  {
    id: "bss-chal-rha-hoon",
    source: "spotify",
    title: "Bss Chal Rha Hoon",
    subtitle: "Spotify Top Track · 2:24",
    mood: "Introspective",
    releaseType: "Single",
    duration: "2:24",
    year: "2026",
    image:
      "https://i.scdn.co/image/ab67616d00001e025edcdc0458757ab63d011220",
    alt: "Bss Chal Rha Hoon Spotify release cover artwork by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#1d4ed8",
  },
  {
    id: "tu-mera-ishq-hai",
    source: "spotify",
    title: "Tu Mera Ishq Hai",
    subtitle: "Spotify Top Track · 5:02",
    mood: "Romantic",
    releaseType: "Single",
    duration: "5:02",
    year: "2026",
    image: "",
    alt: "Tu Mera Ishq Hai Spotify release sleeve by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#db2777",
  },
  {
    id: "chand-akela-hai",
    source: "spotify",
    title: "Chand Akela Hai",
    subtitle: "Spotify Top Track · 3:22",
    mood: "Nocturne",
    releaseType: "Single",
    duration: "3:22",
    year: "2026",
    image:
      "https://a10.gaanacdn.com/gn_img/albums/0wrb4N3Lg7/rb46qPrL3L/size_m.jpg",
    alt: "Chand Akela Hai release cover artwork by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#4f46e5",
  },
  {
    id: "itni-si-kahani",
    source: "spotify",
    title: "Itni Si Kahani",
    subtitle: "Spotify Top Track · 2:24",
    mood: "Acoustic",
    releaseType: "Single",
    duration: "2:24",
    year: "2026",
    image: "",
    alt: "Itni Si Kahani Spotify release sleeve by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#e11d48",
  },
  {
    id: "chikni-chikni",
    source: "spotify",
    title: "Chikni Chikni",
    subtitle: "Spotify Top Track · 2:45",
    mood: "Groove",
    releaseType: "Single",
    duration: "2:45",
    year: "2026",
    image:
      "https://a10.gaanacdn.com/gn_img/albums/01A3mar3NQ/A3mm5BNG3N/size_m.jpg",
    alt: "Chikni Chikni release cover artwork by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#c026d3",
  },
  {
    id: "dont-let-go",
    source: "spotify",
    title: "Don't Let Go",
    subtitle: "Spotify Single · 3:46",
    mood: "Alt Pop",
    releaseType: "Single",
    duration: "3:46",
    year: "2026",
    image:
      "https://a10.gaanacdn.com/gn_img/albums/6Zxb2r7b9w/xb2xA5mo39/size_m_1792741642.jpg",
    alt: "Don't Let Go release cover artwork by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#0284c7",
  },
  {
    id: "kho-gaye",
    source: "spotify",
    title: "Kho Gaye",
    subtitle: "Spotify Single · 2026",
    mood: "Dreamy",
    releaseType: "Single",
    year: "2026",
    image:
      "https://i.scdn.co/image/ab67616d00001e028b47821a2f8414bc0234e4f3",
    alt: "Kho Gaye Spotify release cover artwork by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#6d28d9",
  },
  {
    id: "ka-kunaas-thauk",
    source: "spotify",
    title: "Ka Kunaas Thauk",
    subtitle: "Spotify Single · 2026",
    mood: "Marathi",
    releaseType: "Single",
    year: "2026",
    image:
      "https://i.scdn.co/image/ab67616d00001e02b94d38f1c95929c4e5e7d9b1",
    alt: "Ka Kunaas Thauk Spotify release cover artwork by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#0d9488",
  },
  {
    id: "waqt-batayega",
    source: "spotify",
    title: "Waqt Batayega",
    subtitle: "Spotify Single · 2026",
    mood: "Reflective",
    releaseType: "Single",
    year: "2026",
    image:
      "https://i.scdn.co/image/ab67616d00001e026ea123c0d3eb58ab106c9027",
    alt: "Waqt Batayega Spotify release cover artwork by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#e12d45",
  },
  {
    id: "tera-hoon",
    source: "spotify",
    title: "Tera Hoon",
    subtitle: "Spotify Single · 2026",
    mood: "Romantic",
    releaseType: "Single",
    year: "2026",
    image:
      "https://i.scdn.co/image/ab67616d00001e024e8decd766cce743320443e6",
    alt: "Tera Hoon Spotify release cover artwork by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#ec4899",
  },
  {
    id: "tu-pehle-se-thhi",
    source: "spotify",
    title: "Tu Pehle Se Thhi",
    subtitle: "Spotify Single · 2026",
    mood: "Soulful",
    releaseType: "Single",
    year: "2026",
    image: "",
    alt: "Tu Pehle Se Thhi Spotify release sleeve by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#9f1239",
  },
  {
    id: "tere-naam",
    source: "spotify",
    title: "Tere Naam",
    subtitle: "Spotify Single · 2026",
    mood: "Heartfelt",
    releaseType: "Single",
    year: "2026",
    image: "",
    alt: "Tere Naam Spotify release sleeve by Tusharr Medade",
    spotifyUrl: ARTIST.spotifyArtistUrl,
    accent: "#b45309",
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
    href: "https://music.youtube.com/channel/UCFsSZ4RFNbz--S_YwoKA6BA",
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
      "https://storage.googleapis.com/webild/users/user_3NXkwdrgq0kHwQnTwBFQvWcoSg4/uploaded-1798442719180-qmuuz7n9.png",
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
      "https://storage.googleapis.com/webild/users/user_3NXkwdrgq0kHwQnTwBFQvWcoSg4/uploaded-1798442677369-uy51ak40.jpg",
    imageAlt: "Tusharr Medade red-lit vocal silhouette for TYP Reimagined",
    links: [
      {
        text: "YouTube Music",
        href: "https://music.youtube.com/channel/UCFsSZ4RFNbz--S_YwoKA6BA",
      },
    ],
  },
  {
    name: "Mantram & Stotram",
    role: "Kalabhairava Ashtakam & Sacred Mantras",
    description:
      "Deep meditative mantras and powerful Sanskrit stotrams crafted for prayer, yoga, stillness, and inner resonance.",
    imageSrc:
      "https://storage.googleapis.com/webild/users/user_3NXkwdrgq0kHwQnTwBFQvWcoSg4/uploaded-1798442648703-s2291lru.jpg",
    imageAlt: "Tusharr Medade portrait representing Mantram & Stotram",
    links: [
      {
        text: "Stream on JioSaavn",
        href: "https://www.jiosaavn.com/artist/tusharr-medade-songs/lhEdLQDazeE_",
      },
    ],
  },
];
