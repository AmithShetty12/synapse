import { UserPaper } from '../models/UserPaper.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { deletePdf, uploadPdf } from '../services/cloudinaryService.js';

export const uploadPdfForPaper = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('Attach a PDF file to upload.');
  }

  const userPaper = await UserPaper.findOne({ user: req.user._id, paper: req.params.id });
  if (!userPaper) {
    throw ApiError.notFound('Save this paper to your library before attaching a PDF.');
  }

  if (userPaper.pdfPublicId) {
  await deletePdf(userPaper.pdfPublicId).catch(() => {});
}

const { secureUrl, publicId } = await uploadPdf(
  req.file.buffer,
  req.file.originalname
);

userPaper.pdfUrl = secureUrl;
userPaper.pdfPublicId = publicId;
await userPaper.save();

  res.status(201).json({ pdfUrl: userPaper.pdfUrl });
});

export const deletePdfForPaper = asyncHandler(async (req, res) => {
  const userPaper = await UserPaper.findOne({ user: req.user._id, paper: req.params.id });
  if (!userPaper) {
    throw ApiError.notFound("You haven't saved this paper.");
  }
  if (!userPaper.pdfPublicId) {
    throw ApiError.badRequest('There is no PDF attached to this paper.');
  }

  await deletePdf(userPaper.pdfPublicId);
  userPaper.pdfUrl = '';
  userPaper.pdfPublicId = '';
  await userPaper.save();

  res.json({ message: 'PDF removed.' });
});
