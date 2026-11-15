import { z } from 'zod';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { deleteImage, uploadImage } from '../services/cloudinaryService.js';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1, 'Please enter your name.').max(100),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(200),
});

export const updateProfile = asyncHandler(async (req, res) => {
  req.user.name = req.body.name;
  await req.user.save();
  res.json({ user: req.user.toPublicJSON() });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const isMatch = await req.user.comparePassword(currentPassword);
  if (!isMatch) {
    throw ApiError.badRequest('Your current password is incorrect.');
  }
  req.user.passwordHash = await User.hashPassword(newPassword);
  await req.user.save();
  res.json({ message: 'Password updated.' });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('Attach an image to upload.');

  if (req.user.avatarPublicId) {
    await deleteImage(req.user.avatarPublicId).catch(() => {});
  }

  const { secureUrl, publicId } = await uploadImage(req.file.buffer, `avatar-${req.user._id}`);
  req.user.avatarUrl = secureUrl;
  req.user.avatarPublicId = publicId;
  await req.user.save();

  res.status(201).json({ avatarUrl: req.user.avatarUrl });
});

export const deleteAvatar = asyncHandler(async (req, res) => {
  if (req.user.avatarPublicId) {
    await deleteImage(req.user.avatarPublicId).catch(() => {});
  }
  req.user.avatarUrl = '';
  req.user.avatarPublicId = '';
  await req.user.save();
  res.json({ message: 'Avatar removed.' });
});
