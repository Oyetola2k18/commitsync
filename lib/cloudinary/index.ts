import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadProfilePicture(
  base64Image: string,
  userId: string
): Promise<string> {
  const result = await cloudinary.uploader.upload(base64Image, {
    public_id: `commitsync/avatars/${userId}`,
    overwrite: true,
    transformation: [
      { width: 200, height: 200, crop: "fill", gravity: "face" },
      { quality: "auto", fetch_format: "auto" },
    ],
  });
  return result.secure_url;
}

export function getDefaultAvatar(username: string): string {
  // Use DiceBear for generated avatars
  const style = "adventurer-neutral";
  return `https://api.dicebear.com/8.x/${style}/svg?seed=${encodeURIComponent(username)}&backgroundColor=0a0a14`;
}

export default cloudinary;
