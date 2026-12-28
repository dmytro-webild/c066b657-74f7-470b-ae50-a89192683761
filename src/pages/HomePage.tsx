import HeroCardHand from "@/components/sections/hero/HeroCardHand";
import AboutPortraitHistory from "@/components/sections/about/AboutPortraitHistory";
import TeamPortraitCards from "@/components/sections/team/TeamPortraitCards";
import FeaturesToolStackList from "@/components/sections/features/FeaturesToolStackList";
import TestimonialQuoteGrid from "@/components/sections/testimonial/TestimonialQuoteGrid";
import FaqStickyBooking from "@/components/sections/faq/FaqStickyBooking";
import ContactBookingCard from "@/components/sections/contact/ContactBookingCard";
import LaunchfolioLoader from "@/components/kit/LaunchfolioLoader";

export default function HomePage() {
  return (
    <>
      <LaunchfolioLoader
        name="Tusharr Medade"
        role="Musician & Producer"
      />

      <div id="home" data-webild-section="HeroCardHand" data-webild-section-id="HeroCardHand-1" data-section="home" data-scene>
        <HeroCardHand
          introDelay={0.25}
          availability="Music Producer & Artist"
          titleQuiet="Official Portfolio of"
          title="Tusharr Medade"
          descriptionLead="Producer and sound creator."
          description="Crafting sonic landscapes that resonate. Stream official releases across Spotify, JioSaavn, YouTube, SoundCloud, and Gaana."
          primaryButton={{
            text: "Listen on Spotify",
            href: "https://open.spotify.com/artist/239ly1nbPrejM38qzDZBgg",
            avatarSrc: "https://img.b2bpic.net/free-photo/medium-shot-man-playing-guitar-studio_23-2150232129.jpg"
          }}
          images={[
            {
              src: "https://img.b2bpic.net/free-photo/close-up-green-jade-texture_23-2149397125.jpg",
              alt: "keyboard and headphones"
            },
            {
              src: "https://img.b2bpic.net/free-photo/high-angle-tools-making-music_23-2149130822.jpg",
              alt: "microphone and music production equipment"
            },
            {
              src: "https://img.b2bpic.net/free-photo/single-spotlight-illuminating-dark-concrete-room_84443-81989.jpg",
              alt: "spotlight in dark room"
            },
            {
              src: "https://img.b2bpic.net/free-photo/3d-grunge-interior-with-smoke-spotlight_1048-11873.jpg",
              alt: "dark room with smoke"
            }
          ]}
        />
      </div>

      <div id="about" data-webild-section="AboutPortraitHistory" data-webild-section-id="AboutPortraitHistory-1" data-section="about">
        <AboutPortraitHistory
          titleQuiet="Official Portfolio"
          title="Behind the Music"
          imageSrc="https://img.b2bpic.net/free-photo/black-white-portrait-beautiful-woman-posing-indoors-chair_23-2149630215.jpg"
          imageAlt="Tusharr Medade producing music in recording studio"
          name="Tusharr Medade"
          role="Musician & Producer"
          socials={[
            {
              text: "Spotify",
              href: "https://open.spotify.com/artist/239ly1nbPrejM38qzDZBgg"
            },
            {
              text: "JioSaavn",
              href: "https://www.jiosaavn.com/artist/tusharr-medade-songs/lhEdLQDazeE_"
            },
            {
              text: "YouTube",
              href: "https://music.youtube.com/channel/UCFsSZ4RFNbz--S_YwoKA6BA"
            },
            {
              text: "Gaana",
              href: "https://gaana.com/artist/tusharr-medade"
            },
            {
              text: "SoundCloud",
              href: "https://soundcloud.com/tusharrmedade"
            }
          ]}
          paragraphs={[
            {
              lead: "Driven by rhythm and raw emotion,",
              text: "I create music that bridges the gap between digital precision and human soul."
            },
            {
              lead: "Crafting soundscapes across genre boundaries.",
              text: "With over 100 produced tracks and 50k+ streams, my work combines electronic elements, cinematic textures, and expressive melodies."
            },
            {
              lead: "Active across global music platforms.",
              text: "Over 5 years of active music production creating tracks for listeners around the world."
            }
          ]}
        />
      </div>

      <div id="team-portrait-cards" data-webild-section="TeamPortraitCards" data-webild-section-id="TeamPortraitCards-1" data-section="team-portrait-cards">
        <TeamPortraitCards
          titleQuiet="Creative Team"
          title="Key Collaborators"
          ariaLabel="Key Collaborators and Team"
          items={[
            {
              name: "Tusharr Medade",
              role: "Lead Artist / Producer",
              imageSrc: "https://img.b2bpic.net/free-photo/sound-music-mixer-control-panel_1373-222.jpg",
              imageAlt: "sound mixer control panel",
              links: [
                {
                  text: "Spotify",
                  href: "https://open.spotify.com/artist/239ly1nbPrejM38qzDZBgg"
                },
                {
                  text: "YouTube",
                  href: "https://music.youtube.com/channel/UCFsSZ4RFNbz--S_YwoKA6BA"
                }
              ]
            },
            {
              name: "Caleb Bennett",
              role: "Mixing Engineer",
              imageSrc: "https://img.b2bpic.net/free-photo/sound-engineer-mixing-mastering-tracks-professional-recording-studio_482257-93660.jpg",
              imageAlt: "Sound engineer mixing and mastering tracks in professional recording studio",
              links: [
                {
                  text: "SoundCloud",
                  href: "https://soundcloud.com/tusharrmedade"
                }
              ]
            },
            {
              name: "Jessica Graham",
              role: "Collaborating Artist",
              imageSrc: "https://img.b2bpic.net/free-photo/young-cheerful-woman-happily-using-phone-playing-electric-piano-sound-recording-studio_574295-2445.jpg",
              imageAlt: "Young cheerful woman happily using phone playing on electric piano in sound recording studio",
              links: [
                {
                  text: "JioSaavn",
                  href: "https://www.jiosaavn.com/artist/tusharr-medade-songs/lhEdLQDazeE_"
                }
              ]
            },
            {
              name: "Kevin Webb",
              role: "Mastering Engineer",
              imageSrc: "https://img.b2bpic.net/free-photo/male-musician-plays-electronic-piano-room_169016-20904.jpg",
              imageAlt: "Male musician plays the electronic piano in the room",
              links: []
            },
            {
              name: "Katie Foster",
              role: "Vocal Arranger",
              imageSrc: "https://img.b2bpic.net/free-photo/female-student-using-sound-mixer_107420-64843.jpg",
              imageAlt: "Female student using sound mixer",
              links: []
            },
            {
              name: "Jordan Coleman",
              role: "Recording Engineer",
              imageSrc: "https://img.b2bpic.net/free-photo/music-producer-mixing-mastering-songs-digital-post-production-pc-interface_482257-116465.jpg",
              imageAlt: "Music producer mixing and mastering songs on digital post production pc interface",
              links: []
            },
            {
              name: "Rachel Murphy",
              role: "Session Guitarist",
              imageSrc: "https://img.b2bpic.net/free-photo/smiling-musician-playing-electric-guitar-front-smartphone-recording-heavy-metal-song-preparing-new-rock-album-before-concert-rebel-guitarist-performing-grunge-music-sound-studio_482257-63457.jpg",
              imageAlt: "Smiling musician playing at electric guitar in front of smartphone recording heavy metal song, preparing new rock album before concert. Rebel guitarist performing grunge music in sound studio",
              links: []
            }
          ]}
        />
      </div>

      <div id="services" data-webild-section="FeaturesToolStackList" data-webild-section-id="FeaturesToolStackList-1" data-section="services">
        <FeaturesToolStackList
          titleQuiet="Audio Craft &"
          title="Production Services."
          toolsLabel="Production DAW & Gear"
          tools={[
            {
              name: "Ableton Live",
              icon: "Sliders"
            },
            {
              name: "Logic Pro",
              icon: "Headphones"
            },
            {
              name: "Pro Tools",
              icon: "Radio"
            },
            {
              name: "Analogue Synths",
              icon: "Waves"
            },
            {
              name: "Studio Mics",
              icon: "Mic"
            },
            {
              name: "Mastering Desk",
              icon: "Volume2"
            }
          ]}
          items={[
            {
              title: "Music Production",
              description: "Full-track music production bringing modern beats, rich soundscapes, and cinematic atmosphere to your project.",
              icon: "Music",
              href: "#contact-booking-card"
            },
            {
              title: "Custom Composition",
              description: "Original scores tailored for films, commercials, games, and digital media projects.",
              icon: "Sliders",
              href: "#contact-booking-card"
            },
            {
              title: "Mixing & Mastering",
              description: "Polishing individual stems into balanced, radio-ready masters suited for major streaming platforms.",
              icon: "Volume2",
              href: "#contact-booking-card"
            },
            {
              title: "Sound Design",
              description: "Designing custom synth patches, ambient textures, and sound FX for visual storytelling.",
              icon: "Waves",
              href: "#contact-booking-card"
            },
            {
              title: "Vocal Arrangement",
              description: "Crafting layered vocal harmonies, pitch correction, and rhythmic tuning for vocal tracks.",
              icon: "Mic",
              href: "#contact-booking-card"
            },
            {
              title: "Audio Post-Production",
              description: "Cleaning audio, dialogue editing, and background noise reduction for podcasts and videos.",
              icon: "Headphones",
              href: "#contact-booking-card"
            }
          ]}
        />
      </div>

      <div id="testimonial-quote-grid-1" data-webild-section="TestimonialQuoteGrid" data-webild-section-id="TestimonialQuoteGrid-1" data-section="testimonial-quote-grid-1">
        <TestimonialQuoteGrid
          titleQuiet="Fan Reviews"
          title="What Listeners Say"
          proofLabel="50k+ Total Streams"
          items={[
            {
              quote: "Tusharr's production quality is unmatched. The atmospheric soundscapes and crisp mix on his latest Spotify release instantly hooked me.",
              highlight: "production quality is unmatched.",
              name: "Rachel Murphy",
              role: "Global Listener",
              imageSrc: "https://img.b2bpic.net/free-photo/medium-shot-woman-posing-bar_23-2148773577.jpg",
              imageAlt: "Medium shot woman posing at bar"
            },
            {
              quote: "As a fellow producer, I am blown away by the drum mixing and emotional depth in Tusharr Medade's tracks.",
              highlight: "blown away by the drum mixing",
              name: "Jordan Coleman",
              role: "Music Producer, Vibe Studio",
              imageSrc: "https://img.b2bpic.net/free-photo/side-view-man-working-studio_23-2150232120.jpg",
              imageAlt: "Side view man working in studio"
            },
            {
              quote: "Every single track tells a vivid story. His releases on JioSaavn and YouTube have been on repeat in my playlist all month.",
              highlight: "tells a vivid story.",
              name: "Katie Foster",
              role: "Independent Artist",
              imageSrc: "https://img.b2bpic.net/free-photo/woman-digital-disconnecting-home-by-listening-music-vinyl_23-2150037440.jpg",
              imageAlt: "Woman digital disconnecting at home by listening to music on vinyl"
            },
            {
              quote: "The seamless blend of electronic elements and organic rhythms makes Tusharr's sound truly distinct.",
              name: "Kevin Webb",
              role: "Verified Streamer",
              imageSrc: "https://img.b2bpic.net/free-photo/medium-shot-artist-singing-with-microphone_23-2149215523.jpg",
              imageAlt: "Medium shot artist singing with microphone"
            },
            {
              quote: "His sound engineering elevates every collaboration. Pure creative power and meticulous precision.",
              highlight: "Pure creative power and meticulous precision.",
              name: "Jessica Graham",
              role: "Audio Engineer, Music Lab",
              imageSrc: "https://img.b2bpic.net/free-photo/female-audio-engineer-using-sound-mixer_107420-96122.jpg",
              imageAlt: "Female audio engineer using sound mixer"
            },
            {
              quote: "Tusharr Medade consistently drops incredible tunes. Hearing his tracks in high fidelity is an immersive journey.",
              name: "Caleb Bennett",
              role: "Podcast Host, Vibe Radio",
              imageSrc: "https://img.b2bpic.net/free-photo/close-up-man-wearing-headphones_23-2148802280.jpg",
              imageAlt: "Close-up man wearing headphones"
            }
          ]}
        />
      </div>

      <div id="contact" data-webild-section="FaqStickyBooking" data-webild-section-id="FaqStickyBooking-1" data-section="contact">
        <FaqStickyBooking
          titleQuiet="Support & info"
          title="Common Questions"
          items={[
            {
              title: "Where can I find all songs?",
              description: "The full discography is available on all major platforms including Spotify, JioSaavn, and YouTube Music."
            },
            {
              title: "Are you open for collaborations?",
              description: "I am always looking to connect with creative artists and producers. Reach out via the contact form."
            },
            {
              title: "How can I support the music?",
              description: "Streaming, sharing, and following my official profiles on streaming platforms helps the most."
            }
          ]}
          booking={{
            titleQuiet: "Start a project",
            title: "Work with Tusharr Medade",
            description: "Reach out for mixing, mastering, composition, or custom music production projects.",
            imageSrc: "https://img.b2bpic.net/free-photo/man-composer-producer-arranger-songwriter-musician-hands-arranging-music_169016-26743.jpg",
            imageAlt: "A man composer producer arranger songwriter musician hands arranging music",
            cta: {
              text: "Get in touch",
              href: "#contact-booking-card"
            }
          }}
        />
      </div>

      <div id="contact-booking-card" data-webild-section="ContactBookingCard" data-webild-section-id="ContactBookingCard-1" data-section="contact-booking-card">
        <ContactBookingCard
          title="Let's Work Together"
          fields={{
            name: "Your Name",
            email: "Your Email",
            message: "Project Details"
          }}
          submitText="Send Message"
          successText="Thank you! I will reply to your message shortly."
          sendingText="Sending..."
          errorText="Not sent, please try again"
          cardTitle="Book a Session"
          cta={{
            text: "Send Email",
            href: "#contact"
          }}
        />
      </div>
    </>
  );
}
