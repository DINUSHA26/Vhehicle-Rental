const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middlewares/async');
const Seller = require('../models/Seller');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const { uploadFromBuffer } = require('../utils/cloudinary');

// @desc      Get all approved sellers
// @route     GET /api/sellers
// @access    Public
exports.getSellers = asyncHandler(async (req, res, next) => {
    const sellers = await Seller.find({ isApproved: true }).populate('ownerId', 'name email phone');
    res.status(200).json({
        success: true,
        count: sellers.length,
        data: sellers
    });
});

// @desc      Get all sellers including pending
// @route     GET /api/sellers/admin
// @access    Private (SuperAdmin)
exports.getAdminSellers = asyncHandler(async (req, res, next) => {
    const sellers = await Seller.find().populate('ownerId', 'name email phone');
    res.status(200).json({
        success: true,
        count: sellers.length,
        data: sellers
    });
});

// @desc      Update seller status (Approve/Reject etc)
// @route     PUT /api/sellers/:id
// @access    Private (SuperAdmin)
exports.updateSeller = asyncHandler(async (req, res, next) => {
    let seller = await Seller.findById(req.params.id);
    if (!seller) {
        return next(new ErrorResponse('Seller not found', 404));
    }

    seller = await Seller.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    res.status(200).json({
        success: true,
        data: seller
    });
});

// @desc      Get single seller by ID (Public storefront)
// @route     GET /api/sellers/:id
// @access    Public
exports.getSeller = asyncHandler(async (req, res, next) => {
    const seller = await Seller.findById(req.params.id)
        .populate('ownerId', 'name email phone')
        .populate({
            path: 'featuredVehicles',
            match: { is_listed: { $ne: false }, status: { $in: ['Available', 'Booked'] } }
        });

    if (!seller) {
        return next(new ErrorResponse('Seller storefront not found', 404));
    }

    res.status(200).json({
        success: true,
        data: seller
    });
});

// @desc      Update specific seller Site Settings/Customization
// @route     PUT /api/sellers/:id/site
// @access    Private (Seller)
exports.updateMySite = asyncHandler(async (req, res, next) => {
    let seller = await Seller.findById(req.params.id);

    if (!seller) {
        return next(new ErrorResponse('Seller not found', 404));
    }

    // Verify ownership
    if (seller._id.toString() !== req.user.sellerId.toString() && req.user.role !== 'SuperAdmin') {
        return next(new ErrorResponse('Not authorized to update this storefront', 401));
    }

    // Handle image uploads
    if (req.files) {
        if (req.files.logo && req.files.logo[0]) {
            try {
                const logoUrl = await uploadFromBuffer(req.files.logo[0].buffer);
                req.body.logo = logoUrl;
            } catch (err) {
                return next(new ErrorResponse('Logo upload failed', 500));
            }
        }
        if (req.files.heroImage && req.files.heroImage[0]) {
            try {
                const heroUrl = await uploadFromBuffer(req.files.heroImage[0].buffer);
                if (!req.body.storefrontTheme) req.body.storefrontTheme = {};
                req.body.storefrontTheme.heroImage = heroUrl;
            } catch (err) {
                return next(new ErrorResponse('Hero Image upload failed', 500));
            }
        }
    }

    // Process nested objects properly if sent flat from FormData
    if (req.body.primaryColor) {
        if (!req.body.storefrontTheme) req.body.storefrontTheme = seller.storefrontTheme || {};
        req.body.storefrontTheme.primaryColor = req.body.primaryColor;
    }

    if (req.body.contactEmail || req.body.contactPhone || req.body.contactWhatsapp) {
        if (!req.body.contact) req.body.contact = seller.contact || {};
        if (req.body.contactEmail) req.body.contact.email = req.body.contactEmail;
        if (req.body.contactPhone) req.body.contact.phone = req.body.contactPhone;
        if (req.body.contactWhatsapp) req.body.contact.whatsapp = req.body.contactWhatsapp;
    }

    if (req.body.locationAddress) {
        if (!req.body.location) req.body.location = seller.location || {};
        req.body.location.address = req.body.locationAddress;
    }

    if (req.body.featuredVehiclesStr) {
        try {
            req.body.featuredVehicles = JSON.parse(req.body.featuredVehiclesStr);
        } catch (e) {
            console.error("Failed parsing featured vehicles array", e);
        }
    }

    seller = await Seller.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    res.status(200).json({
        success: true,
        data: seller
    });
});
