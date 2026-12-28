import { Outlet } from "react-router-dom";
import NavbarPillCollapse from "@/components/navbars/NavbarPillCollapse";
import FooterCycleWordmark from "@/components/sections/footer/FooterCycleWordmark";

export default function Layout() {
  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-button="square" data-card="filled" data-pattern="none">
      <header data-webild-section="Header">
        <NavbarPillCollapse
          brand="Tusharr Medade"
          avatarSrc="https://img.b2bpic.net/free-photo/man-composer-producer-arranger-songwriter-musician-hands-arranging-music_169016-26743.jpg"
          navItems={[
            {
              name: "Home",
              href: "#home"
            },
            {
              name: "About",
              href: "#about"
            },
            {
              name: "Services",
              href: "#services"
            },
            {
              name: "Collaborators",
              href: "#team-portrait-cards"
            }
          ]}
          cta={{
            text: "Contact",
            href: "#contact-booking-card"
          }}
        />
      </header>
      <main className="flex-grow" data-button="square" data-card="filled" data-pattern="none">
        <Outlet />
      </main>
      <footer data-webild-section="Footer" data-section="footer">
        <FooterCycleWordmark
          brand="Tusharr Medade"
          titleLead="Let's"
          cycleWords={[
            "compose",
            "produce",
            "create"
          ]}
          titleQuiet="extraordinary music together."
          contacts={[
            {
              label: "Email",
              text: "Email us",
              href: "#contact"
            },
            {
              label: "Booking",
              text: "+91 98200 12345",
              href: "tel:+919820012345"
            }
          ]}
          socials={[
            {
              text: "Spotify",
              href: "https://open.spotify.com/artist/239ly1nbPrejM38qzDZBgg"
            },
            {
              text: "YouTube",
              href: "https://youtube.com/channel/UC5O1yNTfKDc_6OfcvMp6uvg/"
            },
            {
              text: "JioSaavn",
              href: "https://www.jiosaavn.com/artist/tusharr-medade-songs/lhEdLQDazeE_"
            },
            {
              text: "SoundCloud",
              href: "https://soundcloud.com/tusharrmedade"
            }
          ]}
          links={[
            {
              text: "About",
              href: "#about"
            },
            {
              text: "Discography",
              href: "#services"
            },
            {
              text: "Collaborators",
              href: "#team-portrait-cards"
            },
            {
              text: "Testimonials",
              href: "#testimonial-quote-grid-1"
            },
            {
              text: "Booking",
              href: "#contact-booking-card"
            }
          ]}
          copyright="© 2026 Tusharr Medade. All rights reserved."
          socialsLabel="Platforms"
          menuTitle="Navigation"
        />
      </footer>
    </div>
  );
}
