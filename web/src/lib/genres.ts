/** The genres MovieLens uses, each with the colours of its cards. */
export const GENRES = {
  Action: { paper: "#e8602c", ink: "#1c0a02", shape: "#ffb238" },
  Adventure: { paper: "#12716b", ink: "#ffffff", shape: "#0b4f4b" },
  Animation: { paper: "#5ec4e8", ink: "#08202e", shape: "#b9ebfa" },
  Children: { paper: "#8bd450", ink: "#10240a", shape: "#c8f09c" },
  Comedy: { paper: "#ffd02e", ink: "#1d1700", shape: "#ff9c1a" },
  Crime: { paper: "#b3231c", ink: "#ffffff", shape: "#7a100c" },
  Documentary: { paper: "#dfe3e6", ink: "#14181b", shape: "#b4bcc2" },
  Drama: { paper: "#bcc6dc", ink: "#141a2b", shape: "#8f9fc2" },
  Fantasy: { paper: "#1d5c46", ink: "#ffffff", shape: "#103c2d" },
  "Film-Noir": { paper: "#161616", ink: "#f4f4f4", shape: "#4b4b4b" },
  Horror: { paper: "#151b17", ink: "#d5f7c4", shape: "#38553a" },
  Musical: { paper: "#b81358", ink: "#ffffff", shape: "#850a3d" },
  Mystery: { paper: "#24344b", ink: "#ffffff", shape: "#456184" },
  Romance: { paper: "#f7a6c1", ink: "#3b0a20", shape: "#fbcbdc" },
  "Sci-Fi": { paper: "#17256b", ink: "#ffffff", shape: "#3c55c4" },
  Thriller: { paper: "#3b2354", ink: "#ffffff", shape: "#6a4193" },
  War: { paper: "#575e38", ink: "#ffffff", shape: "#3a4023" },
  Western: { paper: "#e58a3a", ink: "#221204", shape: "#f8c95c" },
} as const;

export type Genre = keyof typeof GENRES;

export const GENRE_NAMES = Object.keys(GENRES) as [Genre, ...Genre[]];
