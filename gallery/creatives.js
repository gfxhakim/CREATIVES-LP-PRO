/*
 * GooPub creatives gallery: the list of creatives shown on creatives.html.
 * To add one: put the file in assets/gallery/ (video .mp4 + a .jpg poster, or an image),
 * then add a line below. niche and type must be one of the keys in NICHES / TYPES.
 */
window.GOOPUB_GALLERY = {
  NICHES: {
    cosmetics: "Cosmetics",
    supplements: "Compléments alimentaires",
    books: "Books",
    other: "Other products"
  },
  TYPES: {
    ugc: "UGC ad",
    motion: "Motion design",
    product: "Product animation",
    video: "Video ad",
    static: "Static ad"
  },
  ITEMS: [
    { src: "assets/portfolio/work-1.mp4", poster: "assets/portfolio/work-1.jpg", niche: "cosmetics", type: "product" },
    { src: "assets/portfolio/work-2.mp4", poster: "assets/portfolio/work-2.jpg", niche: "other",     type: "ugc" },
    { src: "assets/portfolio/work-3.mp4", poster: "assets/portfolio/work-3.jpg", niche: "books",     type: "video" },
    { src: "assets/portfolio/work-4.mp4", poster: "assets/portfolio/work-4.jpg", niche: "books",     type: "ugc" },
    { src: "assets/portfolio/work-5.mp4", poster: "assets/portfolio/work-5.jpg", niche: "books",     type: "motion" },
    { src: "assets/portfolio/work-6.mp4", poster: "assets/portfolio/work-6.jpg", niche: "other",     type: "ugc" }
    // Static ad example: { src: "assets/gallery/my-ad.webp", niche: "cosmetics", type: "static" }
  ]
};
