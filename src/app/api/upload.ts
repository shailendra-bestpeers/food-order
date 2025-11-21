import type { NextApiRequest, NextApiResponse } from "next";
import multer from "multer";
import path from "path";

export const config = {
  api: {
    bodyParser: false,
  },
};

// Set up Multer storage
const upload = multer({
  storage: multer.diskStorage({
    destination: "./public/uploads",
    filename: (req, file, cb) => {
      cb(null, `${Date.now()}-${file.originalname}`);
    },
  }),
});

function runMiddleware(req: NextApiRequest, res: NextApiResponse, fn: Function) {
  return new Promise((resolve, reject) => {
    fn(req, res, (result: any) => {
      if (result instanceof Error) reject(result);
      return resolve(result);
    });
  });
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await runMiddleware(req, res, upload.single("file"));

  const file = (req as any).file;
  const filePath = `/uploads/${file.filename}`;

  res.status(200).json({ success: true, url: filePath });
}
