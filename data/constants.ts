
export const CONFIG = {
  APP: {
    PRODUCTION_URL: "https://qa-weds.vercel.app",
    GOOGLE_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbzVw3GQ-DiAoUCLlAJh2m-1LY6R5KwFuifnP4sRDGjPsOdES_9cSP72ayNDGzAp46YI/exec",
  },
  SPOTIFY: {
    CLIENT_ID: "5286a2160dd2444d8ad58d0ad4f1ba6f",
    CLIENT_SECRET: "553e2b6586814e909143a77f0eca6c6b",
    BACKGROUND_TRACK_ID: "5EzxMOsEbQFHDhLu2aarFY",
  },
  IMAGES: {
    HERO_BACKGROUND: "https://afsongroup.in/wp-content/uploads/2022/12/398A6324-1536x1024.jpg",
    NIKAH_GALLERY: [
      "https://afsongroup.in/wp-content/uploads/2022/12/398A6343-1536x1024.jpg",
      "https://afsongroup.in/wp-content/uploads/2022/12/398A6376-1024x1536.jpg",
      "https://afsongroup.in/wp-content/uploads/2022/12/398A6324-1536x1024.jpg",
      "https://afsongroup.in/wp-content/uploads/2022/12/398A6355-1536x1024.jpg",
    ],
    VALIMA_GALLERY: [
      "https://bookwedgo-prod.s3.amazonaws.com/Mandapam%20Images/Zai%20Palace%20Hall%201/Interior/temp.jpg",
      "https://bookwedgo-prod.s3.amazonaws.com/Mandapam_Images/32e21a17-c60.jpg",
      "https://bookwedgo-prod.s3.amazonaws.com/Mandapam_Images/7359fe99-fb0.jpg",
      "https://bookwedgo-prod.s3.amazonaws.com/Mandapam_Images/758f4f0c-2bf.jpg",
      "https://bookwedgo-prod.s3.amazonaws.com/Mandapam_Images/6719ebc0-c7e.jpg"
    ]
  },
  LOCATIONS: {
    NIKAH: {
        HALL_NAME: "Hajee Sir Ismail Sait Masjid & CMA Mahal Banquet Hall, Mosque Rd, Fraser Town, Bengaluru",
        CITY: "Bengaluru",
        MAP_URL: "https://www.google.com/maps/search/?api=1&query=Hajee+Sir+Ismail+Sait+Masjid+Mosque+Rd+Fraser+Town+Bengaluru",
        LAT: 13.0012,
        LNG: 77.6143
    },
    VALIMA: {
        HALL_NAME: "Jawhar Elite AR Tower, Vepery High Rd, Periamet, Park Town, Chennai",
        CITY: "Chennai",
        MAP_URL: "https://www.google.com/maps/search/?api=1&query=Jawhar+Elite+AR+Tower+Vepery+High+Rd+Periamet+Chennai",
        LAT: 13.0846,
        LNG: 80.2685
    }
  }
};

export const PRODUCTION_URL = CONFIG.APP.PRODUCTION_URL;
export const GOOGLE_SCRIPT_URL = CONFIG.APP.GOOGLE_SCRIPT_URL;
