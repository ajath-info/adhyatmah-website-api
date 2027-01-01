const mongoose = require("mongoose");
const MasterService = require("../../models/MasterService");
const Service = require("../../models/Service");
const slugify = require("../../utils/slugify");
const { sanitizeVariantsInput } = require("../../utils/master-service-variants");

/**
 * A variant name must not clash with any master service name (case
 * insensitive) so pandit-list matching and reports stay unambiguous.
 */
const findVariantNameClash = async (variants, ownMasterId = null) => {
    if (!variants || !variants.length) return null;
    const names = variants.map((variant) => variant.name);
    const query = {
        $or: names.map((name) => ({
            name: {
                $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                $options: "i",
            },
        })),
    };
    if (ownMasterId) query._id = { $ne: ownMasterId };
    return MasterService.findOne(query).select("name").lean();
};

/**
 * Cascade a MasterService price change to every matching vendor/pandit
 * Service record (EXACT match only: Service.poojaType === masterService.name).
 *
 * Tries a Mongo session transaction first (safe on replica sets). If the
 * current MongoDB deployment does not support transactions (e.g. a
 * standalone server, which is common on a single VPS), it falls back to a
 * plain sequential update and reports the outcome honestly either way -
 * it never silently claims success on failure.
 */
const cascadePriceToServices = async (poojaTypeName, priceUpdate) => {
    const matchQuery = { poojaType: poojaTypeName };
    const setFields = typeof priceUpdate === "object" && priceUpdate !== null
        ? priceUpdate
        : { price: priceUpdate };

    // Attempt 1: transaction (works when Mongo is a replica set / mongos)
    const session = await mongoose.startSession();
    try {
        let result;
        await session.withTransaction(async () => {
            result = await Service.updateMany(
                matchQuery,
                { $set: setFields },
                { session }
            );
        });
        await session.endSession();

        return {
            cascadeSucceeded: true,
            usedTransaction: true,
            matchedCount: result?.matchedCount ?? 0,
            modifiedCount: result?.modifiedCount ?? 0,
        };
    } catch (transactionError) {
        await session.endSession();

        // Fallback: current setup likely doesn't support transactions
        // (standalone Mongo). Do a direct, non-transactional update and
        // report the real result instead of pretending the cascade
        // happened safely.
        try {
            const result = await Service.updateMany(matchQuery, {
                $set: setFields,
            });

            return {
                cascadeSucceeded: true,
                usedTransaction: false,
                matchedCount: result?.matchedCount ?? 0,
                modifiedCount: result?.modifiedCount ?? 0,
                note: "Applied without a transaction (transactions unsupported on this MongoDB deployment).",
            };
        } catch (fallbackError) {
            return {
                cascadeSucceeded: false,
                usedTransaction: false,
                matchedCount: 0,
                modifiedCount: 0,
                error: fallbackError.message,
            };
        }
    }
};

/*     Create Master Service by Admin    */
const createMasterServiceByAdmin = async (req, res) => {
    try {
        const {
            name,
            slug,
            description,
            duration,
            price,
            originalPrice,
            onlinePrice,
            onlineOriginalPrice,
            onlineDuration,
            image,
            status,
            variants,
        } = req.body;

        if (!name || !duration || price === undefined || price === null) {
            return res.status(400).json({
                success: false,
                message: "Name, duration and price are required",
            });
        }

        let cleanOnlinePrice = null;
        if (onlinePrice !== undefined && onlinePrice !== null && onlinePrice !== "") {
            const val = Number(onlinePrice);
            if (isNaN(val) || val < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Online price must be a valid number >= 0",
                });
            }
            cleanOnlinePrice = val;
        }

        let cleanOnlineOriginalPrice = null;
        if (onlineOriginalPrice !== undefined && onlineOriginalPrice !== null && onlineOriginalPrice !== "") {
            const val = Number(onlineOriginalPrice);
            if (isNaN(val) || val < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Online original price must be a valid number >= 0",
                });
            }
            cleanOnlineOriginalPrice = val;
        }

        const finalSlug = slugify(slug || name);

        const existing = await MasterService.findOne({
            $or: [{ name }, { slug: finalSlug }],
        });

        if (existing) {
            return res.status(400).json({
                success: false,
                message: "A master service with this name/slug already exists",
            });
        }

        let cleanVariants;
        try {
            cleanVariants = sanitizeVariantsInput(variants, []);
        } catch (variantError) {
            return res
                .status(400)
                .json({ success: false, message: variantError.message });
        }

        const clash = await findVariantNameClash(cleanVariants);
        if (clash) {
            return res.status(400).json({
                success: false,
                message: `Variant name clashes with existing service "${clash.name}"`,
            });
        }

        const masterService = await MasterService.create({
            name,
            slug: finalSlug,
            description: description || "",
            duration,
            price: Number(price),
            originalPrice: originalPrice ? Number(originalPrice) : 0,
            onlinePrice: cleanOnlinePrice,
            onlineOriginalPrice: cleanOnlineOriginalPrice,
            onlineDuration: String(onlineDuration || "").trim(),
            image: image || { url: "", altText: "" },
            status: status || "active",
            ...(cleanVariants && cleanVariants.length
                ? { variants: cleanVariants }
                : {}),
        });

        res.status(201).json({
            success: true,
            message: "Master service created successfully",
            data: masterService,
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

/*     Get All Master Services by Admin    */
const getMasterServicesByAdmin = async (req, res) => {
    try {
        const {
            page: pageQuery,
            limit: limitQuery,
            search: searchQuery,
            status,
        } = req.query;

        const limit = parseInt(limitQuery) || 10;
        const page = parseInt(pageQuery) || 1;
        const skip = limit * (page - 1);

        const query = {
            name: { $regex: searchQuery || "", $options: "i" },
        };

        if (status) {
            query.status = status;
        }

        const totalMasterServices = await MasterService.countDocuments(query);

        const masterServices = await MasterService.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.status(200).json({
            success: true,
            data: masterServices,
            total: totalMasterServices,
            count: Math.ceil(totalMasterServices / limit),
            currentPage: page,
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

/*     Get One Master Service by Admin (by slug)    */
const getOneMasterServiceByAdmin = async (req, res) => {
    try {
        const { slug } = req.params;

        const masterService = await MasterService.findOne({ slug });

        if (!masterService) {
            return res.status(404).json({
                success: false,
                message: "Master service not found",
            });
        }

        res.status(200).json({
            success: true,
            data: masterService,
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

/*     Update Master Service by Admin (by slug)    */
/*     THIS is where MasterService.price cascades to Service.price   */
const updateMasterServiceByAdmin = async (req, res) => {
    try {
        const { slug } = req.params;
        const {
            name,
            slug: newSlugInput,
            description,
            duration,
            price,
            originalPrice,
            onlinePrice,
            onlineOriginalPrice,
            onlineDuration,
            image,
            status,
            variants,
        } = req.body;

        const masterService = await MasterService.findOne({ slug });

        if (!masterService) {
            return res.status(404).json({
                success: false,
                message: "Master service not found",
            });
        }

        // Match Service.poojaType against the CURRENT (pre-update) name -
        // that is what existing vendor Service records were created with.
        const poojaTypeNameForCascade = masterService.name;
        const oldPrice = masterService.price;
        const oldOnlinePrice = masterService.onlinePrice;
        const oldOnlineOriginalPrice = masterService.onlineOriginalPrice;

        if (name && name !== masterService.name) {
            const duplicateName = await MasterService.findOne({
                name,
                _id: { $ne: masterService._id },
            });
            if (duplicateName) {
                return res.status(400).json({
                    success: false,
                    message: "Another master service with this name already exists",
                });
            }
            masterService.name = name;
        }

        if (newSlugInput || name) {
            const finalSlug = slugify(newSlugInput || name);
            if (finalSlug !== masterService.slug) {
                const duplicateSlug = await MasterService.findOne({
                    slug: finalSlug,
                    _id: { $ne: masterService._id },
                });
                if (duplicateSlug) {
                    return res.status(400).json({
                        success: false,
                        message: "Another master service with this slug already exists",
                    });
                }
                masterService.slug = finalSlug;
            }
        }

        if (description !== undefined) masterService.description = description;
        if (duration !== undefined) masterService.duration = duration;
        if (onlineDuration !== undefined)
            masterService.onlineDuration = String(onlineDuration || "").trim();
        if (originalPrice !== undefined)
            masterService.originalPrice = Number(originalPrice);

        if (onlinePrice !== undefined) {
            if (onlinePrice === null || onlinePrice === "") {
                masterService.onlinePrice = null;
            } else {
                const val = Number(onlinePrice);
                if (isNaN(val) || val < 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Online price must be a valid number >= 0",
                    });
                }
                masterService.onlinePrice = val;
            }
        }

        if (onlineOriginalPrice !== undefined) {
            if (onlineOriginalPrice === null || onlineOriginalPrice === "") {
                masterService.onlineOriginalPrice = null;
            } else {
                const val = Number(onlineOriginalPrice);
                if (isNaN(val) || val < 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Online original price must be a valid number >= 0",
                    });
                }
                masterService.onlineOriginalPrice = val;
            }
        }

        if (image !== undefined) masterService.image = image;
        if (status !== undefined) masterService.status = status;

        // Variants: only touched when the request explicitly sends them,
        // so every other caller keeps the stored variants as they are.
        // Variant prices are independent of the base price and are NEVER
        // cascaded to pandit Service rows (those keep the base price).
        if (variants !== undefined) {
            let cleanVariants;
            try {
                cleanVariants = sanitizeVariantsInput(
                    variants,
                    masterService.variants
                );
            } catch (variantError) {
                return res
                    .status(400)
                    .json({ success: false, message: variantError.message });
            }

            const clash = await findVariantNameClash(
                cleanVariants,
                masterService._id
            );
            if (clash) {
                return res.status(400).json({
                    success: false,
                    message: `Variant name clashes with existing service "${clash.name}"`,
                });
            }

            masterService.variants = cleanVariants;
        }

        let newPrice = oldPrice;
        if (price !== undefined && price !== null && price !== "") {
            newPrice = Number(price);
            masterService.price = newPrice;
        }

        await masterService.save();

        const priceChanged = newPrice !== oldPrice;
        const onlinePriceChanged = masterService.onlinePrice !== oldOnlinePrice;
        const onlineOriginalPriceChanged = masterService.onlineOriginalPrice !== oldOnlineOriginalPrice;

        // Only run the cascade if prices actually changed
        let cascadeResult = {
            cascadeSucceeded: true,
            usedTransaction: false,
            matchedCount: 0,
            modifiedCount: 0,
            skipped: true,
        };

        if (priceChanged || onlinePriceChanged || onlineOriginalPriceChanged) {
            cascadeResult = await cascadePriceToServices(
                poojaTypeNameForCascade,
                {
                    price: masterService.price,
                    onlinePrice: masterService.onlinePrice,
                    onlineOriginalPrice: masterService.onlineOriginalPrice,
                }
            );
        }

        if (!cascadeResult.cascadeSucceeded) {
            // Master service itself was updated, but be transparent that the
            // price cascade to existing vendor Service records failed.
            return res.status(207).json({
                success: true,
                message:
                    "Master service updated, but syncing the price to existing pandit services FAILED. Please retry.",
                data: masterService,
                priceCascade: cascadeResult,
            });
        }

        res.status(200).json({
            success: true,
            message: "Master service updated successfully",
            data: masterService,
            priceCascade: cascadeResult,
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

/*     Delete Master Service by Admin (by slug)    */
const deleteMasterServiceByAdmin = async (req, res) => {
    try {
        const { slug } = req.params;

        const masterService = await MasterService.findOne({ slug });

        if (!masterService) {
            return res.status(404).json({
                success: false,
                message: "Master service not found",
            });
        }

        // Deleting a MasterService only removes the master catalog entry.
        // Existing vendor/pandit Service documents are NEVER auto-deleted.
        await MasterService.findByIdAndDelete(masterService._id);

        res.status(200).json({
            success: true,
            message: "Master service deleted successfully",
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

/*     Activate / Deactivate Master Service by Admin (by slug)    */
const toggleStatusMasterServiceByAdmin = async (req, res) => {
    try {
        const { slug } = req.params;

        const masterService = await MasterService.findOne({ slug });

        if (!masterService) {
            return res.status(404).json({
                success: false,
                message: "Master service not found",
            });
        }

        masterService.status =
            masterService.status === "active" ? "inactive" : "active";

        await masterService.save();

        res.status(200).json({
            success: true,
            message: `Master service marked ${masterService.status}`,
            data: masterService,
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

module.exports = {
    createMasterServiceByAdmin,
    getMasterServicesByAdmin,
    getOneMasterServiceByAdmin,
    updateMasterServiceByAdmin,
    deleteMasterServiceByAdmin,
    toggleStatusMasterServiceByAdmin,
};