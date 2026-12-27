import type { Post } from "./types";

export function coverArt(post: Post) {
  const subject = [post.title, ...post.tags, post.body].join(" ").toLowerCase();
  const automatic = /hujan|rain|gerimis/.test(subject) ? "rain"
    : /stasiun|station|kereta|train/.test(subject) ? "train"
    : /quiet|room|kamar|jendela|rumah/.test(subject) ? "room"
    : post.type === "quote" ? "birds" : post.type === "prose" ? "train" : "room";
  return !post.cover || post.cover === "auto" ? automatic : post.cover;
}
