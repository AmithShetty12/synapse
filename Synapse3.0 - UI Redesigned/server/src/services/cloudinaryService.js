import { v2 as cloudinary } from 'cloudinary';
import { env, isCloudinaryConfigured } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

let configured = false;

function ensureConfigured() {
  if (!isCloudinaryConfigured()) {
    throw ApiError.serviceUnavailable(
      "File storage isn't configured yet — add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to server/.env and restart the server."
    );
  }
  if (!configured) {
    cloudinary.config({
      cloud_name: env.cloudinaryCloudName,
      api_key: env.cloudinaryApiKey,
      api_secret: env.cloudinaryApiSecret,
      secure: true,
    });
    configured = true;
  }
}

function uploadBuffer(buffer, { folder, publicId, resourceType }) {
  ensureConfigured();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: resourceType, folder, public_id: publicId },
      (error, result) => {
        if (error) {
          reject(ApiError.internal('Upload failed. Please try again.'));
        } else {
          resolve({ secureUrl: result.secure_url, publicId: result.public_id });
        }
      }
    );
    stream.end(buffer);
  });
}

/**
 * Streams a PDF buffer (from multer memory storage) up to Cloudinary and
 * returns { secureUrl, publicId }. Stored as `raw` so the exact bytes are
 * preserved for download and for Gemini document analysis.
 */
export function uploadPdf(buffer, filenameHint = 'paper') {
  const safeFilename = filenameHint
    .replace(/[\\/]+/g, '_')
    .replace(/\s+/g, '_');

  return uploadBuffer(buffer, {
    folder: 'synapse/pdfs',
    publicId: `${Date.now()}_${safeFilename}`,
    resourceType: 'raw',
  });
}

export async function deletePdf(publicId) {
  ensureConfigured();
  await cloudinary.uploader.destroy(publicId, { resource_type: 'raw', invalidate: true });
}

export function uploadImage(buffer, filenameHint = 'image') {
  return uploadBuffer(buffer, {
    folder: 'synapse/avatars',
    publicId: `${Date.now()}_${filenameHint.replace(/\s+/g, '_')}`,
    resourceType: 'image',
  });
}

export async function deleteImage(publicId) {
  ensureConfigured();
  await cloudinary.uploader.destroy(publicId, { resource_type: 'image', invalidate: true });
}

/**
 * Fetches the raw bytes of an uploaded PDF for Gemini document analysis.
 */
export async function fetchPdfBuffer(secureUrl) {
  const response = await fetch(secureUrl);
  if (!response.ok) {
    throw ApiError.internal("Couldn't retrieve the stored PDF for analysis.");
  }
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export { isCloudinaryConfigured };
