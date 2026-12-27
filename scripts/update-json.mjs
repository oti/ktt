import fs from "fs/promises";
import { dateOfPhotoFilename, isPhotoFilename, photoDir } from "./lib/photo-name.mjs";

const output = "src/photo.json";

// 写真のある日付を新しい順に並べる。月ごとのまとめ方は build.mjs が決める
const dates = (await fs.readdir(photoDir))
  .filter(isPhotoFilename)
  .map(dateOfPhotoFilename)
  .sort()
  .reverse();

await fs.writeFile(output, `${JSON.stringify(dates, null, 2)}\n`);
