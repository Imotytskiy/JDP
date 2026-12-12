export const owner = "Yuliia Mykhailenko";
export const email = "m-j@ukr.net";
export const phone = "+48 723 275 474";
export const instagram = "https://www.instagram.com/interior_yulia/";
export const facebook = "https://www.facebook.com/profile.php?id=100075905105494&sk=reels_tab";

export const sitePath = (path = "") => `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path}`;
export const detailPath = (slug: string) => `html/${slug}.html`;
export const originalImage = (path: string) => sitePath(`images/${path.split("/").map(encodeURIComponent).join("/")}`);
