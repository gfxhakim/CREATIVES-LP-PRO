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
    edit: "Simple editing",
    motion: "Motion design",
    product: "Product animation",
    video: "Video ad",
    static: "Static ad"
  },
  ITEMS: [
    { src: "assets/gallery/cosmetics-ugc-03.mp4", poster: "assets/gallery/cosmetics-ugc-03.jpg", niche: "cosmetics", type: "ugc" },
    { src: "assets/gallery/cosmetics-edit-01.mp4", poster: "assets/gallery/cosmetics-edit-01.jpg", niche: "cosmetics", type: "edit" },
    { src: "assets/gallery/supplements-ugc-02.mp4", poster: "assets/gallery/supplements-ugc-02.jpg", niche: "supplements", type: "ugc" },
    { src: "assets/gallery/books-ugc-03.mp4", poster: "assets/gallery/books-ugc-03.jpg", niche: "books", type: "ugc" },
    { src: "assets/gallery/other-ugc-02.mp4", poster: "assets/gallery/other-ugc-02.jpg", niche: "other", type: "ugc" },
    { src: "assets/gallery/supplements-edit-01.mp4", poster: "assets/gallery/supplements-edit-01.jpg", niche: "supplements", type: "edit" },
    { src: "assets/gallery/cosmetics-ugc-05.mp4", poster: "assets/gallery/cosmetics-ugc-05.jpg", niche: "cosmetics", type: "ugc" },
    { src: "assets/gallery/books-edit-02.mp4", poster: "assets/gallery/books-edit-02.jpg", niche: "books", type: "edit" },
    { src: "assets/gallery/other-edit-02.mp4", poster: "assets/gallery/other-edit-02.jpg", niche: "other", type: "edit" },
    { src: "assets/gallery/cosmetics-edit-03.mp4", poster: "assets/gallery/cosmetics-edit-03.jpg", niche: "cosmetics", type: "edit" },
    { src: "assets/gallery/supplements-ugc-05.mp4", poster: "assets/gallery/supplements-ugc-05.jpg", niche: "supplements", type: "ugc" },
    { src: "assets/gallery/books-ugc-07.mp4", poster: "assets/gallery/books-ugc-07.jpg", niche: "books", type: "ugc" },
    { src: "assets/gallery/cosmetics-ugc-13.mp4", poster: "assets/gallery/cosmetics-ugc-13.jpg", niche: "cosmetics", type: "ugc" },
    { src: "assets/gallery/other-ugc-03.mp4", poster: "assets/gallery/other-ugc-03.jpg", niche: "other", type: "ugc" },
    { src: "assets/gallery/supplements-edit-03.mp4", poster: "assets/gallery/supplements-edit-03.jpg", niche: "supplements", type: "edit" },
    { src: "assets/gallery/cosmetics-edit-17.mp4", poster: "assets/gallery/cosmetics-edit-17.jpg", niche: "cosmetics", type: "edit" },
    { src: "assets/gallery/books-edit-09.mp4", poster: "assets/gallery/books-edit-09.jpg", niche: "books", type: "edit" },
    { src: "assets/gallery/cosmetics-ugc-17.mp4", poster: "assets/gallery/cosmetics-ugc-17.jpg", niche: "cosmetics", type: "ugc" },
    { src: "assets/gallery/other-edit-03.mp4", poster: "assets/gallery/other-edit-03.jpg", niche: "other", type: "edit" },
    { src: "assets/gallery/supplements-ugc-10.mp4", poster: "assets/gallery/supplements-ugc-10.jpg", niche: "supplements", type: "ugc" },
    { src: "assets/portfolio/work-1.mp4", poster: "assets/portfolio/work-1.jpg", niche: "cosmetics", type: "product" },
    { src: "assets/portfolio/work-2.mp4", poster: "assets/portfolio/work-2.jpg", niche: "other",     type: "ugc" },
    { src: "assets/portfolio/work-3.mp4", poster: "assets/portfolio/work-3.jpg", niche: "books",     type: "video" },
    { src: "assets/portfolio/work-4.mp4", poster: "assets/portfolio/work-4.jpg", niche: "books",     type: "ugc" },
    { src: "assets/portfolio/work-5.mp4", poster: "assets/portfolio/work-5.jpg", niche: "books",     type: "motion" },
    { src: "assets/portfolio/work-6.mp4", poster: "assets/portfolio/work-6.jpg", niche: "other",     type: "ugc" }
    // Static ad example: { src: "assets/gallery/my-ad.webp", niche: "cosmetics", type: "static" }
  ]
};
