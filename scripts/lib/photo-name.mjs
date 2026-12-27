// 写真のファイル名の決まりごとをまとめる
//   元画像:     "YYYY-MM-DD HH.MM.SS.jpg"（src/image/photo-original）
//   出力:       "YYYY-MM-DD.jpg" と "thumb_YYYY-MM-DD.jpg"（src/image/photo）
//   photo.json: "YYYY-MM-DD" の配列

export const photoDir = "src/image/photo";

export const thumbPrefix = "thumb_";

// 出力ファイル名。prefix は "" か thumbPrefix
export const photoFilename = (date, prefix = "") => `${prefix}${date}.jpg`;

// 出力ファイルのうち、大きい方の写真か
export const isPhotoFilename = (filename) => /^\d{4}-\d{2}-\d{2}\.jpg$/.test(filename);

// 出力ファイル名 → "YYYY-MM-DD"
export const dateOfPhotoFilename = (filename) => filename.slice(0, -".jpg".length);

// 元画像のファイル名 → "YYYY-MM-DD"。日付のあとにスペースと時刻が続く
export const dateOfOriginal = (filename) => filename.split(" ")[0];

// "YYYY-MM-DD" をばらす
export const parseDate = (date) => {
  const [year, month, day] = date.split("-");

  return { year, month, day };
};
