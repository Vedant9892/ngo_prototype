import { User, VALID_ROLES } from '../models/User.model.js';
import { generateToken } from '../utils/generateToken.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    organization: user.organization,
    contactPhone: user.contactPhone,
    website: user.website,
    mission: user.mission,
    verificationStatus: user.verificationStatus,
    verificationSubmittedAt: user.verificationSubmittedAt,
    verifiedAt: user.verifiedAt,
    verificationNote: user.verificationNote,
    supportingDocument: user.supportingDocument
      ? {
          name: user.supportingDocument.name,
          mimeType: user.supportingDocument.mimeType,
          size: user.supportingDocument.size,
          uploadedAt: user.supportingDocument.uploadedAt,
        }
      : null,
  };
}

export const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    role,
    organization,
    contactPhone,
    website,
    mission,
    supportingDocument,
  } = req.body;

  const normalizedEmail = String(email || '').trim().toLowerCase();

  if (!name || !email || !password || !role) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, password and role are required',
    });
  }

  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({
      success: false,
      message: `Role must be one of: ${VALID_ROLES.join(', ')}`,
    });
  }

  if (['ngo', 'coordinator'].includes(role) && !organization?.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Organization is required for NGO and coordinator roles',
    });
  }

  if (role === 'ngo') {
    const hasDocument =
      supportingDocument &&
      typeof supportingDocument === 'object' &&
      typeof supportingDocument.dataUrl === 'string' &&
      supportingDocument.dataUrl.trim();

    if (!hasDocument) {
      return res.status(400).json({
        success: false,
        message: 'Supporting document is required for NGO verification',
      });
    }
  }

  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    return res.status(400).json({
      success: false,
      message: 'Email already registered',
    });
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    role,
    organization: organization || undefined,
    contactPhone: contactPhone || undefined,
    website: website || undefined,
    mission: mission || undefined,
    supportingDocument:
      role === 'ngo'
        ? {
            name: supportingDocument?.name,
            mimeType: supportingDocument?.mimeType,
            size: supportingDocument?.size,
            dataUrl: supportingDocument?.dataUrl,
            uploadedAt: new Date(),
          }
        : undefined,
    verificationStatus: role === 'ngo' ? 'pending' : 'not_required',
    verificationSubmittedAt: role === 'ngo' ? new Date() : undefined,
  });

  if (role === 'ngo') {
    return res.status(201).json({
      success: true,
      pendingApproval: true,
      message: 'NGO application submitted successfully. Please wait for admin approval before signing in.',
      user: sanitizeUser(user),
    });
  }

  const token = generateToken(user._id, user.role);

  res.status(201).json({
    success: true,
    token,
    user: sanitizeUser(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required',
    });
  }

  // const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials',
    });
  }

  const match = await user.comparePassword(password);
  if (!match) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials',
    });
  }

  if (user.role === 'ngo' && user.verificationStatus !== 'approved') {
    const messageMap = {
      pending: 'Your NGO application is pending admin approval.',
      rejected: 'Your NGO application was rejected. Please contact admin or submit updated documents.',
    };

    return res.status(403).json({
      success: false,
      verificationStatus: user.verificationStatus,
      message: messageMap[user.verificationStatus] || 'Your NGO account is not approved yet.',
    });
  }

  const token = generateToken(user._id, user.role);

  res.json({
    success: true,
    token,
    user: sanitizeUser(user),
  });
});
